import ReactMarkdown from 'react-markdown'

const components = {
  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="mb-2 list-disc space-y-1 pl-4 last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-4 last:mb-0">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => <strong className="font-bold text-zinc-900 dark:text-white">{children}</strong>,
  h1: ({ children }) => <h3 className="mb-1.5 text-sm font-bold text-zinc-900 dark:text-white">{children}</h3>,
  h2: ({ children }) => <h3 className="mb-1.5 text-sm font-bold text-zinc-900 dark:text-white">{children}</h3>,
  h3: ({ children }) => <h4 className="mb-1 text-sm font-semibold text-zinc-900 dark:text-white">{children}</h4>,
  code: ({ children }) => (
    <code className="rounded bg-indigo-500/10 px-1.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
      {children}
    </code>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mb-2 border-l-2 border-indigo-500 pl-3 text-zinc-600 last:mb-0 dark:text-zinc-300">
      {children}
    </blockquote>
  ),
}

export default function MarkdownMessage({ content }) {
  return (
    <div className="text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
      <ReactMarkdown components={components}>{content}</ReactMarkdown>
    </div>
  )
}
