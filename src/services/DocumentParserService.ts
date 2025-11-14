/**
 * Document Parser Service - Handles parsing of various document formats
 */

// Import PizZip for DOCX parsing (DOCX is a ZIP file with XML inside)
import PizZip from 'pizzip';

// Dynamic imports for XLSX to avoid conflicts
let xlsxLib: any = null;

async function loadXLSX() {
  if (!xlsxLib) {
    xlsxLib = await import('xlsx');
  }
  return xlsxLib;
}

// Polyfill for Blob in Figma sandbox
if (typeof Blob === 'undefined') {
  (globalThis as any).Blob = class BlobPolyfill {
    private parts: any[];
    private options: any;

    constructor(parts: any[], options?: any) {
      this.parts = parts;
      this.options = options || {};
    }

    get size(): number {
      return this.parts.reduce((total: number, part: any) => {
        if (typeof part === 'string') return total + part.length;
        if (part instanceof ArrayBuffer) return total + part.byteLength;
        if (part.buffer instanceof ArrayBuffer) return total + part.buffer.byteLength;
        return total;
      }, 0);
    }

    get type(): string {
      return this.options.type || '';
    }

    async arrayBuffer(): Promise<ArrayBuffer> {
      // Convert parts to ArrayBuffer
      const buffers = this.parts.map((part: any) => {
        if (part instanceof ArrayBuffer) return part;
        if (part.buffer instanceof ArrayBuffer) return part.buffer;
        if (typeof part === 'string') {
          const encoder = new TextEncoder();
          return encoder.encode(part).buffer;
        }
        return new ArrayBuffer(0);
      });

      // Combine buffers
      const totalLength = buffers.reduce((sum: number, buf: ArrayBuffer) => sum + buf.byteLength, 0);
      const result = new Uint8Array(totalLength);
      let offset = 0;
      buffers.forEach((buf: ArrayBuffer) => {
        result.set(new Uint8Array(buf), offset);
        offset += buf.byteLength;
      });
      return result.buffer;
    }

    async text(): Promise<string> {
      const buffer = await this.arrayBuffer();
      // Convert buffer to string without TextDecoder (not available in Figma sandbox)
      const uint8Array = new Uint8Array(buffer);
      let result = '';
      for (let i = 0; i < uint8Array.length; i++) {
        result += String.fromCharCode(uint8Array[i]);
      }
      return result;
    }

    slice(start?: number, end?: number, contentType?: string): any {
      return new BlobPolyfill(this.parts, { type: contentType || this.type });
    }

    // Add missing Blob methods
    async bytes(): Promise<Uint8Array> {
      const buffer = await this.arrayBuffer();
      return new Uint8Array(buffer);
    }

    stream(): ReadableStream {
      throw new Error('ReadableStream not supported in Figma sandbox');
    }
  };
}

export interface ParsedDocument {
  type: 'docx' | 'excel' | 'txt' | 'pdf' | 'json';
  content: string;
  metadata: {
    fileName: string;
    fileSize: number;
    sheetCount?: number; // For Excel files
    pages?: number; // For PDF files
  };
}

export class DocumentParserService {
  
  /**
   * Main entry point - routes to appropriate parser based on file extension
   */
  async parseFile(file: File): Promise<ParsedDocument> {
    const extension = file.name.toLowerCase().split('.').pop();
    
    // Validate file size (10MB limit)
    this.validateFileSize(file);
    
    switch (extension) {
      case 'docx':
        return await this.parseDocx(file);
      case 'xlsx':
      case 'xls':
        return await this.parseExcel(file);
      case 'txt':
        return await this.parseTxt(file);
      case 'pdf':
        return await this.parsePdf(file);
      case 'json':
        return await this.parseJson(file);
      default:
        throw new Error(`Unsupported file format: ${extension}`);
    }
  }

