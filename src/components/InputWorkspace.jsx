import React, { useState, useRef } from 'react'
import { extractTextFromFile, validateExtractedText } from '../parser/pdfParser.js'
import { exportResumeTextToPdf } from '../parser/pdfExporter.js'
import { UploadIcon, DocumentIcon, CopyIcon, CheckIcon, DownloadIcon } from './Icons.jsx'

/**
 * InputWorkspace – Single-resume Diagnostic Workbench input & live editor.
 * Supports drag-and-drop .pdf/.txt upload, text editing with word/line/char counts,
 * Copy & Download PDF actions, calibrated presets, and manual Analyze CTA.
 */
export default function InputWorkspace({
  value,
  onChange,
  onLoadStrong,
  onLoadBasic,
  onLoadDummy,
  onClear,
  onAnalyze,
  analyzing,
  error: externalError,
}) {
  const [dragging, setDragging]     = useState(false)
  const [fileName, setFileName]     = useState(null)
  const [parseError, setParseError] = useState(null)
  const [loading, setLoading]       = useState(false)
  const [copied, setCopied]         = useState(false)
  const inputRef = useRef(null)

  const handleFile = async (file) => {
    if (!file) return
    setLoading(true)
    setParseError(null)
    try {
      const text = await extractTextFromFile(file)
      const validation = validateExtractedText(text)
      if (!validation.valid) {
        setParseError(validation.error)
        return
      }
      setFileName(file.name)
      onChange(text)
    } catch (err) {
      setParseError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleTextChange = (e) => {
    setFileName(null)
    setParseError(null)
    onChange(e.target.value)
  }

  const handleClear = () => {
    setFileName(null)
    setParseError(null)
    if (inputRef.current) inputRef.current.value = ''
    onClear()
  }

  const handlePreset = (fn) => {
    setFileName(null)
    setParseError(null)
    if (inputRef.current) inputRef.current.value = ''
    fn()
  }

  const handleCopyText = async () => {
    if (!value.trim()) return
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // ignore clipboard errors in restricted environments
    }
  }

  const handleDownloadPdf = () => {
    if (!value.trim()) return
    const baseName = fileName ? fileName.replace(/\.[^.]+$/, '') : 'resume'
    exportResumeTextToPdf(value, `${baseName}.pdf`)
  }

  const rawWords = value.trim() ? value.trim().split(/\s+/).filter(Boolean).length : 0
  const lineCount = value ? value.replace(/\r\n/g, '\n').split('\n').length : 0
  const charCount = value.length

  return (
    <section className="card p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-base font-bold text-ink">Resume Input &amp; Editor</h2>

        <div className="flex flex-wrap items-center gap-1.5 num-tabular">
          {fileName && (
            <span className="inline-flex items-center gap-1.5 text-xs bg-apricot-soft text-amber border border-apricot px-2.5 py-1 rounded-full font-medium truncate max-w-[170px]">
              <DocumentIcon className="w-3.5 h-3.5 shrink-0" />
              {fileName}
            </span>
          )}
          <span className="text-xs font-mono text-ink-muted bg-card border border-border px-2.5 py-1 rounded-full">
            {rawWords}w
          </span>
          <span className="text-xs font-mono text-ink-muted bg-card border border-border px-2.5 py-1 rounded-full">
            {lineCount}L
          </span>
          <span className="text-xs font-mono text-ink-muted bg-card border border-border px-2.5 py-1 rounded-full hidden sm:inline">
            {charCount}c
          </span>
        </div>
      </div>

      {/* Upload Dropzone */}
      <div
        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors duration-150
          ${dragging ? 'border-amber bg-apricot-soft' : 'border-border bg-card hover:border-apricot'}`}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />
        {loading ? (
          <p className="text-sm text-amber font-medium animate-pulse">Extracting resume text locally...</p>
        ) : (
          <div className="flex flex-col items-center gap-1">
            <UploadIcon className="w-5 h-5 text-amber" />
            <p className="text-sm font-medium text-ink">
              {dragging ? 'Drop resume here' : 'Drop .pdf or .txt resume, or click to browse'}
            </p>
          </div>
        )}
      </div>

      {(parseError || externalError) && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
          {parseError || externalError}
        </p>
      )}

      {/* Editable Resume Textarea + Editor Toolbar */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <label htmlFor="resume-editor" className="text-xs font-semibold text-ink-muted uppercase tracking-wide">
            Resume Text Editor
          </label>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyText}
              disabled={!value.trim()}
              className="btn-icon py-1 px-2.5 text-[11px] disabled:opacity-45"
              title="Copy resume text"
            >
              {copied ? <CheckIcon className="w-3 h-3 text-sage" /> : <CopyIcon className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={!value.trim()}
              className="btn-icon py-1 px-2.5 text-[11px] font-semibold text-ink hover:border-amber hover:text-amber disabled:opacity-45"
              title="Download resume text as a PDF file"
            >
              <DownloadIcon className="w-3 h-3" />
              Download PDF
            </button>
          </div>
        </div>

        <textarea
          id="resume-editor"
          className="w-full min-h-[260px] text-xs sm:text-sm text-ink placeholder-ink-muted resize-y outline-none
                     bg-card border border-border rounded-xl p-4 leading-relaxed
                     focus:border-apricot transition-colors duration-150 font-mono"
          placeholder="Paste your resume content here (Education, Technical Skills, Projects, Experience, Achievements)..."
          value={value}
          onChange={handleTextChange}
          rows={12}
          spellCheck={false}
        />
      </div>

      {/* Sample Presets + Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" className="btn-secondary" onClick={() => handlePreset(onLoadStrong)}>
            Strong B.Tech Sample
          </button>
          <button type="button" className="btn-secondary" onClick={() => handlePreset(onLoadBasic)}>
            Average Draft
          </button>
          <button type="button" className="btn-secondary" onClick={() => handlePreset(onLoadDummy)}>
            Dummy NULL Template
          </button>
          <button type="button" className="btn-secondary" onClick={handleClear}>
            Clear
          </button>
        </div>

        <button
          type="button"
          className="btn-primary flex items-center justify-center gap-2 disabled:opacity-60 shrink-0"
          onClick={onAnalyze}
          disabled={analyzing}
        >
          {analyzing ? 'Analyzing...' : 'Analyze Resume ->'}
        </button>
      </div>
    </section>
  )
}
