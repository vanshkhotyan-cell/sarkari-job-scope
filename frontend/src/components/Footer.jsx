import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gov-900 text-blue-100 mt-16 border-t-4 border-amber-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 text-white font-bold text-lg">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            Sarkari Job Scope
          </div>
          <p className="text-xs text-blue-200 mt-3 leading-relaxed">
            A unified government job eligibility discovery portal helping students and job-seekers
            evaluate age relaxation, qualification rules, selection stages, medical criteria, and
            subject-wise syllabus in one place.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
            Quick Links
          </h3>
          <ul className="space-y-2 text-sm text-blue-200">
            <li>
              <Link to="/profile" className="hover:text-white transition-colors">
                Check Your Eligibility
              </Link>
            </li>
            <li>
              <Link to="/jobs" className="hover:text-white transition-colors">
                Search All Govt Jobs
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-white transition-colors">
                Student Dashboard
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-white transition-colors">
                Admin Job Manager
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
            Important Disclaimer
          </h3>
          <p className="text-xs text-blue-200 leading-relaxed">
            Eligibility calculations follow standard central/state government rules (General, OBC,
            SC, ST, EWS, PwD). Always verify final cutoff dates and vacancy details on the
            official recruiting board website before applying.
          </p>
        </div>
      </div>

      <div className="bg-slate-950/40 py-3 px-4 text-center text-xs text-blue-300">
        © {new Date().getFullYear()} Sarkari Job Scope Portal • Built for Indian Exam Aspirants
      </div>
    </footer>
  );
}
