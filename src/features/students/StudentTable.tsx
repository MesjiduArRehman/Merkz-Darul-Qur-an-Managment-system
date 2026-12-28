import { Download, Eye, PencilLine, Search, Trash2, Printer } from 'lucide-react'
import type { Student } from '../../types'
import { formatMoney } from '../../utils/format'
import { AppButton } from '../../components/common/AppButton'
import { PersonAvatar, StatusToggle } from '../shared/RecordParts'

export function StudentTable({ students, onView, onEdit, onExport, onPrint, onToggleStatus, onDelete }: { students: Student[]; onView: (record: Student) => void; onEdit: (record: Student) => void; onExport: (record: Student) => void; onPrint: (record: Student) => void; onToggleStatus: (id: number) => void; onDelete: (id: number) => void }) {
  const guardianCategory = students[0] ? ['boarding', 'daily', 'weekend'].includes(students[0].classification) : false
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Student</th>
            <th>{guardianCategory ? 'Guardian contact' : 'Contact'}</th>
            <th>{guardianCategory ? 'Guardian' : 'Category'}</th>
            <th>Added by</th>
            <th>Monthly fee</th>
            <th>Status</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {students.map((student) =>
            <tr key={student.id}>
              <td>
                <div className="person-cell">
                  <PersonAvatar name={student.name} photo={student.photo} tone={student.tone} />
                  <span>
                    <strong>{student.name}</strong>
                    <small>MR-{student.id} · {student.age} yrs</small>
                  </span>
                </div>
              </td>
              <td>
                <strong>{guardianCategory ? (student.guardianPhone || '—') : (student.phone || '—')}</strong>
                <small>{guardianCategory ? (student.guardianAddress || '—') : (student.address || '—')}</small>
              </td>
              <td>
                <strong>{guardianCategory ? (student.guardian || '—') : student.classification}</strong>
                <small>{guardianCategory ? (student.guardianRelationship || 'Guardian details not provided') : (student.department || student.educationLevel || '—')}</small>
              </td>
              <td>
                <span className="creator-name">{student.createdBy || 'Legacy record'}</span>
              </td>
              <td>
                <strong>{formatMoney(student.monthlyFee)}</strong>
                <small>Reg. {formatMoney(student.registrationFee)}</small>
              </td>
              <td>
                <StatusToggle active={student.active} onToggle={() => onToggleStatus(student.id)} />
              </td>
              <td>
                <div className="row-actions">
                  <AppButton variant="icon" title="View record" onClick={() => onView(student)}><Eye size={17} /></AppButton>
                  <AppButton variant="icon" title="Edit record" onClick={() => onEdit(student)}><PencilLine size={16} /></AppButton>
                  <AppButton variant="icon" title="Export this student as PDF" onClick={() => onExport(student)}><Download size={16} /></AppButton>
                  <AppButton variant="icon" title="Print this student" onClick={() => onPrint(student)}><Printer size={16} /></AppButton>
                  <AppButton variant="icon" title="Delete record" onClick={() => onDelete(student.id)}><Trash2 size={16} /></AppButton>
                </div>
              </td>
            </tr>)}
        </tbody>
      </table>
      {students.length === 0 && (
        <div className="empty-state">
          <Search size={26} />
          <strong>No students found</strong>
          <span>Try a different search term.</span>
        </div>
      )}
    </div>
  )
}
