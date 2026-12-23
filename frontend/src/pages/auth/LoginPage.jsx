import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import Alert from '../../components/ui/Alert.jsx'
import Card from '../../components/ui/Card.jsx'
import { TextField } from '../../components/ui/Form.jsx'
import useAuth from '../../hooks/useAuth.js'
import useToast from '../../hooks/useToast.js'
import { homePathFor } from '../../utils/format.js'
import { validateLogin } from '../../utils/validators.js'

export default function LoginPage() {
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    const found = validateLogin(values)
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length) return

    setSubmitting(true)
    try {
      const user = await login(values.email.trim(), values.password)
      toast.success(`Welcome back, ${user.fullName.split(' ')[0]}!`)
      const from = location.state?.from
      const allowed = from && from.startsWith(user.role === 'ADMIN' ? '/admin' : '/citizen')
      navigate(allowed ? from : homePathFor(user), { replace: true })
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <Card className="w-full p-6 sm:p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <LogIn className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">Welcome back</h1>
          <p className="mt-1 text-sm text-ink-muted">Log in to report and track civic issues.</p>
        </div>

        {location.state?.registered && (
          <Alert type="success" className="mb-4">Account created. Please log in.</Alert>
        )}
        {formError && <Alert type="error" className="mb-4">{formError}</Alert>}

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <TextField label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
          <TextField label="Password" type="password" autoComplete="current-password" value={values.password} onChange={set('password')} error={errors.password} />
          <Button type="submit" loading={submitting} className="w-full" size="lg">Log in</Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-muted">
          New to CivicConnect?{' '}
          <Link to="/register" className="font-semibold text-brand-700 hover:underline">Create an account</Link>
        </p>
      </Card>
    </div>
  )
}
