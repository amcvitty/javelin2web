import type { DirectoryEntry as DirectoryEntryType } from '../../types/api'
import { Loading } from '../common'
import styles from './DirectoryBrowser.module.css'
import { DirectoryEntry } from './DirectoryEntry'

interface DirectoryBrowserProps {
  entries: DirectoryEntryType[]
  currentPath: string
  onNavigate: (path: string) => void
  isLoading: boolean
  error?: string | null
}

export function DirectoryBrowser({
  entries,
  currentPath,
  onNavigate,
  isLoading,
  error,
}: DirectoryBrowserProps) {
  const handleEntryClick = (entry: DirectoryEntryType) => {
    onNavigate(entry.path)
  }

  if (isLoading) {
    return <Loading message="Loading directory..." />
  }

  if (error) {
    return <div className={styles.error}>{error}</div>
  }

  if (entries.length === 0) {
    return (
      <div className={styles.empty}>
        {currentPath ? 'This directory is empty.' : 'No files found.'}
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.header}>Name</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <DirectoryEntry key={entry.path} entry={entry} onClick={handleEntryClick} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
