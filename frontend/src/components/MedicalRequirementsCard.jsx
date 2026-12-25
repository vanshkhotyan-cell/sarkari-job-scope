import React from 'react';
import { HeartPulse, Eye, Ruler, ShieldAlert } from 'lucide-react';

export default function MedicalRequirementsCard({ medical }) {
  if (!medical) return null;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <HeartPulse className="w-5 h-5 text-gov-800" />
          <h4 className="text-sm font-bold text-slate-900">
            Medical & Physical Standards
          </h4>
        </div>
        <span
          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
            medical.applicable
              ? 'bg-amber-100 text-amber-800'
              : 'bg-slate-200 text-slate-700'
          }`}
        >
          {medical.applicable ? 'Strict Physical/Medical Standards' : 'Standard Medical Check Only'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="bg-white p-3 rounded-lg border border-slate-200">
          <span className="flex items-center gap-1 text-slate-500 font-medium mb-1">
            <Ruler className="w-3.5 h-3.5 text-gov-700" /> Height (Male / Female)
          </span>
          <p className="text-slate-800 font-semibold">
            M: {medical.heightMaleCm} | F: {medical.heightFemaleCm}
          </p>
        </div>

        <div className="bg-white p-3 rounded-lg border border-slate-200">
          <span className="flex items-center gap-1 text-slate-500 font-medium mb-1">
            <Eye className="w-3.5 h-3.5 text-gov-700" /> Vision Criteria
          </span>
          <p className="text-slate-800 font-semibold">{medical.visionCriteria}</p>
        </div>

        <div className="bg-white p-3 rounded-lg border border-slate-200">
          <span className="text-slate-500 font-medium block mb-1">
            Chest & Weight Criteria
          </span>
          <p className="text-slate-800">
            <strong className="font-semibold">Chest:</strong> {medical.chestCm}
          </p>
          <p className="text-slate-800 mt-0.5">
            <strong className="font-semibold">Weight:</strong> {medical.weightCriteria}
          </p>
        </div>

        <div className="bg-white p-3 rounded-lg border border-slate-200">
          <span className="flex items-center gap-1 text-slate-500 font-medium mb-1">
            <ShieldAlert className="w-3.5 h-3.5 text-gov-700" /> Fitness Notes
          </span>
          <p className="text-slate-800">{medical.fitnessCriteria}</p>
        </div>
      </div>
    </div>
  );
}
