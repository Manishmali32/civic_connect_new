import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import Alert from '../../components/ui/Alert.jsx'
import Card from '../../components/ui/Card.jsx'
import { TextField } from '../../components/ui/Form.jsx'
import useAuth from '../../hooks/useAuth.js'
import useToast from '../../hooks/useToast.js'
import { validateRegister } from '../../utils/validators.js'

export default function RegisterPage() {
  const { register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [values, setValues] = useState({ fullName: '', email: '', phoneNumber: '', address: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    const found = validateRegister(values)
    if (!found.password && values.password !== values.confirm) found.confirm = 'Passwords do not match'
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length) return

    setSubmitting(true)
    try {
      await register({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phoneNumber: values.phoneNumber.trim(),
        address: values.address.trim() || null,
        password: values.password,
      })
      toast.success('Account created. You can log in now.')
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (err) {
      setErrors(err.fieldErrors || {})
      setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg items-center px-4 py-12">
      <Card className="w-full p-6 sm:p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <UserPlus className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">Create your account</h1>
          <p className="mt-1 text-sm text-ink-muted">Join your community and get issues fixed.</p>
        </div>

        {formError && <Alert type="error" className="mb-4">{formError}</Alert>}

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <TextField label="Full name" autoComplete="name" value={values.fullName} onChange={set('fullName')} error={errors.fullName} />
          <TextField label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
          <TextField label="Phone number" type="tel" autoComplete="tel" value={values.phoneNumber} onChange={set('phoneNumber')} error={errors.phoneNumber} />
          <TextField label="Address" optional autoComplete="street-address" value={values.address} onChange={set('address')} error={errors.address} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Password" type="password" autoComplete="new-password" value={values.password} onChange={set('password')} error={errors.password} hint="At least 6 characters" />
            <TextField label="Confirm password" type="password" autoComplete="new-password" value={values.confirm} onChange={set('confirm')} error={errors.confirm} />
          </div>
          <Button type="submit" loading={submitting} className="w-full" size="lg">Create account</Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-muted">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">Log in</Link>
        </p>
      </Card>
    </div>
  )
}
