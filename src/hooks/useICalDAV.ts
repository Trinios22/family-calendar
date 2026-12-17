import { useState, useEffect } from 'react';
import type { Calendar, CalendarEvent } from '../lib/icloud';
import { fetchCalendars, fetchEvents } from '../lib/icloud';

export function useICalDAV() {
  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch all calendars
        const cals = await fetchCalendars();
        setCalendars(cals);
        
        // Fetch events from each calendar
        const allEvents: CalendarEvent[] = [];
        for (const cal of cals) {
          try {
            const calEvents = await fetchEvents(cal.url);
            allEvents.push(...calEvents);
          } catch (err) {
            console.error(`Failed to fetch events for ${cal.displayName}:`, err);
          }
        }
        
        setEvents(allEvents);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load calendars');
        console.error('Error loading iCloud data:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  return { calendars, events, loading, error };
}
