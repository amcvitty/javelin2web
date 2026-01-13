import { useCallback, useEffect, useMemo, useState } from 'react'
import { deleteObject, putObject } from './api/client'
import { DirectoryBrowser } from './components/DirectoryBrowser'
import { FileHistory } from './components/FileHistory'
import { FileViewer } from './components/FileViewer'
import { Layout } from './components/Layout'
import { SubdbSelector } from './components/SubdbSelector'
import { useKeys, useObject, useObjectHistory, useSubdbs } from './hooks'
import { getUserFromJwt } from './utils/jwt'
import { getParentPath, isDirectoryPath } from './utils/paths'

interface UrlState {
  path: string
  edit: boolean
  version: number | undefined
  history: boolean
}

function getUrlState(): UrlState {
  const params = new URLSearchParams(window.location.search)
  const versionParam = params.get('version')
  return {
    path: params.get('path') || '',
    edit: params.get('edit') === 'true',
    version: versionParam ? Number.parseInt(versionParam, 10) : undefined,
    history: params.get('history') === 'true',
  }
}

interface NavigateOptions {
  edit?: boolean
  version?: number
  history?: boolean
}

function App() {
  const [urlState, setUrlState] = useState(getUrlState)
  const [selectedSubdb, setSelectedSubdb] = useState('prod')

  const { path, edit: isEditing, version, history: isViewingHistory } = urlState

  // Get current user from JWT
  const username = useMemo(() => getUserFromJwt(import.meta.env.VITE_JWT), [])

  // Fetch subdbs
  const { subdbs, isLoading: subdbsLoading, error: subdbsError } = useSubdbs()

  // Fetch directory contents
  const directoryPath = isDirectoryPath(path) || path === '' ? path : ''
  const {
    entries,
    isLoading: keysLoading,
    error: keysError,
    refetch: refetchKeys,
  } = useKeys(selectedSubdb, directoryPath)

  // Fetch file content if viewing a file
  const filePath = path && !isDirectoryPath(path) ? path : null
  const {
    file,
    isLoading: fileLoading,
    error: fileError,
    refetch: refetchFile,
  } = useObject(filePath, [selectedSubdb], version)

  // Fetch file history
  const {
    history: fileHistory,
    isLoading: historyLoading,
    error: historyError,
  } = useObjectHistory(isViewingHistory ? filePath : null, [selectedSubdb])

  // URL navigation
  const navigate = useCallback((newPath: string, options: NavigateOptions = {}) => {
    const url = new URL(window.location.href)
    if (newPath) {
      url.searchParams.set('path', newPath)
    } else {
      url.searchParams.delete('path')
    }
    if (options.edit) {
      url.searchParams.set('edit', 'true')
    } else {
      url.searchParams.delete('edit')
    }
    if (options.version !== undefined) {
      url.searchParams.set('version', options.version.toString())
    } else {
      url.searchParams.delete('version')
    }
    if (options.history) {
      url.searchParams.set('history', 'true')
    } else {
      url.searchParams.delete('history')
    }
    window.history.pushState({}, '', url)
    setUrlState({
      path: newPath,
      edit: options.edit || false,
      version: options.version,
      history: options.history || false,
    })
  }, [])

  // Handle browser back/forward
  useEffect(() => {
    const handlePopState = () => {
      setUrlState(getUrlState())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Navigation handlers
  const handleBack = useCallback(() => {
    window.history.back()
  }, [])

  const handleUp = useCallback(() => {
    const parentPath = getParentPath(path)
    navigate(parentPath)
  }, [path, navigate])

  const handleNavigate = useCallback(
    (newPath: string) => {
      navigate(newPath)
    },
    [navigate],
  )

  const handleCloseFile = useCallback(() => {
    const parentPath = getParentPath(path)
    navigate(parentPath)
  }, [path, navigate])

  const handleSaveFile = useCallback(
    async (content: string) => {
      if (!filePath) return
      await putObject(filePath, { content }, selectedSubdb)
      refetchFile()
      // Exit edit mode after save
      navigate(filePath)
    },
    [filePath, selectedSubdb, refetchFile, navigate],
  )

  const handleStartEdit = useCallback(() => {
    if (filePath) {
      navigate(filePath, { edit: true })
    }
  }, [filePath, navigate])

  const handleCancelEdit = useCallback(() => {
    if (filePath) {
      navigate(filePath)
    }
  }, [filePath, navigate])

  const handleShowHistory = useCallback(() => {
    if (filePath) {
      navigate(filePath, { history: true })
    }
  }, [filePath, navigate])

  const handleSelectVersion = useCallback(
    (selectedVersion: number) => {
      if (filePath) {
        navigate(filePath, { version: selectedVersion })
      }
    },
    [filePath, navigate],
  )

  const handleCloseHistory = useCallback(() => {
    if (filePath) {
      navigate(filePath)
    }
  }, [filePath, navigate])

  const handleGoToLatest = useCallback(() => {
    if (filePath) {
      navigate(filePath)
    }
  }, [filePath, navigate])

  const handleSubdbChange = useCallback((subdb: string) => {
    setSelectedSubdb(subdb)
  }, [])

  const handleEditFromBrowser = useCallback(
    (browserFilePath: string) => {
      navigate(browserFilePath, { edit: true })
    },
    [navigate],
  )

  const handleDeleteFromBrowser = useCallback(
    async (browserFilePath: string) => {
      try {
        await deleteObject(browserFilePath, selectedSubdb)
        refetchKeys()
      } catch (err) {
        alert(err instanceof Error ? err.message : 'Failed to delete')
      }
    },
    [selectedSubdb, refetchKeys],
  )

  // Determine if viewing file or directory
  const isViewingFile = filePath !== null
  const canEdit = !!import.meta.env.VITE_JWT
  // Only allow editing the latest version (no version param means latest)
  const canEditCurrentFile = canEdit && version === undefined

  return (
    <Layout
      currentPath={path}
      onBack={handleBack}
      onUp={handleUp}
      onNavigate={handleNavigate}
      username={username}
      header={
        <SubdbSelector
          subdbs={subdbs.length > 0 ? subdbs : ['prod']}
          selected={selectedSubdb}
          onChange={handleSubdbChange}
          disabled={subdbsLoading}
        />
      }
    >
      {subdbsError && (
        <div style={{ color: 'var(--color-error)' }}>Failed to load subdbs: {subdbsError}</div>
      )}

      {isViewingFile ? (
        isViewingHistory ? (
          <FileHistory
            history={fileHistory}
            isLoading={historyLoading}
            error={historyError}
            onClose={handleCloseHistory}
            onSelectVersion={handleSelectVersion}
          />
        ) : (
          <FileViewer
            file={file}
            isLoading={fileLoading}
            error={fileError}
            onClose={handleCloseFile}
            onSave={handleSaveFile}
            canEdit={canEditCurrentFile}
            isEditing={isEditing}
            onStartEdit={handleStartEdit}
            onCancelEdit={handleCancelEdit}
            onShowHistory={handleShowHistory}
            onGoToLatest={handleGoToLatest}
            isViewingOldVersion={version !== undefined}
          />
        )
      ) : (
        <DirectoryBrowser
          entries={entries}
          currentPath={path}
          onNavigate={handleNavigate}
          onEdit={handleEditFromBrowser}
          onDelete={handleDeleteFromBrowser}
          isLoading={keysLoading}
          error={keysError}
          canEdit={canEdit}
        />
      )}
    </Layout>
  )
}

export default App
