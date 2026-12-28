import { useState } from 'react'
import { Check, CircleDollarSign, Download, PencilLine, ReceiptText, WalletCards, Printer } from 'lucide-react'
import type { Student } from '../../types'
import { formatMoney, ethiopianMonths, ethiopianDateParts, paymentKey } from '../../utils/format'
import { AppButton } from '../../components/common/AppButton'
import { PersonAvatar, StatCard } from '../shared/RecordParts'

export function FeesLedger({ students, onTogglePayment, onAmountChange, onEdit, onExport, onPrint }: { students: Student[]; onTogglePayment: (id: number, key: string) => void; onAmountChange: (id: number, value: number) => void; onEdit: (student: Student) => void; onExport: () => void; onPrint: () => void }) {
  const currentYear = ethiopianDateParts().year
  const [year, setYear] = useState(currentYear)
  const years = Array.from({ length: 12 }, (_, index) => currentYear + 1 - index)
  const months = ethiopianMonths
  const expected = students.reduce((sum, student) => sum + student.monthlyFee * 13, 0)
  const paidMonths = students.reduce((sum, student) => sum + months.filter((_, index) => student.feePayments?.[paymentKey(year, index)]).length, 0)
  const collected = students.reduce((sum, student) => sum + months.filter((_, index) => student.feePayments?.[paymentKey(year, index)]).length * student.monthlyFee, 0)
  const outstanding = Math.max(0, expected - collected)
  return <section className="fees-page">
    <div className="finance-grid">
      <StatCard title={`Expected in ${year} E.C.`} value={formatMoney(expected)} note={`${students.length} student accounts · 13 months`} icon={ReceiptText} tone="gold" />
      <StatCard title={`Collected in ${year} E.C.`} value={formatMoney(collected)} note={`${paidMonths} monthly payments received`} icon={CircleDollarSign} tone="green" />
      <StatCard title="Yearly outstanding" value={formatMoney(outstanding)} note={`${Math.max(0, students.length * 13 - paidMonths)} monthly payments pending`} icon={WalletCards} tone="blue" />
    </div>
    <section className="list-section fee-ledger">
      <div className="list-toolbar"><div><h3>Ethiopian calendar monthly payment sheet</h3><p>Meskerem through Pagume · Select a year and mark each month paid or unpaid.</p></div><div className="year-actions"><label>Academic year<select value={year} onChange={(event) => setYear(Number(event.target.value))}>{years.map((option) => <option key={option} value={option}>{option} E.C.</option>)}</select></label><AppButton variant="secondary" onClick={onPrint}><Printer size={17} /> Print year</AppButton><AppButton variant="secondary" onClick={onExport}><Download size={17} /> Export year</AppButton></div></div>
      <div className="table-wrap year-sheet"><table><thead><tr><th className="sticky-student">Student</th><th>Monthly fee</th>{months.map((month) => <th className="month-heading" key={month}>{month}</th>)}<th>Paid</th><th /></tr></thead><tbody>
        {students.map((student) => {
          const count = months.filter((_, index) => student.feePayments?.[paymentKey(year, index)]).length
          return <tr key={student.id} className={student.active === false ? 'inactive-row' : ''}><td className="sticky-student"><div className="person-cell"><PersonAvatar name={student.name} photo={student.photo} tone={student.tone} /><span><strong>{student.name}</strong><small>{student.classification} · {student.active === false ? 'Inactive' : 'Active'}</small></span></div></td><td><label className="fee-editor"><span>Br</span><input aria-label={`${student.name} monthly fee`} type="number" min="0" value={student.monthlyFee} onChange={(event) => onAmountChange(student.id, Number(event.target.value))} /></label></td>{months.map((month, index) => {
            const key = paymentKey(year, index); const paid = Boolean(student.feePayments?.[key])
            return <td className="month-cell" key={month}><button className={`month-check ${paid ? 'paid' : ''}`} title={`${month} ${year} E.C.: ${paid ? 'Paid' : 'Unpaid'}`} onClick={() => onTogglePayment(student.id, key)}>{paid ? <Check size={14} /> : <span />}</button></td>
          })}<td><div className="year-progress"><strong>{count}/13</strong><span>{formatMoney(count * student.monthlyFee)}</span></div></td><td><AppButton variant="icon" title="Edit full student record" onClick={() => onEdit(student)}><PencilLine size={15} /></AppButton></td></tr>
        })}
      </tbody></table>{students.length === 0 && <div className="empty-state"><strong>No student fee records</strong><span>Register students to see their monthly payments.</span></div>}</div>
    </section>
  </section>
}
