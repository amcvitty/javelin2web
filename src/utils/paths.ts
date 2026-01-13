import type { DirectoryEntry, KeyInfo } from '../types/api'

/**
 * Get the parent directory of a path.
 * "rates/pricing/model.py" -> "rates/pricing/"
 * "rates/pricing/" -> "rates/"
 * "rates/" -> ""
 * "" -> ""
 */
export function getParentPath(path: string): string {
  if (!path) return ''

  // Remove trailing slash if present
  const normalized = path.endsWith('/') ? path.slice(0, -1) : path

  const lastSlash = normalized.lastIndexOf('/')
  if (lastSlash === -1) return ''

  return normalized.slice(0, lastSlash + 1)
}

/**
 * Get the filename from a path.
 * "rates/pricing/model.py" -> "model.py"
 * "rates/pricing/" -> "pricing"
 * "model.py" -> "model.py"
 */
export function getFileName(path: string): string {
  if (!path) return ''

  // Remove trailing slash if present
  const normalized = path.endsWith('/') ? path.slice(0, -1) : path

  const lastSlash = normalized.lastIndexOf('/')
  if (lastSlash === -1) return normalized

  return normalized.slice(lastSlash + 1)
}

/**
 * Check if a path represents a directory (ends with /).
 */
export function isDirectoryPath(path: string): boolean {
  return path.endsWith('/')
}

/**
 * Extract immediate children from a flat list of keys with metadata.
 *
 * Given prefix "rates/" and keys [{path: "rates/a.py", ...}, {path: "rates/b/c.py", ...}]:
 * Returns: [{name: "a.py", path: "rates/a.py", isDirectory: false, size: ..., validFrom: ...},
 *           {name: "b", path: "rates/b/", isDirectory: true}]
 */
export function extractImmediateChildren(keys: KeyInfo[], prefix: string): DirectoryEntry[] {
  // Normalize prefix to end with / if not empty
  const normalizedPrefix = prefix ? (prefix.endsWith('/') ? prefix : `${prefix}/`) : ''
  const prefixLen = normalizedPrefix.length

  const seen = new Set<string>()
  const entries: DirectoryEntry[] = []

  for (const keyInfo of keys) {
    const key = keyInfo.path
    // Skip keys that don't start with prefix
    if (normalizedPrefix && !key.startsWith(normalizedPrefix)) continue

    // For root (empty prefix), skip keys that don't have content
    const remainder = key.slice(prefixLen)
    if (!remainder) continue

    const slashIndex = remainder.indexOf('/')

    if (slashIndex === -1) {
      // It's a file directly in this directory
      if (!seen.has(remainder)) {
        seen.add(remainder)
        entries.push({
          name: remainder,
          path: key,
          isDirectory: keyInfo.is_directory,
          size: keyInfo.size,
          validFrom: keyInfo.valid_from,
        })
      }
    } else {
      // It's a subdirectory
      const dirName = remainder.slice(0, slashIndex)
      const dirKey = `${dirName}/`
      if (!seen.has(dirKey)) {
        seen.add(dirKey)
        entries.push({
          name: dirName,
          path: normalizedPrefix + dirKey,
          isDirectory: true,
        })
      }
    }
  }

  return entries
}
