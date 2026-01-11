import type { DirectoryEntry as DirectoryEntryType } from '../../types/api'
import { Icon } from '../common'
import styles from './DirectoryBrowser.module.css'

interface DirectoryEntryProps {
  entry: DirectoryEntryType
  onClick: (entry: DirectoryEntryType) => void
}

export function DirectoryEntry({ entry, onClick }: DirectoryEntryProps) {
  return (
    <tr className={styles.row} onClick={() => onClick(entry)}>
      <td className={styles.cell}>
        <span className={styles.entryContent}>
          <Icon type={entry.isDirectory ? 'folder' : 'file'} size={18} />
          <span className={styles.name}>{entry.name}</span>
        </span>
      </td>
    </tr>
  )
}
