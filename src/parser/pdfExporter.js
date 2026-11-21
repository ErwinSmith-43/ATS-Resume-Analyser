// =========================================================
// pdfExporter.js – Client-Side Resume Text to PDF Exporter
// Author: sairishi25
//
// Exports the live resume editor text as a clean, selectable-text
// A4 PDF file using jsPDF (100% browser-local, ATS-parseable).
// =========================================================

import { jsPDF } from 'jspdf'

const ALL_CAPS_HEADER_REGEX = /^[A-Z][A-Z\s&/]{2,45}$/

/**
 * Export plain resume text as an A4 PDF download.
 *
 * @param {string} text
 * @param {string} [filename='resume.pdf']
 */
export function exportResumeTextToPdf(text, filename = 'resume.pdf') {
  if (!text || !text.trim()) return

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  })

  const marginX = 15
  const marginTop = 16
  const marginBottom = 16
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const maxWidth = pageWidth - marginX * 2
  const lineHeight = 5.2

  let y = marginTop
  const lines = text.replace(/\r\n/g, '\n').split('\n')

  for (const rawLine of lines) {
    const trimmed = rawLine.trim()
    if (!trimmed) {
      y += 2.6
      if (y > pageHeight - marginBottom) {
        doc.addPage()
        y = marginTop
      }
      continue
    }

    const isHeader = ALL_CAPS_HEADER_REGEX.test(trimmed)
    doc.setFont('helvetica', isHeader ? 'bold' : 'normal')
    doc.setFontSize(isHeader ? 11 : 10)

    const wrapped = doc.splitTextToSize(rawLine, maxWidth)
    for (const part of wrapped) {
      if (y + lineHeight > pageHeight - marginBottom) {
        doc.addPage()
        y = marginTop
      }
      doc.text(part, marginX, y)
      y += lineHeight
    }

    if (isHeader) {
      y += 0.8
    }
  }

  doc.save(filename)
}
