import React, { useEffect, useState } from 'react';
import {
  Lock,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  ShieldAlert,
} from 'lucide-react';
import { jobAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  CATEGORIES,
  CERTIFICATIONS,
  INDIAN_STATES,
  QUALIFICATION_LEVELS,
} from '../constants/formOptions';

const EMPTY_JOB_FORM = {
  title: '',
  shortCode: '',
  department: '',
  vacancyCount: 500,
  state: 'All India',
  payScale: '',
  description: '',
  minAge: 18,
  maxAge: 30,
  relaxOBC: 3,
  relaxSC: 5,
  relaxST: 5,
  relaxPwD: 10,
  minLevel: 'Graduate',
  allowedStreamsText: 'Any',
  minPercentage: 0,
  requiredCertifications: [],
  allowedCategories: ['General', 'OBC', 'SC', 'ST', 'EWS', 'PwD'],
  startDate: '2026-12-01',
  endDate: '2027-02-15',
  totalQuestions: 100,
  totalMarks: 200,
  durationMinutes: 60,
  markingScheme: '+2 marks per correct answer',
  negativeMarking: '-0.50 marks per wrong answer',
  selectionStages: [
    { order: 1, stageName: 'Written Examination (CBT)', description: 'Objective multiple-choice test', isQualifying: false },
    { order: 2, stageName: 'Document Verification', description: 'Verification of original certificates', isQualifying: true },
  ],
  syllabus: [
    { subject: 'General Awareness', topicsText: 'History, Polity, Geography, Current Affairs' },
    { subject: 'Quantitative Aptitude', topicsText: 'Arithmetic, Algebra, Data Interpretation' },
  ],
  medicalApplicable: false,
  heightMaleCm: 'Not Applicable',
  heightFemaleCm: 'Not Applicable',
  chestCm: 'Not Applicable',
  visionCriteria: 'Standard medical fitness',
  fitnessCriteria: 'Standard medical fitness certificate',
};

