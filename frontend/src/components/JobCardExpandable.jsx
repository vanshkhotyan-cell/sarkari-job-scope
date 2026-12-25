import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  GraduationCap,
  MapPin,
  Users,
  Clock,
} from 'lucide-react';
import { ApplicationStatusBadge, EligibilityBadge } from './EligibilityBadge';
import StagesTimeline from './StagesTimeline';
import SyllabusAccordion from './SyllabusAccordion';
import MedicalRequirementsCard from './MedicalRequirementsCard';
import { jobAPI } from '../api/client';

function formatDate(d) {
  if (!d) return 'TBA';
  return new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function JobCardExpandable({ evaluation }) {
  const [expanded, setExpanded] = useState(false);
  const { job, status, applicationStatus, reasons, ageDetails } = evaluation;

  const borderAccent =
    status === 'ELIGIBLE'
      ? 'border-l-4 border-l-emerald-600'
      : status === 'NOT_YET_ELIGIBLE'
      ? 'border-l-4 border-l-amber-500'
      : 'border-l-4 border-l-red-500';

  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow ${borderAccent}`}
    >
      {/* Card Header */}
      <div className="p-5">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <EligibilityBadge status={status} />
              <ApplicationStatusBadge applicationStatus={applicationStatus} />
              {job.shortCode && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {job.shortCode}
                </span>
              )}
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              <Link to={`/jobs/${job._id}`} className="hover:text-gov-700 transition-colors">
                {job.title}
              </Link>
            </h3>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-gov-700" />
                {job.department}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-gov-700" />
                {job.vacancyCount?.toLocaleString()} Vacancies
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-gov-700" />
                {job.state}
              </span>
              <span className="inline-flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-gov-700" />
                Min: {job.requiredQualification?.minLevel}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-gov-50 text-gov-800 border border-gov-200 hover:bg-gov-100 transition-colors"
            >
              {expanded ? (
                <>
                  Hide Details <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  Expand Syllabus & Stages <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>

            <Link
              to={`/jobs/${job._id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-gov-800 text-white hover:bg-gov-700 transition-colors"
            >
              Full Job Page <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Reason banner */}
        <div
          className={`mt-4 px-3.5 py-2.5 rounded-lg text-xs font-medium ${
            status === 'ELIGIBLE'
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
              : status === 'NOT_YET_ELIGIBLE'
              ? 'bg-amber-50 text-amber-900 border border-amber-200'
              : 'bg-red-50 text-red-900 border border-red-200'
          }`}
        >
          <span className="font-bold mr-1.5">Eligibility Assessment:</span>
          {reasons?.join(' • ')}
        </div>

        {/* Quick Dates & Age Limit strip */}
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600 pt-3 border-t border-slate-100">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            Apply: <strong className="text-slate-800">{formatDate(job.applicationDates?.startDate)}</strong> –{' '}
            <strong className="text-slate-800">{formatDate(job.applicationDates?.endDate)}</strong>
          </span>
          {ageDetails && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Your Age Limit Allowed:{' '}
              <strong className="text-slate-800">
                {ageDetails.minAge}–{ageDetails.effectiveMaxAge} yrs
              </strong>
              {ageDetails.relaxationYears > 0 && (
                <span className="text-emerald-700 font-semibold">
                  (+{ageDetails.relaxationYears} yr category relaxation)
                </span>
              )}
            </span>
          )}
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="border-t border-slate-200 bg-slate-50/70 p-5 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Eligibility & Exam Pattern */}
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <h4 className="text-sm font-bold text-gov-900 mb-2">
                  Eligibility Criteria & Pay
                </h4>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Minimum Qualification:</dt>
                    <dd className="font-semibold text-slate-800 text-right">
                      {job.requiredQualification?.minLevel} (
                      {(job.requiredQualification?.allowedStreams || ['Any']).join(', ')})
                    </dd>
                  </div>
                  {job.requiredQualification?.requiredCertifications?.length > 0 && (
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">Required Certifications:</dt>
                      <dd className="font-semibold text-amber-700 text-right">
                        {job.requiredQualification.requiredCertifications.join(', ')}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Pay Scale:</dt>
                    <dd className="font-semibold text-slate-800 text-right">
                      {job.payScale || 'As per 7th CPC'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Exam Pattern:</dt>
                    <dd className="font-semibold text-slate-800 text-right">
                      {job.examPattern?.totalQuestions} Qs • {job.examPattern?.totalMarks} Marks •{' '}
                      {job.examPattern?.durationMinutes} mins
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <h4 className="text-sm font-bold text-gov-900 mb-3">
                  Selection Process Stages
                </h4>
                <StagesTimeline stages={job.selectionStages} />
              </div>
            </div>

            {/* Syllabus & Medical */}
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h4 className="text-sm font-bold text-gov-900">
                    Subject-Wise Syllabus
                  </h4>
                  <a
                    href={jobAPI.getSyllabusPdfUrl(job._id)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-gov-700 hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download PDF
                  </a>
                </div>
                <SyllabusAccordion syllabus={job.syllabus} defaultOpenFirst={false} />
              </div>

              <MedicalRequirementsCard medical={job.medicalRequirements} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
