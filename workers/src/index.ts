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
