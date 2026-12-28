import { MoonStar, LogOut } from 'lucide-react'
import type { Section, User } from '../../types'
import { navItems } from '../../data/navigation'
import { initials } from '../../utils/format'
import { AppButton } from '../common/AppButton'

export function Sidebar({ active, setActive, user, role, mobileOpen, onLogout }: { active: Section; setActive: (section: Section) => void; user: string; role: User['role']; mobileOpen: boolean; onLogout: () => void }) {
  const groups = ['Workspace', 'Students', 'Management', 'Administration']
  return (
    <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><img src={`${import.meta.env.BASE_URL}MR_Logo_2.png`} alt='logo' /></div><span><strong>Mesjid</strong><small>Ar-Rehman</small></span></div>
      <nav>
        {groups.map((group) => <div className="nav-group" key={group}><div className="nav-label">{group}</div>
          {navItems.filter((item) => item.group === group && (item.id !== 'admins' || role === 'superadmin')).map((item) => {
            const Icon = item.icon
            return <button key={item.id} className={`nav-item ${active === item.id ? 'active' : ''}`} onClick={() => setActive(item.id)}><Icon size={18} /><span>{item.label}</span>{active === item.id && <span className="nav-dot" />}</button>
          })}
        </div>)}
      </nav>
      <div className="sidebar-footer">
        <div className="admin-avatar">{initials(user)}</div>
        <div><strong>{user}</strong><small>{role === 'superadmin' ? 'Super administrator' : 'Administrator'}</small></div>
        <AppButton variant="icon" aria-label="Log out" onClick={onLogout}><LogOut size={17} /></AppButton>
      </div>
    </aside>
  )
}
