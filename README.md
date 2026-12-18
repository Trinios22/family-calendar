# Family Calendar App

A modern family calendar web app with iCloud sync, built with React + TypeScript + Tailwind CSS.

## Features

- 📅 Week/Month calendar views
- 👨‍👩‍👧‍👦 Family calendar sharing
- 🔄 iCloud CalDAV sync (coming soon)
- 🎨 Modern glassmorphism UI matching Yanny Planner design

## Tech Stack

- **Frontend**: React 19 + TypeScript
- **Styling**: Tailwind CSS 4
- **Build Tool**: Vite
- **Calendar Logic**: date-fns
- **Icons**: Lucide React

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Deployment

### Deploy to Cloudflare Pages

1. Push this repository to GitHub
2. Connect your GitHub account to Cloudflare Pages
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Deploy!

### Environment Variables

For iCloud sync (future), you'll need:
- `ICLOUD_USERNAME`: Your iCloud email
- `ICLOUD_APP_PASSWORD`: App-specific password (not your main password)

## Project Structure

```
src/
├── components/
│   ├── Sidebar.tsx      # Navigation sidebar
│   └── CalendarView.tsx # Main calendar component
├── lib/                 # Utility functions (for iCloud sync)
├── App.tsx              # Main app component
├── main.tsx             # Entry point
└── index.css            # Tailwind + custom styles
```

## Next Steps

- [ ] Implement iCloud CalDAV connection via Cloudflare Workers
- [ ] Add family member management
- [ ] Event creation/editing
- [ ] Push notifications for reminders
- [ ] Mobile responsive improvements
# Family Calendar App - Updated 12/18/2026 10:13:11
