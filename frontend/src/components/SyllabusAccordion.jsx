import React, { useState } from 'react';
import { ChevronDown, BookOpen } from 'lucide-react';

export default function SyllabusAccordion({ syllabus = [], defaultOpenFirst = true }) {
  const [openIndices, setOpenIndices] = useState(() =>
    defaultOpenFirst && syllabus.length > 0 ? new Set([0]) : new Set()
  );

  if (!syllabus || syllabus.length === 0) {
    return (
      <p className="text-sm text-slate-500 italic">
        Subject-wise syllabus breakdown not available.
      </p>
    );
  }

  const toggleIndex = (idx) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const expandAll = () => setOpenIndices(new Set(syllabus.map((_, i) => i)));
  const collapseAll = () => setOpenIndices(new Set());

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-slate-500">
          {syllabus.length} Subject Modules
        </span>
        <div className="flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={expandAll}
            className="text-gov-700 hover:underline font-medium"
          >
            Expand All
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={collapseAll}
            className="text-slate-600 hover:underline font-medium"
          >
            Collapse All
          </button>
        </div>
      </div>

      {syllabus.map((item, idx) => {
        const isOpen = openIndices.has(idx);
        return (
          <div
            key={`${item.subject}-${idx}`}
            className="border border-slate-200 rounded-lg overflow-hidden bg-white"
          >
            <button
              type="button"
              onClick={() => toggleIndex(idx)}
              className="w-full flex items-center justify-between px-4 py-3 text-left bg-slate-50 hover:bg-blue-50/60 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-gov-700 shrink-0" />
                <span className="text-sm font-semibold text-slate-800">
                  {item.subject}
                </span>
                <span className="text-xs text-slate-500 font-normal">
                  ({item.topics?.length || 0} topics)
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-slate-500 transition-transform ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isOpen && (
              <div className="px-4 py-3 border-t border-slate-100 bg-white">
                <ul className="space-y-1.5">
                  {(item.topics || []).map((topic, tIdx) => (
                    <li
                      key={tIdx}
                      className="flex items-start gap-2 text-sm text-slate-700"
                    >
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gov-600 shrink-0" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
