import styles from './SubdbSelector.module.css'

interface SubdbSelectorProps {
  subdbs: string[]
  selected: string
  onChange: (subdb: string) => void
  disabled?: boolean
}

export function SubdbSelector({ subdbs, selected, onChange, disabled }: SubdbSelectorProps) {
  return (
    <div className={styles.container}>
      <label htmlFor="subdb-select" className={styles.label}>
        Branch:
      </label>
      <select
        id="subdb-select"
        className={styles.select}
        value={selected}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      >
        {subdbs.map((subdb) => (
          <option key={subdb} value={subdb}>
            {subdb}
          </option>
        ))}
      </select>
    </div>
  )
}
