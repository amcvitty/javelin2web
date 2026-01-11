import type { ObjectResponse, ObjectValue } from '../../types/api'
import { Button, Loading } from '../common'
import styles from './FileViewer.module.css'

interface FileViewerProps {
  file: ObjectResponse | null
  isLoading: boolean
  error?: string | null
  onClose: () => void
}

function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleString()
}

function getContent(file: ObjectResponse): string {
  if (typeof file.value === 'object' && file.value !== null && 'content' in file.value) {
    return (file.value as ObjectValue).content
  }
  return JSON.stringify(file.value, null, 2)
}

export function FileViewer({ file, isLoading, error, onClose }: FileViewerProps) {
  if (isLoading) {
    return <Loading message="Loading file..." />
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

  if (!file) {
    return null
  }

  const content = getContent(file)

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Back
        </Button>
        <h2 className={styles.title}>{file.path}</h2>
      </div>

      <div className={styles.metadata}>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>Version:</span>
          <span className={styles.metaValue}>{file.version}</span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>Branch:</span>
          <span className={styles.metaValue}>{file.subdb}</span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>Author:</span>
          <span className={styles.metaValue}>{file.created_by}</span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>Modified:</span>
          <span className={styles.metaValue}>{formatDate(file.valid_from)}</span>
        </div>
      </div>

      <div className={styles.content}>
        <pre className={styles.code}>{content}</pre>
      </div>
    </div>
  )
}
