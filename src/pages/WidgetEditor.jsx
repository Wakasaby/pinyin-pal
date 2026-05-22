import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft, Plus, Trash2, GripVertical,
  Bold, Italic, AlignLeft, AlignCenter, AlignRight, Check,
} from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import HandwritingCanvas from '@/components/HandwritingCanvas';
import WidgetPreview from '@/components/WidgetPreview';
import { useWidgets, generateId, DEFAULT_WIDGET } from '@/hooks/useWidgets';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';

const BG_PRESETS = [
  '#1C1C1E', '#FFFFFF', '#007AFF', '#34C759', '#FF9500',
  '#FF3B30', '#AF52DE', '#FF2D55', '#5AC8FA', '#FFCC00',
  'linear-gradient(135deg,#667eea 0%,#764ba2 100%)',
  'linear-gradient(135deg,#f093fb 0%,#f5576c 100%)',
  'linear-gradient(135deg,#4facfe 0%,#00f2fe 100%)',
  'linear-gradient(135deg,#43e97b 0%,#38f9d7 100%)',
  'linear-gradient(135deg,#fa709a 0%,#fee140 100%)',
  'linear-gradient(135deg,#2d3748 0%,#1a202c 100%)',
];

const TEXT_COLORS = [
  '#FFFFFF', '#1C1C1E', '#007AFF', '#FF9500',
  '#FF3B30', '#34C759', '#AF52DE', '#FF2D55', '#FFCC00', '#8E8E93',
];