export default function AdminPage() {
  const { user, login } = useAuth();
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB_FORM);
  const [saveMessage, setSaveMessage] = useState('');
  const [formError, setFormError] = useState('');

  const loadJobs = () => {
    setLoading(true);
    jobAPI
      .getAll()
      .then((res) => setJobs(res.data.jobs || []))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await login(adminEmail, adminPassword);
      if (res.user?.role !== 'admin') {
        setAuthError('This account does not have admin privileges.');
      }
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Admin login failed');
    }
  };

  const fillDemoAdmin = () => {
    setAdminEmail('admin@sarkarijobscope.in');
    setAdminPassword('Admin@123');
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_JOB_FORM);
    setFormError('');
    setSaveMessage('');
    setShowForm(true);
  };

  const openEditForm = (job) => {
    setEditingId(job._id);
    setFormError('');
    setSaveMessage('');
    setForm({
      title: job.title || '',
      shortCode: job.shortCode || '',
      department: job.department || '',
      vacancyCount: job.vacancyCount || 100,
      state: job.state || 'All India',
      payScale: job.payScale || '',
      description: job.description || '',
      minAge: job.ageLimit?.minAge ?? 18,
      maxAge: job.ageLimit?.maxAge ?? 30,
      relaxOBC: job.ageLimit?.relaxations?.OBC ?? 3,
      relaxSC: job.ageLimit?.relaxations?.SC ?? 5,
      relaxST: job.ageLimit?.relaxations?.ST ?? 5,
      relaxPwD: job.ageLimit?.relaxations?.PwD ?? 10,
      minLevel: job.requiredQualification?.minLevel || 'Graduate',
      allowedStreamsText: (job.requiredQualification?.allowedStreams || ['Any']).join(', '),
      minPercentage: job.requiredQualification?.minPercentage ?? 0,
      requiredCertifications: job.requiredQualification?.requiredCertifications || [],
      allowedCategories: job.allowedCategories || CATEGORIES,
      startDate: job.applicationDates?.startDate
        ? job.applicationDates.startDate.slice(0, 10)
        : '2026-12-01',
      endDate: job.applicationDates?.endDate
        ? job.applicationDates.endDate.slice(0, 10)
        : '2027-02-15',
      totalQuestions: job.examPattern?.totalQuestions ?? 100,
      totalMarks: job.examPattern?.totalMarks ?? 100,
      durationMinutes: job.examPattern?.durationMinutes ?? 60,
      markingScheme: job.examPattern?.markingScheme || '',
      negativeMarking: job.examPattern?.negativeMarking || '',
      selectionStages:
        job.selectionStages?.length > 0
          ? job.selectionStages
          : EMPTY_JOB_FORM.selectionStages,
      syllabus:
        job.syllabus?.length > 0
          ? job.syllabus.map((s) => ({
              subject: s.subject,
              topicsText: (s.topics || []).join(', '),
            }))
          : EMPTY_JOB_FORM.syllabus,
      medicalApplicable: Boolean(job.medicalRequirements?.applicable),
      heightMaleCm: job.medicalRequirements?.heightMaleCm || 'Not Applicable',
      heightFemaleCm: job.medicalRequirements?.heightFemaleCm || 'Not Applicable',
      chestCm: job.medicalRequirements?.chestCm || 'Not Applicable',
      visionCriteria: job.medicalRequirements?.visionCriteria || 'Standard',
      fitnessCriteria: job.medicalRequirements?.fitnessCriteria || 'Standard fitness',
    });
    setShowForm(true);
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete job posting "${title}"?`)) return;
    try {
      await jobAPI.remove(id);
      setSaveMessage(`Deleted "${title}".`);
      loadJobs();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Delete failed.');
    }
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaveMessage('');

    const payload = {
      title: form.title.trim(),
      shortCode: form.shortCode.trim(),
      department: form.department.trim(),
      vacancyCount: Number(form.vacancyCount),
      state: form.state,
      payScale: form.payScale.trim(),
      description: form.description.trim(),
      ageLimit: {
        minAge: Number(form.minAge),
        maxAge: Number(form.maxAge),
        relaxations: {
          General: 0,
          OBC: Number(form.relaxOBC),
          SC: Number(form.relaxSC),
          ST: Number(form.relaxST),
          EWS: 0,
          PwD: Number(form.relaxPwD),
        },
      },
      requiredQualification: {
        minLevel: form.minLevel,
        allowedStreams: form.allowedStreamsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        minPercentage: Number(form.minPercentage) || 0,
        requiredCertifications: form.requiredCertifications,
      },
      allowedCategories: form.allowedCategories,
      applicationDates: {
        startDate: new Date(`${form.startDate}T00:00:00Z`),
        endDate: new Date(`${form.endDate}T23:59:59Z`),
      },
      selectionStages: form.selectionStages.map((s, idx) => ({
        order: idx + 1,
        stageName: s.stageName,
        description: s.description,
        isQualifying: Boolean(s.isQualifying),
      })),
      syllabus: form.syllabus
        .filter((s) => s.subject.trim())
        .map((s) => ({
          subject: s.subject.trim(),
          topics: s.topicsText
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
        })),
      examPattern: {
        totalQuestions: Number(form.totalQuestions),
        totalMarks: Number(form.totalMarks),
        durationMinutes: Number(form.durationMinutes),
        markingScheme: form.markingScheme,
        negativeMarking: form.negativeMarking,
      },
      medicalRequirements: {
        applicable: form.medicalApplicable,
        heightMaleCm: form.heightMaleCm,
        heightFemaleCm: form.heightFemaleCm,
        chestCm: form.chestCm,
        visionCriteria: form.visionCriteria,
        fitnessCriteria: form.fitnessCriteria,
      },
    };

    try {
      if (editingId) {
        await jobAPI.update(editingId, payload);
        setSaveMessage('Job posting updated successfully!');
      } else {
        await jobAPI.create(payload);
        setSaveMessage('New government job posting added!');
      }
      setShowForm(false);
      loadJobs();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save job posting.');
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gov-800 text-white flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-gov-900">Admin Panel Sign In</h1>
              <p className="text-xs text-slate-500">
                Sign in with an administrator account to add or edit job postings
              </p>
            </div>
          </div>

          {user && user.role !== 'admin' && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                You are currently signed in as a student (<strong>{user.email}</strong>). Sign in
                with an admin account below to manage job postings.
              </span>
            </div>
          )}

          {authError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@sarkarijobscope.in"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-gov-800 hover:bg-gov-700 text-white font-semibold text-sm"
            >
              Sign In as Admin
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={fillDemoAdmin}
              className="text-xs font-semibold text-gov-700 hover:underline"
            >
              Fill Demo Admin Credentials (admin@sarkarijobscope.in / Admin@123)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gov-900">
            Admin Job & Syllabus Manager
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Add, update, or remove government recruitment postings, eligibility rules, and syllabi.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 bg-gov-800 hover:bg-gov-700 text-white font-semibold px-4 py-2.5 rounded-lg text-sm"
        >
          <Plus className="w-4 h-4" /> Add New Job Posting
        </button>
      </div>

      {saveMessage && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
          {saveMessage}
        </div>
      )}

      {/* Create / Edit Modal Drawer */}
      {showForm && (
        <form
          onSubmit={handleSaveJob}
          className="bg-white rounded-2xl border-2 border-gov-200 shadow-md p-6 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-lg font-bold text-gov-900">
              {editingId ? 'Edit Job Posting' : 'Create New Government Job Posting'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1.5 text-slate-500 hover:text-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {formError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 font-semibold">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Job Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Short Code</label>
              <input
                value={form.shortCode}
                onChange={(e) => setForm({ ...form, shortCode: e.target.value })}
                placeholder="e.g. UPSC CDS"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Department *</label>
              <input
                required
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Vacancy Count *</label>
              <input
                type="number"
                required
                min="1"
                value={form.vacancyCount}
                onChange={(e) => setForm({ ...form, vacancyCount: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">State / Region</label>
              <select
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Pay Scale</label>
              <input
                value={form.payScale}
                onChange={(e) => setForm({ ...form, payScale: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Min Age *</label>
              <input
                type="number"
                required
                value={form.minAge}
                onChange={(e) => setForm({ ...form, minAge: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Max Age (General) *</label>
              <input
                type="number"
                required
                value={form.maxAge}
                onChange={(e) => setForm({ ...form, maxAge: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Min Qualification *</label>
              <select
                value={form.minLevel}
                onChange={(e) => setForm({ ...form, minLevel: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {QUALIFICATION_LEVELS.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Allowed Streams (comma separated)
              </label>
              <input
                value={form.allowedStreamsText}
                onChange={(e) => setForm({ ...form, allowedStreamsText: e.target.value })}
                placeholder="Any or Science, Engineering"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Application Start *</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Application End *</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="font-semibold text-slate-700 block mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          {/* Syllabus Builder */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gov-900">Syllabus Subjects</h3>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    syllabus: [...prev.syllabus, { subject: '', topicsText: '' }],
                  }))
                }
                className="text-xs font-semibold text-gov-700 hover:underline"
              >
                + Add Subject
              </button>
            </div>

            {form.syllabus.map((item, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <input
                  value={item.subject}
                  onChange={(e) => {
                    const updated = [...form.syllabus];
                    updated[idx].subject = e.target.value;
                    setForm({ ...form, syllabus: updated });
                  }}
                  placeholder="Subject Name"
                  className="sm:col-span-4 px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  value={item.topicsText}
                  onChange={(e) => {
                    const updated = [...form.syllabus];
                    updated[idx].topicsText = e.target.value;
                    setForm({ ...form, syllabus: updated });
                  }}
                  placeholder="Topics (comma separated)"
                  className="sm:col-span-7 px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      ...form,
                      syllabus: form.syllabus.filter((_, i) => i !== idx),
                    });
                  }}
                  className="sm:col-span-1 text-red-600 text-xs font-semibold hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* Medical toggle */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
            <label className="inline-flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={form.medicalApplicable}
                onChange={(e) =>
                  setForm({ ...form, medicalApplicable: e.target.checked })
                }
              />
              Requires Strict Physical / Medical Standards
            </label>

            {form.medicalApplicable && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  value={form.heightMaleCm}
                  onChange={(e) => setForm({ ...form, heightMaleCm: e.target.value })}
                  placeholder="Height Male (e.g. 168 cm)"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
                <input
                  value={form.heightFemaleCm}
                  onChange={(e) => setForm({ ...form, heightFemaleCm: e.target.value })}
                  placeholder="Height Female (e.g. 152 cm)"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
                <input
                  value={form.visionCriteria}
                  onChange={(e) => setForm({ ...form, visionCriteria: e.target.value })}
                  placeholder="Vision Criteria"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-gov-800 hover:bg-gov-700 text-white text-xs font-semibold"
            >
              <Save className="w-4 h-4" />
              {editingId ? 'Update Job Posting' : 'Publish Job Posting'}
            </button>
          </div>
        </form>
      )}

      {/* Jobs Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-bold">Job Title</th>
                <th className="px-4 py-3 font-bold">Department</th>
                <th className="px-4 py-3 font-bold">Vacancies</th>
                <th className="px-4 py-3 font-bold">Qualification</th>
                <th className="px-4 py-3 font-bold">Age Limit</th>
                <th className="px-4 py-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Loading jobs...
                  </td>
                </tr>
              ) : (
                jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-bold text-slate-900">{job.title}</td>
                    <td className="px-4 py-3 text-slate-600">{job.department}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {job.vacancyCount?.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {job.requiredQualification?.minLevel}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {job.ageLimit?.minAge}–{job.ageLimit?.maxAge} yrs
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditForm(job)}
                        className="inline-flex items-center gap-1 text-gov-700 font-semibold hover:underline"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(job._id, job.title)}
                        className="inline-flex items-center gap-1 text-red-600 font-semibold hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
