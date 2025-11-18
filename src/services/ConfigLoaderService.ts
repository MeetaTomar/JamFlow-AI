/**
 * Config Loader Service - Loads configuration from config.ini
 */

import { QwenConfig } from './QwenAIService';
import { GeminiConfig } from './GeminiAIService';

// @ts-ignore - ini module has no types
import * as ini from 'ini';

// Import config files as text - esbuild will handle this
// @ts-ignore - .ini files will be loaded as text
import configDevText from '../../config/config.dev.ini';
// @ts-ignore
import configProdText from '../../config/config.prod.ini';

// Determine environment: production if published, dev otherwise
const isProduction = typeof figma !== 'undefined' && figma.mode === 'default';
const configText = isProduction ? configProdText : configDevText;

export type AIProvider = 'qwen' | 'gemini';

export interface AppConfig {
  provider: AIProvider;
  qwen?: QwenConfig;
  gemini?: GeminiConfig;
}

export class ConfigLoaderService {
  
  /**
   * Load AI configuration from bundled config.ini
   */
  async loadConfig(): Promise<AppConfig> {
    try {
      const configFile = isProduction ? 'config.prod.ini' : 'config.dev.ini';
      console.log(`ConfigLoader: Parsing ${configFile}...`);
      
      // Parse the bundled config text
      const config = ini.parse(configText);

      // Determine provider
      const provider = (config.api?.provider || 'gemini') as AIProvider;

      const appConfig: AppConfig = { provider };

      // Load Qwen config if available
      if (config.qwen_api?.api_key && config.qwen_api?.endpoint_url) {
        appConfig.qwen = {
          apiKey: config.qwen_api.api_key,
          endpointUrl: config.qwen_api.endpoint_url,
          modelName: config.qwen_api.model_name || 'Qwen/Qwen3-32B',
          maxTokens: parseInt(config.qwen_api.max_tokens) || 4096,
          temperature: parseFloat(config.qwen_api.temperature) || 0.7,
          enableReasoning: config.settings?.enable_reasoning === 'true'
        };
      }

      // Load Gemini config if available
      if (config.gemini_api?.api_key && config.gemini_api?.endpoint_url) {
        appConfig.gemini = {
          apiKey: config.gemini_api.api_key,
          endpointUrl: config.gemini_api.endpoint_url,
          modelName: config.gemini_api.model_name || 'gemini-2.0-flash-exp',
          maxTokens: parseInt(config.gemini_api.max_tokens) || 4096,
          temperature: parseFloat(config.gemini_api.temperature) || 0.7,
          contextLength: parseInt(config.gemini_api.context_length) || 128000
        };
      }

      // Validate that the selected provider has config
      if (provider === 'qwen' && !appConfig.qwen) {
        throw new Error('Qwen provider selected but configuration missing in config.ini');
      }

      if (provider === 'gemini' && !appConfig.gemini) {
        throw new Error('Gemini provider selected but configuration missing in config.ini');
      }

      return appConfig;
    } catch (error) {
      console.error('Error loading config:', error);
      throw new Error(`Failed to load configuration: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Legacy method for backward compatibility
   */
  async loadQwenConfig(): Promise<QwenConfig> {
    const config = await this.loadConfig();
    if (!config.qwen) {
      throw new Error('Qwen configuration not available');
    }
    return config.qwen;
  }

  /**
   * Validate API key format (basic check)
   */
  validateApiKey(apiKey: string): boolean {
    return apiKey.length > 0 && apiKey !== 'YOUR_API_KEY_HERE';
  }
}
