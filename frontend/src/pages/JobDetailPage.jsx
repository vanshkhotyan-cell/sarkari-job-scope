import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  MapPin,
  Users,
} from 'lucide-react';
import { eligibilityAPI, jobAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ApplicationStatusBadge, EligibilityBadge } from '../components/EligibilityBadge';
import StagesTimeline from '../components/StagesTimeline';
import SyllabusAccordion from '../components/SyllabusAccordion';
import MedicalRequirementsCard from '../components/MedicalRequirementsCard';

function formatDate(d) {
  if (!d) return 'TBA';
  return new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function JobDetailPage() {
  const { id } = useParams();
  const { studentId } = useAuth();

  const [job, setJob] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');

    jobAPI
      .getById(id)
      .then((res) => {
        setJob(res.data);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Unable to load job details.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!studentId || !id) return;
    eligibilityAPI
      .getForStudent(studentId)
      .then((res) => {
        const all = [
          ...(res.data.eligible || []),
          ...(res.data.notYetEligible || []),
          ...(res.data.ineligible || []),
        ];
        const found = all.find((item) => item.job?._id === id);
        if (found) setEvaluation(found);
      })
      .catch(() => {});
  }, [studentId, id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        Loading government job details...
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-red-700 font-semibold text-sm mb-4">{error}</p>
        <Link to="/jobs" className="text-gov-700 font-semibold text-sm underline">
          Back to Browse Jobs
        </Link>
      </div>
    );
  }

  const relaxations = job.ageLimit?.relaxations || {};

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to={studentId ? `/dashboard/${studentId}` : '/jobs'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gov-700 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          {studentId ? 'Back to Eligibility Dashboard' : 'Back to Browse Jobs'}
        </Link>

        <a
          href={jobAPI.getSyllabusPdfUrl(job._id)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 bg-gov-800 hover:bg-gov-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg shadow-sm transition-colors"
        >
          <Download className="w-4 h-4" />
          Download Syllabus PDF
        </a>
      </div>

      {/* Top Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {job.shortCode && (
            <span className="text-xs font-bold bg-gov-900 text-white px-2.5 py-1 rounded">
              {job.shortCode}
            </span>
          )}
          <ApplicationStatusBadge applicationStatus={job.applicationStatus} />
          {evaluation && <EligibilityBadge status={evaluation.status} />}
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-gov-900">{job.title}</h1>
        <p className="text-sm text-slate-600 mt-2 max-w-3xl">{job.description}</p>

        {evaluation && (
          <div
            className={`mt-4 px-4 py-3 rounded-lg text-xs font-medium border ${
              evaluation.status === 'ELIGIBLE'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : evaluation.status === 'NOT_YET_ELIGIBLE'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <strong>Your Eligibility Status:</strong> {evaluation.reasons?.join(' • ')}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100 text-xs">
          <div>
            <span className="flex items-center gap-1 text-slate-500">
              <Building2 className="w-3.5 h-3.5 text-gov-700" /> Department
            </span>
            <p className="font-bold text-slate-900 mt-1">{job.department}</p>
          </div>
          <div>
            <span className="flex items-center gap-1 text-slate-500">
              <Users className="w-3.5 h-3.5 text-gov-700" /> Vacancies
            </span>
            <p className="font-bold text-slate-900 mt-1">
              {job.vacancyCount?.toLocaleString()} Posts
            </p>
          </div>
          <div>
            <span className="flex items-center gap-1 text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-gov-700" /> Region / State
            </span>
            <p className="font-bold text-slate-900 mt-1">{job.state}</p>
          </div>
          <div>
            <span className="flex items-center gap-1 text-slate-500">
              <Calendar className="w-3.5 h-3.5 text-gov-700" /> Application Window
            </span>
            <p className="font-bold text-slate-900 mt-1">
              {formatDate(job.applicationDates?.startDate)} –{' '}
              {formatDate(job.applicationDates?.endDate)}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-slate-700">
            <span className="inline-flex items-center gap-1">
              <GraduationCap className="w-4 h-4 text-gov-700" />
              <strong>Min Qualification:</strong> {job.requiredQualification?.minLevel} (
              {(job.requiredQualification?.allowedStreams || ['Any']).join(', ')})
            </span>
            {job.payScale && (
              <span>
                <strong>Pay Scale:</strong> {job.payScale}
              </span>
            )}
          </div>

          {job.officialWebsite && (
            <a
              href={job.officialWebsite}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-gov-700 font-semibold hover:underline"
            >
              Official Portal <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Stages & Syllabus */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-gov-900 mb-4">
              Selection Process Timeline
            </h2>
            <StagesTimeline stages={job.selectionStages} />
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-gov-800" />
                <h2 className="text-lg font-extrabold text-gov-900">
                  Subject-Wise Syllabus Breakdown
                </h2>
              </div>
              <a
                href={jobAPI.getSyllabusPdfUrl(job._id)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gov-700 border border-gov-200 bg-gov-50 px-3 py-1.5 rounded-lg hover:bg-gov-100"
              >
                <Download className="w-3.5 h-3.5" />
                PDF Syllabus
              </a>
            </div>
            <SyllabusAccordion syllabus={job.syllabus} defaultOpenFirst={true} />
          </section>
        </div>

        {/* Right Column: Age Relaxations, Exam Pattern, Medical */}
        <div className="lg:col-span-5 space-y-6">
          {/* Category-wise Age Relaxation */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-gov-900 mb-1">
              Age Limit & Category Relaxation
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Base Age Limit: <strong>{job.ageLimit?.minAge}</strong> to{' '}
              <strong>{job.ageLimit?.maxAge} years</strong>
            </p>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="px-3.5 py-2.5 font-bold">Category</th>
                    <th className="px-3.5 py-2.5 font-bold">Relaxation</th>
                    <th className="px-3.5 py-2.5 font-bold">Max Age Allowed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {['General', 'OBC', 'SC', 'ST', 'EWS', 'PwD'].map((cat) => {
                    const rel = relaxations[cat] ?? 0;
                    const eligibleCat =
                      !job.allowedCategories?.length ||
                      job.allowedCategories.includes(cat);
                    return (
                      <tr key={cat} className="bg-white">
                        <td className="px-3.5 py-2 font-semibold text-slate-800">{cat}</td>
                        <td className="px-3.5 py-2 text-slate-600">+{rel} yrs</td>
                        <td className="px-3.5 py-2 font-bold text-gov-900">
                          {eligibleCat ? `${(job.ageLimit?.maxAge || 30) + rel} yrs` : 'N/A'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Exam Pattern */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-gov-900 mb-3">Exam Pattern</h2>
            <div className="grid grid-cols-3 gap-2 mb-4 text-center">
              <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                <span className="text-[11px] text-slate-600 block">Questions</span>
                <strong className="text-base text-gov-900">
                  {job.examPattern?.totalQuestions}
                </strong>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                <span className="text-[11px] text-slate-600 block">Total Marks</span>
                <strong className="text-base text-gov-900">
                  {job.examPattern?.totalMarks}
                </strong>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                <span className="text-[11px] text-slate-600 block">Duration</span>
                <strong className="text-base text-gov-900">
                  {job.examPattern?.durationMinutes}m
                </strong>
              </div>
            </div>

            <div className="text-xs text-slate-700 space-y-1 mb-4">
              {job.examPattern?.markingScheme && (
                <p>
                  <strong>Marking Scheme:</strong> {job.examPattern.markingScheme}
                </p>
              )}
              {job.examPattern?.negativeMarking && (
                <p>
                  <strong>Negative Marking:</strong> {job.examPattern.negativeMarking}
                </p>
              )}
            </div>

            {job.examPattern?.sections?.length > 0 && (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700">
                    <tr>
                      <th className="px-3 py-2 font-bold">Section</th>
                      <th className="px-3 py-2 font-bold">Qs</th>
                      <th className="px-3 py-2 font-bold">Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {job.examPattern.sections.map((sec, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 text-slate-800 font-medium">{sec.name}</td>
                        <td className="px-3 py-2 text-slate-600">{sec.questions}</td>
                        <td className="px-3 py-2 font-semibold text-gov-900">{sec.marks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Medical Requirements */}
          <MedicalRequirementsCard medical={job.medicalRequirements} />
        </div>
      </div>
    </div>
  );
}
