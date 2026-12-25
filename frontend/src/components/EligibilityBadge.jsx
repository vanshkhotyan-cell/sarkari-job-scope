import React from 'react';

export function EligibilityBadge({ status }) {
  if (status === 'ELIGIBLE') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
        Eligible ✅
      </span>
    );
  }
  if (status === 'NOT_YET_ELIGIBLE') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
        Not Yet Eligible ⏳
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-800 border border-red-200">
      Not Eligible ❌
    </span>
  );
}

export function ApplicationStatusBadge({ applicationStatus }) {
  if (applicationStatus === 'UPCOMING') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-gov-800 border border-blue-200">
        Upcoming ⏳
      </span>
    );
  }
  if (applicationStatus === 'CLOSED') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
        Closed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-900 border border-emerald-300">
      Applications Open
    </span>
  );
}
