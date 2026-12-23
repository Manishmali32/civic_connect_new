
import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { SelectField, TextArea, TextField } from '../../components/ui/Form.jsx'
import ImageUploader from '../../components/common/ImageUploader.jsx'
import LocationPicker from '../../components/map/LocationPicker.jsx'
import useToast from '../../hooks/useToast.js'
import { analyzeComplaint, submitComplaint } from '../../services/citizenService.js'
import { CATEGORY_LABELS } from '../../utils/status.js'
import { validateComplaint } from '../../utils/validators.js'

const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }))

export default function NewComplaintPage() {
  const toast = useToast()
  const navigate = useNavigate()

  const [values, setValues] = useState({ title: '', category: '', description: '' })
  const [location, setLocation] = useState({ latitude: null, longitude: null, address: '' })
  const [image, setImage] = useState(null)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [resolving, setResolving] = useState(false)

  const [aiAnalysis, setAiAnalysis] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [aiError, setAiError] = useState('')

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    setAiAnalysis(null)
  }

  const mergeLocation = useCallback(
    (partial) => setLocation((prev) => ({ ...prev, ...partial })),
    []
  )

  async function handleAIAnalysis() {
    if (!values.title.trim() || !values.description.trim() || !values.category) {
      setAiError('Please enter complaint title, category and description.')
      return
    }

    setAnalyzing(true)
    setAiError('')
    setAiAnalysis(null)

    try {
      const result = await analyzeComplaint(values)
      setAiAnalysis(result)
    } catch (err) {
      setAiError(
        err.response?.data?.message ||
        err.message ||
        'AI analysis failed. Please try again.'
      )
    } finally {
      setAnalyzing(false)
    }
  }

  async function onSubmit(e) {
    e.preventDefault()

    const found = validateComplaint({
      ...values,
      latitude: location.latitude,
      longitude: location.longitude,
    })

    setErrors(found)
    setFormError(null)

    if (Object.keys(found).length) {
      setFormError('Please fix the highlighted fields and try again.')
      return
    }

    setSubmitting(true)

    try {
      const created = await submitComplaint({
        ...values,
        latitude: location.latitude,
        longitude: location.longitude,
        locationAddress: location.address.trim(),
        image,
      })

      toast.success(`Complaint #${created.id} submitted successfully.`)
      navigate(`/citizen/complaints/${created.id}`, { replace: true })
    } catch (err) {
      const fe = { ...err.fieldErrors }

      if (fe.latitude || fe.longitude) {
        fe.location = fe.latitude || fe.longitude
      }

      setErrors(fe)
      setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Register a new complaint"
        subtitle="Describe the problem, add a photo and pin the exact location."
      />

      <form onSubmit={onSubmit} noValidate className="space-y-6">
        {formError && <Alert type="error">{formError}</Alert>}

        <Card className="space-y-4 p-5 sm:p-6">
          <h2 className="text-base font-semibold text-ink">
            1. What is the problem?
          </h2>

          <TextField
            label="Complaint title"
            value={values.title}
            onChange={set('title')}
            error={errors.title}
            maxLength={150}
            placeholder="e.g. Large pothole near the bus stop"
          />

          <SelectField
            label="Category"
            value={values.category}
            onChange={set('category')}
            error={errors.category}
            placeholder="Select a category"
            options={CATEGORY_OPTIONS}
          />

          <TextArea
            label="Description"
            value={values.description}
            onChange={set('description')}
            error={errors.description}
            maxLength={2000}
            placeholder="Describe what is wrong, how long it has been there and any danger it causes."
            hint={`${values.description.length}/2000`}
          />

          <ImageUploader
            file={image}
            onChange={setImage}
            error={errors.image}
          />

          <div className="border-t border-border pt-4 space-y-3">
            <h3 className="font-semibold text-ink">
              AI Complaint Analysis
            </h3>

            <p className="text-sm text-gray-500">
              Let AI analyze your complaint before submitting it.
            </p>

            <Button
              type="button"
              variant="secondary"
              onClick={handleAIAnalysis}
              loading={analyzing}
              disabled={analyzing || submitting}
            >
              {analyzing ? 'Analyzing complaint...' : 'Analyze Complaint with AI'}
            </Button>

            {aiError && <Alert type="error">{aiError}</Alert>}

            {aiAnalysis && (
              <div className="rounded-lg border border-border p-4 space-y-2">
                <h4 className="font-semibold text-ink">
                  Analysis Result
                </h4>

                <pre className="whitespace-pre-wrap break-words text-sm text-ink">
                  {typeof aiAnalysis === 'string'
                    ? aiAnalysis
                    : JSON.stringify(aiAnalysis, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </Card>

        <Card className="space-y-4 p-5 sm:p-6">
          <h2 className="text-base font-semibold text-ink">
            2. Where is it?
          </h2>

          <LocationPicker
            value={location}
            onChange={mergeLocation}
            onResolvingChange={setResolving}
            error={errors.location}
          />
        </Card>

        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => navigate(-1)}
            disabled={submitting}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            size="lg"
            loading={submitting}
            disabled={resolving || analyzing}
          >
            {resolving ? 'Finding address…' : 'Submit complaint'}
          </Button>
        </div>
      </form>
    </div>
  )
}
