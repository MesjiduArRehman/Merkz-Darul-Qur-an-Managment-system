import type { FormEvent } from 'react'
import { PencilLine, Plus, X } from 'lucide-react'
import type { RecordKind, StudentKind, Student, Teacher, Property } from '../../types'
import { AppButton } from '../../components/common/AppButton'
import { Field } from '../../components/common/Field'
import { ethiopianDateParts } from '../../utils/format'

export function AddModal({ kind, classification, initial, onClose, onSave }: { kind: RecordKind; classification: StudentKind; initial?: Student | Teacher | Property | null; onClose: () => void; onSave: (data: Record<string, FormDataEntryValue>) => void }) {
  const values = (initial || {}) as unknown as Record<string, string | number | undefined>
  const studentClassification = String(values.classification || classification)
  const isBoarding = studentClassification === 'boarding'
  const hasGuardian = kind === 'student' && ['boarding','daily','weekend'].includes(studentClassification)
  const isUniversityOrLadies = kind === 'student' && ['university','ladies'].includes(studentClassification)
  const free = Number(values.monthlyFee || 0) === 0 && Number(values.registrationFee || 0) === 0
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form).entries())
    if (data.feeOption === 'free') { data.registrationFee = '0'; data.monthlyFee = '0' }
    onSave(data)
  }
  const responders = (Array.isArray(values.emergencyResponders) ? values.emergencyResponders : []) as {name?:string;relationship?:string;phone?:string}[]
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="modal"><div className="modal-head"><div><div className="eyebrow">{initial ? 'Update registry entry' : 'New registry entry'}</div><h2>{initial ? 'Edit' : 'Add'} {kind}</h2></div><AppButton variant="icon" onClick={onClose}><X size={20} /></AppButton></div>
    <form onSubmit={submit}>
      <div className="form-grid">
        <Field label={kind === 'property' ? 'Property name' : 'Full name'}><input name="name" required defaultValue={values.name} placeholder={kind === 'property' ? 'e.g. Classroom chairs' : 'Enter full name'} /></Field>
        {kind !== 'property' && <>
          <Field label="Profile picture"><input className="file-input" name="photo" type="file" accept="image/*" /></Field>
          {isUniversityOrLadies ? <>
            <Field label="Age"><input name="age" type="number" min="1" required defaultValue={values.age ?? ''} /></Field>
            <Field label="Gender"><select name="gender" defaultValue={values.gender || 'Female'}><option>Female</option><option>Male</option></select></Field>
            <Field label="Phone number"><input name="phone" required defaultValue={values.phone} /></Field>
            <Field label="Address"><input name="address" required defaultValue={values.address} /></Field>
            <Field label="Education level"><input name="educationLevel" required defaultValue={values.educationLevel} placeholder="e.g. Diploma, Bachelor's" /></Field>
            {studentClassification === 'university' && <Field label="Department"><input name="department" required defaultValue={values.department} /></Field>}
            <Field label="Year (Ethiopian calendar)"><input name="year" type="number" required defaultValue={values.year || ethiopianDateParts().year} /></Field>
          </> : kind === 'student' ? <>
            <Field label="Age"><input name="age" type="number" min="1" required defaultValue={values.age ?? ''} /></Field>
            <Field label="Gender"><select name="gender" defaultValue={values.gender || 'Male'}><option>Male</option><option>Female</option></select></Field>
            <Field label="Class"><input name="className" defaultValue={values.className} placeholder="e.g. Grade 8 / Level 2" /></Field>
            <Field label="Halaqa"><input name="halaqa" defaultValue={values.halaqa} placeholder="Halaqa name" /></Field>
            <Field label="Year (Ethiopian calendar)"><input name="year" type="number" required defaultValue={values.year || ethiopianDateParts().year} /></Field>
            {isBoarding && <Field label="Boarding type"><select name="boardingType" defaultValue={values.boardingType || 'Hifz'}><option>Hifz</option><option>Murajea</option></select></Field>}
            {hasGuardian && <>
              <Field label="Guardian full name"><input name="guardian" required defaultValue={values.guardian} /></Field>
              <Field label="Guardian gender"><select name="guardianGender" defaultValue={values.guardianGender || 'Male'}><option>Male</option><option>Female</option></select></Field>
              <Field label="Guardian relationship"><input name="guardianRelationship" required defaultValue={values.guardianRelationship} placeholder="Father, mother, uncle..." /></Field>
              <Field label="Guardian phone number"><input name="guardianPhone" required defaultValue={values.guardianPhone} /></Field>
              <Field label="Guardian address"><input name="guardianAddress" defaultValue={values.guardianAddress} /></Field>
            </>}
            <Field label="Student fee"><select name="feeOption" defaultValue={free ? 'free' : 'paid'}><option value="paid">Regular fee</option><option value="free">Free (no registration or monthly fee)</option></select></Field>
            <Field label="Registration fee (ETB)"><input name="registrationFee" type="number" min="0" defaultValue={values.registrationFee ?? 0} /></Field>
            <Field label="Monthly fee (ETB)"><input name="monthlyFee" type="number" min="0" defaultValue={values.monthlyFee ?? 0} /></Field>
          </> : <>
            <Field label="Age (optional)"><input name="age" type="number" min="1" defaultValue={values.age ?? ''} /></Field>
            <Field label="Gender"><select name="gender" defaultValue={values.gender || 'Male'}><option>Male</option><option>Female</option></select></Field>
            <Field label="Phone number"><input name="phone" required defaultValue={values.phone} /></Field>
            <Field label="Address"><input name="address" required defaultValue={values.address} /></Field>
          </>}
        </>}
        {kind === 'student' && <input type="hidden" name="classification" value={studentClassification} />}
        {(kind === 'student' && ['boarding','daily','weekend'].includes(studentClassification) || kind === 'teacher') && <>
          <Field label="Scanned document (image or PDF)"><input className="file-input" name="scannedDocument" type="file" accept="image/*,application/pdf" />{values.scannedDocumentName && <small>Existing attachment saved</small>}</Field>
          <div className="form-section-label">Emergency responders (up to 3)</div>
          {[0,1,2].map((index) => <div className="form-grid emergency-fields" key={index}>
            <Field label={`Responder ${index + 1} name`}><input name={`emergencyName${index+1}`} defaultValue={responders[index]?.name || ''} /></Field>
            <Field label="Relationship"><input name={`emergencyRelationship${index+1}`} defaultValue={responders[index]?.relationship || ''} placeholder="Relative, friend..." /></Field>
            <Field label="Phone number"><input name={`emergencyPhone${index+1}`} defaultValue={responders[index]?.phone || ''} /></Field>
          </div>)}
        </>}
        {kind === 'teacher' && <><Field label="Education level"><input name="educationLevel" required defaultValue={values.educationLevel} placeholder="e.g. Diploma, Bachelor's, Master's" /></Field><Field label="Subject"><input name="subject" required defaultValue={values.subject} /></Field><Field label="Monthly salary (ETB)"><input name="salary" type="number" required defaultValue={values.salary} /></Field></>}
        {kind === 'property' && <><Field label="Unit"><input name="unit" required defaultValue={values.unit} /></Field><Field label="Unit price"><input name="price" type="number" required defaultValue={values.price} /></Field><Field label="Quantity"><input name="quantity" type="number" required defaultValue={values.quantity} /></Field><Field label="Description"><textarea name="description" defaultValue={values.description} /></Field></>}
      </div>
      <div className="modal-actions"><AppButton type="button" variant="secondary" onClick={onClose}>Cancel</AppButton><AppButton type="submit">{initial ? <PencilLine size={17} /> : <Plus size={17} />} {initial ? 'Update' : 'Save'} record</AppButton></div>
    </form>
  </section></div>
}
