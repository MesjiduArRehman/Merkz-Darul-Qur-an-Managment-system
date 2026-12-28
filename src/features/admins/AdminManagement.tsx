
import { useState, type FormEvent } from 'react'
import { Plus, PencilLine, Trash2, X } from 'lucide-react'

import type { User } from '../../types'
import { AppButton } from '../../components/common/AppButton'
import { Field } from '../../components/common/Field'
import { initials } from '../../utils/format'

interface AdminManagementProps {
  users: User[]
  currentUsername: string
  onSave: (user: User, original?: string) => void
  onDelete: (username: string) => void
}

export function AdminManagement({
  users,
  currentUsername,
  onSave,
  onDelete
}: AdminManagementProps) {
  const [editing, setEditing] = useState<User | null>(null)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')

  function openCreateModal() {
    setEditing(null)
    setError('')
    setOpen(true)
  }

  function openEditModal(user: User) {
    setEditing(user)
    setError('')
    setOpen(true)
  }

  function closeModal() {
    setOpen(false)
    setEditing(null)
    setError('')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const formData = new FormData(event.currentTarget)

    const name = String(formData.get('name') || '').trim()
    const username = String(formData.get('username') || '').trim()
    const password = String(formData.get('password') || '')
    const role = String(formData.get('role') || 'admin') as User['role']

    if (!name || !username) {
      setError('Please complete all required fields.')
      return
    }

    if (!editing && password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    if (editing && password.length > 0 && password.length < 6) {
      setError('New password must contain at least 6 characters.')
      return
    }

    // Check for duplicate usernames.
    const duplicate = users.some(user =>
      user.username.toLowerCase() === username.toLowerCase() &&
      user.username !== editing?.username
    )

    if (duplicate) {
      setError('This username already exists.')
      return
    }

    const updatedUser: User = {
      name,
      username,
      password: password || editing?.password || '',
      role
    }

    // Use the OLD username to identify the existing account.
    onSave(updatedUser, editing?.username)

    closeModal()
  }

  function handleDelete(username: string) {
    if (username === currentUsername) return
    onDelete(username)
  }

  return (
    <section className="list-section">

      {/* Toolbar */}
      <div className="list-toolbar">
        <div>
          <h3>Administrator accounts</h3>
          <p>
            Only the super administrator can create and manage login access.
          </p>
        </div>

        <AppButton onClick={openCreateModal}>
          <Plus size={17} />
          Add administrator
        </AppButton>
      </div>

      {/* Users table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Administrator</th>
              <th>Username</th>
              <th>Access level</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.length > 0 ? (
              users.map(user => (
                <tr key={user.username}>
                  <td>
                    <div className="person-cell">
                      <span className="avatar sage">
                        {initials(user.name)}
                      </span>

                      <span>
                        <strong>{user.name}</strong>
                        <small>
                          {user.username === currentUsername
                            ? 'Current account'
                            : 'Mesjid administrator'}
                        </small>
                      </span>
                    </div>
                  </td>

                  <td>
                    <strong>{user.username}</strong>
                  </td>

                  <td>
                    <span className="role-badge">
                      {user.role === 'superadmin'
                        ? 'Super admin'
                        : 'Administrator'}
                    </span>
                  </td>

                  <td>
                    <span className="status">
                      <i />
                      Active
                    </span>
                  </td>

                  <td>
                    <div className="row-actions">
                      <AppButton
                        variant="icon"
                        title="Edit administrator"
                        onClick={() => openEditModal(user)}
                      >
                        <PencilLine size={16} />
                      </AppButton>

                      <AppButton
                        variant="icon"
                        title="Delete administrator"
                        disabled={
                          user.username === currentUsername ||
                          user.role === 'superadmin'
                        }
                        onClick={() => handleDelete(user.username)}
                      >
                        <Trash2 size={16} />
                      </AppButton>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5}>
                  <p className="empty-state">
                    No administrator accounts found.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {open && (
        <div
          className="modal-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              closeModal()
            }
          }}
        >
          <section className="modal small-modal">

            <div className="modal-head">
              <div>
                <div className="eyebrow">Secure access</div>
                <h2>
                  {editing ? 'Edit administrator' : 'Add administrator'}
                </h2>
              </div>

              <AppButton
                variant="icon"
                onClick={closeModal}
                title="Close"
              >
                <X size={20} />
              </AppButton>
            </div>

            <form
              key={editing?.username ?? 'new-user'}
              onSubmit={submit}
            >
              <div className="form-grid single">

                <Field label="Full name">
                  <input
                    name="name"
                    type="text"
                    placeholder="Enter full name"
                    required
                    defaultValue={editing?.name ?? ''}
                  />
                </Field>

                <Field label="Username">
                  <input
                    name="username"
                    type="text"
                    placeholder="Enter username"
                    required
                    autoComplete="username"
                    defaultValue={editing?.username ?? ''}
                  />
                </Field>

                <Field
                  label={
                    editing
                      ? 'New password (optional)'
                      : 'Temporary password'
                  }
                >
                  <input
                    name="password"
                    type="password"
                    placeholder={
                      editing
                        ? 'Leave empty to keep current password'
                        : 'Enter password'
                    }
                    minLength={6}
                    required={!editing}
                    autoComplete="new-password"
                  />
                </Field>

                <Field label="Access level">
                  <select
                    name="role"
                    defaultValue={editing?.role ?? 'admin'}
                  >
                    <option value="admin">Administrator</option>
                    <option value="superadmin">Super administrator</option>
                  </select>
                </Field>

              </div>

              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}

              <div className="modal-actions">
                <AppButton
                  type="button"
                  variant="secondary"
                  onClick={closeModal}
                >
                  Cancel
                </AppButton>

                <AppButton type="submit">
                  {editing ? 'Update account' : 'Create account'}
                </AppButton>
              </div>
            </form>
          </section>
        </div>
      )}

    </section>
  )
}
