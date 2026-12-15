import { formatInputNumber, parseInputNumber } from '../../utils/format'
import { inputClass } from './Field'

/**
 * Rupiah amount input. `value` is a digits-only string ("150000"),
 * displayed live as "150.000" with an "Rp" prefix and tabular alignment.
 */
export default function AmountInput({ value, onChange, large = false, autoFocus, id }) {
  return (
    <div className="relative">
      <span
        className={`pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-semibold text-zinc-400 dark:text-zinc-500 ${large ? 'text-lg' : 'text-sm'}`}
      >
        Rp
      </span>
      <input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        placeholder="0"
        autoFocus={autoFocus}
        value={formatInputNumber(value)}
        onChange={(e) => onChange(parseInputNumber(e.target.value))}
        className={`${inputClass} tabular-nums ${large ? 'py-3.5 pl-11 text-2xl font-bold' : 'pl-10'}`}
      />
    </div>
  )
}
