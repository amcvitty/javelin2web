import type { ReactNode } from 'react'
import { Button } from '../common'
import styles from './Layout.module.css'

interface LayoutProps {
  children: ReactNode
  header?: ReactNode
  currentPath: string
  onBack: () => void
  onUp: () => void
  onNavigate: (path: string) => void
  username?: string | null
}

interface BreadcrumbProps {
  path: string
  onNavigate: (path: string) => void
}

function Breadcrumb({ path, onNavigate }: BreadcrumbProps) {
  const segments = path.split('/').filter(Boolean)

  // Build array of { segment, cumulativePath } for rendering
  const breadcrumbItems: Array<{ segment: string; path: string }> = []
  let cumulativePath = ''
  for (const segment of segments) {
    cumulativePath += `${segment}/`
    breadcrumbItems.push({ segment, path: cumulativePath })
  }

  return (
    <span className={styles.breadcrumb}>
      <button type="button" className={styles.breadcrumbLink} onClick={() => onNavigate('')}>
        sourcedb
      </button>
      {breadcrumbItems.map((item, index) => {
        const isLast = index === breadcrumbItems.length - 1
        return (
          <span key={item.path}>
            <span className={styles.breadcrumbSeparator}>/</span>
            {isLast ? (
              <span className={styles.breadcrumbSegment}>{item.segment}</span>
            ) : (
              <button
                type="button"
                className={styles.breadcrumbLink}
                onClick={() => onNavigate(item.path)}
              >
                {item.segment}
              </button>
            )}
          </span>
        )
      })}
    </span>
  )
}

export function Layout({
  children,
  header,
  currentPath,
  onBack,
  onUp,
  onNavigate,
  username,
}: LayoutProps) {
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
        <Breadcrumb path={currentPath} onNavigate={onNavigate} />
      </nav>

      <main className={styles.main}>{children}</main>
    </div>
  )
}
