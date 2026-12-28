import { useMemo, useState, type FormEvent } from 'react'
import { ClipboardList, Plus, Download, Save, Users } from 'lucide-react'
import type { Exam, Student, StudentKind } from '../../types'
import { labels } from '../../data/navigation'
import { AppButton } from '../../components/common/AppButton'
import { Field } from '../../components/common/Field'

const categories: StudentKind[] = ['university', 'boarding', 'daily', 'weekend', 'ladies']

function ExamMarkCell({ exam, student, value, onSave }: { exam: Exam; student: Student; value: string; onSave: (examId: number, student: Student, value: string) => void }) {
  const [draft, setDraft] = useState(value)
  return <td className="exam-mark-cell">
    <input aria-label={`${student.name} - ${exam.name}`} className="exam-value-input" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="—" />
    <button type="button" className="exam-cell-save" title={`Save ${exam.name} for ${student.name}`} onClick={() => onSave(exam.id, student, draft)}><Save size={14} /></button>
  </td>
}

export function Exams({ exams, students, userName, onCreate, onSaveResult, onExportPdf }: {
  exams: Exam[]
  students: Student[]
  userName: string
  onCreate: (name: string, classification: StudentKind) => number
  onSaveResult: (examId: number, student: Student, value: string) => void
  onExportPdf: (title: string) => void
}) {
  const [name, setName] = useState('')
  const [classification, setClassification] = useState<StudentKind>('university')
  const [activeCategory, setActiveCategory] = useState<StudentKind>('university')
  const programmeExams = useMemo(() => exams.filter((exam) => exam.classification === activeCategory), [exams, activeCategory])
  const programmeStudents = useMemo(() => students.filter((student) => student.classification === activeCategory), [students, activeCategory])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) return
    onCreate(cleanName, classification)
    setActiveCategory(classification)
    setName('')
  }

  function getResult(exam: Exam, studentId: number) {
    return exam.results.find((result) => result.studentId === studentId)?.value || ''
  }

  return <section className="exams-page">
    <div className="list-toolbar exams-toolbar">
      <div><h3>Exam register</h3><p>Each exam is a column, just like each month in the monthly-fee sheet.</p></div>
      {programmeExams.length > 0 && <AppButton variant="secondary" onClick={() => onExportPdf(`${labels[activeCategory]} - Exam Results`)}><Download size={17} /> Export programme PDF</AppButton>}
    </div>

    <form className="exam-create panel" onSubmit={submit}>
      <div className="exam-create-title"><span className="exam-icon"><Plus size={18} /></span><div><h3>Create a new exam</h3><p>The exam name will be added as a new table column.</p></div></div>
      <div className="exam-create-fields">
        <Field label="Exam name"><input value={name} onChange={(event) => setName(event.target.value)} required placeholder="e.g. 5 Juz Hifz" /></Field>
        <Field label="Student programme"><select value={classification} onChange={(event) => setClassification(event.target.value as StudentKind)}>{categories.map((category) => <option key={category} value={category}>{labels[category]}</option>)}</select></Field>
        <AppButton type="submit"><Plus size={17} /> Create exam</AppButton>
      </div>
    </form>

    <section className="panel exam-register-panel">
      <div className="panel-head"><div><h3>Student exam sheet</h3><p>{exams.length} exams created across all programmes</p></div><Users size={20} /></div>
      <div className="exam-programme-tabs" role="tablist" aria-label="Student programme">
        {categories.map((category) => <button type="button" role="tab" aria-selected={activeCategory === category} key={category} className={`exam-programme-tab ${activeCategory === category ? 'active' : ''}`} onClick={() => setActiveCategory(category)}>{labels[category]} <span>{exams.filter((exam) => exam.classification === category).length}</span></button>)}
      </div>
      {programmeExams.length === 0 ? <div className="exam-empty"><ClipboardList size={25} /><strong>No exams for {labels[activeCategory]}</strong><span>Create an exam above to add its name as a column in this sheet.</span></div> : <>
        <div className="table-wrap exam-sheet-wrap"><table className="exam-results-table exam-matrix-table"><thead><tr><th className="exam-student-heading">Student name</th>{programmeExams.map((exam) => <th key={exam.id} title={exam.name}>{exam.name}</th>)}</tr></thead><tbody>
          {programmeStudents.map((student) => <tr key={student.id} className={student.active === false ? 'inactive-row' : ''}>
            <td className="exam-student-name"><strong>{student.name}</strong><small>MR-{student.id} · {student.phone}</small></td>
            {programmeExams.map((exam) => <ExamMarkCell key={`${exam.id}-${student.id}`} exam={exam} student={student} value={getResult(exam, student.id)} onSave={onSaveResult} />)}
          </tr>)}
        </tbody></table></div>
        {programmeStudents.length === 0 && <div className="exam-empty">There are no students in this programme yet.</div>}
        <div className="exam-footnote">Enter a mark in the relevant exam column and press the save icon in that cell. {programmeExams.length} exams · {programmeStudents.length} students.</div>
      </>}
      <div className="exam-register-meta">Prepared by {userName}</div>
    </section>
  </section>
}
