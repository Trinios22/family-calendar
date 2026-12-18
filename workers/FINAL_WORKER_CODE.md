# Final Worker Code for iCloud CalDAV

Replace your Worker code with this version:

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
      
      // Health check
      if (url.pathname === '/health') {
        return new Response(JSON.stringify({ 
          status: 'ok', 
          version: 'final',
          hasCredentials: !!(env.ICLOUD_USERNAME && env.ICLOUD_APP_PASSWORD)
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Fetch calendars from iCloud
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
        
        if (!response.ok) {
          throw new Error(`iCloud responded with ${response.status}: ${response.statusText}`);
        }
        
        const xmlText = await response.text();
        
        // Simple XML parsing to extract calendar names and URLs
        const calendarRegex = /<d:response>.*?<d:href>(.*?)<\/d:href>.*?<d:displayname>(.*?)<\/d:displayname>.*?<\/d:response>/gs;
        const calendars = [];
        let match;
        
        while ((match = calendarRegex.exec(xmlText)) !== null) {
          calendars.push({
            url: match[1],
            displayName: match[2],
            calendarColor: '#4a9eff'
          });
        }
        
        return new Response(JSON.stringify(calendars), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Fetch events from a specific calendar
      if (url.pathname.startsWith('/events/')) {
        const calendarUrl = decodeURIComponent(url.pathname.replace('/events/', ''));
        
        const response = await fetch(calendarUrl, {
          method: 'REPORT',
          headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/xml; charset=utf-8',
          },
          body: `<?xml version="1.0" encoding="utf-8" ?>
                 <c:calendar-query xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
                   <d:prop>
                     <d:getetag />
                   </d:prop>
                   <c:filter>
                     <c:comp-filter name="VCALENDAR">
                       <c:comp-filter name="VEVENT" />
                     </c:comp-filter>
                   </c:filter>
                 </c:calendar-query>`
        });
        
        if (!response.ok) {
          throw new Error(`iCloud responded with ${response.status}: ${response.statusText}`);
        }
        
        const xmlText = await response.text();
        
        // Return raw XML for now - frontend will parse it
        return new Response(JSON.stringify({ data: xmlText }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response('Not found', { status: 404, headers: corsHeaders });

    } catch (error) {
      console.error('Worker error:', error);
      return new Response(
        JSON.stringify({ 
          error: error.message,
          stack: error.stack 
        }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
  },
};
```

This version:
- Properly handles CORS
- Returns JSON for all endpoints
- Includes better error messages
- Actually talks to iCloud CalDAV
