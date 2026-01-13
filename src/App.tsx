import { useCallback, useEffect, useMemo, useState } from 'react'
import { deleteObject, putObject } from './api/client'
import { DirectoryBrowser } from './components/DirectoryBrowser'
import { FileViewer } from './components/FileViewer'
import { Layout } from './components/Layout'
import { SubdbSelector } from './components/SubdbSelector'
import { useKeys, useObject, useSubdbs } from './hooks'
import { getUserFromJwt } from './utils/jwt'
import { getParentPath, isDirectoryPath } from './utils/paths'

interface UrlState {
  path: string
  edit: boolean
}

function getUrlState(): UrlState {
  const params = new URLSearchParams(window.location.search)
  return {
    path: params.get('path') || '',
    edit: params.get('edit') === 'true',
  }
}

function App() {
  const [urlState, setUrlState] = useState(getUrlState)
  const [selectedSubdb, setSelectedSubdb] = useState('prod')

  const { path, edit: isEditing } = urlState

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
  } = useObject(filePath, [selectedSubdb])

  // URL navigation
  const navigate = useCallback((newPath: string, edit = false) => {
    const url = new URL(window.location.href)
    if (newPath) {
      url.searchParams.set('path', newPath)
    } else {
      url.searchParams.delete('path')
    }
    if (edit) {
      url.searchParams.set('edit', 'true')
    } else {
      url.searchParams.delete('edit')
    }
    window.history.pushState({}, '', url)
    setUrlState({ path: newPath, edit })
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
      navigate(filePath, false)
    },
    [filePath, selectedSubdb, refetchFile, navigate],
  )

  const handleStartEdit = useCallback(() => {
    if (filePath) {
      navigate(filePath, true)
    }
  }, [filePath, navigate])

  const handleCancelEdit = useCallback(() => {
    if (filePath) {
      navigate(filePath, false)
    }
  }, [filePath, navigate])

  const handleSubdbChange = useCallback((subdb: string) => {
    setSelectedSubdb(subdb)
  }, [])

  const handleEditFromBrowser = useCallback(
    (filePath: string) => {
      navigate(filePath, true)
    },
    [navigate],
  )

  const handleDeleteFromBrowser = useCallback(
    async (filePath: string) => {
      try {
        await deleteObject(filePath, selectedSubdb)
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
        <FileViewer
          file={file}
          isLoading={fileLoading}
          error={fileError}
          onClose={handleCloseFile}
          onSave={handleSaveFile}
          canEdit={canEdit}
          isEditing={isEditing}
          onStartEdit={handleStartEdit}
          onCancelEdit={handleCancelEdit}
        />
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
