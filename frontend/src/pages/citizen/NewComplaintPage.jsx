
import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { SelectField, TextArea, TextField } from '../../components/ui/Form.jsx'
import ImageUploader from '../../components/common/ImageUploader.jsx'
import LocationPicker from '../../components/map/LocationPicker.jsx'
import VoiceInput from '../../components/common/VoiceInput.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import useToast from '../../hooks/useToast.js'
import { submitComplaint } from '../../services/citizenService.js'
import { CATEGORY_LABELS } from '../../utils/status.js'
import { validateComplaint } from '../../utils/validators.js'

const CATEGORY_TRANSLATION_KEYS = {
  ROAD_DAMAGE: 'roads',
  DRAINAGE: 'drainage',
  GARBAGE: 'garbage',
  WATER_LEAKAGE: 'waterSupply',
  STREET_LIGHT: 'streetLight',
  TRAFFIC_SIGNAL: 'traffic',
  OTHERS: 'other',
}

export default function NewComplaintPage() {
  const toast = useToast()
  const navigate = useNavigate()
  const { t } = useLanguage()

  const [values, setValues] = useState({
    title: '',
    category: '',
    description: '',
  })

  const [location, setLocation] = useState({
    latitude: null,
    longitude: null,
    address: '',
  })

  const [image, setImage] = useState(null)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [resolving, setResolving] = useState(false)

  const categoryOptions = Object.entries(CATEGORY_LABELS).map(
    ([value, label]) => ({
      value,
      label: t(CATEGORY_TRANSLATION_KEYS[value]) || label,
    }),
  )

  const set = (field) => (value) => {
    const nextValue =
      typeof value === 'string' ? value : value.target.value

    setValues((previous) => ({
      ...previous,
      [field]: nextValue,
    }))
  }

  const mergeLocation = useCallback((partial) => {
    setLocation((previous) => ({
      ...previous,
      ...partial,
    }))
  }, [])

  async function onSubmit(event) {
    event.preventDefault()

    const found = validateComplaint({
      ...values,
      latitude: location.latitude,
      longitude: location.longitude,
    })

    setErrors(found)
    setFormError(null)

    if (Object.keys(found).length) {
      setFormError(t('formError'))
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

      toast.success(
        created.requiresHumanReview
          ? `${t('reviewSubmitted')} (#${created.id})`
          : `${t('submitted')} (#${created.id})`,
      )

      navigate(`/citizen/complaints/${created.id}`, {
        replace: true,
      })
    } catch (err) {
      const fieldErrors = { ...(err.fieldErrors || {}) }

      if (fieldErrors.latitude || fieldErrors.longitude) {
        fieldErrors.location =
          fieldErrors.latitude || fieldErrors.longitude
      }

      setErrors(fieldErrors)
      setFormError(err.message || 'Unable to submit your complaint.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title={t('newComplaint')}
        subtitle={t('complaintSubtitle')}
      />

      <div className="mb-5 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-sm text-blue-900">
        <p className="font-semibold">{t('voiceHelp')}</p>
        <p className="mt-1 text-xs text-blue-700">
          You can type or speak in your selected language.
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-6">
        {formError && <Alert type="error">{formError}</Alert>}

        <Card className="space-y-5 p-4 sm:p-6">
          <h2 className="text-base font-semibold text-ink">
            {t('problem')}
          </h2>

          <div>
            <TextField
              label={t('title')}
              value={values.title}
              onChange={set('title')}
              error={errors.title}
              maxLength={150}
              placeholder={t('titlePlaceholder')}
            />
            <VoiceInput
              value={values.title}
              onChange={(value) => setValues((previous) => ({
                ...previous,
                title: value,
              }))}
            />
          </div>

          <SelectField
            label={t('category')}
            value={values.category}
            onChange={set('category')}
            error={errors.category}
            placeholder={t('selectCategory')}
            options={categoryOptions}
          />

          <div>
            <TextArea
              label={t('description')}
              value={values.description}
              onChange={set('description')}
              error={errors.description}
              maxLength={2000}
              rows={6}
              placeholder={t('descriptionPlaceholder')}
              hint={`${values.description.length}/2000`}
            />
            <VoiceInput
              value={values.description}
              onChange={(value) => setValues((previous) => ({
                ...previous,
                description: value,
              }))}
            />
          </div>

          <ImageUploader
            file={image}
            onChange={setImage}
            error={errors.image}
          />
        </Card>

        <Card className="space-y-4 p-4 sm:p-6">
          <h2 className="text-base font-semibold text-ink">
            {t('location')}
          </h2>

          <LocationPicker
            value={location}
            onChange={mergeLocation}
            onResolvingChange={setResolving}
            error={errors.location}
          />
        </Card>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={() => navigate(-1)}
            disabled={submitting}
            className="w-full sm:w-auto"
          >
            {t('cancel')}
          </Button>

          <Button
            type="submit"
            size="lg"
            loading={submitting}
            disabled={resolving || submitting}
            className="w-full sm:w-auto"
          >
            {resolving
              ? t('findingAddress')
              : submitting
                ? t('processing')
                : t('submit')}
          </Button>
        </div>
      </form>
    </div>
  )
}
