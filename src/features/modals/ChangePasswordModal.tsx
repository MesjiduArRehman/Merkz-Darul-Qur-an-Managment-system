
import { useState, type FormEvent } from 'react'
import { KeyRound, X } from 'lucide-react'

import { AppButton } from '../../components/common/AppButton'
import { Field } from '../../components/common/Field'

interface ChangePasswordModalProps {
  onClose: () => void
  onSave: (
    currentPassword: string,
    newPassword: string
  ) => Promise<boolean>
}

export function ChangePasswordModal({
  onClose,
  onSave
}: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    if (!currentPassword) {
      setError('Please enter your current password.')
      return
    }

    if (password.length < 6) {
      setError('New password must contain at least 6 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('New passwords do not match.')
      return
    }

    if (currentPassword === password) {
      setError('Your new password must be different.')
      return
    }

    try {
      setLoading(true)

      const success = await onSave(currentPassword, password)

      if (!success) {
        setError('Your current password is incorrect.')
        return
      }

      onClose()
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop">
      <section className="modal small-modal">

        {/* Header */}
        <div className="modal-head">
          <div>
            <div className="eyebrow">
              <KeyRound size={14} />
              Account security
            </div>
            <h2>Change password</h2>
          </div>

          <AppButton
            variant="icon"
            onClick={onClose}
            disabled={loading}
          >
            <X size={20} />
          </AppButton>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>

          <div className="form-grid single">

            <Field label="Current password">
              <input
                type="password"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                autoComplete="current-password"
                required
              />
            </Field>

            <Field label="New password">
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                minLength={6}
                autoComplete="new-password"
                required
              />
            </Field>

            <Field label="Confirm new password">
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                minLength={6}
                autoComplete="new-password"
                required
              />
            </Field>

          </div>

          {/* Error message */}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="modal-actions">
            <AppButton
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </AppButton>

            <AppButton type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update password'}
            </AppButton>
          </div>

        </form>
      </section>
    </div>
  )
}
