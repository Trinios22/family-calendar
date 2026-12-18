import ICAL from 'ical.js';

export interface Calendar {
  url: string;
  displayName: string;
  calendarColor?: string;
}

export interface CalendarEvent {
  uid: string;
  summary: string;
  dtstart: Date;
  dtend: Date;
  location?: string;
  description?: string;
  calendarUrl: string;
  calendarName: string;
  calendarColor: string;
}

const WORKER_URL = import.meta.env.VITE_WORKER_URL || 'https://family-calendars.david-tamsin.workers.dev';

// Color palette for calendars
const CALENDAR_COLORS = [
  '#4a9eff', // blue
  '#ff6b6b', // red
  '#51cf66', // green
  '#ffd43b', // yellow
  '#845ef7', // purple
  '#ff8787', // pink
  '#20c997', // teal
  '#fd7e14', // orange
];

export async function fetchCalendars(): Promise<Calendar[]> {
  try {
    const response = await fetch(`${WORKER_URL}/calendars`);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log('Raw calendar data from worker:', data);
    
    // Ensure we always return an array
    if (!Array.isArray(data)) {
      console.warn('Worker returned non-array data:', data);
      return [];
    }
    
    // Assign colors to calendars
    return data.map((cal: any, index: number) => ({
      ...cal,
      calendarColor: cal.calendarColor || CALENDAR_COLORS[index % CALENDAR_COLORS.length],
    }));
  } catch (error) {
    console.error('Error fetching calendars:', error);
    throw error;
  }
}

export async function fetchEvents(calendarUrl: string, calendarName: string, calendarColor: string): Promise<CalendarEvent[]> {
  try {
    const encodedUrl = encodeURIComponent(calendarUrl);
    
    // Use date range for current week (Dec 14-21, 2026)
    const startDate = '2026-12-14T00:00:00Z';
    const endDate = '2026-12-21T00:00:00Z';
    
    const response = await fetch(`${WORKER_URL}/events/${encodedUrl}?start=${startDate}&end=${endDate}`);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log(`Raw event data for ${calendarName}:`, data.data?.substring(0, 200) + '...');
    
    if (!data.data) {
      return [];
    }
    
    // Parse the XML response to extract calendar-data elements
    const events = parseCalDAVResponse(data.data, calendarUrl, calendarName, calendarColor);
    console.log(`Parsed events for ${calendarName}:`, events.length);
    
    return events;
  } catch (error) {
    console.error(`Error fetching events for ${calendarName}:`, error);
    throw error;
  }
}

function parseCalDAVResponse(xmlData: string, calendarUrl: string, calendarName: string, calendarColor: string): CalendarEvent[] {
  try {
    const events: CalendarEvent[] = [];
    
    // Extract all calendar-data CDATA sections
    const calendarDataRegex = /<calendar-data[^>]*><!\[CDATA\[(.*?)\]\]><\/calendar-data>/gs;
    let match;
    
    while ((match = calendarDataRegex.exec(xmlData)) !== null) {
      const icsData = match[1];
      
      try {
        // Parse ICS data using ical.js
        const jcal = ICAL.parse(icsData);
        const comp = new ICAL.Component(jcal);
        const vevents = comp.getAllSubcomponents('vevent');
        
        vevents.forEach((vevent: any) => {
          const event = new ICAL.Event(vevent);
          
          events.push({
            uid: event.uid,
            summary: event.summary || 'Untitled',
            dtstart: event.startDate.toJSDate(),
            dtend: event.endDate.toJSDate(),
            location: event.location,
            description: event.description,
            calendarUrl,
            calendarName,
            calendarColor,
          });
        });
      } catch (icsError) {
        console.error('Error parsing ICS data:', icsError);
      }
    }
    
    return events;
  } catch (error) {
    console.error('Error parsing CalDAV response:', error);
    return [];
  }
}

export function formatEventTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatEventDate(date: Date): string {
  return date.toLocaleDateString([], { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric' 
  });
}
