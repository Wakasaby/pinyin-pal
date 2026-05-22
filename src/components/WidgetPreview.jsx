import React, { useState, useEffect } from 'react';

function useTypewriter(text, active, speed = 45) {
  const [displayed, setDisplayed] = useState(active ? '' : text);

  useEffect(() => {
    if (!active) {
      setDisplayed(text);
      return;
    }
    setDisplayed('');
    let i = 0;
    const id = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, active, speed]);

  return displayed;
}

function TextContent({ widget, animate }) {
  const text = widget.content || '';
  const typing = animate && !!widget.typewriterEffect;
  const displayed = useTypewriter(text, typing);

  const alignMap = { left: 'flex-start', center: 'center', right: 'flex-end' };

  return (
    <div
      className="w-full h-full flex items-center p-4"
      style={{ justifyContent: alignMap[widget.textAlign] || 'center' }}
    >
      {text ? (
        <p
          style={{
            color: widget.textColor || '#FFFFFF',
            fontSize: `${widget.fontSize || 20}px`,
            fontWeight: widget.fontWeight || 'normal',
            fontStyle: widget.fontStyle || 'normal',
            textAlign: widget.textAlign || 'center',
            lineHeight: 1.35,
            wordBreak: 'break-word',
            whiteSpace: 'pre-wrap',
            margin: 0,
          }}
        >
          {typing ? displayed : text}
        </p>
      ) : (
        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, textAlign: 'center', margin: 0 }}>
          No text yet
        </p>
      )}
    </div>
  );
}

function TaskContent({ widget, onToggle }) {
  const tasks = widget.autoSort
    ? [...(widget.tasks || [])].sort((a, b) => Number(a.completed) - Number(b.completed))
    : (widget.tasks || []);

  const textColor = widget.textColor || '#FFFFFF';
  const checkBgOnComplete = widget.bgColor?.startsWith('linear') ? '#FFFFFF' : textColor;
  const checkmarkColor = widget.bgColor?.startsWith('linear') ? '#000000' : (widget.bgColor || '#1C1C1E');

  if (tasks.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, margin: 0 }}>No tasks yet</p>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full flex flex-col justify-center p-3 gap-1.5 overflow-hidden"
    >
      {tasks.map((task) => (
        <div
          key={task.id}
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => onToggle?.(task.id)}
        >
          <div
            className="flex-shrink-0 rounded-full border-2 flex items-center justify-center"
            style={{
              width: 18,
              height: 18,
              borderColor: textColor,
              backgroundColor: task.completed ? checkBgOnComplete : 'transparent',
            }}
          >
            {task.completed && (
              <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                <path
                  d="M1 3.5L3 5.5L8 1"
                  stroke={checkmarkColor}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>
          <span
            className="overflow-hidden text-ellipsis whitespace-nowrap"
            style={{
              color: textColor,
              fontSize: `${Math.min(widget.fontSize || 16, 17)}px`,
              textDecoration: task.completed ? 'line-through' : 'none',
              opacity: task.completed ? 0.45 : 1,
            }}
          >
            {task.text}
          </span>
        </div>
      ))}
    </div>
  );
}

function HandwritingContent({ widget }) {
  if (!widget.drawingDataUrl) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, margin: 0 }}>No drawing yet</p>
      </div>
    );
  }
  return (
    <div className="w-full h-full flex items-center justify-center">
      <img
        src={widget.drawingDataUrl}
        alt="Drawing"
        className="w-full h-full object-contain"
      />
    </div>
  );
}

export default function WidgetPreview({
  widget,
  animate = false,
  onTaskToggle,
  className = '',
  style = {},
}) {
  if (!widget) return null;

  const bgStyle = widget.bgColor?.startsWith('linear-gradient')
    ? { background: widget.bgColor }
    : { backgroundColor: widget.bgColor || '#1C1C1E' };

  return (
    <div className={`overflow-hidden ${className}`} style={{ ...bgStyle, ...style }}>
      {widget.type === 'text' && <TextContent widget={widget} animate={animate} />}
      {widget.type === 'task' && <TaskContent widget={widget} onToggle={onTaskToggle} />}
      {widget.type === 'handwriting' && <HandwritingContent widget={widget} />}
    </div>
  );
}
