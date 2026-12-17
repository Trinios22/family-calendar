# Simple Worker Version (No Dependencies)

If the tsdav version doesn't work, use this simpler version that makes direct HTTP requests to iCloud:

```javascript
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // Create basic auth header
      const auth = btoa(`${env.ICLOUD_USERNAME}:${env.ICLOUD_APP_PASSWORD}`);
      
      // Route handling
      if (url.pathname === '/calendars') {
        // Fetch calendar list from iCloud CalDAV
        const response = await fetch(env.ICLOUD_BASE_URL, {
          method: 'PROPFIND',
          headers: {
            'Authorization': `Basic ${auth}`,
            'Depth': '1',
            'Content-Type': 'application/xml',
          },
          body: `<?xml version="1.0" encoding="utf-8" ?>
                 <d:propfind xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
                   <d:prop>
                     <d:displayname />
                     <c:calendar-description />
                     <c:calendar-timezone />
                   </d:prop>
                 </d:propfind>`
        });
        
        const text = await response.text();
        // Parse XML response and return JSON
        return new Response(text, {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/health') {
        return new Response(JSON.stringify({ status: 'ok', version: 'simple' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response('Not found', { status: 404, headers: corsHeaders });

    } catch (error) {
      console.error('Error:', error);
      return new Response(
        JSON.stringify({ error: error.message }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
  },
};
```

This version makes direct HTTP requests without the tsdav library.
