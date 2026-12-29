
import {
  Bell,
  ClipboardCheck,
  ClipboardList,
  History,
  LayoutDashboard,
  MapPinned,
  PlusCircle,
  Search,
  UserCircle,
} from 'lucide-react'

export const CITIZEN_NAV = [
  { to: '/citizen/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/citizen/complaints/new', label: 'Register Complaint', icon: PlusCircle },
  { to: '/citizen/complaints', label: 'My Complaints', icon: ClipboardList, end: true },
  { to: '/citizen/track', label: 'Track Complaint', icon: Search },
  { to: '/citizen/history', label: 'History', icon: History },
  { to: '/citizen/notifications', label: 'Notifications', icon: Bell },
  { to: '/citizen/profile', label: 'Profile', icon: UserCircle },
]

export const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/complaints', label: 'Complaints', icon: ClipboardList },
  { to: '/admin/human-review/pending', label: 'AI Human Review', icon: ClipboardCheck },
  { to: '/admin/map', label: 'Complaint Map', icon: MapPinned },
]
