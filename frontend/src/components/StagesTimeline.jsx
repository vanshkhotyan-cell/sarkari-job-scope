import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function StagesTimeline({ stages = [] }) {
  if (!stages || stages.length === 0) {
    return (
      <p className="text-sm text-slate-500 italic">Selection stages not specified.</p>
    );
  }

  const sorted = [...stages].sort((a, b) => a.order - b.order);

  return (
    <div className="relative space-y-4">
      {sorted.map((stage, idx) => (
        <div key={`${stage.stageName}-${idx}`} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-gov-800 text-white text-xs font-bold flex items-center justify-center shadow-sm">
              {stage.order || idx + 1}
            </div>
            {idx < sorted.length - 1 && (
              <div className="w-0.5 flex-1 bg-blue-200 my-1" />
            )}
          </div>

          <div className="flex-1 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-bold text-slate-900">{stage.stageName}</h4>
              {stage.isQualifying && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-blue-50 text-gov-800 border border-blue-200 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" /> Qualifying Nature
                </span>
              )}
            </div>
            {stage.description && (
              <p className="text-sm text-slate-600 mt-1">{stage.description}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
