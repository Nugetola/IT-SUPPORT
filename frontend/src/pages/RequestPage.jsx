import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import IssueCategorySelector from '../components/IssueCategorySelector';

// icons used for legacy constants below
import { Laptop, Network, AppWindow, Database } from 'lucide-react';



const BRANCHES = [
  'HEAD OFFICE',
  'ABDISA AGA BRANCH',
  'AFRICA GODANA BRANCH',
  'ADAMA BRANCH',
  'AMBO BRANCH',
  'ASSELA BRANCH',
  'ASSOSA BRANCH',
  'BAHIR DAR BRANCH',
  'BALE ROBE BRANCH',
  'BIRBIRSA BRANCH',
  'BISHOFTU BRANCH',
  'BOLE BRANCH',
  'BULBULA BRANCH',
  'BURAYU BRANCH',
  'BULE HORA BRANCH',
  'CHAFFE BRANCH',
  'CHALCHALI',
  'DESSIE BRANCH',
  'DIRE DAWA BRANCH',
  'DOKA BORA BRANCH',
  'DOLLO BIDDENA BRANCH',
  'DODOLA BRANCH',
  'EJERSA BRANCH',
  'FIGA BRANCH',
  'FINFINNE BRANCH',
  'FURI BRANCH',
  'GAFARSA BRANCH',
  'GAMBELLA BRANCH',
  'GELAN BRANCH',
  'GENERAL TADESSE BIRU BRANCH',
  'GERJI BRANCH',
  'GIMBI BRANCH',
  'GOFA BRANCH',
  'GOFA GEBRIEL BRANCH',
  'GULELLE BRANCH',
  'HARAR BRANCH',
  'HAWASSA BRANCH',
  'HOLETA BRANCH',
  'JAMO BRANCH',
  'JIGJIGA BRANCH',
  'JIMMA BRANCH',
  'KALITY BRANCH',
  'KERSA BRANCH',
  'KOLFE BRANCH',
  'KOTOBE BRANCH',
  'LEGATAFO BRANCH',
  'LEBU BRANCH',
  'LEMI KURA BRANCH',
  'MEKELE BRANCH',
  'MEKI BRANCH',
  'MERKATO BRANCH',
  'METTU BRANCH',
  'MODJO BRANCH',
  'MUDA BRANCH',
  'NEKEMTE BRANCH',
  'SARIS BRANCH',
  'SEBETA BRANCH',
  'SELALE BRANCH',
  'SHASHEMENE BRANCH',
  'TULLU METI BRANCH',
  'WADESSA BRANCH',
  'WOLISO BRANCH',
];

const DEPARTMENTS = [
  'AGRICULTURE & MICROINSURANCE DIRECTORATE',
  'CHIEF EXECUTIVE OFFICE',
  'CHIEF OPERATIONS OFFICE',
  'CHIEF RESOURCES OFFICE',
  'CLAIMS MANAGEMENT DIRECTORATE',
  'COMPANY SECRETARY OFFICE',
  'ENGINEERING SERVICES DIRECTORATE',
  'FINANCE DIRECTORATE',
  'HEADQUARTERS PROJECT OFFICE',
  'HUMAN RESOURCE DIRECTORATE',
  'INFORMATION TECHNOLOGY DIRECTORATE',
  'INTERNAL AUDIT DIRECTORATE',
  'INVESTMENT & PROJECTS MANAGEMENT DIRECTORATE',
  'LEGAL SERVICES DIRECTORATE',
  'LIFE & HEALTH INSURANCE DIRECTORATE',
  'MARKETING & BUSINESS DEVELOPMENT DIRECTORATE',
  'PROPERTY & FACILITIES MANAGEMENT DIRECTORATE',
  'REINSURANCE SERVICES DIRECTORATE',
  'RISK MANAGEMENT & COMPLIANCE DIRECTORATE',
  'STRATEGY & CHANGE MANAGEMENT DIRECTORATE',
  'TAKAFUL INSURANCE DIRECTORATE',
  'UNDERWRITING & BRANCHES SUPPORT DIRECTORATE',
];

const ISSUE_GROUPS = [
  {
    key: 'hw',
    className: 'hw',
    title: 'Hardware',
    subtitle: 'Devices & peripherals',
    cardIcon: Laptop,
    issues: [
      'Desktop Computer',
      'Laptop',
      'Printer',
      'Scanner',
      'Monitor',
      'Keyboard',
      'Mouse',
      'UPS / Power Supply',
      'Telephone',
      'Server Hardware'
    ]
  },
  {
    key: 'net',
    className: 'net',
    title: 'Network & connectivity',
    subtitle: 'Internet, VPN, firewall',
    cardIcon: Network,
    issues: [
      'Internet Connection',
      'WiFi Connection',
      'VPN Access',
      'Network Drive',
      'LAN Connection',
      'Router Failure',
      'Switch Failure',
      'Firewall Issue'
    ]
  },
  {
    key: 'sw',
    className: 'sw',
    title: 'Software & OS',
    subtitle: 'Apps, installs, patches',
    cardIcon: AppWindow,
    issues: [
      'Windows Issue',
      'Linux Issue',
      'macOS Issue',
      'Software Installation',
      'Software Upgrade',
      'Application Error',
      'Email Configuration',
      'Antivirus Issue',
      'License Activation'
    ]
  },
  {
    key: 'sys',
    className: 'sys',
    title: 'System & policy',
    subtitle: 'DB, endorsement, policy',
    cardIcon: Database,
    issues: [
      'Endorsement processing issues',
      'Policy creation / configuration',
      'Database errors or access issues',
      'System integration failures',
      'Backend / API failures',
      'Reporting & data export issues'
    ]
  }
];

const PRIORITIES = ['low', 'medium', 'high'];

