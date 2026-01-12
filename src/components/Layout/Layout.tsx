import type { ReactNode } from 'react'
import { Button } from '../common'
import styles from './Layout.module.css'

interface LayoutProps {
  children: ReactNode
  header?: ReactNode
  currentPath: string
  onBack: () => void
  onUp: () => void
  username?: string | null
}

function Breadcrumb({ path }: { path: string }) {
  if (!path) return <span className={styles.breadcrumb}>sourcedb</span>

  const segments = path.split('/').filter(Boolean)
  // Build cumulative paths for unique keys
  let cumulativePath = ''
  return (
    <span className={styles.breadcrumb}>
      <span className={styles.breadcrumbSegment}>sourcedb</span>
      {segments.map((segment) => {
        cumulativePath += `${segment}/`
        return (
          <span key={cumulativePath}>
            <span className={styles.breadcrumbSeparator}>/</span>
            <span className={styles.breadcrumbSegment}>{segment}</span>
          </span>
        )
      })}
    </span>
  )
}

export function Layout({ children, header, currentPath, onBack, onUp, username }: LayoutProps) {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>DartDB</h1>
        </div>
        <div className={styles.headerRight}>
          {header}
          {username && <span className={styles.username}>{username}</span>}
        </div>
      </header>

      <nav className={styles.nav}>
        <div className={styles.navButtons}>
          <Button variant="ghost" size="sm" onClick={onBack}>
            Back
          </Button>
          <Button variant="ghost" size="sm" onClick={onUp} disabled={!currentPath}>
            Up
          </Button>
        </div>
        <Breadcrumb path={currentPath} />
      </nav>

      <main className={styles.main}>{children}</main>
    </div>
  )
}
