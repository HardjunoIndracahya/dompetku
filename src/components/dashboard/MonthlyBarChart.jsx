import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompact, formatRupiah } from '../../utils/format'
import { useTheme } from '../../context/ThemeContext'

export const INCOME_COLOR = '#14B8A6'
export const EXPENSE_COLOR = '#F43F5E'

function ChartTooltip({ active, payload, label, hidden }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-900/95 px-3.5 py-2.5 text-xs text-zinc-100 shadow-2xl backdrop-blur-xl">
      <p className="mb-1.5 font-bold text-white">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center justify-between gap-3 text-zinc-300">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
            {p.dataKey === 'income' ? 'Masuk' : 'Keluar'}
          </span>
          <span className="font-bold text-white tabular-nums">
            {hidden ? '••••' : formatRupiah(p.value)}
          </span>
        </p>
      ))}
    </div>
  )
}

export default function MonthlyBarChart({ data, hidden }) {
  const { dark } = useTheme()
  const gridColor = dark ? 'rgba(255,255,255,0.08)' : '#e4e4e7'
  const tickColor = dark ? '#a1a1aa' : '#71717a'
  const cursorFill = dark ? 'rgba(255,255,255,0.04)' : 'rgba(99,102,241,0.05)'

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 8, right: 6, left: -8, bottom: 0 }} barGap={4}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={gridColor} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: tickColor }}
        />
        <YAxis
          width={46}
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 10, fill: tickColor, fontVariantNumeric: 'tabular-nums' }}
          tickFormatter={(v) => (hidden ? '' : formatCompact(v))}
        />
        <Tooltip cursor={{ fill: cursorFill }} content={<ChartTooltip hidden={hidden} />} />
        <Bar dataKey="income" fill={INCOME_COLOR} radius={[6, 6, 0, 0]} maxBarSize={15} />
        <Bar dataKey="expense" fill={EXPENSE_COLOR} radius={[6, 6, 0, 0]} maxBarSize={15} />
      </BarChart>
    </ResponsiveContainer>
  )
}
