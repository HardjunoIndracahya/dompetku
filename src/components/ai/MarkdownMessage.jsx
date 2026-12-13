import ReactMarkdown from 'react-markdown'

const components = {
  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="mb-2 list-disc space-y-1 pl-4 last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-4 last:mb-0">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => <strong className="font-bold text-gray-900 dark:text-white">{children}</strong>,
  h1: ({ children }) => <h3 className="mb-1.5 text-sm font-bold text-gray-900 dark:text-white">{children}</h3>,
  h2: ({ children }) => <h3 className="mb-1.5 text-sm font-bold text-gray-900 dark:text-white">{children}</h3>,
  h3: ({ children }) => <h4 className="mb-1 text-sm font-semibold text-gray-900 dark:text-white">{children}</h4>,
  code: ({ children }) => (
    <code className="rounded bg-gray-100 px-1 py-0.5 text-xs font-medium text-brand-800 dark:bg-slate-800 dark:text-emerald-300">
      {children}
    </code>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mb-2 border-l-2 border-brand-500 pl-3 text-gray-600 last:mb-0 dark:text-slate-300">
      {children}
    </blockquote>
  ),
}

export default function MarkdownMessage({ content }) {
  return (
    <div className="text-sm leading-relaxed text-gray-800 dark:text-slate-200">
      <ReactMarkdown components={components}>{content}</ReactMarkdown>
    </div>
  )
}
