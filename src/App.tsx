/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  Search, 
  Send, 
  CheckCircle2, 
  Lock, 
  Shield, 
  LogOut, 
  RefreshCw, 
  User as UserIcon, 
  Download, 
  Trash2, 
  Check,
  Link as LinkIcon,
  Copy
} from 'lucide-react';

interface SubmissionData {
  id: string;
  username: string;
  stexApi: string;
  stexMail: string;
  slApi: string;
  slMail: string;
  mkApi: string;
  mkMail: string;
  arzenApi: string;
  arzenMail: string;
  channelLink: string;
  updatedAt: string;
}

const STORAGE_KEY = 'form_apply_submissions_v3';
const CURRENT_USER_KEY = 'form_apply_current_user_v3';
const ADMIN_PASSCODE = 'mdnur1234@Aa';

export default function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(localStorage.getItem(CURRENT_USER_KEY));
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [adminPassInput, setAdminPassInput] = useState<string>('');
  
  // Form state
  const [formData, setFormData] = useState({
    username: '',
    stexApi: '',
    stexMail: '',
    slApi: '',
    slMail: '',
    mkApi: '',
    mkMail: '',
    arzenApi: '',
    arzenMail: '',
    channelLink: '',
  });

  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Admin state
  const [submissions, setSubmissions] = useState<SubmissionData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Load submissions and user data on mount
  useEffect(() => {
    loadSubmissions();
    if (currentUser) {
      loadUserSubmission(currentUser);
    }
  }, [currentUser]);

  const loadSubmissions = () => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        setSubmissions(JSON.parse(data));
      } else {
        setSubmissions([]);
      }
    } catch (e) {
      console.error('Error loading submissions:', e);
      setSubmissions([]);
    }
  };

  const loadUserSubmission = (username: string) => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const list: SubmissionData[] = JSON.parse(data);
        const existing = list.find(item => item.username.toLowerCase() === username.toLowerCase());
        if (existing) {
          setFormData({
            username: existing.username,
            stexApi: existing.stexApi || '',
            stexMail: existing.stexMail || '',
            slApi: existing.slApi || '',
            slMail: existing.slMail || '',
            mkApi: existing.mkApi || '',
            mkMail: existing.mkMail || '',
            arzenApi: existing.arzenApi || '',
            arzenMail: existing.arzenMail || '',
            channelLink: existing.channelLink || '',
          });
          setHasSubmitted(true);
        }
      }
    } catch (e) {
      console.error('Error loading user submission:', e);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const uname = formData.username.trim();
    if (!uname) {
      setMessage({ text: 'Please enter your username.', type: 'error' });
      return;
    }

    localStorage.setItem(CURRENT_USER_KEY, uname);
    setCurrentUser(uname);
    loadUserSubmission(uname);
    setMessage({ text: `Welcome, ${uname}!`, type: 'success' });
  };

  const handleLogout = () => {
    localStorage.removeItem(CURRENT_USER_KEY);
    setCurrentUser(null);
    setHasSubmitted(false);
    setFormData({
      username: '',
      stexApi: '',
      stexMail: '',
      slApi: '',
      slMail: '',
      mkApi: '',
      mkMail: '',
      arzenApi: '',
      arzenMail: '',
      channelLink: '',
    });
    setMessage(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username.trim()) {
      setMessage({ text: 'Username is required.', type: 'error' });
      return;
    }

    try {
      const currentList: SubmissionData[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const uname = formData.username.trim();
      
      const newEntry: SubmissionData = {
        id: uname.toLowerCase(),
        username: uname,
        stexApi: formData.stexApi.trim(),
        stexMail: formData.stexMail.trim(),
        slApi: formData.slApi.trim(),
        slMail: formData.slMail.trim(),
        mkApi: formData.mkApi.trim(),
        mkMail: formData.mkMail.trim(),
        arzenApi: formData.arzenApi.trim(),
        arzenMail: formData.arzenMail.trim(),
        channelLink: formData.channelLink.trim(),
        updatedAt: new Date().toLocaleString(),
      };

      const filtered = currentList.filter(item => item.id !== newEntry.id);
      const updatedList = [newEntry, ...filtered];

      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
      setSubmissions(updatedList);
      setHasSubmitted(true);
      setCurrentUser(uname);
      localStorage.setItem(CURRENT_USER_KEY, uname);
      setMessage({ text: 'Application submitted/updated successfully!', type: 'success' });
    } catch (e: any) {
      setMessage({ text: 'Error saving submission: ' + e.message, type: 'error' });
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassInput === ADMIN_PASSCODE) {
      setIsAdminMode(true);
      loadSubmissions();
      setMessage({ text: 'Admin access granted successfully.', type: 'success' });
      setAdminPassInput('');
    } else {
      setMessage({ text: 'Incorrect admin passcode.', type: 'error' });
    }
  };

  const copyToClipboard = (text: string, uniqueKey: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(uniqueKey);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const copyEntireRow = (item: SubmissionData) => {
    const textSummary = `Username: ${item.username}\nstex-api: ${item.stexApi}\nstex-mail: ${item.stexMail}\nSL-api: ${item.slApi}\nSL-MAIL: ${item.slMail}\nmk-api: ${item.mkApi}\nMK-mail: ${item.mkMail}\narzen-api: ${item.arzenApi}\narzen-mail: ${item.arzenMail}\nChannel Link: ${item.channelLink}`;
    navigator.clipboard.writeText(textSummary);
    setCopiedKey(`row_${item.id}`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const exportCSV = () => {
    if (submissions.length === 0) return;
    const headers = [
      'Username', 
      'stex-api', 
      'stex-mail', 
      'SL-api', 
      'SL-MAIL', 
      'mk-api', 
      'MK-mail', 
      'arzen-api', 
      'arzen-mail', 
      'Channel Link', 
      'Updated At'
    ];
    const rows = submissions.map(s => [
      s.username,
      s.stexApi,
      s.stexMail,
      s.slApi,
      s.slMail,
      s.mkApi,
      s.mkMail,
      s.arzenApi,
      s.arzenMail,
      s.channelLink,
      s.updatedAt
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + 
      [headers.join(','), ...rows.map(e => e.map(val => `"${val || ''}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rc_apk_form_submissions_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearAllData = () => {
    if (window.confirm('Are you sure you want to delete all submissions? This cannot be undone.')) {
      localStorage.removeItem(STORAGE_KEY);
      setSubmissions([]);
      setMessage({ text: 'All submissions cleared.', type: 'success' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50 px-6 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <FileSpreadsheet className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              RC APK FORM
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                100% Free & Secure
              </span>
            </h1>
            <p className="text-xs text-slate-400">Private member applications with admin dashboard</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isAdminMode ? (
            <button
              onClick={() => setIsAdminMode(false)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition"
            >
              <UserIcon className="w-4 h-4" /> Exit Admin View
            </button>
          ) : currentUser ? (
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-white bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-xl flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-indigo-400" /> {currentUser}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium border border-slate-700 transition"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          ) : null}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {message && (
          <div className={`p-4 rounded-xl border flex items-center gap-3 text-sm font-medium ${
            message.type === 'success' 
              ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' 
              : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
          }`}>
            {message.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <Lock className="w-5 h-5 shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}

        {isAdminMode ? (
          /* Admin Dashboard */
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl flex flex-col gap-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Shield className="w-5 h-5 text-amber-400" />
                  Admin Dashboard (All Member Submissions)
                </h2>
                <p className="text-slate-400 text-sm mt-1">
                  Total Applications: <span className="text-white font-semibold">{submissions.length}</span> &bull; Click any value or row to copy instantly.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={loadSubmissions}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium border border-slate-700 transition"
                >
                  <RefreshCw className="w-4 h-4" /> Refresh
                </button>
                <button
                  onClick={exportCSV}
                  disabled={submissions.length === 0}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition shadow-md disabled:opacity-50"
                >
                  <Download className="w-4 h-4" /> Export CSV
                </button>
                <button
                  onClick={clearAllData}
                  disabled={submissions.length === 0}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 text-sm font-semibold transition disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" /> Clear All
                </button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="flex items-center gap-3 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 max-w-md">
              <Search className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by username..."
                className="bg-transparent border-none outline-none text-white w-full text-sm placeholder-slate-500"
              />
            </div>

            {/* Submissions Table with Click-to-Copy */}
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase text-xs tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3.5 font-semibold">Action</th>
                    <th className="px-4 py-3.5 font-semibold">Username</th>
                    <th className="px-4 py-3.5 font-semibold">stex-api</th>
                    <th className="px-4 py-3.5 font-semibold">stex-mail</th>
                    <th className="px-4 py-3.5 font-semibold">SL-api</th>
                    <th className="px-4 py-3.5 font-semibold">SL-MAIL</th>
                    <th className="px-4 py-3.5 font-semibold">mk-api</th>
                    <th className="px-4 py-3.5 font-semibold">MK-mail</th>
                    <th className="px-4 py-3.5 font-semibold">arzen-api</th>
                    <th className="px-4 py-3.5 font-semibold">arzen-mail</th>
                    <th className="px-4 py-3.5 font-semibold">Channel Link</th>
                    <th className="px-4 py-3.5 font-semibold">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {submissions.filter(s => s.username.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 ? (
                    <tr>
                      <td colSpan={12} className="px-4 py-8 text-center text-slate-400">
                        No submissions found.
                      </td>
                    </tr>
                  ) : (
                    submissions
                      .filter(s => s.username.toLowerCase().includes(searchTerm.toLowerCase()))
                      .map((item) => (
                        <tr key={item.id} className="hover:bg-slate-800/50 transition group">
                          <td className="px-4 py-3.5">
                            <button
                              onClick={() => copyEntireRow(item)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition cursor-pointer"
                              title="Copy all details of this row"
                            >
                              {copiedKey === `row_${item.id}` ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" /> Copy All
                                </>
                              )}
                            </button>
                          </td>
                          <td className="px-4 py-3.5 font-medium text-white">
                            <span 
                              onClick={() => copyToClipboard(item.username, `uname_${item.id}`)}
                              className="cursor-pointer hover:text-indigo-300 flex items-center gap-1.5"
                              title="Click to copy"
                            >
                              {item.username}
                              {copiedKey === `uname_${item.id}` && <span className="text-[10px] text-emerald-400">Copied</span>}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs text-indigo-300">
                            <span 
                              onClick={() => copyToClipboard(item.stexApi, `stexapi_${item.id}`)}
                              className="cursor-pointer hover:bg-slate-800 px-1.5 py-1 rounded block"
                              title="Click to copy"
                            >
                              {item.stexApi || '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-slate-300">
                            <span 
                              onClick={() => copyToClipboard(item.stexMail, `stexmail_${item.id}`)}
                              className="cursor-pointer hover:bg-slate-800 px-1.5 py-1 rounded block"
                              title="Click to copy"
                            >
                              {item.stexMail || '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs text-indigo-300">
                            <span 
                              onClick={() => copyToClipboard(item.slApi, `slapi_${item.id}`)}
                              className="cursor-pointer hover:bg-slate-800 px-1.5 py-1 rounded block"
                              title="Click to copy"
                            >
                              {item.slApi || '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-slate-300">
                            <span 
                              onClick={() => copyToClipboard(item.slMail, `slmail_${item.id}`)}
                              className="cursor-pointer hover:bg-slate-800 px-1.5 py-1 rounded block"
                              title="Click to copy"
                            >
                              {item.slMail || '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs text-indigo-300">
                            <span 
                              onClick={() => copyToClipboard(item.mkApi, `mkapi_${item.id}`)}
                              className="cursor-pointer hover:bg-slate-800 px-1.5 py-1 rounded block"
                              title="Click to copy"
                            >
                              {item.mkApi || '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-slate-300">
                            <span 
                              onClick={() => copyToClipboard(item.mkMail, `mkmail_${item.id}`)}
                              className="cursor-pointer hover:bg-slate-800 px-1.5 py-1 rounded block"
                              title="Click to copy"
                            >
                              {item.mkMail || '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs text-indigo-300">
                            <span 
                              onClick={() => copyToClipboard(item.arzenApi, `arzenapi_${item.id}`)}
                              className="cursor-pointer hover:bg-slate-800 px-1.5 py-1 rounded block"
                              title="Click to copy"
                            >
                              {item.arzenApi || '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-slate-300">
                            <span 
                              onClick={() => copyToClipboard(item.arzenMail, `arzenmail_${item.id}`)}
                              className="cursor-pointer hover:bg-slate-800 px-1.5 py-1 rounded block"
                              title="Click to copy"
                            >
                              {item.arzenMail || '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-indigo-400 truncate max-w-xs">
                            <span 
                              onClick={() => copyToClipboard(item.channelLink, `chan_${item.id}`)}
                              className="cursor-pointer hover:underline truncate block"
                              title="Click to copy link"
                            >
                              {item.channelLink || '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-slate-500 text-xs">{item.updatedAt}</td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : !currentUser ? (
          /* Member Login / Username Entry */
          <div className="max-w-md mx-auto w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl mt-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-4 text-indigo-400">
                <UserIcon className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-white">Member Portal</h2>
              <p className="text-slate-400 text-sm mt-1">Enter your username to apply or update your sheet data.</p>
            </div>

            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-300">Username</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder="Enter your username"
                  required
                  className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/30 transition cursor-pointer mt-2"
              >
                Continue to Form
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-800 text-center">
              <form onSubmit={handleAdminLogin} className="flex flex-col gap-3">
                <span className="text-xs text-slate-400 font-medium">Admin Access</span>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={adminPassInput}
                    onChange={(e) => setAdminPassInput(e.target.value)}
                    placeholder="Enter admin passcode"
                    className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs placeholder-slate-500 flex-1 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700"
                  >
                    Login as Admin
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          /* Member Submission Form (Paired API & Mail Boxes + Channel Link) */
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl max-w-4xl mx-auto w-full">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-800">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Send className="w-5 h-5 text-indigo-400" />
                  {hasSubmitted ? 'Update Your Form Apply Sheet Data' : 'Submit Form Apply Sheet'}
                </h2>
                <p className="text-slate-400 text-sm mt-1">
                  Logged in as <span className="text-white font-semibold">{currentUser}</span>. Your data is private and secure.
                </p>
              </div>
              {hasSubmitted && (
                <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 font-medium">
                  <Check className="w-4 h-4" /> Submitted
                </span>
              )}
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              {/* Username (Locked to current user) */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-300">Username</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  disabled
                  className="bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-slate-400 cursor-not-allowed"
                />
              </div>

              {/* Service Pairs: stex, SL, mk, arzen */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-xl bg-slate-950/40 border border-slate-800">
                {/* Pair 1: Stex */}
                <div className="flex flex-col gap-2 p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Stex Service</span>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-slate-400">stex-api</label>
                    <input
                      type="text"
                      name="stexApi"
                      value={formData.stexApi}
                      onChange={handleInputChange}
                      placeholder="Enter stex-api"
                      className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 mt-1">
                    <label className="text-xs text-slate-400">stex-mail</label>
                    <input
                      type="text"
                      name="stexMail"
                      value={formData.stexMail}
                      onChange={handleInputChange}
                      placeholder="Enter stex-mail"
                      className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Pair 2: SL */}
                <div className="flex flex-col gap-2 p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">SL Service</span>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-slate-400">SL-api</label>
                    <input
                      type="text"
                      name="slApi"
                      value={formData.slApi}
                      onChange={handleInputChange}
                      placeholder="Enter SL-api"
                      className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 mt-1">
                    <label className="text-xs text-slate-400">SL-MAIL</label>
                    <input
                      type="text"
                      name="slMail"
                      value={formData.slMail}
                      onChange={handleInputChange}
                      placeholder="Enter SL-MAIL"
                      className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Pair 3: MK */}
                <div className="flex flex-col gap-2 p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">MK Service</span>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-slate-400">mk-api</label>
                    <input
                      type="text"
                      name="mkApi"
                      value={formData.mkApi}
                      onChange={handleInputChange}
                      placeholder="Enter mk-api"
                      className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 mt-1">
                    <label className="text-xs text-slate-400">MK-mail</label>
                    <input
                      type="text"
                      name="mkMail"
                      value={formData.mkMail}
                      onChange={handleInputChange}
                      placeholder="Enter MK-mail"
                      className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Pair 4: Arzen */}
                <div className="flex flex-col gap-2 p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Arzen Service</span>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-slate-400">arzen-api</label>
                    <input
                      type="text"
                      name="arzenApi"
                      value={formData.arzenApi}
                      onChange={handleInputChange}
                      placeholder="Enter arzen-api"
                      className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 mt-1">
                    <label className="text-xs text-slate-400">arzen-mail</label>
                    <input
                      type="text"
                      name="arzenMail"
                      value={formData.arzenMail}
                      onChange={handleInputChange}
                      placeholder="Enter arzen-mail"
                      className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Link: Channel Link */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-300 flex items-center gap-1.5">
                  <LinkIcon className="w-4 h-4 text-indigo-400" /> Your channel link
                </label>
                <input
                  type="url"
                  name="channelLink"
                  value={formData.channelLink}
                  onChange={handleInputChange}
                  placeholder="https://t.me/... or channel URL"
                  className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-4 pt-4 border-t border-slate-800">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/30 transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {hasSubmitted ? 'Update Application' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/40 py-6 text-center text-xs text-slate-500">
        RC APK FORM &bull; 100% Free & Billing-Free Local Storage Mode
      </footer>
    </div>
  );
}
