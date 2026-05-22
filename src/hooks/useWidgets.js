import { useState } from 'react';

const STORAGE_KEY = 'anyTextWidgets';

export const generateId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2);

export const DEFAULT_WIDGET = {
  type: 'text',
  name: '',
  content: '',
  typewriterEffect: false,
  tasks: [],
  autoSort: true,
  drawingDataUrl: null,
  bgColor: '#1C1C1E',
  textColor: '#FFFFFF',
  fontSize: 20,
  fontWeight: 'normal',
  fontStyle: 'normal',
  textAlign: 'center',
};

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function useWidgets() {
  const [widgets, setWidgets] = useState(load);

  const persist = (next) => {
    setWidgets(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const createWidget = (data) => {
    const widget = {
      ...DEFAULT_WIDGET,
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    persist([widget, ...widgets]);
    return widget;
  };

  const updateWidget = (id, data) => {
    persist(
      widgets.map((w) =>
        w.id === id ? { ...w, ...data, updatedAt: new Date().toISOString() } : w
      )
    );
  };

  const deleteWidget = (id) => persist(widgets.filter((w) => w.id !== id));

  const getWidget = (id) => widgets.find((w) => w.id === id) ?? null;

  return { widgets, createWidget, updateWidget, deleteWidget, getWidget };
}
