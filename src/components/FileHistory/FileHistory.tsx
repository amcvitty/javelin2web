import type { ObjectHistoryResponse, ObjectResponse } from '../../types/api'
import { Button, Loading } from '../common'
import styles from './FileHistory.module.css'

interface FileHistoryProps {
  history: ObjectHistoryResponse | null
  isLoading: boolean
  error?: string | null
  onClose: () => void
  onSelectVersion: (version: number) => void
}

function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleString()
}

export function FileHistory({
  history,
  isLoading,
  error,
  onClose,
  onSelectVersion,
}: FileHistoryProps) {
  if (isLoading) {
    return <Loading message="Loading history..." />
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Back
          </Button>
        </div>
        <div className={styles.error}>{error}</div>
      </div>
    )
  }

  if (!history || history.versions.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Back
          </Button>
          <h2 className={styles.title}>Version History</h2>
        </div>
        <div className={styles.empty}>No version history available.</div>
      </div>
    )
  }

  // Sort versions from newest to oldest
  const sortedVersions = [...history.versions].sort((a, b) => b.version - a.version)
  const latestVersion = sortedVersions[0]?.version

  const handleRowClick = (version: ObjectResponse) => {
    onSelectVersion(version.version)
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Back
        </Button>
        <h2 className={styles.title}>Version History: {history.path}</h2>
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.tableHeader}>Version</th>
            <th className={styles.tableHeader}>Author</th>
            <th className={styles.tableHeaderRight}>Date</th>
          </tr>
        </thead>
        <tbody>
          {sortedVersions.map((version) => (
            <tr
              key={version.version}
              className={styles.row}
              onClick={() => handleRowClick(version)}
            >
              <td className={styles.cell}>
                <span className={styles.versionBadge}>v{version.version}</span>
                {version.version === latestVersion && (
                  <span className={styles.latestBadge}>Latest</span>
                )}
              </td>
              <td className={styles.cell}>{version.created_by}</td>
              <td className={styles.cellRight}>{formatDate(version.valid_from)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
