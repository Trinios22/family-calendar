# Debug Steps for Cloudflare Setup

## You Have Two Applications:

1. **family-calendars** (plural) = Worker (backend API)
   - URL: https://family-calendars.david-tamsin.workers.dev
   - Purpose: Proxies iCloud CalDAV requests
   
2. **family-calendar** (singular) = Pages (frontend website)
   - URL: https://family-calendar.david-tamsin.workers.dev
   - Purpose: The React app you visit in browser

## What To Check:

### 1. Verify Worker is Working
Visit: https://family-calendars.david-tamsin.workers.dev/health
Should return: {"status":"ok","version":"test"}

### 2. Check Pages Environment Variables
In your Pages project (family-calendar):
- Go to Settings → Environment variables
- Look for VITE_WORKER_URL
- Should be: https://family-calendars.david-tamsin.workers.dev

### 3. Check Browser Console
On https://family-calendar.david-tamsin.workers.dev/:
- Press F12 → Console tab
- Look for errors or logs
- Take screenshot of any red errors

### 4. Verify Frontend Code
The frontend should be calling the Worker URL from .env file:
VITE_WORKER_URL=https://family-calendars.david-tamsin.workers.dev

## Common Issues:

1. **Wrong Worker URL in frontend** - Pages might not have VITE_WORKER_URL set
2. **CORS blocking** - Worker needs to allow requests from Pages domain
3. **Worker not deployed** - Check if Worker code is actually deployed
4. **Environment variables not set** - Both apps need proper config

## Next Steps:

1. Test Worker health endpoint directly
2. Check Pages environment variables
3. Look at browser console errors
4. Verify both apps are using correct URLs
