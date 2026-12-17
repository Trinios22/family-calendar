import { format, startOfWeek, endOfWeek, addDays, isSameDay } from 'date-fns'

interface CalendarEvent {
  id: string
  title: string
  date: Date
  category?: string
}

interface CalendarViewProps {
  events: CalendarEvent[]
  selectedDate: Date
}

export function CalendarView({ events, selectedDate }: CalendarViewProps) {
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 })
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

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

      {/* Category filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['Work', 'Family', 'Sport', 'Goals'].map((cat) => (
          <button key={cat} className="category-pill">
            {cat}
          </button>
        ))}
      </div>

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
                  .filter((e) => isSameDay(e.date, day))
                  .map((event) => (
                    <div key={event.id} className="event-chip text-xs">
                      {event.title}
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
    </div>
  )
}