  /**
   * Parse DOCX file by extracting XML directly from the ZIP archive
   * DOCX is actually a ZIP file containing XML files
   */
  private async parseDocx(file: File): Promise<ParsedDocument> {
    try {
      console.log('DocumentParser: Starting DOCX parse, file size:', file.size);
      
      // Read file as array buffer
      const arrayBuffer = await file.arrayBuffer();
      console.log('DocumentParser: ArrayBuffer obtained, size:', arrayBuffer.byteLength);
      
      // DOCX is a ZIP file - extract it
      const zip = new PizZip(arrayBuffer);
      console.log('DocumentParser: ZIP archive opened');
      
      // The main document content is in word/document.xml
      const documentXml = zip.file('word/document.xml');
      if (!documentXml) {
        throw new Error('Invalid DOCX file: word/document.xml not found');
      }
      
      const xmlContent = documentXml.asText();
      console.log('DocumentParser: Extracted XML, length:', xmlContent.length);
      
      // Extract text from XML by removing all tags
      // This is a simple approach - just get text between <w:t> tags
      const textMatches = xmlContent.match(/<w:t[^>]*>([^<]*)<\/w:t>/g) || [];
      const extractedText = textMatches
        .map(match => {
          const text = match.replace(/<w:t[^>]*>/, '').replace(/<\/w:t>/, '');
          return text;
        })
        .join(' ');
      
      console.log('DocumentParser: Extracted text length:', extractedText.length);
      
      if (!extractedText || extractedText.trim().length === 0) {
        throw new Error('No text content found in DOCX file');
      }

      // Clean up the text (decode XML entities)
      const cleanText = extractedText
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/\s+/g, ' ') // Normalize whitespace
        .trim();

      return {
        type: 'docx',
        content: cleanText,
        metadata: {
          fileName: file.name,
          fileSize: file.size
        }
      };
    } catch (error) {
      console.error('Error parsing DOCX:', error);
      if (error instanceof Error) {
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
      }
      throw new Error(`Failed to parse DOCX file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Parse Excel file using xlsx.js
   * Processes ALL sheets and combines them with tab-separated format
   */
  private async parseExcel(file: File): Promise<ParsedDocument> {
    try {
      const arrayBuffer = await file.arrayBuffer();
      
      // Load XLSX library dynamically
      const XLSX = await loadXLSX();
      
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      
      let combinedContent = '';
      let sheetCount = 0;

      // Process ALL sheets as per user requirement
      for (const sheetName of workbook.SheetNames) {
        sheetCount++;
        const worksheet = workbook.Sheets[sheetName];
        
        // Add sheet header
        combinedContent += `\n=== SHEET: ${sheetName} ===\n\n`;
        
        // Convert to CSV with tab separation
        const sheetData = XLSX.utils.sheet_to_csv(worksheet, {
          FS: '\t', // Tab-separated for better readability
          RS: '\n'
        });
        
        combinedContent += sheetData;
      }

      if (!combinedContent.trim()) {
        throw new Error('No content found in Excel file');
      }

      return {
        type: 'excel',
        content: combinedContent,
        metadata: {
          fileName: file.name,
          fileSize: file.size,
          sheetCount: sheetCount
        }
      };
    } catch (error) {
      console.error('Error parsing Excel:', error);
      throw new Error(`Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Parse plain text files
   */
  private async parseTxt(file: File): Promise<ParsedDocument> {
    const content = await file.text();
    
    return {
      type: 'txt',
      content: content,
      metadata: {
        fileName: file.name,
        fileSize: file.size
      }
    };
  }

  /**
   * Parse PDF files using pdf-parse
   */
  private async parsePdf(file: File): Promise<ParsedDocument> {
    // PDF parsing is not supported in browser/FigJam environment
    // The pdf-parse library requires Node.js specific modules
    throw new Error('PDF parsing is not supported in FigJam. Please convert your PDF to DOCX, TXT, or another supported format.');
  }

  /**
   * Parse JSON files
   */
  private async parseJson(file: File): Promise<ParsedDocument> {
    const content = await file.text();
    
    // Validate it's valid JSON
    try {
      const parsed = JSON.parse(content);
      // Convert back to formatted JSON string for better readability
      const formattedContent = JSON.stringify(parsed, null, 2);
      
      return {
        type: 'json',
        content: formattedContent,
        metadata: {
          fileName: file.name,
          fileSize: file.size
        }
      };
    } catch (error) {
      throw new Error(`Invalid JSON file: ${error instanceof Error ? (error as Error).message : 'Invalid JSON format'}`);
    }
  }
  
  /**
   * Validate file size (10MB limit)
   */
  private validateFileSize(file: File): void {
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw new Error(`File size exceeds 10MB limit: ${(file.size / 1024 / 1024).toFixed(2)}MB`);
    }
  }

  /**
   * Get supported file extensions
   */
  getSupportedExtensions(): string[] {
    return ['.docx', '.xlsx', '.xls', '.txt', '.pdf', '.json'];
  }
}
