import React, { useState } from 'react'
import { HistoryIcon, SaveIcon, EditIcon, CheckIcon, CloseIcon } from './Icons.jsx'

/**
 * RevisionHistoryBar – Manual version control for resume drafts.
 * Users save versions manually (with optional name), rename any saved
 * version inline at any time, restore earlier versions, or delete them.
 */
export default function RevisionHistoryBar({
  history,
  activeId,
  canSave,
  onSaveVersion,
  onRenameVersion,
  onRestore,
  onDeleteVersion,
  onClearHistory,
}) {
  const [newName, setNewName]       = useState('')
  const [editingId, setEditingId]   = useState(null)
  const [editDraft, setEditDraft]   = useState('')

  const handleSaveClick = (e) => {
    e.preventDefault()
    if (!canSave) return
    onSaveVersion(newName.trim())
    setNewName('')
  }

  const startRename = (snap, e) => {
    e.stopPropagation()
    setEditingId(snap.id)
    setEditDraft(snap.name)
  }

  const commitRename = (id) => {
    const trimmed = editDraft.trim()
    if (trimmed) {
      onRenameVersion(id, trimmed)
    }
    setEditingId(null)
  }

  return (
    <div className="card px-4 py-3.5 space-y-3">
      {/* Top Row: Label + Manual Save Form */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <HistoryIcon className="w-4 h-4 text-amber shrink-0" />
          <span className="text-xs font-bold uppercase tracking-wide text-ink">
            Saved Versions ({history.length})
          </span>
        </div>

        <form onSubmit={handleSaveClick} className="flex items-center gap-2 flex-1 sm:flex-initial sm:justify-end">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={`Version ${history.length + 1} name (optional)`}
            disabled={!canSave}
            maxLength={40}
            className="flex-1 sm:w-52 px-3 py-1.5 text-xs bg-card border border-border rounded-full text-ink placeholder-ink-muted focus:border-apricot outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!canSave}
            className="inline-flex items-center gap-1.5 bg-amber text-white font-semibold text-xs px-3.5 py-1.5 rounded-full hover:bg-amber-hover transition-colors disabled:opacity-45 cursor-pointer shrink-0"
          >
            <SaveIcon className="w-3.5 h-3.5" />
            Save Version
          </button>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="text-xs text-ink-muted hover:text-amber font-medium px-2 py-1 cursor-pointer shrink-0"
            >
              Clear All
            </button>
          )}
        </form>
      </div>

      {/* Saved Versions List */}
      {history.length === 0 ? (
        <p className="text-xs text-ink-muted">No saved versions</p>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {history.map((snap, idx) => {
            const isActive = snap.id === activeId
            const isEditing = editingId === snap.id
            const prev = idx > 0 ? history[idx - 1].score : null
            const delta = prev !== null ? Math.round((snap.score - prev) * 10) / 10 : null

            if (isEditing) {
              return (
                <div
                  key={snap.id}
                  className="inline-flex items-center gap-1.5 bg-card border border-amber rounded-full px-2.5 py-1"
                >
                  <input
                    type="text"
                    value={editDraft}
                    onChange={(e) => setEditDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitRename(snap.id)
                      if (e.key === 'Escape') setEditingId(null)
                    }}
                    autoFocus
                    maxLength={40}
                    className="w-32 text-xs bg-white border border-border rounded-full px-2 py-0.5 text-ink outline-none focus:border-amber"
                  />
                  <button
                    type="button"
                    onClick={() => commitRename(snap.id)}
                    className="p-0.5 text-sage hover:text-ink cursor-pointer"
                    title="Save name"
                  >
                    <CheckIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="p-0.5 text-ink-muted hover:text-ink cursor-pointer"
                    title="Cancel"
                  >
                    <CloseIcon className="w-3 h-3" />
                  </button>
                </div>
              )
            }

            return (
              <div
                key={snap.id}
                onClick={() => onRestore(snap)}
                onDoubleClick={(e) => startRename(snap, e)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onRestore(snap)}
                title={`Click to restore "${snap.name}" (${snap.wordCount} words, ${snap.strongBullets} Strong XYZ)`}
                className={`inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full text-xs border transition-colors cursor-pointer num-tabular ${
                  isActive
                    ? 'bg-amber text-white border-amber font-semibold'
                    : 'bg-card text-ink border-border hover:border-apricot'
                }`}
              >
                <span className="max-w-[140px] truncate">{snap.name}</span>
                <span className="font-mono font-bold">{snap.score}</span>
                {delta !== null && delta !== 0 && (
                  <span
                    className={`text-[10px] font-mono px-1.5 rounded-full ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : delta > 0
                        ? 'bg-sage-soft text-sage'
                        : 'bg-apricot-soft text-amber'
                    }`}
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </span>
                )}
                <span className={`text-[10px] hidden md:inline ${isActive ? 'text-white/80' : 'text-ink-muted'}`}>
                  {snap.timeLabel}
                </span>

                <button
                  type="button"
                  onClick={(e) => startRename(snap, e)}
                  className={`p-0.5 rounded-full transition-colors cursor-pointer ${
                    isActive ? 'hover:bg-white/20 text-white' : 'hover:bg-border text-ink-muted hover:text-ink'
                  }`}
                  title="Rename version"
                  aria-label={`Rename ${snap.name}`}
                >
                  <EditIcon className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDeleteVersion(snap.id)
                  }}
                  className={`p-0.5 rounded-full transition-colors cursor-pointer ${
                    isActive ? 'hover:bg-white/20 text-white' : 'hover:bg-border text-ink-muted hover:text-red-700'
                  }`}
                  title="Delete version"
                  aria-label={`Delete ${snap.name}`}
                >
                  <CloseIcon className="w-3 h-3" />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
