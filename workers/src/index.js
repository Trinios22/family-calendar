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
      const davHeaders = {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/xml',
      };

      if (url.pathname === '/health') {
        return new Response(JSON.stringify({
          status: 'ok',
          version: 'cli-deploy-5',
          hasCredentials: !!(env.ICLOUD_USERNAME && env.ICLOUD_APP_PASSWORD),
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Step 1: Get the principal URL for this user
      if (url.pathname === '/calendars') {
        const principalResponse = await fetch('https://caldav.icloud.com/', {
          method: 'PROPFIND',
          headers: { ...davHeaders, 'Depth': '0' },
          body: `<?xml version="1.0" encoding="utf-8" ?>
                 <d:propfind xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
                   <d:prop>
                     <d:current-user-principal />
                   </d:prop>
                 </d:propfind>`,
        });

        if (!principalResponse.ok) {
          throw new Error(`Principal lookup failed: ${principalResponse.status}`);
        }

        const principalXml = await principalResponse.text();
        const principalMatch = principalXml.match(/<current-user-principal[^>]*>[\s\S]*?<href[^>]*>(.*?)<\/href>/);

        if (!principalMatch) {
          throw new Error('Could not find principal URL');
        }

        const principalUrl = `https://caldav.icloud.com${principalMatch[1]}`;

        // Step 2: Get the calendar home set from the principal
        const homeSetResponse = await fetch(principalUrl, {
          method: 'PROPFIND',
          headers: { ...davHeaders, 'Depth': '0' },
          body: `<?xml version="1.0" encoding="utf-8" ?>
                 <d:propfind xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
                   <d:prop>
                     <c:calendar-home-set />
                   </d:prop>
                 </d:propfind>`,
        });

        if (!homeSetResponse.ok) {
          throw new Error(`Calendar home set lookup failed: ${homeSetResponse.status}`);
        }

        const homeSetXml = await homeSetResponse.text();
        const homeSetMatch = homeSetXml.match(/<calendar-home-set[^>]*>[\s\S]*?<href[^>]*>(.*?)<\/href>/);

        if (!homeSetMatch) {
          throw new Error('Could not find calendar home set');
        }

        let homeSetUrl = homeSetMatch[1].trim();

        // Step 3: List all calendars in the home set
        const calendarResponse = await fetch(homeSetUrl, {
          method: 'PROPFIND',
          headers: { ...davHeaders, 'Depth': '1' },
          body: `<?xml version="1.0" encoding="utf-8" ?>
                 <d:propfind xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
                   <d:prop>
                     <d:displayname />
                     <d:resourcetype />
                   </d:prop>
                 </d:propfind>`,
        });

        if (!calendarResponse.ok) {
          throw new Error(`Calendar list failed: ${calendarResponse.status}`);
        }

        const calendarXml = await calendarResponse.text();

        // Parse out only actual calendars (not inbox/outbox/notification)
        const responses = calendarXml.split(/<response[^>]*>/).slice(1);
        const calendars = [];

        for (const block of responses) {
          const hrefMatch = block.match(/<href>(.*?)<\/href>/);
          const nameMatch = block.match(/<displayname[^>]*>(.*?)<\/displayname>/);
          const isCalendar = /<calendar[^/]*\/>/.test(block);

          if (hrefMatch && nameMatch && isCalendar) {
            calendars.push({
              url: hrefMatch[1],
              displayName: nameMatch[1],
              calendarColor: '#4a9eff',
            });
          }
        }

        return new Response(JSON.stringify(calendars), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Fetch events from a specific calendar with date range AND actual event data
      if (url.pathname.startsWith('/events/')) {
        const calendarPath = decodeURIComponent(url.pathname.replace('/events/', ''));
        const calendarUrl = `https://caldav.icloud.com${calendarPath}`;
        
        // Get date range from query params, default to last 30 days and next 90 days
        const startDate = url.searchParams.get('start') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        const endDate = url.searchParams.get('end') || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
        
        // Format dates for CalDAV (YYYYMMDDTHHMMSSZ)
        const startCalDAV = startDate.replace(/[-:]/g, '').split('.')[0] + 'Z';
        const endCalDAV = endDate.replace(/[-:]/g, '').split('.')[0] + 'Z';

        const response = await fetch(calendarUrl, {
          method: 'REPORT',
          headers: { ...davHeaders, 'Depth': '1' },
          body: `<?xml version="1.0" encoding="utf-8" ?>
                 <c:calendar-query xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
                   <d:prop>
                     <d:getetag />
                     <c:calendar-data />
                   </d:prop>
                   <c:filter>
                     <c:comp-filter name="VCALENDAR">
                       <c:comp-filter name="VEVENT">
                         <c:time-range start="${startCalDAV}" end="${endCalDAV}"/>
                       </c:comp-filter>
                     </c:comp-filter>
                   </c:filter>
                 </c:calendar-query>`,
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Event fetch failed: ${response.status} - ${errorText}`);
        }

        const xmlText = await response.text();

        return new Response(JSON.stringify({ data: xmlText }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response('Not found', { status: 404, headers: corsHeaders });

    } catch (error) {
      console.error('Worker error:', error);
      return new Response(
        JSON.stringify({ error: error.message }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }
  },
};
