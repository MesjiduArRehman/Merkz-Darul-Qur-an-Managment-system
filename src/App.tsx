import { useEffect, useMemo, useState } from 'react'
import { Archive, Check, Download, KeyRound, Menu, MoonStar, Plus, Search, ShieldCheck, Printer } from 'lucide-react'
import type { Database, RecordKind, Section, Student, StudentKind, Teacher, Property, User, Exam } from './types'
import { seed } from './data/seed'
import { labels } from './data/navigation'
import { initials, paymentKey, ethiopianDateParts, formatEthiopianDate } from './utils/format'
import { AppButton } from './components/common/AppButton'
import { Login } from './components/auth/Login'
import { Sidebar } from './components/layout/Sidebar'
import { Dashboard } from './features/dashboard/Dashboard'
import { StudentTable } from './features/students/StudentTable'
import { TeacherTable } from './features/teachers/TeacherTable'
import { PropertyTable } from './features/property/PropertyTable'
import { FeesLedger } from './features/fees/FeesLedger'
import { AdminManagement } from './features/admins/AdminManagement'
import { AddModal } from './features/modals/AddModal'
import { DetailModal } from './features/modals/DetailModal'
import { ChangePasswordModal } from './features/modals/ChangePasswordModal'
import { ConfirmDeleteModal } from './features/modals/ConfirmDeleteModal'
import { Exams } from './features/exams/Exams'

/**
 * Root application component for the Mesjid registry and management app.
 * Coordinates authentication, local/desktop persistence, navigation, search,
 * record CRUD operations, backups/restores, and printing/PDF export.
 */
