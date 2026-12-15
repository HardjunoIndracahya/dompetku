export default function Skeleton({ className = '', style }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-zinc-200/80 dark:bg-zinc-800/80 ${className}`}
      style={style}
    />
  )
}
