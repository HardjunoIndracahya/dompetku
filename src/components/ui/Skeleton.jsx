export default function Skeleton({ className = '', style }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-gradient-to-r from-gray-200/80 via-gray-100 to-gray-200/80 dark:from-slate-800 dark:via-slate-700/80 dark:to-slate-800 ${className}`}
      style={style}
    />
  )
}
