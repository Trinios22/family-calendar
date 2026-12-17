# iCloud CalDAV Proxy Worker

Cloudflare Worker that proxies iCloud CalDAV requests for the Family Calendar app.

## Setup

### 1. Get iCloud App-Specific Password

1. Go to [appleid.apple.com](https://appleid.apple.com)
2. Sign in with your Apple ID
3. Click **Sign-In and Security** → **App-Specific Passwords**
4. Click **Generate an app-specific password**
5. Name it "Family Calendar"
6. Copy the generated password (format: `xxxx-xxxx-xxxx-xxxx`)

### 2. Deploy to Cloudflare Workers

1. Go to [dash.cloudflare.com](https://dash.cloudflare.com)
2. Click **Workers & Pages** → **Create application** → **Workers**
3. Click **Connect to Git** and select this repository
4. Or deploy manually:

```bash
cd workers
npm install
npx wrangler deploy
```

### 3. Configure Environment Variables

In Cloudflare Dashboard → Workers → Your Worker → Settings → Variables:

- `ICLOUD_USERNAME`: Your iCloud email address
- `ICLOUD_APP_PASSWORD`: The app-specific password from step 1
- `ICLOUD_BASE_URL`: `https://caldav.icloud.com` (default)

### 4. Update Frontend

Update `.env` in the main project:

```
VITE_WORKER_URL=https://your-worker-name.your-subdomain.workers.dev
```

## API Endpoints

- `GET /calendars` - List all calendars
- `GET /events/:calendarUrl` - Fetch events from a calendar
- `GET /health` - Health check

## Security Notes

- Credentials are stored as environment variables in Cloudflare (encrypted)
- The worker only exposes read-only calendar data
- CORS is enabled for browser requests
