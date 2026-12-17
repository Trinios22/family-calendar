# Simple Test Worker

First, let's test if the Worker is working at all. Use this super simple version:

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

    // Simple health check
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ 
        status: 'ok', 
        version: 'test',
        hasUsername: !!env.ICLOUD_USERNAME,
        hasPassword: !!env.ICLOUD_APP_PASSWORD 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Simple calendars endpoint - just return a test response
    if (url.pathname === '/calendars') {
      const testCalendars = [
        { url: 'test1', displayName: 'Test Calendar 1', calendarColor: '#4a9eff' },
        { url: 'test2', displayName: 'Test Calendar 2', calendarColor: '#ff6b6b' }
      ];
      
      return new Response(JSON.stringify(testCalendars), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response('Not found', { status: 404, headers: corsHeaders });
  },
};
```

This will help us verify:
1. The Worker is running
2. Environment variables are accessible
3. CORS is working
4. The frontend can connect

Once this works, we'll add the real iCloud integration.
