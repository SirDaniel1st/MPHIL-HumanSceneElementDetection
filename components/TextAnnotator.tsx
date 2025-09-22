'use client'

import { useState, useRef, useEffect } from 'react'
import { AnnotationLabel } from '@/lib/supabase'

interface TextAnnotatorProps {
  text: string
  labels: string[]
  onAnnotationsChange: (annotations: AnnotationLabel[]) => void
  initialAnnotations?: AnnotationLabel[]
}

// Color palette for different labels
const LABEL_COLORS = [
  'bg-blue-200 text-blue-800 border-blue-300',
  'bg-green-200 text-green-800 border-green-300',
  'bg-yellow-200 text-yellow-800 border-yellow-300',
  'bg-purple-200 text-purple-800 border-purple-300',
  'bg-pink-200 text-pink-800 border-pink-300',
  'bg-indigo-200 text-indigo-800 border-indigo-300',
  'bg-red-200 text-red-800 border-red-300',
  'bg-orange-200 text-orange-800 border-orange-300',
  'bg-teal-200 text-teal-800 border-teal-300',
  'bg-cyan-200 text-cyan-800 border-cyan-300',
]

const getLabelColor = (label: string, labels: string[]) => {
  const index = labels.indexOf(label)
  return LABEL_COLORS[index % LABEL_COLORS.length]
}

