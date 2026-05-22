import React, { useRef, useEffect, useState, useCallback } from 'react';

const STROKE_WIDTHS = [
  { label: 'S', value: 2 },
  { label: 'M', value: 5 },
  { label: 'L', value: 10 },
];

const PEN_COLORS = [
  '#000000', '#FFFFFF', '#FF3B30', '#007AFF',
  '#34C759', '#FF9500', '#AF52DE', '#FF2D55',
];

export default function HandwritingCanvas({ value, onChange, canvasBg = '#FFFFFF' }) {
  const canvasRef = useRef(null);
  const [tool, setTool] = useState('pen');
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [penColor, setPenColor] = useState('#000000');
  const isDrawing = useRef(false);
  const lastPos = useRef(null);
  const initialized = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || initialized.current) return;
    initialized.current = true;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = canvasBg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (value) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = value;
    }
  }, []);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    const src = e.touches ? (e.touches[0] || e.changedTouches[0]) : e;
    return {
      x: (src.clientX - rect.left) * sx,
      y: (src.clientY - rect.top) * sy,
    };
  };

  const onStart = useCallback((e) => {
    e.preventDefault();
    isDrawing.current = true;
    lastPos.current = getPos(e);
  }, []);

  const onMove = useCallback(
    (e) => {
      e.preventDefault();
      if (!isDrawing.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const pos = getPos(e);
      ctx.beginPath();
      ctx.lineWidth = tool === 'eraser' ? strokeWidth * 4 : strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = tool === 'eraser' ? canvasBg : penColor;
      ctx.moveTo(lastPos.current.x, lastPos.current.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      lastPos.current = pos;
    },
    [tool, strokeWidth, penColor, canvasBg]
  );

  const onEnd = useCallback(
    (e) => {
      if (!isDrawing.current) return;
      isDrawing.current = false;
      lastPos.current = null;
      onChange?.(canvasRef.current.toDataURL('image/jpeg', 0.85));
    },
    [onChange]
  );

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = canvasBg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    onChange?.(null);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {/* Pen / Eraser */}
        <div className="flex rounded-xl overflow-hidden border border-[#E5E5EA] bg-[#F2F2F7]">
          {['pen', 'eraser'].map((t) => (
            <button
              key={t}
              onClick={() => setTool(t)}
              className={`px-3 py-2 text-sm font-medium transition-colors ${
                tool === t ? 'bg-white text-[#1C1C1E] shadow-sm' : 'text-[#8E8E93]'
              }`}
            >
              {t === 'pen' ? '✏️ Pen' : '⬜ Eraser'}
            </button>
          ))}
        </div>

        {/* Stroke width */}
        <div className="flex rounded-xl overflow-hidden border border-[#E5E5EA] bg-[#F2F2F7]">
          {STROKE_WIDTHS.map(({ label, value: v }) => (
            <button
              key={v}
              onClick={() => setStrokeWidth(v)}
              className={`w-9 py-2 text-sm font-bold transition-colors ${
                strokeWidth === v ? 'bg-white text-[#1C1C1E] shadow-sm' : 'text-[#8E8E93]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={clearCanvas}
          className="ml-auto text-sm text-[#FF3B30] font-medium px-3 py-2 rounded-xl border border-[#FFCDD2] bg-[#FFF5F5] active:bg-[#FFECEC]"
        >
          Clear
        </button>
      </div>

      {/* Color swatches */}
      <div className="flex gap-2">
        {PEN_COLORS.map((c) => (
          <button
            key={c}
            onClick={() => { setPenColor(c); setTool('pen'); }}
            className={`w-8 h-8 rounded-full transition-transform active:scale-90 ${
              penColor === c && tool === 'pen' ? 'ring-2 ring-offset-2 ring-[#007AFF] scale-110' : ''
            }`}
            style={{
              backgroundColor: c,
              border: c === '#FFFFFF' ? '1.5px solid #E5E5EA' : 'none',
            }}
          />
        ))}
      </div>

      <canvas
        ref={canvasRef}
        width={600}
        height={600}
        style={{
          width: '100%',
          aspectRatio: '1',
          borderRadius: 16,
          border: '1.5px solid #E5E5EA',
          touchAction: 'none',
          cursor: tool === 'eraser' ? 'cell' : 'crosshair',
          display: 'block',
          backgroundColor: canvasBg,
        }}
        onMouseDown={onStart}
        onMouseMove={onMove}
        onMouseUp={onEnd}
        onMouseLeave={onEnd}
        onTouchStart={onStart}
        onTouchMove={onMove}
        onTouchEnd={onEnd}
      />
    </div>
  );
}
