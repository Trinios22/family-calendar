# Ultra Simple Test Worker

Replace your Worker code with this absolute minimum version:

```javascript
export default {
  async fetch(request, env, ctx) {
    return new Response(JSON.stringify({ 
      message: 'Worker is working!',
      timestamp: new Date().toISOString(),
      path: new URL(request.url).pathname
    }), {
      headers: { 
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json' 
      }
    });
  },
};
```

This will return the same response for ANY URL. If this works, we know the Worker is running. If it doesn't work, there's a deployment issue.

After deploying this, visit:
- https://family-calendars.david-tamsin.workers.dev/
- https://family-calendars.david-tamsin.workers.dev/health
- https://family-calendars.david-tamsin.workers.dev/calendars

All should return the same JSON response.
