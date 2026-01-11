import styles from './Loading.module.css'

interface LoadingProps {
  message?: string
}

export function Loading({ message = 'Loading...' }: LoadingProps) {
  return (
    <div className={styles.container}>
      <div className={styles.spinner} />
      <span className={styles.message}>{message}</span>
    </div>
  )
}
