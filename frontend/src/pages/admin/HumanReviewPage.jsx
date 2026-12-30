
import { useEffect, useState } from 'react'
import {
  completeHumanReview,
  getDepartments,
  getPendingHumanReviews,
} from '../../services/adminService.js'

const categories = [
  { value: 'ROAD_DAMAGE', label: 'Road Damage' },
  { value: 'DRAINAGE', label: 'Drainage' },
  { value: 'GARBAGE', label: 'Garbage' },
  { value: 'WATER_LEAKAGE', label: 'Water Leakage' },
  { value: 'STREET_LIGHT', label: 'Street Light' },
  { value: 'TRAFFIC_SIGNAL', label: 'Traffic Signal' },
  { value: 'OTHERS', label: 'Others' },
]

function parseAIResult(value) {
  if (!value) return null

  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

function ReviewCard({ complaint, departments, onComplete }) {
  const [category, setCategory] = useState(complaint.category)
  const [departmentId, setDepartmentId] = useState(
    complaint.departmentId ? String(complaint.departmentId) : ''
  )
  const [remarks, setRemarks] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const aiResult = parseAIResult(complaint.aiAnalysisResult)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!category || !departmentId) {
      setError('Please select a category and department.')
      return
    }

    setSaving(true)

    try {
      await completeHumanReview(complaint.id, {
        category,
        departmentId: Number(departmentId),
        remarks,
      })

      onComplete(complaint.id)
    } catch (err) {
      setError(err.message || 'Could not complete the review.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-ink">
          {complaint.title}
        </h2>

        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
          Human review required
        </span>
      </div>

      <p className="mt-3 text-sm leading-6 text-ink-muted">
        {complaint.description}
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xs text-ink-muted">Complaint ID</p>
          <p className="font-medium">{complaint.id}</p>
        </div>

        <div>
          <p className="text-xs text-ink-muted">Current category</p>
          <p className="font-medium">{complaint.category}</p>
        </div>

        <div>
          <p className="text-xs text-ink-muted">Priority</p>
          <p className="font-medium">{complaint.priority}</p>
        </div>

        <div>
          <p className="text-xs text-ink-muted">Status</p>
          <p className="font-medium">{complaint.status}</p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-line bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold text-ink">
            AI Assessment
          </h3>

          <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-800">
            Confidence: {complaint.aiConfidenceScore ?? 'N/A'}
            {complaint.aiConfidenceScore != null ? '%' : ''}
          </span>
        </div>

        {aiResult ? (
          <div className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-white p-3">
                <p className="text-xs text-ink-muted">
                  AI category validation
                </p>
                <p className="mt-1 font-semibold">
                  {aiResult.categoryCorrect === true
                    ? 'Category matched'
                    : aiResult.categoryCorrect === false
                      ? 'Category mismatch'
                      : 'Not provided'}
                </p>
              </div>

              <div className="rounded-lg bg-white p-3">
                <p className="text-xs text-ink-muted">
                  Recommended category
                </p>
                <p className="mt-1 font-semibold">
                  {aiResult.recommendedCategory || 'Not provided'}
                </p>
              </div>

              <div className="rounded-lg bg-white p-3">
                <p className="text-xs text-ink-muted">
                  Recommended priority
                </p>
                <p className="mt-1 font-semibold">
                  {aiResult.priority || 'Not provided'}
                </p>
              </div>

              <div className="rounded-lg bg-white p-3">
                <p className="text-xs text-ink-muted">
                  Recommended department
                </p>
                <p className="mt-1 font-semibold">
                  {aiResult.responsibleDepartment || 'Not provided'}
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-white p-3">
              <p className="text-xs font-medium text-ink-muted">
                AI explanation
              </p>
              <p className="mt-2 text-sm leading-6 text-ink">
                {aiResult.reason ||
                  aiResult.explanation ||
                  aiResult.analysis ||
                  'No explanation was returned by the AI.'}
              </p>
            </div>

            <details className="rounded-lg bg-white p-3">
              <summary className="cursor-pointer text-sm font-semibold">
                View complete AI JSON response
              </summary>

              <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-slate-900 p-3 text-xs text-green-300">
                {JSON.stringify(aiResult, null, 2)}
              </pre>
            </details>
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">
            {complaint.aiAnalysisResult
              ? 'The saved AI response is not valid JSON. View the raw response below.'
              : 'No AI assessment was saved for this complaint.'}
          </p>
        )}

        {!aiResult && complaint.aiAnalysisResult && (
          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-slate-900 p-3 text-xs text-green-300">
            {complaint.aiAnalysisResult}
          </pre>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4 border-t border-line pt-5"
      >
        <h3 className="font-semibold text-ink">
          Admin verification
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium">
              Confirm category
            </span>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full rounded-lg border border-line bg-white p-3 text-sm"
              required
            >
              {categories.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium">
              Assign department
            </span>

            <select
              value={departmentId}
              onChange={(event) => setDepartmentId(event.target.value)}
              className="w-full rounded-lg border border-line bg-white p-3 text-sm"
              required
            >
              <option value="">Select department</option>

              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">
            Review remarks
          </span>

          <textarea
            value={remarks}
            onChange={(event) => setRemarks(event.target.value)}
            maxLength={1000}
            rows={3}
            placeholder="Explain your verification or correction..."
            className="w-full rounded-lg border border-line bg-white p-3 text-sm"
          />
        </label>

        {error && (
          <p className="text-sm font-medium text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? 'Saving review...' : 'Confirm and complete review'}
        </button>
      </form>
    </div>
  )
}

export default function HumanReviewPage() {
  const [complaints, setComplaints] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        const [pendingReviews, departmentList] = await Promise.all([
          getPendingHumanReviews(),
          getDepartments(),
        ])

        setComplaints(pendingReviews)
        setDepartments(departmentList)
      } catch (err) {
        setError(err.message || 'Unable to load pending reviews.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  function handleComplete(id) {
    setComplaints((previous) =>
      previous.filter((complaint) => complaint.id !== id)
    )
    setSuccess(`Complaint #${id} review completed successfully.`)
  }

  if (loading) {
    return <div className="p-6">Loading pending reviews...</div>
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          AI Human Review
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Inspect AI assessments and verify flagged complaints before completing review.
        </p>
      </div>

      {success && (
        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="rounded-xl border border-line bg-white p-4">
        <p className="text-sm text-ink-muted">Pending reviews</p>
        <p className="mt-1 text-3xl font-bold">{complaints.length}</p>
      </div>

      {complaints.length === 0 ? (
        <div className="rounded-xl border border-line bg-white p-8 text-center">
          <h2 className="font-semibold text-ink">
            No pending reviews
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            All complaints currently flagged for human review have been processed.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {complaints.map((complaint) => (
            <ReviewCard
              key={complaint.id}
              complaint={complaint}
              departments={departments}
              onComplete={handleComplete}
            />
          ))}
        </div>
      )}
    </div>
  )
}
