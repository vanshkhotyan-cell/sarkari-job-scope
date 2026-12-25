import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  Download,
  Filter,
  GraduationCap,
  MapPin,
  Search,
  Users,
  ArrowRight,
} from 'lucide-react';
import { jobAPI } from '../api/client';
import { INDIAN_STATES, QUALIFICATION_LEVELS } from '../constants/formOptions';
import { ApplicationStatusBadge } from '../components/EligibilityBadge';

function formatDate(d) {
  if (!d) return 'TBA';
  return new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function SearchJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [allDepartments, setAllDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: '',
    department: 'All',
    qualification: 'All',
    state: 'All',
    status: 'All',
  });

  useEffect(() => {
    jobAPI
      .getAll()
      .then((res) => {
        const list = res.data.jobs || [];
        const uniqueDepts = Array.from(new Set(list.map((j) => j.department)));
        setAllDepartments(uniqueDepts);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (filters.search.trim()) params.search = filters.search.trim();
    if (filters.department !== 'All') params.department = filters.department;
    if (filters.qualification !== 'All') params.qualification = filters.qualification;
    if (filters.state !== 'All') params.state = filters.state;
    if (filters.status !== 'All') params.status = filters.status;

    jobAPI
      .getAll(params)
      .then((res) => setJobs(res.data.jobs || []))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, [filters]);

  const resetFilters = () =>
    setFilters({
      search: '',
      department: 'All',
      qualification: 'All',
      state: 'All',
      status: 'All',
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gov-900">
            Browse & Filter Government Jobs
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Search across departments, minimum qualifications, states, and application windows.
          </p>
        </div>

        <Link
          to="/profile"
          className="inline-flex items-center gap-2 bg-gov-800 hover:bg-gov-700 text-white font-semibold px-4 py-2.5 rounded-lg text-xs sm:text-sm"
        >
          Match With My Profile <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gov-800">
            <Filter className="w-4 h-4" /> Filter Notifications
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-gov-700 hover:underline"
          >
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search SSC, Railway, Bank, Police, Teacher..."
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gov-600"
            />
          </div>

          <select
            value={filters.department}
            onChange={(e) => setFilters({ ...filters, department: e.target.value })}
            className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gov-600"
          >
            <option value="All">All Departments</option>
            {allDepartments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            value={filters.qualification}
            onChange={(e) => setFilters({ ...filters, qualification: e.target.value })}
            className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gov-600"
          >
            <option value="All">All Qualifications</option>
            {QUALIFICATION_LEVELS.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>

          <select
            value={filters.state}
            onChange={(e) => setFilters({ ...filters, state: e.target.value })}
            className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gov-600"
          >
            <option value="All">All States / Regions</option>
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-medium text-slate-500">Status:</span>
          {['All', 'OPEN', 'UPCOMING', 'CLOSED'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilters({ ...filters, status: st })}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                filters.status === st
                  ? 'bg-gov-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {st === 'All' ? 'All Statuses' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="text-center py-12 text-sm text-slate-500">Loading jobs...</div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No job postings matched your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold text-gov-800 bg-blue-50 px-2.5 py-0.5 rounded">
                    {job.shortCode || 'SARKARI JOB'}
                  </span>
                  <ApplicationStatusBadge applicationStatus={job.applicationStatus} />
                </div>

                <h2 className="text-lg font-bold text-slate-900">
                  <Link to={`/jobs/${job._id}`} className="hover:text-gov-700">
                    {job.title}
                  </Link>
                </h2>

                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{job.description}</p>

                <div className="grid grid-cols-2 gap-2 mt-4 text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-gov-700 shrink-0" />
                    <span className="truncate">{job.department}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-gov-700 shrink-0" />
                    {job.vacancyCount?.toLocaleString()} Vacancies
                  </span>
                  <span className="flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-gov-700 shrink-0" />
                    Min: {job.requiredQualification?.minLevel}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-gov-700 shrink-0" />
                    {job.state}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  Ends {formatDate(job.applicationDates?.endDate)}
                </span>

                <div className="flex items-center gap-2">
                  <a
                    href={jobAPI.getSyllabusPdfUrl(job._id)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF
                  </a>
                  <Link
                    to={`/jobs/${job._id}`}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-gov-800 text-white hover:bg-gov-700"
                  >
                    Details <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
