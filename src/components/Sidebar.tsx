import { Calendar, CheckSquare, FileText, Users, Target, User } from 'lucide-react'

const navItems = [
  { icon: Calendar, label: 'Today', id: 'today' },
  { icon: Calendar, label: 'My week', id: 'week' },
  { icon: FileText, label: 'Notes', id: 'notes' },
  { icon: Users, label: 'Coaches', id: 'coaches' },
  { icon: CheckSquare, label: 'Edit', id: 'edit' },
  { icon: Target, label: 'Goals', id: 'goals' },
  { icon: User, label: 'Me', id: 'me' },
]

interface SidebarProps {
  activeItem: string
  onItemClick: (id: string) => void
}

export function Sidebar({ activeItem, onItemClick }: SidebarProps) {
  return (
    <aside className="w-64 bg-navy-800 p-6 flex flex-col gap-2">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Yanny</h1>
        <p className="text-sm text-gray-400">Planner</p>
      </div>
      
      <nav className="flex flex-col gap-2">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => onItemClick(item.id)}
              className={`nav-item flex items-center gap-3 px-4 py-3 rounded-xl text-left ${
                activeItem === item.id ? 'active' : ''
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
