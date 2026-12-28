import { useState, type FormEvent } from 'react'
import { LockKeyhole, X } from 'lucide-react'
import { AppButton } from '../../components/common/AppButton'
import { Field } from '../../components/common/Field'

export function ConfirmDeleteModal({ title, onClose, onConfirm }: { title: string; onClose: () => void; onConfirm: (password: string) => boolean }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!onConfirm(password)) {
      setError('Incorrect administrator password. The record was not deleted.')
      setPassword('')
      return
    }
    onClose()
  }
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="modal small-modal">
      <div className="modal-head"><div><div className="eyebrow"><LockKeyhole size={14} /> Security confirmation</div><h2>Delete {title}?</h2></div><AppButton variant="icon" onClick={onClose}><X size={20} /></AppButton></div>
      <form onSubmit={submit}>
        <p className="delete-warning">This action cannot be undone. Enter your current administrator password to confirm deletion.</p>
        <Field label="Administrator password"><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoFocus autoComplete="current-password" required /></Field>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions"><AppButton type="button" variant="secondary" onClick={onClose}>Cancel</AppButton><AppButton type="submit" className="danger-button">Confirm delete</AppButton></div>
      </form>
    </section>
  </div>
}