function Section({ title, children }) {
  return (
    <div className="mb-5">
      <p className="text-[#8E8E93] text-xs font-semibold uppercase tracking-wider px-4 mb-2">
        {title}
      </p>
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-[#E5E5EA]/60 mx-4">
        {children}
      </div>
    </div>
  );
}

function Row({ label, sub, children, noBorder = false }) {
  return (
    <div
      className={`flex items-center justify-between px-4 py-3.5 ${
        noBorder ? '' : 'border-b border-[#F2F2F7]'
      }`}
    >
      <div>
        <span className="text-[#1C1C1E] text-[15px]">{label}</span>
        {sub && <p className="text-[#8E8E93] text-xs mt-0.5">{sub}</p>}
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

const TYPE_LABELS = { text: 'Text', task: 'Tasks', handwriting: 'Handwriting' };

export default function WidgetEditor() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('id');
  const { createWidget, updateWidget, getWidget } = useWidgets();

  const [form, setForm] = useState({ ...DEFAULT_WIDGET });
  const [newTaskText, setNewTaskText] = useState('');

  useEffect(() => {
    if (editId) {
      const w = getWidget(editId);
      if (w) setForm({ ...DEFAULT_WIDGET, ...w });
    }
  }, [editId]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = () => {
    const data = {
      ...form,
      name:
        form.name.trim() ||
        (form.type === 'text'
          ? 'Text Widget'
          : form.type === 'task'
          ? 'Task Widget'
          : 'Drawing Widget'),
    };
    if (editId) {
      updateWidget(editId, data);
    } else {
      createWidget(data);
    }
    navigate('/');
  };

  const addTask = () => {
    const text = newTaskText.trim();
    if (!text) return;
    set('tasks', [...form.tasks, { id: generateId(), text, completed: false }]);
    setNewTaskText('');
  };

  const toggleTask = (taskId) =>
    set('tasks', form.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)));

  const removeTask = (taskId) =>
    set('tasks', form.tasks.filter((t) => t.id !== taskId));

  const onDragEnd = ({ source, destination }) => {
    if (!destination) return;
    const tasks = [...form.tasks];
    const [moved] = tasks.splice(source.index, 1);
    tasks.splice(destination.index, 0, moved);
    set('tasks', tasks);
  };

  const canvasBg = form.bgColor?.startsWith('linear') ? '#FFFFFF' : (form.bgColor || '#FFFFFF');

  return (
    <div className="min-h-screen min-h-[100dvh] bg-[#F2F2F7]">
      {/* Nav bar */}
      <div className="sticky top-0 z-20 bg-[#F2F2F7]/90 backdrop-blur-xl border-b border-[#E5E5EA]/50">
        <div className="flex items-center justify-between px-2 py-1">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-0.5 text-[#007AFF] text-[15px] font-medium px-3 min-h-[44px]"
          >
            <ChevronLeft className="w-5 h-5" />
            Widgets
          </button>

          <h2 className="text-[#1C1C1E] text-[15px] font-semibold">
            {editId ? 'Edit Widget' : 'New Widget'}
          </h2>

          <button
            onClick={handleSave}
            className="text-[#007AFF] text-[15px] font-semibold px-3 min-h-[44px]"
          >
            Save
          </button>
        </div>
      </div>

      <div className="pb-12">
        {/* Name */}
        <div className="px-4 pt-5 pb-1">
          <div className="bg-white rounded-2xl border border-[#E5E5EA]/60 shadow-sm overflow-hidden">
            <input
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="Widget Name"
              maxLength={50}
              className="w-full px-4 py-3.5 text-[15px] text-[#1C1C1E] placeholder:text-[#C7C7CC] bg-transparent outline-none font-medium"
            />
          </div>
        </div>

        {/* Type selector */}
        <div className="px-4 py-4">
          <div className="bg-[#E5E5EA] rounded-xl p-1 flex">
            {['text', 'task', 'handwriting'].map((type) => (
              <button
                key={type}
                onClick={() => set('type', type)}
                className={`flex-1 py-2 rounded-[10px] text-sm font-medium transition-all ${
                  form.type === type
                    ? 'bg-white text-[#1C1C1E] shadow-sm'
                    : 'text-[#8E8E93]'
                }`}
              >
                {TYPE_LABELS[type]}
              </button>
            ))}
          </div>
        </div>

        {/* Preview */}
        <div className="px-4 pb-5">
          <p className="text-[#8E8E93] text-xs font-semibold uppercase tracking-wider mb-3">
            Preview
          </p>
          <motion.div
            key={JSON.stringify(form)}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            className="w-48 mx-auto"
          >
            <WidgetPreview
              widget={form}
              animate={false}
              className="w-full rounded-[24px] shadow-md"
              style={{ aspectRatio: '1' }}
            />
          </motion.div>
        </div>

        {/* ── TEXT CONTENT ── */}
        {form.type === 'text' && (
          <Section title="Content">
            <textarea
              value={form.content}
              onChange={(e) => set('content', e.target.value)}
              placeholder="Type your text here…"
              rows={4}
              className="w-full px-4 py-3 text-[15px] text-[#1C1C1E] placeholder:text-[#C7C7CC] bg-transparent outline-none resize-none border-b border-[#F2F2F7] leading-relaxed"
            />
            <Row label="Typewriter Effect" noBorder>
              <Switch
                checked={form.typewriterEffect}
                onCheckedChange={(v) => set('typewriterEffect', v)}
              />
            </Row>
          </Section>
        )}

        {/* ── TASK CONTENT ── */}
        {form.type === 'task' && (
          <Section title="Tasks">
            {/* Add task */}
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#F2F2F7]">
              <input
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTask()}
                placeholder="Add a task…"
                className="flex-1 text-[15px] text-[#1C1C1E] placeholder:text-[#C7C7CC] bg-transparent outline-none py-1"
              />
              <button
                onClick={addTask}
                disabled={!newTaskText.trim()}
                className="w-8 h-8 rounded-full bg-[#007AFF] flex items-center justify-center disabled:opacity-30 flex-shrink-0"
              >
                <Plus className="w-4 h-4 text-white" strokeWidth={2.5} />
              </button>
            </div>

            {/* Task list */}
            {form.tasks.length === 0 ? (
              <div className="py-8 text-center text-[#8E8E93] text-sm">
                Add your first task above!
              </div>
            ) : (
              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="tasks">
                  {(provided) => (
                    <div {...provided.droppableProps} ref={provided.innerRef}>
                      {form.tasks.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className={`flex items-center gap-3 px-4 py-3 border-b border-[#F2F2F7] bg-white transition-shadow ${
                                snapshot.isDragging ? 'shadow-xl rounded-xl' : ''
                              }`}
                            >
                              <button
                                onClick={() => toggleTask(task.id)}
                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                                  task.completed
                                    ? 'bg-[#34C759] border-[#34C759]'
                                    : 'border-[#C7C7CC]'
                                }`}
                              >
                                {task.completed && (
                                  <Check className="w-3 h-3 text-white" strokeWidth={3} />
                                )}
                              </button>
                              <span
                                className={`flex-1 text-[15px] ${
                                  task.completed
                                    ? 'line-through text-[#8E8E93]'
                                    : 'text-[#1C1C1E]'
                                }`}
                              >
                                {task.text}
                              </span>
                              <button
                                onClick={() => removeTask(task.id)}
                                className="p-1.5 text-[#FF3B30] flex-shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                              <div
                                {...provided.dragHandleProps}
                                className="p-1 text-[#C7C7CC] flex-shrink-0"
                              >
                                <GripVertical className="w-4 h-4" />
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            )}

            <Row
              label="Auto-sort"
              sub="Incomplete tasks float to top"
              noBorder
            >
              <Switch
                checked={form.autoSort}
                onCheckedChange={(v) => set('autoSort', v)}
              />
            </Row>
          </Section>
        )}

        {/* ── HANDWRITING CONTENT ── */}
        {form.type === 'handwriting' && (
          <div className="mb-5 px-4">
            <p className="text-[#8E8E93] text-xs font-semibold uppercase tracking-wider mb-2">
              Drawing
            </p>
            <HandwritingCanvas
              value={form.drawingDataUrl}
              onChange={(data) => set('drawingDataUrl', data)}
              canvasBg={canvasBg}
            />
          </div>
        )}

        {/* ── BACKGROUND ── */}
        <Section title="Background">
          <div className="px-4 py-3">
            <div className="flex flex-wrap gap-2.5">
              {BG_PRESETS.map((preset) => (
                <button
                  key={preset}
                  onClick={() => set('bgColor', preset)}
                  className={`w-9 h-9 rounded-xl transition-transform active:scale-90 ${
                    form.bgColor === preset ? 'ring-2 ring-offset-2 ring-[#007AFF] scale-110' : ''
                  }`}
                  style={{
                    background: preset,
                    border: preset === '#FFFFFF' ? '1.5px solid #E5E5EA' : 'none',
                  }}
                />
              ))}
            </div>
          </div>
        </Section>

        {/* ── TEXT COLOR (not handwriting) ── */}
        {form.type !== 'handwriting' && (
          <>
            <Section title="Text Color">
              <div className="px-4 py-3">
                <div className="flex flex-wrap gap-2.5">
                  {TEXT_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => set('textColor', color)}
                      className={`w-9 h-9 rounded-xl transition-transform active:scale-90 ${
                        form.textColor === color
                          ? 'ring-2 ring-offset-2 ring-[#007AFF] scale-110'
                          : ''
                      }`}
                      style={{
                        backgroundColor: color,
                        border: color === '#FFFFFF' ? '1.5px solid #E5E5EA' : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>
            </Section>

            <Section title="Font Size">
              <div className="px-4 py-4">
                <div className="flex items-center gap-4">
                  <span className="text-[#8E8E93] font-medium" style={{ fontSize: 12 }}>
                    A
                  </span>
                  <Slider
                    value={[form.fontSize]}
                    onValueChange={([v]) => set('fontSize', v)}
                    min={12}
                    max={48}
                    step={2}
                    className="flex-1"
                  />
                  <span className="text-[#1C1C1E] font-medium" style={{ fontSize: 20 }}>
                    A
                  </span>
                </div>
                <p className="text-center text-[#8E8E93] text-xs mt-2">{form.fontSize}pt</p>
              </div>
            </Section>

            {form.type === 'text' && (
              <Section title="Text Style">
                <Row label="Alignment">
                  <div className="flex rounded-xl overflow-hidden border border-[#E5E5EA] bg-[#F2F2F7]">
                    {[
                      { Icon: AlignLeft, value: 'left' },
                      { Icon: AlignCenter, value: 'center' },
                      { Icon: AlignRight, value: 'right' },
                    ].map(({ Icon, value }) => (
                      <button
                        key={value}
                        onClick={() => set('textAlign', value)}
                        className={`w-10 h-9 flex items-center justify-center transition-colors ${
                          form.textAlign === value
                            ? 'bg-white text-[#007AFF] shadow-sm'
                            : 'text-[#8E8E93]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    ))}
                  </div>
                </Row>
                <Row label="Weight & Style" noBorder>
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        set('fontWeight', form.fontWeight === 'bold' ? 'normal' : 'bold')
                      }
                      className={`w-10 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                        form.fontWeight === 'bold'
                          ? 'bg-[#007AFF] border-[#007AFF] text-white'
                          : 'bg-[#F2F2F7] border-[#E5E5EA] text-[#8E8E93]'
                      }`}
                    >
                      <Bold className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() =>
                        set('fontStyle', form.fontStyle === 'italic' ? 'normal' : 'italic')
                      }
                      className={`w-10 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                        form.fontStyle === 'italic'
                          ? 'bg-[#007AFF] border-[#007AFF] text-white'
                          : 'bg-[#F2F2F7] border-[#E5E5EA] text-[#8E8E93]'
                      }`}
                    >
                      <Italic className="w-4 h-4" />
                    </button>
                  </div>
                </Row>
              </Section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
