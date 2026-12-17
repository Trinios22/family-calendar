# Deploy iCloud CalDAV Worker to Cloudflare

## Step 1: Create a New Worker (Not Pages!)

1. Go to [dash.cloudflare.com](https://dash.cloudflare.com)
2. Click **Workers & Pages** in the left sidebar
3. Click **Create application** button
4. Click the **Workers** tab (NOT Pages!)
5. Click **Create Worker**
6. Name it: `icloud-caldav-proxy`
7. Click **Deploy**

## Step 2: Edit the Worker Code

1. After creating, click **Edit code**
2. Delete all existing code
3. Copy and paste this entire file:

```typescript
import { createDAVClient } from 'tsdav';

interface Env {
  ICLOUD_USERNAME: string;
  ICLOUD_APP_PASSWORD: string;
  ICLOUD_BASE_URL: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    
    // CORS headers for browser requests
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle preflight requests
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // Create DAV client with iCloud credentials
      const client = await createDAVClient({
        serverUrl: env.ICLOUD_BASE_URL,
        credentials: {
          username: env.ICLOUD_USERNAME,
          password: env.ICLOUD_APP_PASSWORD,
        },
        authMethod: 'Basic',
        defaultAccountType: 'caldav',
      });

      // Route handling
      if (url.pathname === '/calendars') {
        const calendars = await client.fetchCalendars();
        return new Response(JSON.stringify(calendars), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname.startsWith('/events/')) {
        const calendarUrl = url.pathname.replace('/events/', '');
        const decodedUrl = decodeURIComponent(calendarUrl);
        
        // Fetch events from specific calendar
        const events = await client.fetchCalendarObjects({
          calendar: { url: decodedUrl },
          timeRange: {
            start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
            end: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),   // Next 90 days
          },
        });

        return new Response(JSON.stringify(events), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/health') {
        return new Response(JSON.stringify({ status: 'ok' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response('Not found', { status: 404, headers: corsHeaders });

    } catch (error) {
      console.error('Error:', error);
      return new Response(
        JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
  },
};
```

4. Click **Deploy** (top right)

## Step 3: Add Environment Variables

1. Go to your Worker's **Settings** tab
2. Scroll to **Environment variables**
3. Click **Add variable** for each:

   - **Name**: `ICLOUD_USERNAME`
     **Value**: Your iCloud email address
     **Type**: Secret (encrypted)
   
   - **Name**: `ICLOUD_APP_PASSWORD`
     **Value**: Your app-specific password (from appleid.apple.com)
     **Type**: Secret (encrypted)
   
   - **Name**: `ICLOUD_BASE_URL`
     **Value**: `https://caldav.icloud.com`
     **Type**: Text

4. Click **Save** or **Deploy**

## Step 4: Get Your Worker URL

After deployment, you'll see a URL like:
`https://icloud-caldav-proxy.your-subdomain.workers.dev`

Copy this URL.

## Step 5: Update Frontend

1. Go to your Pages project settings
2. Add environment variable:
   - **Name**: `VITE_WORKER_URL`
   - **Value**: Your worker URL from step 4
3. Redeploy the Pages project

Or update `.env` file locally and rebuild:
```
VITE_WORKER_URL=https://icloud-caldav-proxy.your-subdomain.workers.dev
```

## Test It

Visit: `https://your-worker-url.workers.dev/health`

Should return: `{"status":"ok"}`
