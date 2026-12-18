# Test iCloud Credentials

## Step 1: Check Health Endpoint

Visit: https://family-calendars.david-tamsin.workers.dev/health

Should return something like:
```json
{
  "status": "ok",
  "version": "final",
  "hasCredentials": true
}
```

If `hasCredentials` is `false`, your environment variables aren't set correctly.

## Step 2: Verify iCloud App-Specific Password

1. Go to https://appleid.apple.com
2. Sign in with your Apple ID (AudexDavid@telenet.be)
3. Click "Sign-In and Security" → "App-Specific Passwords"
4. Check if you have a password for "Family Calendar"
5. If not, generate a new one

## Step 3: Test Credentials Manually

You can test your iCloud credentials using curl or Postman:

```bash
curl -X PROPFIND https://caldav.icloud.com \
  -H "Authorization: Basic $(echo -n 'AudexDavid@telenet.be:YOUR_APP_PASSWORD' | base64)" \
  -H "Depth: 1" \
  -H "Content-Type: application/xml; charset=utf-8" \
  -d '<?xml version="1.0" encoding="utf-8" ?>
      <d:propfind xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
        <d:prop>
          <d:displayname />
        </d:prop>
      </d:propfind>'
```

Replace `YOUR_APP_PASSWORD` with your actual app-specific password.

## Common Issues:

1. **Wrong password** - Make sure you're using the app-specific password, not your main Apple ID password
2. **Expired password** - App-specific passwords can expire, generate a new one
3. **2FA not enabled** - Some iCloud features require 2FA to be enabled
4. **Wrong email** - Make sure it's the exact email associated with your Apple ID

## Next Steps:

1. Check health endpoint
2. Verify credentials in Worker environment variables
3. Test credentials manually if needed
4. Check Worker logs for specific error messages
