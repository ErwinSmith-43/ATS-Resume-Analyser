import React, { useState, useEffect, useRef } from 'react'
import InputWorkspace from './components/InputWorkspace.jsx'
import ScoreOverview from './components/ScoreOverview.jsx'
import SkillsMatrixTab from './components/SkillsMatrixTab.jsx'
import ParserXrayTab from './components/ParserXrayTab.jsx'
import RevisionHistoryBar from './components/RevisionHistoryBar.jsx'
import RubricModal from './components/RubricModal.jsx'
import { DocumentIcon, BookIcon } from './components/Icons.jsx'
import { analyzeResume } from './engine/atsAnalyzer.js'
import {
  STRONG_SAMPLE_RESUME,
  BASIC_DRAFT_RESUME,
  DUMMY_TEMPLATE_RESUME,
} from './data/sampleData.js'

const TABS = [
  { id: 'skills', label: 'Skills & Domain Matrix' },
  { id: 'xray',   label: 'ATS Parser X-Ray' },
]

const STORAGE_KEY = 'ats_saved_versions_v1'

function loadSavedVersions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export default function App() {
  const [resumeText,      setResumeText     ] = useState('')
  const [result,          setResult         ] = useState(null)
  const [previousScore,   setPreviousScore  ] = useState(null)
  const [activeTab,       setActiveTab      ] = useState('skills')
  const [error,           setError          ] = useState(null)
  const [analyzing,       setAnalyzing      ] = useState(false)
  const [indexOpen,       setIndexOpen      ] = useState(false)
  const [history,         setHistory        ] = useState(() => loadSavedVersions())
  const [activeSnapId,    setActiveSnapId   ] = useState(null)

  const lastScoreRef = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
    } catch {
      // ignore storage quota errors
    }
  }, [history])

  const runAnalysis = (text, { resetDelta = false, switchTab = false } = {}) => {
    setError(null)
    if (!text || !text.trim()) {
      setResult(null)
      setPreviousScore(null)
      lastScoreRef.current = null
      return null
    }

    try {
      const analysis = analyzeResume(text)
      if (resetDelta || lastScoreRef.current === null) {
        setPreviousScore(null)
      } else if (analysis.totalScore !== lastScoreRef.current) {
        setPreviousScore(lastScoreRef.current)
      }
      lastScoreRef.current = analysis.totalScore
      setResult(analysis)
      if (switchTab) setActiveTab('skills')
      return analysis
    } catch (err) {
      setError(err.message)
      return null
    }
  }

  const applyPreset = (text) => {
    lastScoreRef.current = null
    setPreviousScore(null)
    setActiveSnapId(null)
    setResumeText(text)
    runAnalysis(text, { resetDelta: true, switchTab: true })
  }

  const handleClear = () => {
    setResumeText('')
    setResult(null)
    setPreviousScore(null)
    setActiveSnapId(null)
    lastScoreRef.current = null
    setError(null)
  }

  const handleManualAnalyze = () => {
    setError(null)
    if (!resumeText.trim()) {
      setError('Please upload a .pdf/.txt resume or paste resume text before analyzing.')
      return
    }
    setAnalyzing(true)
    setTimeout(() => {
      runAnalysis(resumeText, { switchTab: !result })
      setAnalyzing(false)
    }, 0)
  }

  const handleSaveVersion = (customName) => {
    if (!resumeText.trim()) return
    const analysis = result || runAnalysis(resumeText)
    if (!analysis) return

    const now = new Date()
    const timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const snap = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: customName || `Version ${history.length + 1}`,
      text: resumeText,
      score: analysis.totalScore,
      wordCount: analysis.wordCount,
      strongBullets: analysis.bulletCounts.strong,
      timeLabel,
    }
    setHistory((prev) => [...prev, snap].slice(-12))
    setActiveSnapId(snap.id)
  }

  const handleRenameVersion = (id, newName) => {
    setHistory((prev) =>
      prev.map((snap) => (snap.id === id ? { ...snap, name: newName } : snap))
    )
  }

  const handleRestoreSnapshot = (snap) => {
    setResumeText(snap.text)
    setActiveSnapId(snap.id)
    runAnalysis(snap.text)
  }

  const handleDeleteVersion = (id) => {
    setHistory((prev) => prev.filter((snap) => snap.id !== id))
    if (activeSnapId === id) setActiveSnapId(null)
  }

  return (
    <div className="min-h-screen bg-ivory flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-white px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-apricot-soft border border-apricot flex items-center justify-center text-amber shrink-0">
            <DocumentIcon className="w-5 h-5" />
          </div>
          <h1 className="text-base sm:text-lg font-bold text-ink leading-tight">ATS Resume Analyser</h1>
        </div>

        <button
          type="button"
          onClick={() => setIndexOpen(true)}
          className="btn-icon font-semibold text-ink hover:border-amber hover:text-amber"
        >
          <BookIcon className="w-3.5 h-3.5 text-amber" />
          Scoring Index
        </button>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6 flex-1">
        {/* Manual Saved Versions */}
        <RevisionHistoryBar
          history={history}
          activeId={activeSnapId}
          canSave={Boolean(resumeText.trim())}
          onSaveVersion={handleSaveVersion}
          onRenameVersion={handleRenameVersion}
          onRestore={handleRestoreSnapshot}
          onDeleteVersion={handleDeleteVersion}
          onClearHistory={() => { setHistory([]); setActiveSnapId(null) }}
        />

        <InputWorkspace
          value={resumeText}
          onChange={setResumeText}
          onLoadStrong={() => applyPreset(STRONG_SAMPLE_RESUME)}
          onLoadBasic={() => applyPreset(BASIC_DRAFT_RESUME)}
          onLoadDummy={() => applyPreset(DUMMY_TEMPLATE_RESUME)}
          onClear={handleClear}
          onAnalyze={handleManualAnalyze}
          analyzing={analyzing}
          error={error}
        />

        {result ? (
          <section className="space-y-6">
            <ScoreOverview
              result={result}
              previousScore={previousScore}
              onSelectTab={setActiveTab}
            />

            {/* Segmented Tab Bar */}
            <div className="inline-flex flex-wrap items-center gap-1.5 bg-card border border-border p-1.5 rounded-full">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={activeTab === tab.id ? 'tab-active' : 'tab-inactive'}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'skills' && (
              <SkillsMatrixTab result={result} />
            )}
            {activeTab === 'xray' && (
              <ParserXrayTab result={result} />
            )}
          </section>
        ) : !analyzing ? (
          <div className="card p-8 text-center text-ink-muted">
            <p className="text-sm font-medium text-ink">Upload or paste a resume to analyze.</p>
          </div>
        ) : null}
      </main>

      <RubricModal open={indexOpen} onClose={() => setIndexOpen(false)} />
    </div>
  )
}