export default function App() {
  // Core database and UI state
  const [db, setDb] = useState<Database>(seed)
  const [ready, setReady] = useState(false)
  const [session, setSession] = useState<string | null>(() => sessionStorage.getItem('mesjid-session'))
  const [active, setActive] = useState<Section>('dashboard')
  const [query, setQuery] = useState('')
  const [yearFilter, setYearFilter] = useState(() => ethiopianDateParts().year)

  // Modal, selection, and notification state
  const [modal, setModal] = useState<RecordKind | null>(null)
  const [editing, setEditing] = useState<Student | Teacher | Property | null>(null)
  const [viewing, setViewing] = useState<Student | Teacher | Property | null>(null)
  const [passwordModal, setPasswordModal] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{ kind: 'student' | 'teacher' | 'property'; id: number } | { kind: 'admin'; username: string } | null>(null)
  const [mobileNav, setMobileNav] = useState(false)
  const [notice, setNotice] = useState('')

  // Resolve the currently signed-in user from the loaded user list
  const currentUser = db.users.find((user) => user.username === session || user.name === session)

  // Load persisted data on mount and normalize legacy fields/defaults
  useEffect(() => {
    async function load() {
      const saved = window.desktop
        ? await window.desktop.loadDatabase()
        : JSON.parse(localStorage.getItem('mesjid-database') || 'null')

      if (saved) {
        setDb({
          ...saved,
          users: (saved.users || seed.users).map((user: User, index: number) => ({
            ...user,
            role: user.role || (index === 0 ? 'superadmin' : 'admin'),
          })),
          students: (saved.students || []).map((student: Student) => {
            const ethNow = ethiopianDateParts()
            const currentKey = paymentKey(ethNow.year, ethNow.month)
            return {
              ...student,
              year: student.year || ethNow.year,
              active: student.active ?? true,
              createdBy: student.createdBy || 'Legacy record',
              registrationPaid: student.registrationPaid || false,
              feePayments: student.feePayments || (student.monthlyPaid ? { [currentKey]: true } : {}),
            }
          }),
          teachers: (saved.teachers || []).map((teacher: Teacher) => ({
            ...teacher,
            active: teacher.active ?? true,
            createdBy: teacher.createdBy || 'Legacy record',
          })),
          properties: (saved.properties || []).map((property: Property) => ({
            ...property,
            active: property.active ?? true,
            createdBy: property.createdBy || 'Legacy record',
          })),
          exams: (saved.exams || []).map((exam: Exam) => ({
            ...exam,
            results: exam.results || [],
          })),
        })
      }

      setReady(true)
    }
    load()
  }, [])

  // Persist database changes after initial load completes
  useEffect(() => {
    if (!ready) return
    if (window.desktop) {
      window.desktop.saveDatabase(db).catch((error) => {
        window.alert(`Could not save the local database. Please make a backup and check disk permissions.\n\n${error instanceof Error ? error.message : 'Unknown save error'}`)
      })
    } else {
      localStorage.setItem('mesjid-database', JSON.stringify(db))
    }
  }, [db, ready])

  // Clear session if the active user no longer exists in the database
  useEffect(() => {
    if (ready && session && !db.users.some((user) => user.username === session || user.name === session)) {
      sessionStorage.removeItem('mesjid-session')
      setSession(null)
    }
  }, [db.users, ready, session])

  // Derive target record kind, default student classification, and filtered lists
  const kind: RecordKind = active === 'teachers' ? 'teacher' : active === 'property' ? 'property' : 'student'
  const classification = (['university', 'boarding', 'daily', 'weekend', 'ladies'].includes(active) ? active : 'university') as StudentKind
  const filteredStudents = useMemo(
    () => db.students.filter((student) => student.classification === active && Number(student.year || ethiopianDateParts().year) === yearFilter && `${student.name} ${student.phone}`.toLowerCase().includes(query.toLowerCase())),
    [db.students, active, query, yearFilter]
  )
  const filteredTeachers = db.teachers.filter((teacher) => `${teacher.name} ${teacher.subject} ${teacher.phone}`.toLowerCase().includes(query.toLowerCase()))
  const filteredProperties = db.properties.filter((item) => `${item.name} ${item.description}`.toLowerCase().includes(query.toLowerCase()))

  // Authenticate a user and persist the session identifier
  function login(username: string, password: string) {
    const user = db.users.find((item) => item.username === username && item.password === password)
    if (!user) return false
    setSession(user.username)
    sessionStorage.setItem('mesjid-session', user.username)
    return true
  }

  // Create or update a student, teacher, or property record from form data
  async function saveRecord(data: Record<string, FormDataEntryValue>) {
    const id = editing?.id || Date.now()
    const photoFile = data.photo instanceof File ? data.photo : null
    const documentFile = data.scannedDocument instanceof File ? data.scannedDocument : null

    // Convert an uploaded image file into a base64 data URL
    const readImage = (file: File) => new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error || new Error('Could not read image file'))
      reader.readAsDataURL(file)
    })

    const photo = photoFile && photoFile.size > 0
      ? await readImage(photoFile)
      : ('photo' in (editing || {}) ? (editing as Student | Teacher).photo : undefined)
    const scannedDocument = documentFile && documentFile.size > 0 ? await readImage(documentFile) : ('scannedDocument' in (editing || {}) ? (editing as Student | Teacher).scannedDocument : undefined)
    const scannedDocumentName = documentFile && documentFile.size > 0 ? documentFile.name : ('scannedDocumentName' in (editing || {}) ? (editing as Student | Teacher).scannedDocumentName : undefined)
    const emergencyResponders = [1,2,3].map((n) => ({ name: String(data[`emergencyName${n}`] || ''), relationship: String(data[`emergencyRelationship${n}`] || ''), phone: String(data[`emergencyPhone${n}`] || '') })).filter((r) => r.name || r.relationship || r.phone)

    if (modal === 'student') {
      const previous = editing as Student | null
      const studentClassification = String(data.classification) as StudentKind
      const guardianPhotoFile = data.guardianPhoto instanceof File ? data.guardianPhoto : null
      const guardianPhoto = guardianPhotoFile && guardianPhotoFile.size > 0
        ? await readImage(guardianPhotoFile)
        : previous?.guardianPhoto

      const record: Student = {
        id,
        name: String(data.name),
        age: Number(data.age),
        gender: String(data.gender),
        address: ['university', 'ladies'].includes(studentClassification) ? String(data.address || '') : '',
        phone: ['university', 'ladies'].includes(studentClassification) ? String(data.phone || '') : '',
        registrationFee: ['university', 'ladies'].includes(studentClassification) ? 0 : Number(data.registrationFee || 0),
        monthlyFee: ['university', 'ladies'].includes(studentClassification) ? 0 : Number(data.monthlyFee || 0),
        year: Number(data.year) || ethiopianDateParts().year,
        className: String(data.className || ''),
        department: String(data.department || ''),
        educationLevel: String(data.educationLevel || ''),
        halaqa: String(data.halaqa || ''),
        ...(studentClassification === 'boarding' ? { boardingType: String(data.boardingType || 'Hifz') as 'Hifz' | 'Murajea' } : {}),
        emergencyResponders, scannedDocument, scannedDocumentName,
        createdAt: previous?.createdAt || new Date().toISOString(),
        classification: studentClassification,
        initials: initials(String(data.name)),
        tone: previous?.tone || 'sage',
        photo,
        registrationPaid: previous?.registrationPaid || false,
        feePayments: previous?.feePayments || {},
        active: previous?.active ?? true,
        createdBy: previous?.createdBy || currentUser?.name || 'Unknown administrator',
        // Guardian details apply to boarding, daily, and weekend programmes; ladies are handled as university students.
        ...(!['university', 'ladies'].includes(studentClassification) ? {
          guardian: String(data.guardian ?? previous?.guardian ?? ''),
          guardianGender: String(data.guardianGender ?? previous?.guardianGender ?? ''),
          guardianRelationship: String(data.guardianRelationship ?? previous?.guardianRelationship ?? ''),
          guardianAddress: String(data.guardianAddress ?? previous?.guardianAddress ?? ''),
          guardianPhone: String(data.guardianPhone ?? previous?.guardianPhone ?? ''),
          guardianWork: '',
          guardianPhoto,
        } : {}),
      }

      setDb((current) => ({
        ...current,
        students: editing ? current.students.map((item) => item.id === id ? record : item) : [record, ...current.students],
      }))
    } else if (modal === 'teacher') {
      const previous = editing as Teacher | null
      const record: Teacher = {
        id,
        name: String(data.name),
        age: data.age ? Number(data.age) : undefined,
        gender: String(data.gender),
        address: String(data.address),
        phone: String(data.phone),
        subject: String(data.subject),
        educationLevel: String(data.educationLevel || ''),
        emergencyResponders, scannedDocument, scannedDocumentName,
        createdAt: previous?.createdAt || new Date().toISOString(),
        salary: Number(data.salary),
        initials: initials(String(data.name)),
        tone: previous?.tone || 'sand',
        photo,
        active: previous?.active ?? true,
        createdBy: previous?.createdBy || currentUser?.name || 'Unknown administrator',
      }

      setDb((current) => ({
        ...current,
        teachers: editing ? current.teachers.map((item) => item.id === id ? record : item) : [record, ...current.teachers],
      }))
    } else if (modal === 'property') {
      const previous = editing as Property | null
      const record: Property = {
        id,
        name: String(data.name),
        unit: String(data.unit),
        price: Number(data.price),
        quantity: Number(data.quantity),
        description: String(data.description),
        createdAt: previous?.createdAt || new Date().toISOString(),
        active: previous?.active ?? true,
        createdBy: previous?.createdBy || currentUser?.name || 'Unknown administrator',
      }

      setDb((current) => ({
        ...current,
        properties: editing ? current.properties.map((item) => item.id === id ? record : item) : [record, ...current.properties],
      }))
    }

    setModal(null)
    setEditing(null)
    setNotice('Record saved to this computer')
    window.setTimeout(() => setNotice(''), 2500)
  }

  // Export a database backup via the desktop bridge
  async function backupDatabase() {
    if (!window.desktop) return
    const result = await window.desktop.backupDatabase()
    if (!result.canceled) {
      setNotice('Database backup saved successfully')
      window.setTimeout(() => setNotice(''), 3000)
    }
  }

  // Restore database records from a backup file after confirmation
  async function restoreDatabase() {
    if (!window.desktop) return
    const confirmed = window.confirm('Restore a backup? Your current database will first be saved as an automatic backup, then replaced with the selected backup.')
    if (!confirmed) return
    try {
      const result = await window.desktop.restoreDatabase()
      if (!result.canceled && result.data) {
        setDb({
          ...result.data,
          users: result.data.users.map((user, index) => ({ ...user, role: user.role || (index === 0 ? 'superadmin' : 'admin') })),
          students: result.data.students.map((student) => ({ ...student, active: student.active ?? true, createdBy: student.createdBy || 'Legacy record', registrationPaid: student.registrationPaid ?? false, feePayments: student.feePayments || {} })),
          teachers: result.data.teachers.map((teacher) => ({ ...teacher, active: teacher.active ?? true, createdBy: teacher.createdBy || 'Legacy record' })),
          properties: result.data.properties.map((property) => ({ ...property, active: property.active ?? true, createdBy: property.createdBy || 'Legacy record' })),
          exams: (result.data.exams || []).map((exam) => ({ ...exam, results: exam.results || [] })),
        })
        setNotice('Backup restored successfully')
      }
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Could not restore this backup.')
    }
  }

  // Open the folder containing local desktop database files
  async function openDatabaseFolder() {
    if (!window.desktop) return
    await window.desktop.openDatabaseFolder()
  }

  // Export the current view as a PDF or trigger browser print
  async function exportPdf(title?: string) {
    if (window.desktop) {
      const result = await window.desktop.exportPdf(title || `Merkez Darul Qur'an - ${labels[active]}`)
      if (!result.canceled) setNotice('PDF exported successfully')
    } else {
      window.print()
    }
  }

  // Print the current view via desktop bridge or browser print dialog
  async function printPage() {
    if (!document.body.classList.contains('record-print')) document.body.dataset.printCategory = labels[active] || active
    if (window.desktop?.printPage) {
      const result = await window.desktop.printPage()
      if (!result.success && result.error) setNotice(result.error)
      else setNotice('Print dialog opened')
    } else {
      window.print()
    }
    window.setTimeout(() => setNotice(''), 2500)
  }

  // Open a single record in detail view and print it using print-specific styling
  function printSingle(record: Student | Teacher | Property) {
    document.body.dataset.printCategory = 'classification' in record ? record.classification : 'subject' in record ? 'Teacher' : 'Property'
    setViewing(record)
    document.body.classList.add('record-print')
    window.setTimeout(async () => {
      try { await printPage() }
      finally { document.body.classList.remove('record-print') }
    }, 120)
  }

  // Open a single record in detail view and export it to PDF
  function exportSingle(record: Student | Teacher | Property) {
    document.body.dataset.printCategory = 'classification' in record ? record.classification : 'subject' in record ? 'Teacher' : 'Property'
    setViewing(record)
    window.setTimeout(async () => {
      document.body.classList.add('record-print')
      try {
        if (window.desktop) {
          const result = await window.desktop.exportPdf(`Merkez Darul Qur'an - ${'classification' in record ? record.classification : 'subject' in record ? 'Teacher' : 'Property'}`)
          if (!result.canceled) setNotice(`${record.name} exported successfully`)
        } else {
          window.print()
        }
      } finally {
        document.body.classList.remove('record-print')
        window.setTimeout(() => setNotice(''), 2500)
      }
    }, 80)
  }

  // Verify the current user's password and delete the targeted record or admin account
  function confirmDelete(password: string) {
    const target = deleteTarget
    if (!currentUser || currentUser.password !== password || !target) return false
    if (target.kind === 'student') setDb((current) => ({ ...current, students: current.students.filter((item) => item.id !== target.id) }))
    if (target.kind === 'teacher') setDb((current) => ({ ...current, teachers: current.teachers.filter((item) => item.id !== target.id) }))
    if (target.kind === 'property') setDb((current) => ({ ...current, properties: current.properties.filter((item) => item.id !== target.id) }))
    if (target.kind === 'admin') setDb((current) => ({ ...current, users: current.users.filter((user) => user.username !== target.username) }))
    setDeleteTarget(null)
    setNotice('Record deleted successfully')
    window.setTimeout(() => setNotice(''), 2500)
    return true
  }

  // Gate rendering until initial database load completes and a valid user session exists
  if (!ready) return <div className="loading"><MoonStar size={32} /><span>Opening registry…</span></div>
  if (!session) return <Login onLogin={login} />
  if (!currentUser) return <Login onLogin={login} />

  // Switch from detail view into edit mode for the selected record
  function openEdit(record: Student | Teacher | Property) {
    setViewing(null)
    setEditing(record)
    setModal('classification' in record ? 'student' : 'subject' in record ? 'teacher' : 'property')
  }

  const listPage = !['dashboard', 'fees', 'admins', 'exams'].includes(active)

  return <div className="app-shell">
    {/* Navigation sidebar */}
    <Sidebar
      active={active}
      setActive={(section) => { setActive(section); setQuery(''); setMobileNav(false) }}
      user={currentUser.name}
      role={currentUser.role}
      mobileOpen={mobileNav}
      onLogout={() => { sessionStorage.removeItem('mesjid-session'); setSession(null) }}
    />

    <main className="main">
      {/* Top header with current section title and global database/account actions */}
      <header className="topbar">
        <div>
          <div className="breadcrumb">Registry / <span>{labels[active]}</span></div>
          <h1>{labels[active]}</h1>
        </div>
        <div className="top-actions">
          <div className="desktop-status"><span /> Local database</div>
          <AppButton variant="secondary" onClick={openDatabaseFolder} title="Open local data folder">
            <Archive size={16} /> Data folder</AppButton>
          <AppButton variant="secondary" onClick={backupDatabase} title="Create a backup of all records"><Download size={16} /> Backup</AppButton>
          <AppButton variant="secondary" onClick={restoreDatabase} title="Restore records from a JSON backup"><Archive size={16} /> Restore</AppButton>
          <AppButton variant="secondary" onClick={() => setPasswordModal(true)}><KeyRound size={16} /> Change password</AppButton>
        </div>
      </header>

      {/* Main workspace view based on active section */}
      <div className="content">
        {active === 'dashboard' ? (
          <Dashboard db={db} setActive={setActive} userName={currentUser.name} />
        ) : active === 'exams' ? (
          <Exams
            exams={db.exams || []}
            students={db.students}
            userName={currentUser.name}
            onExportPdf={(title) => {
              document.body.classList.add('exam-export')
              window.setTimeout(async () => {
                try { await exportPdf(title) }
                finally { document.body.classList.remove('exam-export') }
              }, 80)
            }}
            onCreate={(name, examClassification) => {
              const id = Date.now()
              const exam: Exam = {
                id,
                name,
                classification: examClassification,
                createdAt: new Date().toISOString(),
                createdBy: currentUser.name,
                results: [],
              }
              setDb((current) => ({ ...current, exams: [exam, ...(current.exams || [])] }))
              setNotice('Exam created successfully')
              return id
            }}
            onSaveResult={(examId, student, value) => setDb((current) => ({
              ...current,
              exams: (current.exams || []).map((exam) => exam.id !== examId ? exam : {
                ...exam,
                results: [
                  ...exam.results.filter((result) => result.studentId !== student.id),
                  { studentId: student.id, studentName: student.name, value, updatedAt: new Date().toISOString(), updatedBy: currentUser.name },
                ],
              }),
            }))}
          />
        ) : active === 'fees' ? (
          <FeesLedger
            students={db.students}
            onExport={exportPdf}
            onPrint={printPage}
            onEdit={openEdit}
            onTogglePayment={(id, key) => setDb((current) => ({
              ...current,
              students: current.students.map((student) => student.id === id
                ? { ...student, feePayments: { ...student.feePayments, [key]: !student.feePayments?.[key] } }
                : student),
            }))}
            onAmountChange={(id, value) => setDb((current) => ({
              ...current,
              students: current.students.map((student) => student.id === id ? { ...student, monthlyFee: value } : student),
            }))}
          />
        ) : active === 'admins' && currentUser.role === 'superadmin' ? (
          <AdminManagement
            users={db.users}
            currentUsername={currentUser.username}
            onDelete={(username) => setDeleteTarget({ kind: 'admin', username })}
            onSave={(user, original) => {
              // Keep the signed-in superadmin's username and role intact when editing themselves
              const safeUser = original === currentUser.username
                ? { ...user, username: currentUser.username, role: 'superadmin' as const }
                : user
              setDb((current) => ({
                ...current,
                users: original ? current.users.map((item) => item.username === original ? safeUser : item) : [...current.users, safeUser],
              }))
              setNotice(original ? 'Administrator updated' : 'Administrator created')
              window.setTimeout(() => setNotice(''), 2500)
            }}
          />
        ) : (
          <section className="list-section">
            <div className="list-toolbar">
              <div className="search-box">
                <Search size={18} />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${labels[active].toLowerCase()}...`} />
                <kbd>⌘ K</kbd>
              </div>
              <div className="toolbar-actions">
                <AppButton variant="secondary" onClick={printPage}><Printer size={17} /> Print all</AppButton>
                <AppButton variant="secondary" onClick={exportPdf}><Download size={17} /> Export PDF</AppButton>
                <AppButton onClick={() => { setEditing(null); setModal(kind) }}><Plus size={17} /> Add {kind}</AppButton>
              </div>
            </div>

            {kind === 'student' && <div className="year-filter"><label>Filter by Ethiopian year <select value={yearFilter} onChange={(event) => setYearFilter(Number(event.target.value))}>{Array.from(new Set([...Array.from({length: 12}, (_, i) => ethiopianDateParts().year - i), ...db.students.map((student) => Number(student.year || ethiopianDateParts().year))])).sort((a,b) => b-a).map((year) => <option key={year} value={year}>{year} E.C.</option>)}</select></label></div>}
            <div className="list-summary">
              <div><strong>{active === 'teachers' ? filteredTeachers.length : active === 'property' ? filteredProperties.length : filteredStudents.length}</strong><span>Total records</span></div>
              <div><strong>{formatEthiopianDate()}</strong><span>Last updated</span></div>
              <div className="filter-control"><span>Showing</span><strong>All matching records</strong></div>
            </div>

            {active === 'teachers' ? (
              <TeacherTable
                teachers={filteredTeachers}
                onView={setViewing}
                onEdit={openEdit}
                onExport={exportSingle}
                onPrint={printSingle}
                onToggleStatus={(id) => setDb((c) => ({ ...c, teachers: c.teachers.map((x) => x.id === id ? { ...x, active: x.active === false } : x) }))}
                onDelete={(id) => setDeleteTarget({ kind: 'teacher', id })}
              />
            ) : active === 'property' ? (
              <PropertyTable
                properties={filteredProperties}
                onView={setViewing}
                onEdit={openEdit}
                onExport={exportSingle}
                onPrint={printSingle}
                onToggleStatus={(id) => setDb((c) => ({ ...c, properties: c.properties.map((x) => x.id === id ? { ...x, active: x.active === false } : x) }))}
                onDelete={(id) => setDeleteTarget({ kind: 'property', id })}
              />
            ) : (
              <StudentTable
                students={filteredStudents}
                onView={setViewing}
                onEdit={openEdit}
                onExport={exportSingle}
                onPrint={printSingle}
                onToggleStatus={(id) => setDb((c) => ({ ...c, students: c.students.map((x) => x.id === id ? { ...x, active: x.active === false } : x) }))}
                onDelete={(id) => setDeleteTarget({ kind: 'student', id })}
              />
            )}

            <div className="table-footer">
              <span>Showing all available records</span>
              <span className="offline-badge"><ShieldCheck size={14} /> Stored locally</span>
            </div>
          </section>
        )}
      </div>
    </main>

    {/* Modals for creating/editing records, viewing details, confirming deletes, and changing password */}
    {modal && (listPage || active === 'fees') && (
      <AddModal
        kind={modal}
        classification={classification}
        initial={editing}
        onClose={() => { setModal(null); setEditing(null) }}
        onSave={saveRecord}
      />
    )}

    {viewing && (
      <DetailModal
        record={viewing}
        onClose={() => setViewing(null)}
        onEdit={() => openEdit(viewing)}
        onExport={() => exportSingle(viewing)}
        onPrint={() => printSingle(viewing)}
      />
    )}

    {deleteTarget && (
      <ConfirmDeleteModal
        title={deleteTarget.kind === 'admin' ? 'administrator account' : deleteTarget.kind}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    )}

    {passwordModal && (
      <ChangePasswordModal
        onClose={() => setPasswordModal(false)}
        onSave={async (currentPassword, newPassword) => {
          const user = db.users.find((u) => u.username === currentUser.username)

          // Verify current password before updating
          if (!user || user.password !== currentPassword) {
            return false
          }

          setDb((c) => ({
            ...c,
            users: c.users.map((u) => u.username === currentUser.username ? { ...u, password: newPassword } : u),
          }))

          setPasswordModal(false)
          setNotice('Password updated successfully')
          return true
        }}
      />
    )}

    {/* Toast banner for status and confirmation messages */}
    {notice && <div className="toast"><Check size={17} /> {notice}</div>}
  </div>
}
