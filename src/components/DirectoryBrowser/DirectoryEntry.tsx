import type { MouseEvent } from 'react'
import type { DirectoryEntry as DirectoryEntryType } from '../../types/api'
import { Button, Icon } from '../common'
import styles from './DirectoryBrowser.module.css'

interface DirectoryEntryProps {
  entry: DirectoryEntryType
  onClick: (entry: DirectoryEntryType) => void
  onEdit?: (path: string) => void
  onDelete?: (path: string) => void
  canEdit?: boolean
}

export function DirectoryEntry({
  entry,
  onClick,
  onEdit,
  onDelete,
  canEdit = false,
}: DirectoryEntryProps) {
  const handleEdit = (e: MouseEvent) => {
    e.stopPropagation()
    onEdit?.(entry.path)
  }

  const handleDelete = (e: MouseEvent) => {
    e.stopPropagation()
    if (window.confirm(`Delete "${entry.name}"?`)) {
      onDelete?.(entry.path)
    }
  }

  const showActions = canEdit && !entry.isDirectory

  return (
    <tr className={styles.row} onClick={() => onClick(entry)}>
      <td className={styles.cell}>
        <span className={styles.entryContent}>
          <Icon type={entry.isDirectory ? 'folder' : 'file'} size={18} />
          <span className={styles.name}>{entry.name}</span>
        </span>
      </td>
      {canEdit && (
        <td className={styles.cellActions}>
          {showActions && (
            <span className={styles.actions}>
              <Button variant="ghost" size="sm" onClick={handleEdit}>
                Edit
              </Button>
              <Button variant="ghost" size="sm" onClick={handleDelete}>
                Delete
              </Button>
            </span>
          )}
        </td>
      )}
    </tr>
  )
}
