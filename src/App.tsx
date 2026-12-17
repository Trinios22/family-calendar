import { useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { CalendarView } from './components/CalendarView'

function App() {
  const [activeNav, setActiveNav] = useState('week')
  const [selectedDate] = useState(new Date())

  // Mock events - will be replaced with iCloud sync
  const mockEvents = [
    { id: '1', title: 'dentist Tue 4pm', date: new Date(), category: 'Health' },
    { id: '2', title: 'team call tomorrow 11:30-12', date: addDays(new Date(), 1), category: 'Work' },
    { id: '3', title: 'yoga Friday', date: addDays(new Date(), 4), category: 'Sport' },
  ]

  return (
    <div className="flex h-screen bg-navy-900">
      <Sidebar activeItem={activeNav} onItemClick={setActiveNav} />
      
      <main className="flex-1 overflow-auto">
        <CalendarView events={mockEvents} selectedDate={selectedDate} />
      </main>
    </div>
  )
}

// Helper function for mock data
function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export default App