export default function TextAnnotator({ 
  text, 
  labels, 
  onAnnotationsChange, 
  initialAnnotations = [] 
}: TextAnnotatorProps) {
  const [annotations, setAnnotations] = useState<AnnotationLabel[]>(initialAnnotations)
  const [selectedText, setSelectedText] = useState('')
  const [selectedRange, setSelectedRange] = useState<{ start: number; end: number } | null>(null)
  const [selectedLabel, setSelectedLabel] = useState('')
  const [isSelecting, setIsSelecting] = useState(false)
  const [activeLabel, setActiveLabel] = useState<string | null>(null)
  const textRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    onAnnotationsChange(annotations)
  }, [annotations, onAnnotationsChange])

  const handleMouseUp = () => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return

    const range = selection.getRangeAt(0)
    const selectedText = selection.toString().trim()
    
    if (selectedText.length === 0) return

    // Get the start and end positions relative to our text container
    const textNode = textRef.current?.firstChild
    if (!textNode) return

    const preCaretRange = range.cloneRange()
    preCaretRange.selectNodeContents(textRef.current!)
    preCaretRange.setEnd(range.startContainer, range.startOffset)
    const start = preCaretRange.toString().length

    preCaretRange.setEnd(range.endContainer, range.endOffset)
    const end = preCaretRange.toString().length

    setSelectedText(selectedText)
    setSelectedRange({ start, end })
    
    // If a label is active, automatically add annotation
    if (activeLabel) {
      addAnnotationWithLabel(activeLabel, { start, end })
      window.getSelection()?.removeAllRanges()
    } else {
      setIsSelecting(true)
    }
  }

  const addAnnotationWithLabel = (label: string, range: { start: number; end: number }) => {
    const newAnnotation: AnnotationLabel = {
      start: range.start,
      end: range.end,
      label: label
    }

    // Check for overlapping annotations
    const hasOverlap = annotations.some(ann => 
      (newAnnotation.start < ann.end && newAnnotation.end > ann.start)
    )

    if (hasOverlap) {
      alert('This selection overlaps with an existing annotation. Please select a different text segment.')
      return
    }

    setAnnotations([...annotations, newAnnotation])
    setSelectedText('')
    setSelectedRange(null)
    setSelectedLabel('')
    setIsSelecting(false)
  }

  const addAnnotation = () => {
    if (!selectedRange || !selectedLabel) return

    const newAnnotation: AnnotationLabel = {
      start: selectedRange.start,
      end: selectedRange.end,
      label: selectedLabel
    }

    // Check for overlapping annotations
    const hasOverlap = annotations.some(ann => 
      (newAnnotation.start < ann.end && newAnnotation.end > ann.start)
    )

    if (hasOverlap) {
      alert('This selection overlaps with an existing annotation. Please select a different text segment.')
      return
    }

    setAnnotations([...annotations, newAnnotation])
    setSelectedText('')
    setSelectedRange(null)
    setSelectedLabel('')
    setIsSelecting(false)
    
    // Clear selection
    window.getSelection()?.removeAllRanges()
  }

  const removeAnnotation = (index: number) => {
    setAnnotations(annotations.filter((_, i) => i !== index))
  }

  const renderTextWithAnnotations = () => {
    if (annotations.length === 0) {
      return <span>{text}</span>
    }

    // Sort annotations by start position
    const sortedAnnotations = [...annotations].sort((a, b) => a.start - b.start)
    
    let lastIndex = 0
    const elements: JSX.Element[] = []

    sortedAnnotations.forEach((annotation, index) => {
      // Add text before annotation
      if (annotation.start > lastIndex) {
        elements.push(
          <span key={`text-${lastIndex}`}>
            {text.slice(lastIndex, annotation.start)}
          </span>
        )
      }

      // Add annotation with label-specific color
      const colorClass = getLabelColor(annotation.label, labels)
      elements.push(
        <span
          key={`annotation-${index}`}
          className={`highlight ${colorClass} px-1 rounded cursor-pointer group relative border`}
          title={`${annotation.label} (${annotation.start}-${annotation.end})`}
        >
          {text.slice(annotation.start, annotation.end)}
          <button
            onClick={() => removeAnnotation(annotations.findIndex(a => a === annotation))}
            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
          >
            ×
          </button>
        </span>
      )

      lastIndex = annotation.end
    })

    // Add remaining text
    if (lastIndex < text.length) {
      elements.push(
        <span key={`text-${lastIndex}`}>
          {text.slice(lastIndex)}
        </span>
      )
    }

    return <>{elements}</>
  }

  return (
    <div className="space-y-6">
      {/* Label Buttons */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Click a label to start annotating:</h3>
        <div className="flex flex-wrap gap-2">
          {labels.map((label) => (
            <button
              key={label}
              onClick={() => {
                setActiveLabel(activeLabel === label ? null : label)
                setIsSelecting(false)
                setSelectedText('')
                setSelectedRange(null)
                setSelectedLabel('')
                window.getSelection()?.removeAllRanges()
              }}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                activeLabel === label
                  ? `${getLabelColor(label, labels)} ring-2 ring-offset-2 ring-gray-400`
                  : `${getLabelColor(label, labels)} hover:opacity-80`
              }`}
            >
              {label}
              {activeLabel === label && (
                <span className="ml-1 text-xs">✓</span>
              )}
            </button>
          ))}
        </div>
        {activeLabel && (
          <p className="text-xs text-gray-600 mt-2">
            <strong>{activeLabel}</strong> is active. Select text to annotate with this label.
          </p>
        )}
      </div>

      {/* Annotation Controls */}
      {isSelecting && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-900">Selected text:</p>
              <p className="text-sm text-blue-700">"{selectedText}"</p>
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={selectedLabel}
                onChange={(e) => setSelectedLabel(e.target.value)}
                className="input text-sm"
              >
                <option value="">Select a label</option>
                {labels.map((label) => (
                  <option key={label} value={label}>
                    {label}
                  </option>
                ))}
              </select>
              <button
                onClick={addAnnotation}
                disabled={!selectedLabel}
                className="btn btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Annotation
              </button>
              <button
                onClick={() => {
                  setSelectedText('')
                  setSelectedRange(null)
                  setSelectedLabel('')
                  setIsSelecting(false)
                  window.getSelection()?.removeAllRanges()
                }}
                className="btn btn-outline text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Text Display */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Text to Annotate</h3>
          <p className="text-sm text-gray-600">
            Select text segments and assign labels. Click on existing annotations to remove them.
          </p>
        </div>
        
        <div
          ref={textRef}
          className="text-gray-900 leading-relaxed select-text"
          onMouseUp={handleMouseUp}
          style={{ minHeight: '200px', lineHeight: '1.8' }}
        >
          {renderTextWithAnnotations()}
        </div>
      </div>

      {/* Annotations List */}
      {annotations.length > 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">
            Annotations ({annotations.length})
          </h4>
          <div className="space-y-2">
            {annotations.map((annotation, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-white rounded border p-2"
              >
                <div className="flex items-center space-x-3">
                  <span className={`px-2 py-1 text-xs rounded border ${getLabelColor(annotation.label, labels)}`}>
                    {annotation.label}
                  </span>
                  <span className="text-sm text-gray-600">
                    "{text.slice(annotation.start, annotation.end)}"
                  </span>
                </div>
                <button
                  onClick={() => removeAnnotation(index)}
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-yellow-900 mb-2">Instructions</h4>
        <ul className="text-sm text-yellow-800 space-y-1">
          <li>• <strong>Quick method:</strong> Click a label button, then select text to annotate</li>
          <li>• <strong>Manual method:</strong> Select text first, then choose a label from the dropdown</li>
          <li>• Each label has a unique color for easy identification</li>
          <li>• Click on existing annotations to remove them</li>
          <li>• Make sure your annotations don't overlap</li>
          <li>• Click the same label button again to deactivate it</li>
        </ul>
      </div>
    </div>
  )
}
