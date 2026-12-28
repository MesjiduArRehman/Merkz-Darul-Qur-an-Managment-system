import { ArrowUpRight, ArrowDownRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { initials } from '../../utils/format'

export function PersonAvatar({ name, photo, tone }: { name: string; photo?: string; tone: string }) {
  return photo ? <img className="avatar photo-avatar" src={photo} alt={name} /> : <span className={`avatar ${tone}`}>{initials(name)}</span>
}


export function StatusToggle({ active, onToggle }: { active?: boolean; onToggle: () => void }) {
  const enabled = active !== false
  return <button className={`status-toggle ${enabled ? 'active' : 'inactive'}`} onClick={onToggle} title={`Set ${enabled ? 'inactive' : 'active'}`}><span /><strong>{enabled ? 'Active' : 'Inactive'}</strong></button>
}


export function StatCard({ title, value, note, icon: Icon, tone, direction = 'up' }: { title: string; value: string; note: string; icon: LucideIcon; tone: string; direction?: 'up' | 'down' }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={21} /></div><div className="stat-copy"><span>{title}</span><strong>{value}</strong><small className={direction}>{direction === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{note}</small></div></article>
}
