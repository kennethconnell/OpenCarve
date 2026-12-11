import React, { useState, useEffect, useCallback } from 'react'
import { projectPointToNormalizedContour, resolveTabCenters } from '../cam/toolpath'
import type { Point } from '../model'

interface TabHandlesOverlayProps {
  contour: Point[]
  tabCount: number
  customTabPositions?: number[]
  zoom: number
  svgRef: React.RefObject<SVGSVGElement | null>
  panX: number
  panY: number
  onChangePositions: (nextPositions: number[]) => void
}

export const TabHandlesOverlay: React.FC<TabHandlesOverlayProps> = ({
  contour,
  tabCount,
  customTabPositions,
  zoom,
  svgRef,
  panX,
  panY,
  onChangePositions,
}) => {
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null)

  const activeFractions =
    customTabPositions && customTabPositions.length > 0
      ? customTabPositions
      : Array.from({ length: tabCount }, (_, i) => (i + 0.5) / Math.max(1, tabCount))

  const handleCenters = resolveTabCenters(contour, tabCount, activeFractions)

  const eventToStockPoint = useCallback(
    (clientX: number, clientY: number): Point | null => {
      const svg = svgRef.current
      if (!svg) return null
      const r = svg.getBoundingClientRect()
      return [(clientX - r.left - panX) / zoom, (panY - (clientY - r.top)) / zoom]
    },
    [svgRef, panX, panY, zoom],
  )

  useEffect(() => {
    if (draggingIdx === null) return

    const handlePointerMove = (e: PointerEvent) => {
      const stockPt = eventToStockPoint(e.clientX, e.clientY)
      if (!stockPt) return

      const snappedT = projectPointToNormalizedContour(stockPt, contour)
      const next = [...activeFractions]
      next[draggingIdx] = snappedT
      onChangePositions(next)
    }

    const handlePointerUp = () => {
      useAppStoreCommit()
      setDraggingIdx(null)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [draggingIdx, activeFractions, contour, eventToStockPoint, onChangePositions])

  const handleRadius = 5 / zoom
  const strokeWidth = 1.5 / zoom

  return (
    <g className="tab-handles-overlay">
      {handleCenters.map((center, idx) => {
        const isDragging = draggingIdx === idx
        return (
          <g
            key={idx}
            transform={`translate(${center[0]}, ${center[1]})`}
            style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
            onPointerDown={(e) => {
              e.stopPropagation()
              useAppStoreBegin()
              setDraggingIdx(idx)
            }}
          >
            <circle r={handleRadius * 1.8} fill="transparent" />
            <circle
              r={handleRadius}
              fill={isDragging ? '#f59e0b' : '#10b981'}
              stroke="#ffffff"
              strokeWidth={strokeWidth}
            />
          </g>
        )
      })}
    </g>
  )
}

// Transient undo helpers so dragging a tab creates one clean undo entry
import { useAppStore } from '../store'
const useAppStoreBegin = () => useAppStore.getState().beginTransient()
const useAppStoreCommit = () => useAppStore.getState().commit()

