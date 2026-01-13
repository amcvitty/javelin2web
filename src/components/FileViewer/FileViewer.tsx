import { useEffect, useState } from 'react'
import type { ObjectResponse, ObjectValue } from '../../types/api'
import { Button, Loading } from '../common'
import { CodeBlock } from './CodeBlock'
import styles from './FileViewer.module.css'

interface FileViewerProps {
  file: ObjectResponse | null
  isLoading: boolean
  error?: string | null
  onClose: () => void
  onSave?: (content: string) => Promise<void>
  canEdit?: boolean
  isEditing?: boolean
  onStartEdit?: () => void
  onCancelEdit?: () => void
  onShowHistory?: () => void
  onGoToLatest?: () => void
  isViewingOldVersion?: boolean
}

function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleString()
}

function isTextContent(file: ObjectResponse): boolean {
  return typeof file.value === 'object' && file.value !== null && 'content' in file.value
}

function getContent(file: ObjectResponse): string {
  if (isTextContent(file)) {
    return (file.value as ObjectValue).content
  }
  return JSON.stringify(file.value, null, 2)
}

export function FileViewer({
  file,
  isLoading,
  error,
  onClose,
  onSave,
  canEdit = false,
  isEditing = false,
  onStartEdit,
  onCancelEdit,
  onShowHistory,
  onGoToLatest,
  isViewingOldVersion = false,
}: FileViewerProps) {
  const [editedContent, setEditedContent] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // Initialize edited content when entering edit mode or when file changes
  useEffect(() => {
    if (isEditing && file) {
      setEditedContent(getContent(file))
      setSaveError(null)
    }
  }, [isEditing, file])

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
  const canEditFile = canEdit && isTextContent(file) && onSave && onStartEdit

  const handleCancel = () => {
    setEditedContent('')
    setSaveError(null)
    onCancelEdit?.()
  }

  const handleSave = async () => {
    if (!onSave) return

    setIsSaving(true)
    setSaveError(null)

    try {
      await onSave(editedContent)
      setEditedContent('')
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Button variant="ghost" size="sm" onClick={onClose} disabled={isSaving}>
          Back
        </Button>
        <h2 className={styles.title}>{file.path}</h2>
        <div className={styles.headerActions}>
          {onShowHistory && !isEditing && (
            <Button variant="ghost" size="sm" onClick={onShowHistory}>
              History
            </Button>
          )}
          {canEditFile && !isEditing && (
            <Button variant="primary" size="sm" onClick={onStartEdit}>
              Edit
            </Button>
          )}
        </div>
      </div>

      {isViewingOldVersion && (
        <div className={styles.versionWarning}>
          Viewing version {file.version}. This is a historical version and cannot be edited.{' '}
          {onGoToLatest && (
            <button type="button" className={styles.goToLatestLink} onClick={onGoToLatest}>
              Go to latest
            </button>
          )}
        </div>
      )}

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

      {saveError && <div className={styles.error}>{saveError}</div>}

      {isEditing ? (
        <div className={styles.editContent}>
          <textarea
            className={styles.textarea}
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            disabled={isSaving}
            aria-label="File content editor"
          />
          <div className={styles.actions}>
            <Button variant="ghost" size="sm" onClick={handleCancel} disabled={isSaving}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSave} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      ) : (
        <div className={styles.content}>
          <CodeBlock content={content} filename={file.path} />
        </div>
      )}
    </div>
  )
}
