import { Bell, Camera, ChartColumn, Lock, Mail, MapPin, MapPinned, Phone, Search, Smartphone, Workflow } from 'lucide-react'
import Card from '../../components/ui/Card.jsx'
import Button from '../../components/ui/Button.jsx'

function Hero({ badge, title, subtitle }) {
  return (
    <div className="border-b border-line bg-gradient-to-b from-brand-50 to-white">
      <div className="mx-auto max-w-3xl px-4 py-14 text-center sm:px-6">
        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">{badge}</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h1>
        <p className="mt-3 text-lg text-ink-muted">{subtitle}</p>
      </div>
    </div>
  )
}

const FEATURES = [
  { icon: Workflow, title: 'Guided reporting', text: 'A clean, validated form for title, description and category.' },
  { icon: Camera, title: 'Photo upload with preview', text: 'Attach a photo and see it before you submit.' },
  { icon: MapPinned, title: 'GPS-powered map', text: 'Use your current location, search a place, or drag the pin to the exact spot (OpenStreetMap).' },
  { icon: Search, title: 'Status tracking', text: 'Every complaint moves through Submitted, In Progress and Resolved, with dates.' },
  { icon: Bell, title: 'Notifications', text: 'In-app notifications and e-mail whenever your complaint changes.' },
  { icon: ChartColumn, title: 'Admin analytics', text: 'Charts by time, category and department, plus a live complaint map.' },
  { icon: MapPin, title: 'Department assignment', text: 'Admins route each complaint to the right department.' },
  { icon: Lock, title: 'Secure by design', text: 'Session login, BCrypt passwords, role-based access and CSRF protection.' },
  { icon: Smartphone, title: 'Fully responsive', text: 'Works on phones, tablets and desktops.' },
]

export function FeaturesPage() {
  return (
    <>
      <Hero badge="Features" title="Powerful features, simple experience" subtitle="Everything citizens and administrators need to close the loop on civic issues." />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <Card key={title} className="p-6">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" aria-hidden="true" /></span>
            <h3 className="mt-4 font-semibold text-ink">{title}</h3>
            <p className="mt-1 text-sm text-ink-muted">{text}</p>
          </Card>
        ))}
      </div>
    </>
  )
}

export function AboutPage() {
  return (
    <>
      <Hero badge="About" title="Building more responsive communities" subtitle="CivicConnect bridges the gap between citizens and local authorities." />
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-14 sm:px-6 md:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-ink">For citizens</h2>
          <p className="mt-2 text-sm text-ink-muted">Report potholes, garbage, drainage, water leakage, street light and traffic signal problems with a photo and an exact map location, then follow each complaint until it is resolved.</p>
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-ink">For administrators</h2>
          <p className="mt-2 text-sm text-ink-muted">See every complaint on a map and in analytics, assign it to a department, and update its status so citizens always know where things stand.</p>
        </Card>
        <Card className="p-6 md:col-span-2">
          <h2 className="text-lg font-semibold text-ink">Our commitment</h2>
          <p className="mt-2 text-sm text-ink-muted">Transparency, accountability and speed. Every complaint is recorded, routed and tracked so nothing falls through the cracks.</p>
        </Card>
      </div>
    </>
  )
}

export function ContactPage() {
  const items = [
    { icon: Mail, label: 'Email', value: 'support@civicconnect.com', href: 'mailto:support@civicconnect.com' },
    { icon: Phone, label: 'Phone', value: '+91 98765 43210', href: 'tel:+919876543210' },
    { icon: MapPin, label: 'Office', value: 'Nashik, Maharashtra, India' },
  ]
  return (
    <>
      <Hero badge="Contact" title="We'd love to hear from you" subtitle="Questions, feedback or partnership ideas — reach out anytime." />
      <div className="mx-auto grid max-w-4xl gap-6 px-4 py-14 sm:px-6 md:grid-cols-3">
        {items.map(({ icon: Icon, label, value, href }) => (
          <Card key={label} className="p-6 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" aria-hidden="true" /></span>
            <h2 className="mt-3 font-semibold text-ink">{label}</h2>
            {href ? <a href={href} className="mt-1 block text-sm text-brand-700 hover:underline">{value}</a> : <p className="mt-1 text-sm text-ink-muted">{value}</p>}
          </Card>
        ))}
        <div className="text-center md:col-span-3">
          <Button to="mailto:support@civicconnect.com" variant="secondary" onClick={(e) => { e.preventDefault(); window.location.href = 'mailto:support@civicconnect.com' }}>
            Send us an email
          </Button>
        </div>
      </div>
    </>
  )
}
