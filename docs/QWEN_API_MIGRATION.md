# Qwen API Migration - New APISIX Gateway

## Overview
The Figma JSON Diagram Builder has been updated to use the new ION CAT AI APISIX API Gateway, replacing the previous AWS API Gateway.

## Changes Made

### 1. Endpoint URL Update
**Old Endpoint:**
```
https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b
```

**New Endpoint:**
```
https://catai-apisix.ikd.1808.aws.iongroup.net/qwen3-32b/v1/chat/completions
```

### 2. Configuration File
Updated `config/config.ini` with:
- New APISIX gateway endpoint
- OpenAI-compatible path: `/v1/chat/completions`
- Updated comments to reflect new infrastructure
- Model name simplified from `Qwen/Qwen3-32B` to `Qwen3-32B`

### 3. Authentication
No changes needed - continues to use:
```
Authorization: Bearer <api_key>
```
The existing API key (`crCiP6UYWV3vKzip8KpjE7J0ptSnBrZR3nyqlQnk`) remains valid.

## Available Models

The new gateway supports multiple Qwen models:

| Model | Endpoint |
|-------|----------|
| **Qwen3-32B** | `https://catai-apisix.ikd.1808.aws.iongroup.net/qwen3-32b` |
| Qwen3-30B-A3B | `https://catai-apisix.ikd.1808.aws.iongroup.net/qwen3-30b-a3b` |
| Qwen3-Embedding-4B | `https://catai-apisix.ikd.1808.aws.iongroup.net/qwen3-embedding-4b` |

*Currently using: Qwen3-32B*

## TLS Requirements

The new gateway requires ION root certificate authority for TLS connections.

**CA Certificate Location:**
```
https://git.iontrading.com/cat-ai/ai-shared-resources/-/tree/main/tls
```

**Note:** Figma plugins run in the browser context and automatically use the system's certificate store, so no manual certificate installation is needed for plugin users.

## API Compatibility

The new gateway is **fully compatible** with OpenAI standard endpoints:
- ✅ `/v1/chat/completions` - Chat completion (currently used)
- ✅ `/v1/embeddings` - Text embeddings (available for future use)

The existing `QwenAIService` implementation requires **no code changes** - it already uses OpenAI-compatible request/response format.

## Testing Checklist

After deploying this update, test the following:

- [ ] Connect to ION VPN
- [ ] Load the Figma plugin
- [ ] Upload a document with UX flows
- [ ] Verify AI analysis completes successfully
- [ ] Check that diagram generation works
- [ ] Test both Qwen and Gemini providers (switch in `config.ini`)

## Rollback Plan

If issues arise with the new gateway, rollback by reverting the endpoint URL in `config/config.ini`:

```ini
endpoint_url = https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b
model_name = Qwen/Qwen3-32B
```

Then rebuild:
```bash
npm run build
```

## Support

**Gateway Issues:**
- Contact: CAT AI Team
- GitLab: https://git.iontrading.com/cat-ai/ai-shared-resources

**Plugin Issues:**
- Contact: UX Design Team
- Repository: figma_json_diagrams

## Migration Date
**Completed:** 2025-11-14

## Status
✅ **Active** - New APISIX gateway is now the default endpoint
