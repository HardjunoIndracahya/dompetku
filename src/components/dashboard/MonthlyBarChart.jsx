import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompact, formatRupiah } from '../../lib/format'

export const INCOME_COLOR = '#10b981'
export const EXPENSE_COLOR = '#ef6461'

function ChartTooltip({ active, payload, label, hidden }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-gray-100 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-semibold text-gray-800">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-1.5 text-gray-600">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          {p.dataKey === 'income' ? 'Masuk' : 'Keluar'}:{' '}
          <span className="font-semibold text-gray-900">{hidden ? '••••' : formatRupiah(p.value)}</span>
        </p>
      ))}
    </div>
  )
}

export default function MonthlyBarChart({ data, hidden }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 8, right: 4, left: -8, bottom: 0 }} barGap={3}>
        <CartesianGrid vertical={false} stroke="#f1f5f9" />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: '#9ca3af' }}
        />
        <YAxis
          width={44}
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 10, fill: '#9ca3af' }}
          tickFormatter={(v) => (hidden ? '' : formatCompact(v))}
        />
        <Tooltip cursor={{ fill: '#f8fafc' }} content={<ChartTooltip hidden={hidden} />} />
        <Bar dataKey="income" fill={INCOME_COLOR} radius={[4, 4, 0, 0]} maxBarSize={14} />
        <Bar dataKey="expense" fill={EXPENSE_COLOR} radius={[4, 4, 0, 0]} maxBarSize={14} />
      </BarChart>
    </ResponsiveContainer>
  )
}
