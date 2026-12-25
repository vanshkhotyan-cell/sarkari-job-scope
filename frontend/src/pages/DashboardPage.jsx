import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Edit3,
  UserCircle,
  CheckCircle2,
  Clock,
  XCircle,
  CalendarClock,
  FileWarning,
} from 'lucide-react';
import { eligibilityAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import JobCardExpandable from '../components/JobCardExpandable';

export default function DashboardPage() {
  const { studentId: routeStudentId } = useParams();
  const { studentId: savedStudentId } = useAuth();
  const activeId = routeStudentId || savedStudentId;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(activeId));
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('ELIGIBLE');

  useEffect(() => {
    if (!activeId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    eligibilityAPI
      .getForStudent(activeId)
      .then((res) => setData(res.data))
      .catch((err) => {
        setError(
          err.response?.data?.message ||
            'Could not load eligibility results for this student profile.'
        );
      })
      .finally(() => setLoading(false));
  }, [activeId]);

  if (!activeId) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-slate-200 p-10 shadow-sm space-y-4">
          <FileWarning className="w-12 h-12 text-gov-700 mx-auto" />
          <h1 className="text-2xl font-extrabold text-gov-900">
            No Student Profile Selected Yet
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Complete the Student Profile Form with your Date of Birth, Category, and Qualification
            to generate your personalized government job eligibility dashboard.
          </p>
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 bg-gov-800 hover:bg-gov-700 text-white font-bold px-6 py-3 rounded-lg text-sm transition-colors"
          >
            Fill Profile & Check Eligibility
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500 text-sm">
        Running age relaxation & qualification matching engine...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-red-200 p-8 space-y-4">
          <p className="text-sm font-semibold text-red-700">{error}</p>
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 bg-gov-800 text-white font-semibold px-5 py-2.5 rounded-lg text-sm"
          >
            Create New Student Profile
          </Link>
        </div>
      </div>
    );
  }

  const { student, counts, eligible, notYetEligible, ineligible } = data;
  const allCombined = [...eligible, ...notYetEligible, ...ineligible];
  const upcomingEligible = eligible.filter((e) => e.applicationStatus === 'UPCOMING');

  const visibleList =
    activeTab === 'ELIGIBLE'
      ? eligible
      : activeTab === 'NOT_YET_ELIGIBLE'
      ? notYetEligible
      : activeTab === 'INELIGIBLE'
      ? ineligible
      : activeTab === 'UPCOMING'
      ? upcomingEligible
      : allCombined;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Student Profile Summary Banner */}
      <div className="bg-gradient-to-r from-gov-900 to-gov-800 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <UserCircle className="w-7 h-7 text-amber-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold">{student.fullName}</h1>
                <span className="text-xs font-bold bg-amber-400 text-gov-900 px-2.5 py-0.5 rounded-full">
                  {student.category}
                  {student.isPwD && student.category !== 'PwD' ? ' + PwD' : ''}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-blue-100 mt-1">
                Age: <strong>{student.age?.years} yrs {student.age?.months} mos</strong> •{' '}
                Qualification: <strong>{student.qualification?.level}</strong> (
                {student.stream}, {student.qualification?.percentage}%) • Domicile:{' '}
                <strong>{student.state}</strong>
              </p>
              {student.certifications?.length > 0 && (
                <p className="text-xs text-blue-200 mt-1">
                  Certifications: {student.certifications.join(', ')}
                </p>
              )}
            </div>
          </div>

          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 bg-white text-gov-900 hover:bg-blue-50 font-semibold px-4 py-2.5 rounded-lg text-xs sm:text-sm shrink-0 transition-colors"
          >
            <Edit3 className="w-4 h-4" />
            Edit Profile
          </Link>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('ELIGIBLE')}
          className={`text-left p-4 rounded-xl border transition-all ${
            activeTab === 'ELIGIBLE'
              ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-200'
              : 'bg-white border-slate-200 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800">Eligible Jobs ✅</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-950 mt-2">{counts.eligible}</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('UPCOMING')}
          className={`text-left p-4 rounded-xl border transition-all ${
            activeTab === 'UPCOMING'
              ? 'bg-blue-50 border-blue-400 ring-2 ring-blue-200'
              : 'bg-white border-slate-200 hover:border-blue-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gov-800">Upcoming (Eligible) ⏳</span>
            <CalendarClock className="w-5 h-5 text-gov-700" />
          </div>
          <p className="text-2xl font-extrabold text-gov-900 mt-2">
            {counts.upcomingEligible}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('NOT_YET_ELIGIBLE')}
          className={`text-left p-4 rounded-xl border transition-all ${
            activeTab === 'NOT_YET_ELIGIBLE'
              ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-200'
              : 'bg-white border-slate-200 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-800">Not Yet Eligible ⏳</span>
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <p className="text-2xl font-extrabold text-amber-950 mt-2">
            {counts.notYetEligible}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('INELIGIBLE')}
          className={`text-left p-4 rounded-xl border transition-all ${
            activeTab === 'INELIGIBLE'
              ? 'bg-red-50 border-red-400 ring-2 ring-red-200'
              : 'bg-white border-slate-200 hover:border-red-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-red-800">Not Eligible ❌</span>
            <XCircle className="w-5 h-5 text-red-600" />
          </div>
          <p className="text-2xl font-extrabold text-red-950 mt-2">{counts.ineligible}</p>
        </button>
      </div>

      {/* Filter Tab Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: 'ELIGIBLE', label: `Eligible (${counts.eligible})` },
            { key: 'NOT_YET_ELIGIBLE', label: `Not Yet Eligible (${counts.notYetEligible})` },
            { key: 'INELIGIBLE', label: `Not Eligible (${counts.ineligible})` },
            { key: 'UPCOMING', label: `Upcoming (${counts.upcomingEligible})` },
            { key: 'ALL', label: `All Jobs (${counts.total})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                activeTab === tab.key
                  ? 'bg-gov-800 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500">
          Click <strong>Expand Syllabus & Stages</strong> on any card for details
        </span>
      </div>

      {/* Results List */}
      {visibleList.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No job postings fall under this category for your current profile. Try checking the{' '}
          <button
            type="button"
            onClick={() => setActiveTab('ALL')}
            className="text-gov-700 font-semibold underline"
          >
            All Jobs
          </button>{' '}
          tab or updating your profile.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleList.map((evaluation) => (
            <JobCardExpandable key={evaluation.job._id} evaluation={evaluation} />
          ))}
        </div>
      )}
    </div>
  );
}
