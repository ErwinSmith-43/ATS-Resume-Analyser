// =========================================================
// pdfParser.js  –  Client-Side Resume Text Extractor
// Author: sairishi25
//
// Supports:
//   - Plain .txt files  → FileReader.readAsText
//   - PDF .pdf files    → pdfjs-dist (runs entirely in browser)
// =========================================================

import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).toString()

/**
 * Extract plain text from a File object (.pdf or .txt).
 *
 * @param {File} file
 * @returns {Promise<string>}
 */
export async function extractTextFromFile(file) {
  const ext = file.name.split('.').pop().toLowerCase()

  if (ext === 'txt') {
    return readAsText(file)
  } else if (ext === 'pdf') {
    return extractTextFromPdf(file)
  } else {
    throw new Error(`Unsupported file type ".${ext}". Please upload a .pdf or .txt file.`)
  }
}

function readAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload  = e => resolve(e.target.result)
    reader.onerror = () => reject(new Error('Failed to read text file.'))
    reader.readAsText(file, 'UTF-8')
  })
}

/**
 * Extract text from a PDF file using pdfjs-dist while preserving line breaks
 * based on Y-coordinate deltas so section headers remain on their own lines.
 */
async function extractTextFromPdf(file) {
  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise

  const pageTexts = []
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page    = await pdf.getPage(pageNum)
    const content = await page.getTextContent()

    const lines = []
    let currentLine = []
    let lastY = null

    for (const item of content.items) {
      const str = item.str
      if (!str) continue
      const y = item.transform ? item.transform[5] : null

      if (lastY !== null && y !== null && Math.abs(y - lastY) > 2.5) {
        if (currentLine.length > 0) {
          lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim())
          currentLine = []
        }
      }
      currentLine.push(str)
      if (y !== null) lastY = y
    }

    if (currentLine.length > 0) {
      lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim())
    }

    pageTexts.push(lines.filter(Boolean).join('\n'))
  }

  return pageTexts.join('\n')
}

/**
 * Validate that extracted text meets a minimum character threshold.
 *
 * @param {string} text
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateExtractedText(text) {
  if (!text || text.trim().length === 0) {
    return { valid: false, error: 'The file appears to be empty or could not be parsed.' }
  }
  if (text.trim().length < 40) {
    return { valid: false, error: 'Too little text extracted (< 40 characters). The PDF may be image-based or encrypted.' }
  }
  return { valid: true }
}
