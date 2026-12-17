import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { CalendarView } from './components/CalendarView';
import { useICalDAV } from './hooks/useICalDAV';

function App() {
  const [activeNav, setActiveNav] = useState('week');
  const [selectedDate] = useState(new Date());
  const { calendars, events, loading, error } = useICalDAV();

  if (loading) {
    return (
      <div className="flex h-screen bg-navy-900 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
          <p className="text-gray-400">Loading your calendars...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen bg-navy-900 items-center justify-center">
        <div className="glass-card p-8 max-w-md text-center">
          <h2 className="text-xl font-bold mb-4 text-red-400">Connection Error</h2>
          <p className="text-gray-300 mb-4">{error}</p>
          <p className="text-sm text-gray-400">
            Make sure your Cloudflare Worker is deployed and configured with your iCloud credentials.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-navy-900">
      <Sidebar activeItem={activeNav} onItemClick={setActiveNav} />
      
      <main className="flex-1 overflow-auto">
        <CalendarView 
          events={events} 
          calendars={calendars}
          selectedDate={selectedDate} 
        />
      </main>
    </div>
  );
}

export default App;
