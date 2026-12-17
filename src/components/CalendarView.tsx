import { format, startOfWeek, endOfWeek, addDays, isSameDay } from 'date-fns';
import type { Calendar, CalendarEvent } from '../lib/icloud';

interface CalendarViewProps {
  events: CalendarEvent[];
  calendars: Calendar[];
  selectedDate: Date;
}

export function CalendarView({ events, calendars, selectedDate }: CalendarViewProps) {
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div className="flex-1 p-6">
      <div className="mb-6">
        <p className="text-sm text-gray-400 mb-2">
          {format(weekStart, 'MMM d')} - {format(weekEnd, 'MMM d')}
        </p>
        <h2 className="text-3xl font-bold">My week</h2>
      </div>

      {/* Week/Month toggle */}
      <div className="flex gap-2 mb-6">
        <button className="pill active">Week</button>
        <button className="pill">Month</button>
      </div>

      {/* Calendar list */}
      {calendars.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-400 mb-2">Your Calendars</h3>
          <div className="flex gap-2 flex-wrap">
            {calendars.map((cal) => (
              <div key={cal.url} className="category-pill flex items-center gap-2">
                <span 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: cal.calendarColor || '#4a9eff' }}
                ></span>
                {cal.displayName}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calendar grid */}
      <div className="glass-card p-4">
        <div className="grid grid-cols-7 gap-2">
          {days.map((day) => (
            <div key={day.toISOString()} className="text-center">
              <div className="text-xs text-gray-400 mb-1">
                {format(day, 'EEE')}
              </div>
              <div className={`text-lg font-semibold mb-2 ${
                isSameDay(day, selectedDate) ? 'text-accent' : ''
              }`}>
                {format(day, 'd')}
              </div>
              
              {/* Events for this day */}
              <div className="space-y-1">
                {events
                  .filter((e) => {
                    const eventDate = new Date(e.dtstart);
                    return isSameDay(eventDate, day);
                  })
                  .map((event) => (
                    <div 
                      key={event.uid} 
                      className="event-chip text-xs cursor-pointer hover:opacity-80"
                      title={`${event.summary}${event.location ? ' - ' + event.location : ''}`}
                    >
                      {event.summary}
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Time slots */}
      <div className="mt-6 space-y-2">
        {Array.from({ length: 10 }, (_, i) => i + 8).map((hour) => (
          <div key={hour} className="flex gap-4 items-start">
            <div className="text-sm text-gray-400 w-16 pt-2">
              {hour}:00
            </div>
            <div className="flex-1 glass-card p-3 min-h-[60px]">
              {/* Events at this hour would go here */}
            </div>
          </div>
        ))}
      </div>

      {/* Event count */}
      {events.length > 0 && (
        <div className="mt-6 text-center text-sm text-gray-400">
          {events.length} event{events.length !== 1 ? 's' : ''} loaded from iCloud
        </div>
      )}
    </div>
  );
}
