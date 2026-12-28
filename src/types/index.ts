export type Section = 'dashboard' | 'university' | 'boarding' | 'daily' | 'weekend' | 'ladies' | 'teachers' | 'property' | 'exams' | 'fees' | 'admins'
export type StudentKind = 'university' | 'boarding' | 'daily' | 'weekend' | 'ladies'
export type RecordKind = 'student' | 'teacher' | 'property'
export type ExamResult = { studentId: number; studentName: string; value: string; updatedAt: string; updatedBy?: string }
export type Exam = { id: number; name: string; classification: StudentKind; createdAt: string; createdBy?: string; results: ExamResult[] }
export type User = { username: string; password: string; name: string; role: 'superadmin' | 'admin' }

export type EmergencyResponder = { name: string; relationship: string; phone: string }

export type Student = {
  id: number
  name: string
  age: number
  gender: string
  address: string
  phone: string
  /** Guardian details are used for boarding, daily, weekend, and women programmes (not university). */
  guardian?: string
  guardianGender?: string
  guardianRelationship?: string
  guardianAddress?: string
  guardianPhone?: string
  guardianWork?: string
  guardianPhoto?: string
  className?: string
  department?: string
  halaqa?: string
  year?: number
  boardingType?: 'Hifz' | 'Murajea'
  emergencyResponders?: EmergencyResponder[]
  scannedDocument?: string
  scannedDocumentName?: string
  createdAt?: string
  registrationFee: number
  monthlyFee: number
  classification: StudentKind
  initials: string
  tone: string
  photo?: string
  registrationPaid?: boolean
  monthlyPaid?: boolean
  feePayments?: Record<string, boolean>
  active?: boolean
  createdBy?: string
}

export type Teacher = {
  id: number
  name: string
  age?: number
  gender: string
  address: string
  phone: string
  subject: string
  educationLevel?: string
  emergencyResponders?: EmergencyResponder[]
  scannedDocument?: string
  scannedDocumentName?: string
  createdAt?: string
  salary: number
  initials: string
  tone: string
  photo?: string
  active?: boolean
  createdBy?: string
}

export type Property = {
  id: number
  name: string
  unit: string
  price: number
  quantity: number
  description: string
  active?: boolean
  createdBy?: string
  createdAt?: string
}

export type Database = {
  users: User[]
  students: Student[]
  teachers: Teacher[]
  properties: Property[]
  exams: Exam[]
}


declare global {
  interface Window {
    desktop?: {
      loadDatabase: () => Promise<Database | null>
      saveDatabase: (data: Database) => Promise<void>
      exportPdf: (title: string) => Promise<{ canceled: boolean; path?: string }>
      printPage: () => Promise<{ success: boolean; error?: string }>
      getDatabaseLocation: () => Promise<string>
      openDatabaseFolder: () => Promise<string>
      backupDatabase: () => Promise<{ canceled: boolean; path?: string }>
      restoreDatabase: () => Promise<{ canceled: boolean; path?: string; data?: Database }>
    }
  }
}
export {}
