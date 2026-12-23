import Button from '../../components/ui/Button.jsx'

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-3 text-2xl font-bold text-ink">Page not found</h1>
      <p className="mt-2 text-ink-muted">The page you are looking for does not exist or has been moved.</p>
      <Button to="/" className="mt-6">Back to home</Button>
    </div>
  )
}
