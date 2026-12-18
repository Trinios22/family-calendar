import { useState } from 'react';
import { format, startOfWeek, endOfWeek, addDays, isSameDay, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import type { Calendar, CalendarEvent } from '../lib/icloud';
import { formatEventTime } from '../lib/icloud';

interface CalendarViewProps {
  events: CalendarEvent[];
  calendars: Calendar[];
  selectedDate: Date;
}

type ViewMode = 'day' | 'week' | 'month';

export function CalendarView({ events, calendars, selectedDate }: CalendarViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [currentDate, setCurrentDate] = useState(selectedDate);

  const navigateDate = (direction: number) => {
    if (viewMode === 'day') {
      setCurrentDate(addDays(currentDate, direction));
    } else if (viewMode === 'week') {
      setCurrentDate(addDays(currentDate, direction * 7));
    } else {
      // Month navigation
      const newDate = new Date(currentDate);
      newDate.setMonth(newDate.getMonth() + direction);
      setCurrentDate(newDate);
    }
  };

  const getEventsForDay = (day: Date) => {
    return events.filter(event => isSameDay(event.dtstart, day));
  };

  const renderDayView = () => {
    const dayEvents = getEventsForDay(currentDate);
    
    return (
      <div className="space-y-4">
        <div className="glass-card p-6">
          <h3 className="text-xl font-bold mb-4">
            {format(currentDate, 'EEEE, MMMM d, yyyy')}
          </h3>
          
          {dayEvents.length === 0 ? (
            <p className="text-gray-400">No events for this day</p>
          ) : (
            <div className="space-y-3">
              {dayEvents.map((event) => (
                <div
                  key={event.uid}
                  className="glass-card p-4 border-l-4"
                  style={{ borderLeftColor: event.calendarColor }}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold">{event.summary}</h4>
                      <p className="text-sm text-gray-400">
                        {formatEventTime(event.dtstart)} - {formatEventTime(event.dtend)}
                      </p>
                      {event.location && (
                        <p className="text-sm text-gray-400 mt-1">📍 {event.location}</p>
                      )}
                    </div>
                    <span
                      className="text-xs px-2 py-1 rounded-full"
                      style={{ 
                        backgroundColor: event.calendarColor + '20',
                        color: event.calendarColor,
                        border: `1px solid ${event.calendarColor}40`
                      }}
                    >
                      {event.calendarName}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

    return (
      <div className="glass-card p-4">
        <div className="grid grid-cols-7 gap-2">
          {days.map((day) => {
            const dayEvents = getEventsForDay(day);
            
            return (
              <div key={day.toISOString()} className="text-center">
                <div className="text-xs text-gray-400 mb-1">
                  {format(day, 'EEE')}
                </div>
                <div className={`text-lg font-semibold mb-2 ${
                  isSameDay(day, currentDate) ? 'text-accent' : ''
                }`}>
                  {format(day, 'd')}
                </div>
                
                {/* Events for this day */}
                <div className="space-y-1">
                  {dayEvents.slice(0, 3).map((event) => (
                    <div
                      key={event.uid}
                      className="text-xs p-1 rounded cursor-pointer hover:opacity-80 truncate"
                      style={{ 
                        backgroundColor: event.calendarColor + '20',
                        color: event.calendarColor,
                        border: `1px solid ${event.calendarColor}40`
                      }}
                      title={`${event.summary} - ${formatEventTime(event.dtstart)}`}
                    >
                      {formatEventTime(event.dtstart)} {event.summary}
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-xs text-gray-400">
                      +{dayEvents.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

    return (
      <div className="glass-card p-4">
        <div className="grid grid-cols-7 gap-1">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
            <div key={day} className="text-center text-xs font-semibold text-gray-400 p-2">
              {day}
            </div>
          ))}
          
          {days.map((day) => {
            const dayEvents = getEventsForDay(day);
            const isToday = isSameDay(day, new Date());
            
            return (
              <div
                key={day.toISOString()}
                className={`min-h-[80px] p-1 border border-gray-700 rounded ${
                  isToday ? 'bg-accent/10 border-accent' : ''
                }`}
              >
                <div className={`text-sm font-semibold mb-1 ${
                  isToday ? 'text-accent' : 'text-gray-300'
                }`}>
                  {format(day, 'd')}
                </div>
                
                {/* Event indicators */}
                <div className="space-y-1">
                  {dayEvents.slice(0, 2).map((event) => (
                    <div
                      key={event.uid}
                      className="text-xs p-1 rounded truncate"
                      style={{ 
                        backgroundColor: event.calendarColor + '20',
                        color: event.calendarColor,
                        border: `1px solid ${event.calendarColor}40`
                      }}
                      title={`${event.summary} - ${formatEventTime(event.dtstart)}`}
                    >
                      {event.summary}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <div className="text-xs text-gray-400">
                      +{dayEvents.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 p-6">
      {/* Header with navigation */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400 mb-2">
            {viewMode === 'day' && format(currentDate, 'EEEE, MMMM d, yyyy')}
            {viewMode === 'week' && `${format(startOfWeek(currentDate, { weekStartsOn: 1 }), 'MMM d')} - ${format(endOfWeek(currentDate, { weekStartsOn: 1 }), 'MMM d')}`}
            {viewMode === 'month' && format(currentDate, 'MMMM yyyy')}
          </p>
          <h2 className="text-3xl font-bold">My calendar</h2>
        </div>
        
        {/* Navigation controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateDate(-1)}
            className="pill px-3 py-2"
          >
            ←
          </button>
          <button
            onClick={() => setCurrentDate(new Date())}
            className="pill px-4 py-2"
          >
            Today
          </button>
          <button
            onClick={() => navigateDate(1)}
            className="pill px-3 py-2"
          >
            →
          </button>
        </div>
      </div>

      {/* View mode toggle */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setViewMode('day')}
          className={`pill ${viewMode === 'day' ? 'active' : ''}`}
        >
          Day
        </button>
        <button
          onClick={() => setViewMode('week')}
          className={`pill ${viewMode === 'week' ? 'active' : ''}`}
        >
          Week
        </button>
        <button
          onClick={() => setViewMode('month')}
          className={`pill ${viewMode === 'month' ? 'active' : ''}`}
        >
          Month
        </button>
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
                  style={{ backgroundColor: cal.calendarColor }}
                ></span>
                {cal.displayName}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calendar views */}
      {viewMode === 'day' && renderDayView()}
      {viewMode === 'week' && renderWeekView()}
      {viewMode === 'month' && renderMonthView()}

      {/* Event count */}
      <div className="mt-6 text-center text-sm text-gray-400">
        {events.length} event{events.length !== 1 ? 's' : ''} loaded from iCloud
      </div>
    </div>
  );
}
