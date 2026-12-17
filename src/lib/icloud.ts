export interface Calendar {
  url: string;
  displayName: string;
  calendarColor?: string;
  components?: string[];
}

export interface CalendarEvent {
  uid: string;
  summary: string;
  dtstart: string;
  dtend: string;
  location?: string;
  description?: string;
  calendarUrl: string;
  calendarName: string;
}

const WORKER_URL = import.meta.env.VITE_WORKER_URL || 'https://family-calendars.david-tamsin.workers.dev';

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
    
    return data;
  } catch (error) {
    console.error('Error fetching calendars:', error);
    throw error;
  }
}

export async function fetchEvents(calendarUrl: string): Promise<CalendarEvent[]> {
  try {
    const encodedUrl = encodeURIComponent(calendarUrl);
    const response = await fetch(`${WORKER_URL}/events/${encodedUrl}`);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log('Raw event data from worker:', data);
    
    // Ensure we always return an array
    if (!Array.isArray(data)) {
      console.warn('Worker returned non-array event data:', data);
      return [];
    }
    
    // Parse ICS data into structured events
    return data.map((raw: any) => parseICalEvent(raw, calendarUrl));
  } catch (error) {
    console.error(`Error fetching events for ${calendarUrl}:`, error);
    throw error;
  }
}

function parseICalEvent(raw: any, calendarUrl: string): CalendarEvent {
  // Simple ICS parsing - in production you'd use a proper library like ical.js
  const data = raw.data || '';
  
  const summary = extractField(data, 'SUMMARY') || 'Untitled';
  const dtstart = extractField(data, 'DTSTART') || '';
  const dtend = extractField(data, 'DTEND') || '';
  const location = extractField(data, 'LOCATION') || undefined;
  const description = extractField(data, 'DESCRIPTION') || undefined;
  const uid = extractField(data, 'UID') || Math.random().toString(36);
  
  return {
    uid,
    summary,
    dtstart,
    dtend,
    location,
    description,
    calendarUrl,
    calendarName: raw.displayName || 'Calendar',
  };
}

function extractField(icsData: string, field: string): string | null {
  const regex = new RegExp(`^${field}[^:]*:(.*)$`, 'm');
  const match = icsData.match(regex);
  return match ? match[1].trim() : null;
}

export function formatEventTime(dateString: string): string {
  if (!dateString) return '';
  
  // Handle ICS date formats like "20241217T140000Z" or "20241217"
  const clean = dateString.replace(/[TZ]/g, '');
  
  if (clean.length === 8) {
    // All-day event
    return 'All day';
  }
  
  if (clean.length >= 13) {
    // Timed event - extract time portion
    const hour = clean.slice(9, 11);
    const minute = clean.slice(11, 13);
    
    return `${hour}:${minute}`;
  }
  
  return dateString;
}
