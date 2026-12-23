import { useState } from 'react'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { TextField } from '../../components/ui/Form.jsx'
import useAuth from '../../hooks/useAuth.js'
import useToast from '../../hooks/useToast.js'
import { updateProfile } from '../../services/citizenService.js'
import { formatDate, initials } from '../../utils/format.js'
import { validateProfile } from '../../utils/validators.js'

export default function ProfilePage() {
  const { user, setUser } = useAuth()
  const toast = useToast()
  const [values, setValues] = useState({ fullName: user.fullName, phoneNumber: user.phoneNumber || '', address: user.address || '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)
  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    const found = validateProfile(values)
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length) return
    setSaving(true)
    try {
      const updated = await updateProfile({ fullName: values.fullName.trim(), phoneNumber: values.phoneNumber.trim(), address: values.address.trim() || null })
      setUser(updated)
      toast.success('Profile updated.')
    } catch (err) {
      setErrors(err.fieldErrors || {})
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="My profile" subtitle="Keep your contact details up to date." />
      <Card className="p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-4">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-600 text-xl font-bold text-white" aria-hidden="true">{initials(user.fullName)}</span>
          <div>
            <p className="font-semibold text-ink">{user.fullName}</p>
            <p className="text-sm text-ink-muted">Member since {formatDate(user.createdAt)}</p>
          </div>
        </div>
        {formError && <Alert type="error" className="mb-4">{formError}</Alert>}
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <TextField label="Full name" value={values.fullName} onChange={set('fullName')} error={errors.fullName} />
          <TextField label="Email" value={user.email} readOnly disabled hint="Your email is your login and cannot be changed." />
          <TextField label="Phone number" type="tel" value={values.phoneNumber} onChange={set('phoneNumber')} error={errors.phoneNumber} />
          <TextField label="Address" optional value={values.address} onChange={set('address')} error={errors.address} />
          <div className="flex justify-end"><Button type="submit" loading={saving}>Save changes</Button></div>
        </form>
      </Card>
    </div>
  )
}
