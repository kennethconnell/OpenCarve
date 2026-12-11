import React, { useState } from 'react';

export interface CutOrderItem {
  id: string;
  name?: string;
  type: string;
  cutSettings: {
    cutType: 'inside' | 'outside' | 'on' | 'pocket' | 'vcarve';
    cutOrder?: number;
  };
}

interface CutOrderListProps {
  shapes: CutOrderItem[];
  selectedId: string | null;
  onSelectShape: (id: string) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onResetOrder: () => void;
}

export const CutOrderList: React.FC<CutOrderListProps> = ({
  shapes,
  selectedId,
  onSelectShape,
  onReorder,
  onResetOrder,
}) => {
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const hasCustomOrder = shapes.some(
    (s) => s.cutSettings.cutOrder !== undefined
  );

  const handleDrop = (targetIdx: number) => {
    if (draggedIdx !== null && draggedIdx !== targetIdx) {
      onReorder(draggedIdx, targetIdx);
    }
    setDraggedIdx(null);
    setDragOverIdx(null);
  };

  return (
    <div className="cut-order-panel" style={{ marginTop: '12px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '6px',
        }}
      >
        <strong
          style={{
            fontSize: '11px',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            color: '#475569',
          }}
        >
          Cut Order ({shapes.length})
        </strong>

        {hasCustomOrder && (
          <button
            type="button"
            onClick={onResetOrder}
            style={{ fontSize: '11px', cursor: 'pointer' }}
            title="Revert to automatic inside-before-outside order"
          >
            Auto Sort
          </button>
        )}
      </div>

      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {shapes.map((shape, idx) => {
          const isSelected = shape.id === selectedId;
          const isDragOver = dragOverIdx === idx;

          return (
            <li
              key={shape.id}
              draggable
              onDragStart={() => setDraggedIdx(idx)}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverIdx(idx);
              }}
              onDragLeave={() => setDragOverIdx(null)}
              onDrop={() => handleDrop(idx)}
              onDragEnd={() => {
                setDraggedIdx(null);
                setDragOverIdx(null);
              }}
              onClick={() => onSelectShape(shape.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '5px 8px',
                marginBottom: '4px',
                borderRadius: '4px',
                cursor: 'grab',
                fontSize: '12px',
                color: '#0f172a',
                background: isSelected ? '#e0f2fe' : '#f8fafc',
                border: isDragOver
                  ? '1.5px dashed #10b981'
                  : isSelected
                  ? '1px solid #0284c7'
                  : '1px solid #cbd5e1',
              }}
            >
              <span
                style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  color: '#0f172a',
                  fontWeight: 500,
                }}
              >
                <span
                  style={{
                    color: '#64748b',
                    marginRight: '6px',
                    fontWeight: 600,
                  }}
                >
                  {idx + 1}.
                </span>
                {shape.name || shape.type}{' '}
                <span style={{ color: '#475569', fontSize: '11px', fontWeight: 400 }}>
                  ({shape.cutSettings.cutType})
                </span>
              </span>

              <div
                style={{ display: 'flex', gap: '3px', flexShrink: 0, marginLeft: '6px' }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onReorder(idx, idx - 1)}
                  aria-label="Move cut earlier"
                  style={{
                    cursor: idx === 0 ? 'default' : 'pointer',
                    padding: '1px 5px',
                    color: '#0f172a',
                  }}
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={idx === shapes.length - 1}
                  onClick={() => onReorder(idx, idx + 1)}
                  aria-label="Move cut later"
                  style={{
                    cursor: idx === shapes.length - 1 ? 'default' : 'pointer',
                    padding: '1px 5px',
                    color: '#0f172a',
                  }}
                >
                  ↓
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

