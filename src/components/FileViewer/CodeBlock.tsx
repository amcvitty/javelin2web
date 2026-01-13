import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface CodeBlockProps {
  content: string
  filename: string
}

const EXTENSION_TO_LANGUAGE: Record<string, string> = {
  py: 'python',
  js: 'javascript',
  ts: 'typescript',
  tsx: 'tsx',
  jsx: 'jsx',
  json: 'json',
  css: 'css',
  html: 'html',
  md: 'markdown',
  yaml: 'yaml',
  yml: 'yaml',
  sql: 'sql',
  sh: 'bash',
  bash: 'bash',
}

function getLanguageFromFilename(filename: string): string | undefined {
  const ext = filename.split('.').pop()?.toLowerCase()
  return ext ? EXTENSION_TO_LANGUAGE[ext] : undefined
}

export function CodeBlock({ content, filename }: CodeBlockProps) {
  const language = getLanguageFromFilename(filename)

  if (!language) {
    // No syntax highlighting for unknown file types
    return <pre style={plainStyle}>{content}</pre>
  }

  return (
    <SyntaxHighlighter
      language={language}
      style={vscDarkPlus}
      customStyle={customStyle}
      showLineNumbers={false}
    >
      {content}
    </SyntaxHighlighter>
  )
}

const customStyle: React.CSSProperties = {
  margin: 0,
  padding: 0,
  background: 'transparent',
  fontSize: '0.875rem',
  lineHeight: 1.5,
}

const plainStyle: React.CSSProperties = {
  margin: 0,
  fontFamily: "var(--font-mono, 'SF Mono', 'Menlo', 'Monaco', monospace)",
  fontSize: '0.875rem',
  lineHeight: 1.5,
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
}
