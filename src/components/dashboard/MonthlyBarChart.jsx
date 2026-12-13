import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompact, formatRupiah } from '../../utils/format'
import { useTheme } from '../../context/ThemeContext'

export const INCOME_COLOR = '#10b981'
export const EXPENSE_COLOR = '#ef6461'

function ChartTooltip({ active, payload, label, hidden }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-gray-100 bg-white px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <p className="mb-1 font-semibold text-gray-800 dark:text-slate-100">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-1.5 text-gray-600 dark:text-slate-300">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          {p.dataKey === 'income' ? 'Masuk' : 'Keluar'}:{' '}
          <span className="font-semibold text-gray-900 dark:text-slate-100">
            {hidden ? '••••' : formatRupiah(p.value)}
          </span>
        </p>
      ))}
    </div>
  )
}

export default function MonthlyBarChart({ data, hidden }) {
  const { dark } = useTheme()
  const gridColor = dark ? '#1e293b' : '#f1f5f9'
  const tickColor = dark ? '#94a3b8' : '#9ca3af'
  const cursorFill = dark ? '#1e293b' : '#f8fafc'

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 8, right: 4, left: -8, bottom: 0 }} barGap={3}>
        <CartesianGrid vertical={false} stroke={gridColor} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: tickColor }}
        />
        <YAxis
          width={44}
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 10, fill: tickColor }}
          tickFormatter={(v) => (hidden ? '' : formatCompact(v))}
        />
        <Tooltip cursor={{ fill: cursorFill }} content={<ChartTooltip hidden={hidden} />} />
        <Bar dataKey="income" fill={INCOME_COLOR} radius={[4, 4, 0, 0]} maxBarSize={14} />
        <Bar dataKey="expense" fill={EXPENSE_COLOR} radius={[4, 4, 0, 0]} maxBarSize={14} />
      </BarChart>
    </ResponsiveContainer>
  )
}
