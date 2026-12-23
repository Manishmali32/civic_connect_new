import { CircleHelp, Construction, Droplets, Lightbulb, Trash2, TrafficCone, Waves } from 'lucide-react'

const ICONS = {
  ROAD_DAMAGE: Construction,
  DRAINAGE: Waves,
  GARBAGE: Trash2,
  WATER_LEAKAGE: Droplets,
  STREET_LIGHT: Lightbulb,
  TRAFFIC_SIGNAL: TrafficCone,
  OTHERS: CircleHelp,
}

export default function CategoryIcon({ category, className = 'h-5 w-5' }) {
  const Icon = ICONS[category] || CircleHelp
  return <Icon className={className} aria-hidden="true" />
}
