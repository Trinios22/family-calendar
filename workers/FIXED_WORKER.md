# Fixed Worker Version (Returns JSON)

Replace the Worker code with this version that properly parses XML and returns JSON:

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
      const auth = btoa(`${env.ICLOUD_USERNAME}:${env.ICLOUD_APP_PASSWORD}`);
      
      if (url.pathname === '/calendars') {
        const response = await fetch(env.ICLOUD_BASE_URL, {
          method: 'PROPFIND',
          headers: {
            'Authorization': `Basic ${auth}`,
            'Depth': '1',
            'Content-Type': 'application/xml; charset=utf-8',
          },
          body: `<?xml version="1.0" encoding="utf-8" ?>
                 <d:propfind xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
                   <d:prop>
                     <d:displayname />
                   </d:prop>
                 </d:propfind>`
        });
        
        const xmlText = await response.text();
        
        // Parse XML to extract calendar info
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
        const responses = xmlDoc.getElementsByTagName('response');
        
        const calendars = [];
        for (let i = 0; i < responses.length; i++) {
          const href = responses[i].getElementsByTagName('href')[0]?.textContent;
          const displayName = responses[i].getElementsByTagName('displayname')[0]?.textContent;
          
          if (href && displayName) {
            calendars.push({
              url: href,
              displayName: displayName,
              calendarColor: '#4a9eff'
            });
          }
        }
        
        return new Response(JSON.stringify(calendars), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/health') {
        return new Response(JSON.stringify({ status: 'ok', version: 'fixed' }), {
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

This version properly parses the XML response from iCloud and returns JSON that the frontend expects.
