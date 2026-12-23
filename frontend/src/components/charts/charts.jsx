import { useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Table2, ChartColumn } from 'lucide-react'
import Card from '../ui/Card.jsx'

// Single-series charts: one validated brand blue, recessive grid and axes.
const SERIES = '#257de0'
const GRID = '#e2e8f0'
const AXIS = '#64748b'
const tick = { fill: AXIS, fontSize: 12 }

/** Card with a title and a chart/table toggle so the numbers are never colour-only. */
export function ChartCard({ title, subtitle, rows, columns, children, className = '' }) {
  const [asTable, setAsTable] = useState(false)
  return (
    <Card className={`p-5 ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-ink">{title}</h3>
          {subtitle && <p className="text-xs text-ink-muted">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={() => setAsTable((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-ink-muted hover:bg-slate-100"
          aria-pressed={asTable}
        >
          {asTable ? <ChartColumn className="h-3.5 w-3.5" aria-hidden="true" /> : <Table2 className="h-3.5 w-3.5" aria-hidden="true" />}
          {asTable ? 'Chart' : 'Table'}
        </button>
      </div>
      {asTable ? (
        <div className="max-h-72 overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-white text-xs text-ink-muted">
              <tr>{columns.map((c) => <th key={c.key} className="py-1.5 pr-3 font-medium">{c.label}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r, i) => (
                <tr key={i}>{columns.map((c) => <td key={c.key} className="py-1.5 pr-3 tabular-nums text-ink">{r[c.key]}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </Card>
  )
}

function ChartTooltip({ active, payload, label, unit = 'complaints' }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-line bg-white px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold text-ink">{label}</p>
      <p className="text-ink-muted">
        <span className="font-semibold tabular-nums text-ink">{payload[0].value}</span> {unit}
      </p>
    </div>
  )
}

/** Complaints per day. `data`: [{ label, count }] */
export function TrendChart({ data }) {
  return (
    <div className="h-64" role="img" aria-label="Line chart of complaints submitted per day">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
          <defs>
            <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={SERIES} stopOpacity={0.18} />
              <stop offset="100%" stopColor={SERIES} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={{ stroke: GRID }} minTickGap={24} />
          <YAxis tick={tick} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: AXIS, strokeDasharray: '3 3' }} />
          <Area type="monotone" dataKey="count" stroke={SERIES} strokeWidth={2} fill="url(#trendFill)" activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Horizontal bars for category / department counts. `data`: [{ label, count }] */
export function HorizontalBars({ data, ariaLabel }) {
  const height = Math.max(180, data.length * 36 + 20)
  return (
    <div style={{ height }} role="img" aria-label={ariaLabel}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 24, bottom: 0, left: 0 }} barCategoryGap={10}>
          <CartesianGrid stroke={GRID} horizontal={false} />
          <XAxis type="number" tick={tick} tickLine={false} axisLine={false} allowDecimals={false} />
          <YAxis type="category" dataKey="label" tick={{ ...tick, fill: '#334155' }} tickLine={false} axisLine={false} width={150} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f1f5f9' }} />
          <Bar dataKey="count" fill={SERIES} barSize={18} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
