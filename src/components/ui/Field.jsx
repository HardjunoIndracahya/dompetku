export function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-gray-600">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-gray-400">{hint}</span>}
    </label>
  )
}

export const inputClass =
  'w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100'

export function TextInput(props) {
  return <input className={inputClass} {...props} />
}

export function Select({ children, ...props }) {
  return (
    <select className={`${inputClass} appearance-none`} {...props}>
      {children}
    </select>
  )
}
