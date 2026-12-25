import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  CheckCircle2,
  ClipboardList,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { jobAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ApplicationStatusBadge } from '../components/EligibilityBadge';

export default function HomePage() {
  const { studentId } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobAPI
      .getAll()
      .then((res) => setJobs(res.data.jobs || []))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, []);

  const totalVacancies = jobs.reduce((sum, j) => sum + (j.vacancyCount || 0), 0);

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-gov-900 via-gov-800 to-blue-800 text-white border-b-4 border-amber-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3.5 py-1 text-xs font-semibold text-blue-100">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Smart Eligibility & Syllabus Discovery Portal
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Find Every Government Job You Are Eligible For — In Seconds.
              </h1>

              <p className="text-base sm:text-lg text-blue-100 max-w-2xl leading-relaxed">
                Enter your Date of Birth, Category (General / OBC / SC / ST / EWS / PwD), and
                Academic Qualification once. Our eligibility engine checks age relaxations,
                educational criteria, selection stages, medical standards, and subject-wise
                syllabus automatically.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-gov-900 font-bold px-6 py-3.5 rounded-lg shadow-lg transition-colors text-sm sm:text-base"
                >
                  Check Your Eligibility
                  <ArrowRight className="w-5 h-5" />
                </Link>

                {studentId ? (
                  <Link
                    to={`/dashboard/${studentId}`}
                    className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/30 font-semibold px-5 py-3.5 rounded-lg transition-colors text-sm sm:text-base"
                  >
                    View My Dashboard
                  </Link>
                ) : (
                  <Link
                    to="/jobs"
                    className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/30 font-semibold px-5 py-3.5 rounded-lg transition-colors text-sm sm:text-base"
                  >
                    <Search className="w-4 h-4" />
                    Browse All Jobs
                  </Link>
                )}
              </div>
            </div>

            {/* Right Stats Card */}
            <div className="lg:col-span-5">
              <div className="bg-white text-slate-900 rounded-2xl p-6 shadow-xl border border-blue-100 space-y-5">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="w-11 h-11 rounded-xl bg-gov-800 text-white flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="font-bold text-gov-900 text-base">
                      Live Portal Coverage
                    </h2>
                    <p className="text-xs text-slate-500">
                      Central & State Government Notifications
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gov-50 p-4 rounded-xl border border-gov-100">
                    <span className="text-xs font-medium text-gov-800">Active Exams</span>
                    <p className="text-2xl font-extrabold text-gov-900 mt-1">
                      {loading ? '...' : jobs.length}
                    </p>
                  </div>
                  <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                    <span className="text-xs font-medium text-emerald-800">Total Vacancies</span>
                    <p className="text-2xl font-extrabold text-emerald-900 mt-1">
                      {loading ? '...' : totalVacancies.toLocaleString()}
                    </p>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    Category-wise age relaxation (OBC +3, SC/ST +5, PwD +10)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    Clear Eligible, Not-Yet-Eligible & Ineligible reasoning
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    Downloadable PDF syllabus & medical test criteria
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gov-900">
            How Sarkari Job Scope Works
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            No more scanning 60-page notification PDFs to figure out if you qualify.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="w-11 h-11 rounded-lg bg-blue-50 text-gov-800 flex items-center justify-center mb-4">
              <ClipboardList className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">1. Create Student Profile</h3>
            <p className="text-sm text-slate-600 mt-2">
              Fill out your date of birth, category, domicile state, qualification (10th to PG),
              percentage/CGPA, stream, and certifications.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">2. Instant Eligibility Match</h3>
            <p className="text-sm text-slate-600 mt-2">
              Our backend engine computes your exact age, applies category relaxations, and groups
              jobs into Eligible, Upcoming/Not-Yet-Eligible, and Ineligible.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
              <BookOpenCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">3. Syllabus & Medical Roadmap</h3>
            <p className="text-sm text-slate-600 mt-2">
              Explore selection stage timelines, marking schemes, medical/physical standards, and
              download structured syllabus PDFs.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Government Postings */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-extrabold text-gov-900">
                Featured Government Recruitment Drives
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Explore latest notifications or check your personalized match on the dashboard.
              </p>
            </div>
            <Link
              to="/jobs"
              className="text-sm font-semibold text-gov-700 hover:text-gov-900 inline-flex items-center gap-1"
            >
              View All Postings <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.slice(0, 6).map((job) => (
              <div
                key={job._id}
                className="rounded-xl border border-slate-200 p-5 bg-slate-50/60 hover:bg-white hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-gov-800 bg-blue-50 px-2.5 py-0.5 rounded">
                      {job.shortCode || 'GOVT EXAM'}
                    </span>
                    <ApplicationStatusBadge applicationStatus={job.applicationStatus} />
                  </div>
                  <h3 className="font-bold text-slate-900 text-base leading-snug">
                    {job.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">{job.department}</p>

                  <div className="mt-4 space-y-1 text-xs text-slate-700">
                    <p>
                      <strong className="font-semibold">Vacancies:</strong>{' '}
                      {job.vacancyCount?.toLocaleString()}
                    </p>
                    <p>
                      <strong className="font-semibold">Qualification:</strong>{' '}
                      {job.requiredQualification?.minLevel}
                    </p>
                    <p>
                      <strong className="font-semibold">Age (Gen):</strong>{' '}
                      {job.ageLimit?.minAge}–{job.ageLimit?.maxAge} yrs
                    </p>
                  </div>
                </div>

                <Link
                  to={`/jobs/${job._id}`}
                  className="mt-5 inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-lg text-xs font-semibold bg-gov-800 text-white hover:bg-gov-700 transition-colors"
                >
                  View Syllabus & Stages <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
