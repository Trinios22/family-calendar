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
        
        console.log('Fetching calendars...');
        // Fetch all calendars
        const cals = await fetchCalendars();
        console.log('Calendars fetched:', cals);
        setCalendars(Array.isArray(cals) ? cals : []);
        
        // Fetch events from each calendar
        const allEvents: CalendarEvent[] = [];
        if (Array.isArray(cals)) {
          for (const cal of cals) {
            try {
              console.log(`Fetching events for ${cal.displayName}...`);
              const calEvents = await fetchEvents(cal.url, cal.displayName, cal.calendarColor || '#4a9eff');
              console.log(`Events fetched for ${cal.displayName}:`, calEvents.length);
              if (Array.isArray(calEvents)) {
                allEvents.push(...calEvents);
              }
            } catch (err) {
              console.error(`Failed to fetch events for ${cal.displayName}:`, err);
            }
          }
        }
        
        console.log('All events:', allEvents.length);
        setEvents(allEvents);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to load calendars';
        setError(errorMsg);
        console.error('Error loading iCloud data:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  return { calendars, events, loading, error };
}