const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  branch: '',
  department: '',
  title: '',
  category: '',
  description: '',
  priority: 'medium',
  attachment: null,
};

const RequestPage = () => {
  const [form, setForm] = useState(initialForm);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isHeadOffice = form.branch === 'HEAD OFFICE';

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'attachment') {
      setForm((prev) => ({ ...prev, attachment: files[0] || null }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
        ...(name === 'branch' && value !== 'HEAD OFFICE' ? { department: '' } : {}),
      }));
    }
  };

  const handlePriority = (level) => {
    setForm((prev) => ({ ...prev, priority: level }));
  };

  const handleToggleCategory = (categoryKey) => {
    setExpandedCategory((current) => current === categoryKey ? null : categoryKey);
  };

  const handleIssueSelect = (issue) => {
    setExpandedCategory(null);
    setForm((prev) => ({
      ...prev,
      category: issue,
      title: prev.title ? prev.title : issue,
    }));
  };

  const handleSubmit = async () => {
    setError('');
        const {
          fullName,
          email,
          phone,
          branch,
          department,
          title,
          description,
          category
        } = form;

    if (!fullName || !email || !branch || !title || !description || !category) {
      setError('Please fill in all required fields.');
      return;
    }
    if (isHeadOffice && !form.department) {
      setError('Please select your department.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        if (val !== null && val !== undefined) formData.append(key, val);
      });

      const res = await fetch('/api/v1/tickets/public', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Submission failed. Please try again.');
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-slate-800 mb-2">Request Submitted</h2>
          <p className="text-slate-500 text-sm mb-6">
            Your IT support request has been received. Our team will review it and respond to you promptly.
          </p>
          <button
            onClick={() => setSubmitted(false)}
            className="text-sm text-indigo-600 hover:underline"
          >
            Submit another request
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow p-8">

        {/* Header */}
        <div className="flex items-center gap-4 mb-2">
          <div className="w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center">
            <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 11-12.728 0M12 3v9" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-800">Oromia Insurance — IT Support</h1>
            <p className="text-sm text-slate-500">Reliable IT support for every branch, every time</p>
          </div>
        </div>

        <p className="text-sm text-slate-600 mb-6 pb-5 border-b border-slate-100">
          Submit it. Track it. We'll handle the rest..
        </p>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* Full Name */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Full name <span className="text-red-500">*</span></label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Email address <span className="text-red-500">*</span></label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="your@email.com"
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          {/* Phone */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Phone number</label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="+251 9xx xxx xxx"
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          {/* Branch */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Branch <span className="text-red-500">*</span></label>
            <select
              name="branch"
              value={form.branch}
              onChange={handleChange}
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              <option value="">— Select branch —</option>
              {BRANCHES.map((branch) => (
                <option key={branch} value={branch}>{branch}</option>
              ))}
            </select>
          </div>


            {/* Department — Head Office only */}
          {isHeadOffice && (
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Department <span className="text-red-500">*</span></label>
              <select
                name="department"
                value={form.department}
                onChange={handleChange}
                className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              >
                <option value="">— Select department —</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          )}

          {/* Divider */}
          <div className="sm:col-span-2 border-t border-slate-100" />

          {/* Issue Title */}
          <div className="flex flex-col gap-1 sm:col-span-2">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Issue title <span className="text-red-500">*</span></label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Brief description of the issue"
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          {/* Category */}
          <div className="flex flex-col gap-1 sm:col-span-2">
            <IssueCategorySelector
              value={{
                category: form.category,
                issueType: form.title ? form.title : '',
              }}
              onChange={({ category, issueType }) => {
                // IssueCategorySelector returns category id (hw/net/sw/sys).
                // Backend expects category name values present in DB (see seed.sql).
                const categoryNameMap = {
                  hw: 'Hardware Issue',
                  net: 'Network Issue',
                  sw: 'Software Issue',
                  sys: 'System Access',
                };

                setForm((current) => ({
                  ...current,
                  category: categoryNameMap[category] || category,
                  title: issueType,
                }));
              }}
            />

          </div>


          {/* Description */}
          <div className="flex flex-col gap-1 sm:col-span-2">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Description <span className="text-red-500">*</span></label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              placeholder="Describe the issue in detail..."
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
            />
          </div>

          {/* Priority */}
          <div className="flex flex-col gap-2 sm:col-span-2">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Priority</label>
            <div className="flex gap-3">
              {PRIORITIES.map((level) => {
                const styles = {
                  low: form.priority === 'low'
                    ? 'bg-green-50 border-green-400 text-green-700'
                    : 'border-slate-200 text-slate-500',
                  medium: form.priority === 'medium'
                    ? 'bg-amber-50 border-amber-400 text-amber-700'
                    : 'border-slate-200 text-slate-500',
                  high: form.priority === 'high'
                    ? 'bg-red-50 border-red-400 text-red-700'
                    : 'border-slate-200 text-slate-500',
                };
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => handlePriority(level)}
                    className={`flex-1 py-2 rounded-lg border text-sm font-medium capitalize transition-all ${styles[level]}`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Attachment */}
          <div className="flex flex-col gap-1 sm:col-span-2">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Attachment (optional)</label>
            <input
              type="file"
              name="attachment"
              onChange={handleChange}
              accept="image/*,.pdf,.doc,.docx"
              className="text-sm text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-200 file:text-xs file:font-medium file:text-slate-600 file:bg-white hover:file:bg-slate-50"
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className="mt-6 w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >

          {loading ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Submitting...
            </>
          ) : (
            'Submit request'
          )}
        </button>

        <p className="text-center text-xs text-slate-400 mt-4">
          IT staff?{' '}
          <Link to="/login" className="text-indigo-500 hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RequestPage;
