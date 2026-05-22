import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Type, CheckSquare, PenLine, LayoutGrid } from 'lucide-react';
import WidgetPreview from '@/components/WidgetPreview';
import { useWidgets } from '@/hooks/useWidgets';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'text', label: 'Text' },
  { key: 'task', label: 'Tasks' },
  { key: 'handwriting', label: 'Drawing' },
];

const TYPE_META = {
  text: { Icon: Type, color: '#007AFF' },
  task: { Icon: CheckSquare, color: '#34C759' },
  handwriting: { Icon: PenLine, color: '#FF9500' },
};

function EmptyState({ filter }) {
  const messages = {
    all: 'No widgets yet',
    text: 'No text widgets',
    task: 'No task widgets',
    handwriting: 'No drawing widgets',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 px-8 text-center"
    >
      <div className="w-20 h-20 rounded-3xl bg-[#E5E5EA] flex items-center justify-center mb-5">
        <LayoutGrid className="w-10 h-10 text-[#8E8E93]" />
      </div>
      <h3 className="text-[#1C1C1E] text-lg font-semibold mb-2">{messages[filter]}</h3>
      <p className="text-[#8E8E93] text-sm leading-relaxed max-w-[230px]">
        Tap the + button to create your first widget and keep your most important text always visible.
      </p>
    </motion.div>
  );
}

function WidgetCard({ widget, isEditMode, onEdit, onDelete, onTaskToggle }) {
  const meta = TYPE_META[widget.type] || TYPE_META.text;
  const { Icon, color } = meta;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{
        opacity: 1,
        scale: 1,
        rotate: isEditMode ? (parseInt(widget.id, 36) % 2 === 0 ? -1.2 : 1.2) : 0,
      }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ rotate: { duration: 0 } }}
      className="flex flex-col gap-2"
    >
      <div className="relative">
        {/* Delete badge (edit mode) */}
        <AnimatePresence>
          {isEditMode && (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              onClick={() => onDelete(widget.id)}
              className="absolute -top-2.5 -left-2.5 z-10 w-7 h-7 rounded-full bg-[#FF3B30] shadow-md flex items-center justify-center"
            >
              <span className="text-white font-bold text-lg leading-none" style={{ marginTop: -1 }}>
                −
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Edit pencil (normal mode) */}
        {!isEditMode && (
          <button
            onClick={() => onEdit(widget.id)}
            className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center"
          >
            <Pencil className="w-3.5 h-3.5 text-white" />
          </button>
        )}

        {/* Widget square */}
        <div
          className="w-full rounded-[22px] overflow-hidden shadow-sm"
          style={{ aspectRatio: '1', cursor: isEditMode ? 'default' : 'pointer' }}
          onClick={!isEditMode ? () => onEdit(widget.id) : undefined}
        >
          <WidgetPreview
            widget={widget}
            animate={false}
            onTaskToggle={(taskId) => !isEditMode && onTaskToggle(widget.id, taskId)}
            className="w-full h-full"
            style={{ borderRadius: 0 }}
          />
        </div>
      </div>

      {/* Name + type icon */}
      <div className="flex items-center gap-1.5 px-0.5">
        <Icon className="w-3 h-3 flex-shrink-0" style={{ color }} />
        <span className="text-[#1C1C1E] text-xs font-medium truncate">
          {widget.name || 'Untitled Widget'}
        </span>
      </div>
    </motion.div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { widgets, deleteWidget, updateWidget } = useWidgets();
  const [filter, setFilter] = useState('all');
  const [isEditMode, setIsEditMode] = useState(false);

  const filtered = useMemo(
    () => (filter === 'all' ? widgets : widgets.filter((w) => w.type === filter)),
    [widgets, filter]
  );

  const handleTaskToggle = (widgetId, taskId) => {
    const w = widgets.find((x) => x.id === widgetId);
    if (!w) return;
    updateWidget(widgetId, {
      tasks: w.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
    });
  };

  return (
    <div className="min-h-screen min-h-[100dvh] bg-[#F2F2F7]">
      {/* Sticky header */}
      <div className="sticky top-0 z-20 bg-[#F2F2F7]/90 backdrop-blur-xl">
        <div className="flex items-center justify-between px-5 pt-5 pb-2">
          <h1 className="text-[28px] font-bold text-[#1C1C1E] tracking-tight">Widgets</h1>
          <button
            onClick={() => setIsEditMode((e) => !e)}
            className={`text-[15px] font-medium min-h-[44px] px-2 transition-colors ${
              isEditMode ? 'text-[#FF3B30]' : 'text-[#007AFF]'
            }`}
          >
            {isEditMode ? 'Done' : 'Edit'}
          </button>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 px-4 pb-3 overflow-x-auto">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                filter === key
                  ? 'bg-[#1C1C1E] text-white'
                  : 'bg-white text-[#3C3C43] shadow-sm border border-[#E5E5EA]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="px-4 pt-2 pb-32">
        {filtered.length === 0 ? (
          <EmptyState filter={filter} />
        ) : (
          <motion.div className="grid grid-cols-2 gap-4" layout>
            <AnimatePresence mode="popLayout">
              {filtered.map((widget) => (
                <WidgetCard
                  key={widget.id}
                  widget={widget}
                  isEditMode={isEditMode}
                  onEdit={(id) => navigate(`/WidgetEditor?id=${id}`)}
                  onDelete={deleteWidget}
                  onTaskToggle={handleTaskToggle}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* FAB */}
      <AnimatePresence>
        {!isEditMode && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => navigate('/WidgetEditor')}
            className="fixed bottom-8 right-5 w-14 h-14 rounded-full flex items-center justify-center z-30 shadow-lg"
            style={{ backgroundColor: '#007AFF', boxShadow: '0 4px 20px rgba(0,122,255,0.45)' }}
          >
            <Plus className="w-7 h-7 text-white" strokeWidth={2.5} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
