# CORS Issue Report - APISIX Gateway

## Issue Summary
The new APISIX API gateway is blocking requests from the Figma plugin due to missing CORS headers.

**Date Reported:** 2025-11-14  
**Reporter:** UX Design Team  
**Impact:** HIGH - Blocks all Qwen AI functionality in Figma plugin  
**Status:** 🔴 BLOCKED - Requires CAT AI Team action

---

## Error Details

### Console Error
```
Access to fetch at 'https://catai-apisix.ikd.1808.aws.iongroup.net/qwen3-32b/v1/chat/completions' 
from origin 'null' has been blocked by CORS policy: Response to preflight request doesn't pass 
access control check: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

### Network Details
- **Method:** POST
- **Endpoint:** `https://catai-apisix.ikd.1808.aws.iongroup.net/qwen3-32b/v1/chat/completions`
- **Origin:** `null` (Figma plugin sandbox environment)
- **Error Type:** CORS preflight failure
- **HTTP Status:** Failed before reaching server (browser blocked)

---

## Root Cause

The APISIX gateway is not configured to handle **CORS (Cross-Origin Resource Sharing)** requests from browser-based clients like Figma plugins.

### What's Happening

1. **Figma plugin** makes a fetch request to the APISIX gateway
2. **Browser** sends a **preflight OPTIONS request** to check CORS permissions
3. **APISIX gateway** does NOT respond with required CORS headers:
   - Missing: `Access-Control-Allow-Origin`
   - Missing: `Access-Control-Allow-Methods`
   - Missing: `Access-Control-Allow-Headers`
4. **Browser blocks** the actual POST request from being sent

### Why This Matters

Figma plugins run in a **sandboxed browser environment** with strict CORS policies. Unlike server-to-server API calls, browser-based clients require explicit CORS configuration on the API gateway.

---

## Required Fix

The APISIX gateway needs to be configured to respond to OPTIONS preflight requests with appropriate CORS headers.

### Required CORS Headers

The gateway must return these headers for both **OPTIONS** (preflight) and **POST** requests:

```http
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: POST, OPTIONS
Access-Control-Allow-Headers: Authorization, Content-Type
Access-Control-Max-Age: 86400
```

### APISIX Configuration Example

Add a CORS plugin to the route configuration:

```yaml
plugins:
  cors:
    allow_origins: "*"
    allow_methods: "POST,OPTIONS"
    allow_headers: "Authorization,Content-Type"
    max_age: 86400
    allow_credential: false
```

Or if using APISIX Admin API:

```bash
curl http://apisix-admin:9180/apisix/admin/routes/{route-id} -H 'X-API-KEY: xxx' -X PATCH -d '
{
  "plugins": {
    "cors": {
      "allow_origins": "*",
      "allow_methods": "POST,OPTIONS",
      "allow_headers": "Authorization,Content-Type",
      "max_age": 86400
    }
  }
}'
```

### Security Considerations

**Current Recommendation:** Use `Access-Control-Allow-Origin: *`

**Why:**
- Internal network access already controlled by VPN
- API key authentication provides security layer
- Figma plugins run in sandboxed environment (origin = `null`)
- Wildcard is simplest solution for development tools

**Future Enhancement:** If stricter control needed, consider:
- Allowing specific Figma domains: `https://*.figma.com`
- Implementing origin validation in APISIX Lua plugin

---

## Workaround (Current)

**Status:** ✅ IMPLEMENTED

Plugin has been reverted to use **Gemini AI** until CORS is resolved:

```ini
[api]
provider = gemini  # Switched from qwen
```

**Impact:**
- ✅ Plugin remains functional
- ⚠️ Using Google's public API instead of internal Qwen
- ⚠️ May have different response quality/speed
- ⚠️ Subject to Google's rate limits

---

## Testing the Fix

Once CAT AI team updates the APISIX configuration:

### 1. Verify CORS Headers
```bash
curl -X OPTIONS https://catai-apisix.ikd.1808.aws.iongroup.net/qwen3-32b/v1/chat/completions \
  -H "Origin: null" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Authorization, Content-Type" \
  -v
```

**Expected Response:**
```http
HTTP/2 200
access-control-allow-origin: *
access-control-allow-methods: POST,OPTIONS
access-control-allow-headers: Authorization,Content-Type
access-control-max-age: 86400
```

### 2. Test in Figma Plugin

1. Switch config to Qwen:
   ```ini
   [api]
   provider = qwen
   ```

2. Rebuild plugin:
   ```bash
   npm run build
   ```

3. Reload plugin in Figma

4. Upload a test document

5. Verify successful AI analysis (no CORS errors in console)

---

## Contact Information

### Issue Reporter
- **Team:** UX Design Team - ION Trading
- **Component:** Figma JSON Diagram Builder Plugin
- **Repository:** `figma_json_diagrams`

### Action Required From
- **Team:** CAT AI Infrastructure Team
- **Component:** APISIX API Gateway
- **Repository:** https://git.iontrading.com/cat-ai/ai-shared-resources

### Related Documentation
- Migration Doc: `docs/QWEN_API_MIGRATION.md`
- Original Announcement: "New API gateway replaces Amazon API Gateway"
- Endpoint: `https://catai-apisix.ikd.1808.aws.iongroup.net/qwen3-32b`

---

## Timeline

| Date | Event |
|------|-------|
| 2025-11-14 12:30 | Migrated config to new APISIX gateway |
| 2025-11-14 12:36 | Discovered CORS blocking issue |
| 2025-11-14 12:37 | Reverted to Gemini as workaround |
| 2025-11-14 12:40 | Created issue report for CAT AI team |
| **TBD** | **CAT AI team implements CORS fix** |
| **TBD** | **Re-test and switch back to Qwen** |

---

## Additional Notes

### Why Old AWS Gateway Worked

The previous AWS API Gateway endpoint likely had CORS configured:
```
https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b
```

AWS API Gateway has built-in CORS configuration options that were probably enabled.

### APISIX CORS Plugin Documentation

- Official Docs: https://apisix.apache.org/docs/apisix/plugins/cors/
- GitHub: https://github.com/apache/apisix/blob/master/docs/en/latest/plugins/cors.md

---

## Priority

**HIGH** - This blocks a key feature of the Figma plugin for internal UX team workflows.

**Recommendation:** Implement CORS headers ASAP to unblock development team.
