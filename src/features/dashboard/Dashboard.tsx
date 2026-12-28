import { useEffect, useState } from 'react'
import { MoonStar, Archive, ArrowUpRight, BookOpen, Check, CircleDollarSign, GraduationCap, Home, Package, ReceiptText, UsersRound, UserRound, PencilLine, WalletCards } from 'lucide-react'
import type { Database, Section, StudentKind } from '../../types'
import { labels } from '../../data/navigation'
import { formatMoney, ethiopianDateParts, ethiopianMonths, formatEthiopianDate, paymentKey } from '../../utils/format'
import { AppButton } from '../../components/common/AppButton'
import { StatCard } from '../shared/RecordParts'

export function Dashboard({ db, setActive, userName }: { db: Database; setActive: (section: Section) => void; userName: string }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const timer = window.setInterval(() => setNow(new Date()), 1000); return () => window.clearInterval(timer) }, [])
  const { year, month } = ethiopianDateParts(now)
  const activeStudents = db.students.filter((student) => student.active !== false)
  const activeTeachers = db.teachers.filter((teacher) => teacher.active !== false)
  const fees = activeStudents.reduce((sum, student) => sum + student.monthlyFee, 0)
  const paid = activeStudents.filter((student) => student.feePayments?.[paymentKey(year, month)]).reduce((sum, student) => sum + student.monthlyFee, 0)
  const inventory = db.properties.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const activities = [
    ...db.students.map((item) => ({ id: `s-${item.id}`, date: item.createdAt, icon: UserRound, title: 'Student registered', detail: `${item.name} · ${labels[item.classification]}`, tone: '' })),
    ...db.teachers.map((item) => ({ id: `t-${item.id}`, date: item.createdAt, icon: UsersRound, title: 'Teacher registered', detail: item.name, tone: 'blue' })),
    ...db.properties.map((item) => ({ id: `p-${item.id}`, date: item.createdAt, icon: Package, title: 'Property added', detail: item.name, tone: 'gold' })),
    ...(db.exams || []).map((item) => ({ id: `e-${item.id}`, date: item.createdAt, icon: PencilLine, title: 'Exam created', detail: item.name, tone: 'blue' })),
  ].filter((item) => item.date).sort((a, b) => new Date(b.date!).getTime() - new Date(a.date!).getTime()).slice(0, 6)
  return <>
    <section className="welcome-strip"><div><div className="dashboard-datetime"><div className="eyebrow">{formatEthiopianDate(now)} · {now.toLocaleDateString('en-ET', { weekday: 'long', timeZone: 'Africa/Addis_Ababa' })}</div><time>{now.toLocaleTimeString('en-ET', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true, timeZone: 'Africa/Addis_Ababa' })} <span>EAT</span></time></div><h2>Assalamu Alaikum, {userName.split(' ')[0]}</h2><p>Here is what is happening at Merkez Darul Qur'an today.</p></div><div className="verse"><MoonStar size={20} /><span>“And say: My Lord, increase me in knowledge.”<small>Qur’an 20:114</small></span></div></section>
    <section className="stats-grid">
      <StatCard title="Total students" value={String(activeStudents.length)} note={`${db.students.length - activeStudents.length} inactive`} icon={GraduationCap} tone="green" />
      <StatCard title="Teaching staff" value={String(activeTeachers.length)} note={`${db.teachers.length - activeTeachers.length} inactive`} icon={UsersRound} tone="gold" />
      <StatCard title={`Monthly fees · ${ethiopianMonths[month]} ${year}`} value={formatMoney(fees)} note={`${formatMoney(paid)} collected this month`} icon={CircleDollarSign} tone="blue" />
      <StatCard title="Property value" value={formatMoney(inventory)} note={`${db.properties.length} recorded items`} icon={Archive} tone="purple" />
    </section>
    <section className="dashboard-grid"><article className="panel"><div className="panel-head"><div><h3>Student distribution</h3><p>Enrolment across all programmes</p></div><AppButton variant="ghost" onClick={() => setActive('university')}>View all <ArrowUpRight size={16} /></AppButton></div><div className="distribution">{(['university', 'boarding', 'daily', 'weekend', 'ladies'] as StudentKind[]).map((kind, index) => { const count = db.students.filter((student) => student.classification === kind).length; const percent = Math.round(count / Math.max(db.students.length, 1) * 100); return <button key={kind} onClick={() => setActive(kind)} className="distribution-row"><span className={`program-symbol symbol-${index + 1}`}>{[GraduationCap, Home, ReceiptText, BookOpen, UsersRound].map((Icon, i) => i === index ? <Icon key={i} size={18} /> : null)}</span><span className="program-name"><strong>{labels[kind]}</strong><small>{count} enrolled</small></span><span className="progress"><i style={{ width: `${percent}%` }} /></span><b>{percent}%</b></button> })}</div></article>
      <article className="panel activity-panel"><div className="panel-head"><div><h3>Recent activity</h3><p>Latest dated records from your database</p></div><AppButton variant="ghost" onClick={() => setActive('fees')}>Fee ledger <ArrowUpRight size={15} /></AppButton></div><div className="timeline">{activities.length ? activities.map((activity) => { const Icon = activity.icon; return <div key={activity.id}><span className={`timeline-icon ${activity.tone}`}><Icon size={15} /></span><p><strong>{activity.title}</strong><span>{activity.detail}</span><small>{formatEthiopianDate(new Date(activity.date!))} · {new Date(activity.date!).toLocaleTimeString('en-ET', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Addis_Ababa' })} EAT</small></p></div> }) : <div className="activity-empty"><Check size={18} /><p><strong>No dated activity yet</strong><span>New student, teacher, and property records will appear here.</span></p></div>}</div></article></section>
  </>
}
