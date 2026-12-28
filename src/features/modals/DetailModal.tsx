import { Download, PencilLine, X, Printer, FileText } from 'lucide-react'
import type { Student, Teacher, Property } from '../../types'
import { formatMoney, formatEthiopianDate } from '../../utils/format'
import { AppButton } from '../../components/common/AppButton'
import { PersonAvatar } from '../shared/RecordParts'

const labels: Record<string,string> = {
  guardian:'Guardian name', guardianGender:'Guardian gender', guardianRelationship:'Guardian relationship', guardianAddress:'Guardian address', guardianPhone:'Guardian phone number', guardianWork:'Guardian occupation',
  className:'Class', halaqa:'Halaqa', year:'Year (Ethiopian calendar)', boardingType:'Boarding type', educationLevel:'Education level', subject:'Subject', age:'Age', gender:'Gender', address:'Address', phone:'Phone number', registrationFee:'Registration fee', monthlyFee:'Monthly fee', salary:'Monthly salary', classification:'Category', department:'Department',
}
function readable(key:string, value:unknown) {
  if (typeof value === 'number' && ['registrationFee','monthlyFee','salary','price'].includes(key)) return formatMoney(value)
  if (key === 'year') return `${value} E.C.`
  return String(value)
}
export function DetailModal({ record, onClose, onEdit, onExport, onPrint }: { record: Student | Teacher | Property; onClose: () => void; onEdit: () => void; onExport: () => void; onPrint: () => void }) {
  const hidden = new Set(['id','initials','tone','photo','guardianPhoto','registrationPaid','monthlyPaid','feePayments','createdBy','result','emergencyResponders','scannedDocument','scannedDocumentName','createdAt','active'])
  const universityOrLadies = 'classification' in record && ['university', 'ladies'].includes(record.classification)
  const allowedUniversityFields = new Set(['name', 'age', 'gender', 'phone', 'address', 'educationLevel', 'department', 'year'])
  const entries = Object.entries(record).filter(([key,value]) => !hidden.has(key) && value !== '' && value != null && (!universityOrLadies || allowedUniversityFields.has(key)))
  const responders = 'emergencyResponders' in record ? record.emergencyResponders || [] : []
  const document = 'scannedDocument' in record ? record.scannedDocument : undefined
  
  const isPdf = Boolean(document?.startsWith('data:application/pdf'))
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="modal detail-modal">
    <div className="modal-head"><div><div className="eyebrow">Merkez Darul Qur'an - {'classification' in record ? record.classification : 'subject' in record ? 'Teacher' : 'Property'}</div><h2>{record.name}</h2></div><AppButton variant="icon" onClick={onClose}><X size={20} /></AppButton></div>
    <div className="detail-body">
      {'photo' in record && <div className="detail-person"><PersonAvatar name={record.name} photo={record.photo} tone={'tone' in record ? record.tone : 'sage'} /><span><strong>{record.name}</strong><small>Record #{record.id}</small></span></div>}
      {'guardian' in record && record.guardian && <section className="guardian-detail"><div className="guardian-detail-heading">Guardian information</div><div className="detail-person guardian-detail-person">{record.guardianPhoto && <img className="avatar photo-avatar" src={record.guardianPhoto} alt="Guardian" />}<span><strong>{record.guardian}</strong><small>{record.guardianRelationship || 'Guardian'}{record.guardianPhone ? ` · ${record.guardianPhone}` : ''}</small></span></div></section>}
      <div className="detail-audit"><span className="audit-dot" /> Added by <strong>{record.createdBy || 'Legacy record'}</strong>{'createdAt' in record && record.createdAt && <span> · {`${formatEthiopianDate(new Date(record.createdAt))} · ${new Date(record.createdAt).toLocaleTimeString()}`}</span>}</div>
      <div className="detail-grid">{entries.map(([key,value]) => <div key={key}><span>{labels[key] || key.replace(/([A-Z])/g,' $1')}</span><strong>{readable(key,value)}</strong></div>)}</div>
      {responders.length > 0 && <section className="attachment-preview"><h3>Emergency responders</h3><div className="detail-grid">{responders.map((responder,index) => <div key={index}><span>Responder {index+1}</span><strong>{responder.name}</strong><small>{responder.relationship} · {responder.phone}</small></div>)}</div></section>}
      {document && <section className="attachment-preview"><h3><FileText size={17}/> Scanned document</h3>{isPdf ? <iframe className="scan-pdf-preview" src={document} title="Scanned document preview" /> : <a href={document} target="_blank" rel="noreferrer"><img className="scan-image-preview" src={document} alt="Scanned document" /></a>}</section>}
      <div className="modal-actions"><AppButton variant="secondary" onClick={onClose}>Close</AppButton><AppButton variant="secondary" onClick={onPrint}><Printer size={16}/> Print</AppButton><AppButton variant="secondary" onClick={onExport}><Download size={16}/> Export PDF</AppButton><AppButton onClick={onEdit}><PencilLine size={16}/> Edit record</AppButton></div>
    </div>
  </section></div>
}
