import { Download, Eye, PencilLine, Trash2, Printer } from 'lucide-react'
import type { Teacher } from '../../types'
import { formatMoney } from '../../utils/format'
import { AppButton } from '../../components/common/AppButton'
import { PersonAvatar, StatusToggle } from '../shared/RecordParts'

export function TeacherTable({ teachers, onView, onEdit, onExport, onPrint, onToggleStatus, onDelete }: { teachers: Teacher[]; onView: (record: Teacher) => void; onEdit: (record: Teacher) => void; onExport: (record: Teacher) => void; onPrint: (record: Teacher) => void; onToggleStatus: (id: number) => void; onDelete: (id: number) => void }) {
  return <div className="table-wrap"><table><thead><tr><th>Teacher</th><th>Subject</th><th>Contact</th><th>Monthly salary</th><th>Status</th><th>Added by</th><th /></tr></thead><tbody>
    {teachers.map((teacher) => <tr key={teacher.id}><td><div className="person-cell"><PersonAvatar name={teacher.name} photo={teacher.photo} tone={teacher.tone} /><span><strong>{teacher.name}</strong><small>MR-T{teacher.id} · {teacher.age ? `${teacher.age} yrs` : 'Age not provided'}</small></span></div></td><td><strong>{teacher.subject}</strong><small>{teacher.gender}</small></td><td><strong>{teacher.phone}</strong><small>{teacher.address}</small></td><td><strong>{formatMoney(teacher.salary)}</strong><small>Monthly</small></td><td><StatusToggle active={teacher.active} onToggle={() => onToggleStatus(teacher.id)} /></td><td><span className="creator-name">{teacher.createdBy || 'Legacy record'}</span></td><td><div className="row-actions"><AppButton variant="icon" title="View" onClick={() => onView(teacher)}><Eye size={17} /></AppButton><AppButton variant="icon" title="Edit" onClick={() => onEdit(teacher)}><PencilLine size={16} /></AppButton><AppButton variant="icon" title="Export this teacher as PDF" onClick={() => onExport(teacher)}><Download size={16} /></AppButton><AppButton variant="icon" title="Print this teacher" onClick={() => onPrint(teacher)}><Printer size={16} /></AppButton><AppButton variant="icon" title="Delete" onClick={() => onDelete(teacher.id)}><Trash2 size={16} /></AppButton></div></td></tr>)}
  </tbody></table></div>
}
