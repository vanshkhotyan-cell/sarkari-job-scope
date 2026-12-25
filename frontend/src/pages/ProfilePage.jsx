import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  GraduationCap,
  Save,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  CATEGORIES,
  CERTIFICATIONS,
  GENDERS,
  INDIAN_STATES,
  QUALIFICATION_LEVELS,
  STREAMS,
} from '../constants/formOptions';
import { studentAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';

const INITIAL_FORM = {
  fullName: '',
  dateOfBirth: '',
  gender: 'Male',
  category: 'General',
  isPwD: false,
  state: 'Delhi (NCT)',
  qualificationLevel: 'Graduate',
  scoreType: 'Percentage',
  scoreValue: '',
  stream: 'Science',
  certifications: [],
  email: '',
};

export default function ProfilePage() {
  const { studentId, updateActiveStudentId } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [editingExisting, setEditingExisting] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!studentId) return;
    setLoadingProfile(true);
    studentAPI
      .getById(studentId)
      .then((res) => {
        const s = res.data;
        setEditingExisting(true);
        setForm({
          fullName: s.fullName || '',
          dateOfBirth: s.dateOfBirth ? s.dateOfBirth.slice(0, 10) : '',
          gender: s.gender || 'Male',
          category: s.category || 'General',
          isPwD: Boolean(s.isPwD),
          state: s.state || 'Delhi (NCT)',
          qualificationLevel: s.qualification?.level || 'Graduate',
          scoreType: s.qualification?.scoreType || 'Percentage',
          scoreValue: s.qualification?.scoreValue ?? '',
          stream: s.stream || 'Science',
          certifications: s.certifications || [],
          email: s.email || '',
        });
      })
      .catch(() => {
        setEditingExisting(false);
      })
      .finally(() => setLoadingProfile(false));
  }, [studentId]);

  const toggleCertification = (cert) => {
    setForm((prev) => {
      const exists = prev.certifications.includes(cert);
      return {
        ...prev,
        certifications: exists
          ? prev.certifications.filter((c) => c !== cert)
          : [...prev.certifications, cert],
      };
    });
  };

  const handleResetToNew = () => {
    setEditingExisting(false);
    setForm(INITIAL_FORM);
    updateActiveStudentId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const numericScore = Number(form.scoreValue);
    if (form.scoreValue === '' || Number.isNaN(numericScore) || numericScore < 0) {
      setError('Please enter a valid percentage or CGPA.');
      return;
    }
    if (form.scoreType === 'CGPA' && numericScore > 10) {
      setError('CGPA cannot exceed 10.0');
      return;
    }
    if (form.scoreType === 'Percentage' && numericScore > 100) {
      setError('Percentage cannot exceed 100%');
      return;
    }

    const payload = {
      fullName: form.fullName.trim(),
      dateOfBirth: form.dateOfBirth,
      gender: form.gender,
      category: form.category,
      isPwD: form.category === 'PwD' ? true : form.isPwD,
      state: form.state,
      qualification: {
        level: form.qualificationLevel,
        scoreType: form.scoreType,
        scoreValue: numericScore,
      },
      stream: form.stream,
      certifications: form.certifications,
      email: form.email.trim(),
    };

    setSubmitting(true);
    try {
      const res = editingExisting && studentId
        ? await studentAPI.update(studentId, payload)
        : await studentAPI.create(payload);

      const savedId = res.data._id;
      updateActiveStudentId(savedId);
      navigate(`/dashboard/${savedId}`);
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      const status = err.response?.status;
      setError(
        serverMsg ||
          `Unable to save profile${status ? ` (HTTP ${status})` : ''}. Check all fields.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gov-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            <Sparkles className="w-3.5 h-3.5" /> Eligibility Assessment Form
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gov-900 mt-2">
            {editingExisting ? 'Update Your Student Profile' : 'Student Eligibility Profile'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Enter accurate personal and academic details to unlock your matched government exams.
          </p>
        </div>

        {editingExisting && (
          <button
            type="button"
            onClick={handleResetToNew}
            className="text-xs font-semibold text-gov-700 border border-gov-200 bg-white px-3.5 py-2 rounded-lg hover:bg-gov-50"
          >
            + Check Another Profile
          </button>
        )}
      </div>

      {loadingProfile ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Loading saved profile...
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8"
        >
          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-800">
              {error}
            </div>
          )}

          {/* Section 1: Personal & Category Details */}
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-gov-900 pb-3 border-b border-slate-200 mb-5">
              <UserCheck className="w-5 h-5 text-gov-700" />
              1. Personal & Reservation Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Aarav Kumar"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gov-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  required
                  max={new Date().toISOString().split('T')[0]}
                  value={form.dateOfBirth}
                  onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gov-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Gender *
                </label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gov-600"
                >
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Category (for Age Relaxation) *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gov-600"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {form.category !== 'PwD' && (
                  <label className="inline-flex items-center gap-2 mt-2 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isPwD}
                      onChange={(e) => setForm({ ...form, isPwD: e.target.checked })}
                      className="rounded border-slate-300 text-gov-700 focus:ring-gov-600"
                    />
                    Also apply PwD (+10 yrs) relaxation
                  </label>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  State / Domicile *
                </label>
                <select
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gov-600"
                >
                  {INDIAN_STATES.filter((s) => s !== 'All India').map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="candidate@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gov-600"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Educational Qualification */}
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-gov-900 pb-3 border-b border-slate-200 mb-5">
              <GraduationCap className="w-5 h-5 text-gov-700" />
              2. Educational Qualification & Stream
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Highest Educational Qualification *
                </label>
                <select
                  value={form.qualificationLevel}
                  onChange={(e) =>
                    setForm({ ...form, qualificationLevel: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gov-600"
                >
                  {QUALIFICATION_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Stream / Subject *
                </label>
                <select
                  value={form.stream}
                  onChange={(e) => setForm({ ...form, stream: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gov-600"
                >
                  {STREAMS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Score Format *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['Percentage', 'CGPA'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setForm({ ...form, scoreType: type })}
                      className={`py-2.5 text-xs font-semibold rounded-lg border transition-colors ${
                        form.scoreType === type
                          ? 'bg-gov-800 text-white border-gov-800'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {form.scoreType === 'CGPA' ? 'CGPA (Out of 10) *' : 'Percentage (%) *'}
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max={form.scoreType === 'CGPA' ? '10' : '100'}
                  required
                  value={form.scoreValue}
                  onChange={(e) => setForm({ ...form, scoreValue: e.target.value })}
                  placeholder={form.scoreType === 'CGPA' ? 'e.g. 7.8' : 'e.g. 74.5'}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gov-600"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Additional Certifications */}
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-gov-900 pb-3 border-b border-slate-200 mb-4">
              <CheckSquare className="w-5 h-5 text-gov-700" />
              3. Additional Certifications (Optional)
            </h2>
            <p className="text-xs text-slate-500 mb-3">
              Select any certifications you currently hold (helps unlock Teacher, Railway Tech, or
              Computer Operator posts):
            </p>

            <div className="flex flex-wrap gap-2.5">
              {CERTIFICATIONS.map((cert) => {
                const selected = form.certifications.includes(cert);
                return (
                  <button
                    key={cert}
                    type="button"
                    onClick={() => toggleCertification(cert)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                      selected
                        ? 'bg-gov-800 text-white border-gov-800 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50'
                    }`}
                  >
                    {selected ? `✓ ${cert}` : `+ ${cert}`}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 bg-gov-800 hover:bg-gov-700 text-white font-bold px-6 py-3 rounded-lg shadow-sm transition-colors text-sm disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {submitting
                ? 'Analyzing Eligibility...'
                : editingExisting
                ? 'Update Profile & Re-Check Eligibility'
                : 'Find My Eligible Government Jobs'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
