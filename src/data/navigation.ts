import { Home, LayoutDashboard, GraduationCap, ReceiptText, BookOpen, UsersRound, UserRound, Package, WalletCards, Settings, ClipboardList } from 'lucide-react'
import type { Section } from '../types'

export const navItems: { id: Section; label: string; icon: typeof Home; group: string }[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, group: 'Workspace' },
  { id: 'boarding', label: 'Boarding', icon: Home, group: 'Students' },
  { id: 'daily', label: 'Daily', icon: ReceiptText, group: 'Students' },
  { id: 'weekend', label: 'Weekend', icon: BookOpen, group: 'Students' },
  { id: 'ladies', label: 'Ladies', icon: UsersRound, group: 'Students' },
  { id: 'university', label: 'University', icon: GraduationCap, group: 'Students' },
  { id: 'teachers', label: 'Teachers', icon: UserRound, group: 'Management' },
  { id: 'property', label: 'Property', icon: Package, group: 'Management' },
  { id: 'exams', label: 'Exams', icon: ClipboardList, group: 'Management' },
  { id: 'fees', label: 'Monthly student fees', icon: WalletCards, group: 'Management' },
  { id: 'admins', label: 'Admin accounts', icon: Settings, group: 'Administration' },
]


export const labels: Record<Section, string> = {
  dashboard: 'Overview',
  university: 'University students',
  boarding: 'Boarding students',
  daily: 'Daily students',
  weekend: 'Weekend students',
  ladies: 'Ladies students',
  teachers: 'Teachers',
  property: 'Property register',
  exams: 'Exam management',
  fees: 'Monthly student fee management',
  admins: 'Admin management',
}

