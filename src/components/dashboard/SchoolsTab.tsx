import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  School as SchoolIcon,
  Plus,
  Search,
  MapPin,
  Mail,
  Globe,
  Users,
  Trash2,
  Edit2,
  X,
  ExternalLink,
  Check,
  RefreshCw
} from 'lucide-react';
import { School } from '../../types';

export default function SchoolsTab() {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modal / Form States
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingSchool, setEditingSchool] = useState<School | null>(null);
  
  // New School Form States
  const [name, setName] = useState<string>('');
  const [domain, setDomain] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [contactEmail, setContactEmail] = useState<string>('');
  const [studentCount, setStudentCount] = useState<number>(0);

  // Fetch schools on load
  const fetchSchools = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/schools');
      if (res.ok) {
        const data = await res.json();
        setSchools(data);
      }
    } catch (e) {
      console.error("Failed to fetch schools:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchools();
  }, []);

  const triggerSuccessMessage = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg(null);
    }, 3000);
  };

  // Open modal for creation
  const handleOpenCreateModal = () => {
    setEditingSchool(null);
    setName('');
    setDomain('');
    setLocation('');
    setContactEmail('');
    setStudentCount(0);
    setIsModalOpen(true);
  };

  // Open modal for editing
  const handleOpenEditModal = (school: School) => {
    setEditingSchool(school);
    setName(school.name);
    setDomain(school.domain || '');
    setLocation(school.location || '');
    setContactEmail(school.contactEmail || '');
    setStudentCount(school.studentCount || 0);
    setIsModalOpen(true);
  };

  // Form Submission (Add or Update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    const payload = { name, domain, location, contactEmail, studentCount };

    try {
      if (editingSchool) {
        // Edit mode
        const res = await fetch(`/api/admin/schools/${editingSchool.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const updated = await res.json();
          setSchools(prev => prev.map(s => s.id === editingSchool.id ? updated : s));
          triggerSuccessMessage(`Successfully updated ${name}!`);
        }
      } else {
        // Create mode
        const res = await fetch('/api/admin/schools', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const created = await res.json();
          setSchools(prev => [created, ...prev]);
          triggerSuccessMessage(`Successfully created ${name}!`);
        }
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Failed to save school:", error);
    } finally {
      setSaving(false);
    }
  };

  // Delete School
  const handleDelete = async (id: string, schoolName: string) => {
    if (!confirm(`Are you sure you want to delete "${schoolName}"? This action cannot be undone.`)) return;

    try {
      const res = await fetch(`/api/admin/schools/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setSchools(prev => prev.filter(s => s.id !== id));
        triggerSuccessMessage(`Successfully deleted ${schoolName}!`);
      }
    } catch (e) {
      console.error("Failed to delete school:", e);
    }
  };

  // Filter schools list
  const filteredSchools = schools.filter(s => {
    const term = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(term) ||
      (s.location && s.location.toLowerCase().includes(term)) ||
      (s.domain && s.domain.toLowerCase().includes(term)) ||
      (s.contactEmail && s.contactEmail.toLowerCase().includes(term))
    );
  });

  // Totals calculations
  const totalStudents = schools.reduce((sum, s) => sum + (s.studentCount || 0), 0);
  const activeDomains = schools.filter(s => s.domain).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Schools Administration</h2>
          <p className="text-slate-500 mt-1">Manage partner academic institutions, view usage levels, and configure active domains.</p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-500/15 cursor-pointer text-sm shrink-0 self-start sm:self-center"
        >
          <Plus size={18} /> Register New School
        </button>
      </div>

      {/* Stats Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5">
          <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shrink-0">
            <SchoolIcon size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Schools</p>
            <h3 className="text-2xl font-black text-slate-800 mt-0.5">{schools.length}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5">
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Students</p>
            <h3 className="text-2xl font-black text-slate-800 mt-0.5">{totalStudents.toLocaleString()}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shrink-0">
            <Globe size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Connected Domains</p>
            <h3 className="text-2xl font-black text-slate-800 mt-0.5">{activeDomains}</h3>
          </div>
        </div>
      </div>

      {/* Actions and Alerts */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl flex items-center gap-2.5 text-xs font-bold"
          >
            <Check size={16} /> {successMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search schools..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all bg-white font-medium"
            />
          </div>
          <button 
            onClick={fetchSchools} 
            className="text-slate-400 hover:text-blue-600 p-2 hover:bg-slate-100 rounded-xl transition-all self-end sm:self-auto flex items-center gap-1 text-xs font-bold"
            title="Refresh list"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>

        {/* Content list */}
        {loading ? (
          <div className="flex flex-col items-center justify-center p-20 space-y-4">
            <RefreshCw size={32} className="text-blue-600 animate-spin" />
            <p className="text-sm text-slate-400 font-bold">Loading registered schools...</p>
          </div>
        ) : filteredSchools.length === 0 ? (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center justify-center space-y-3">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
              <SchoolIcon size={28} />
            </div>
            <h3 className="font-extrabold text-slate-800 text-base">No Schools Found</h3>
            <p className="text-xs text-slate-500 max-w-sm">
              {search ? "No schools match your search filters. Try typing another keyword." : "There are currently no schools registered. Click the button above to register your first partner school."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/75 text-slate-400 text-xs font-extrabold uppercase tracking-wider border-b border-slate-100">
                  <th className="py-4.5 px-6">School Details</th>
                  <th className="py-4.5 px-6">Domain</th>
                  <th className="py-4.5 px-6">Location</th>
                  <th className="py-4.5 px-6">Contact Email</th>
                  <th className="py-4.5 px-6">Students</th>
                  <th className="py-4.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredSchools.map((school) => (
                  <tr key={school.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="py-5 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                          <SchoolIcon size={18} />
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-800 leading-tight">{school.name}</p>
                          <p className="text-slate-400 text-[10px] font-semibold mt-1">
                            Registered: {school.createdAt ? new Date(school.createdAt).toLocaleDateString() : 'Recent'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-5 px-6">
                      {school.domain ? (
                        <a
                          href={`https://${school.domain}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 text-xs bg-blue-50/40 py-1 px-2.5 rounded-lg w-max"
                        >
                          <Globe size={12} /> {school.domain}
                          <ExternalLink size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                        </a>
                      ) : (
                        <span className="text-slate-400 text-xs italic">No domain</span>
                      )}
                    </td>

                    <td className="py-5 px-6">
                      {school.location ? (
                        <span className="text-slate-600 font-medium flex items-center gap-1.5 text-xs">
                          <MapPin size={13} className="text-slate-400" /> {school.location}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">—</span>
                      )}
                    </td>

                    <td className="py-5 px-6">
                      {school.contactEmail ? (
                        <span className="text-slate-600 font-medium flex items-center gap-1.5 text-xs">
                          <Mail size={13} className="text-slate-400" /> {school.contactEmail}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">—</span>
                      )}
                    </td>

                    <td className="py-5 px-6">
                      <span className="bg-slate-100 text-slate-800 text-xs font-black px-2.5 py-1 rounded-full">
                        {school.studentCount ? school.studentCount.toLocaleString() : 0}
                      </span>
                    </td>

                    <td className="py-5 px-6 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        <button
                          onClick={() => handleOpenEditModal(school)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit details"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(school.id, school.name)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete school"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Creation / Editing Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              className="bg-white rounded-3xl border border-slate-100 shadow-xl max-w-lg w-full overflow-hidden relative z-10"
            >
              <div className="flex justify-between items-center px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                    <SchoolIcon size={16} />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-800">
                    {editingSchool ? 'Edit School Details' : 'Register New Partner School'}
                  </h3>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="text-slate-500 text-[10px] font-bold tracking-wide uppercase">School Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Mogadishu Science High School"
                    className="w-full mt-1.5 p-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-500 text-[10px] font-bold tracking-wide uppercase">Web Domain / Portal</label>
                    <input
                      type="text"
                      value={domain}
                      onChange={e => setDomain(e.target.value)}
                      placeholder="e.g. mshs.edu.so"
                      className="w-full mt-1.5 p-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-slate-500 text-[10px] font-bold tracking-wide uppercase">Student Count</label>
                    <input
                      type="number"
                      value={studentCount === 0 ? '' : studentCount}
                      onChange={e => setStudentCount(Number(e.target.value))}
                      placeholder="0"
                      className="w-full mt-1.5 p-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-500 text-[10px] font-bold tracking-wide uppercase">Location</label>
                    <input
                      type="text"
                      value={location}
                      onChange={e => setLocation(e.target.value)}
                      placeholder="e.g. Mogadishu, Somalia"
                      className="w-full mt-1.5 p-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-slate-500 text-[10px] font-bold tracking-wide uppercase">Contact Email</label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={e => setContactEmail(e.target.value)}
                      placeholder="e.g. contact@mshs.edu.so"
                      className="w-full mt-1.5 p-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                </div>

                <div className="flex gap-3.5 pt-4 border-t border-slate-100 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold py-3.5 rounded-2xl transition-all cursor-pointer text-sm text-center"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-2xl transition-all shadow-md shadow-blue-500/15 cursor-pointer text-sm flex items-center justify-center gap-1.5"
                  >
                    {saving && <RefreshCw size={16} className="animate-spin" />}
                    {editingSchool ? 'Save Changes' : 'Register School'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
