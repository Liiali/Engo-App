import {useState, useEffect, FormEvent} from 'react';
import {motion} from 'motion/react';
import {Settings, Save, ShieldAlert, Check, RefreshCw, User, Bell, Shield, ToggleLeft, Globe} from 'lucide-react';
import {User as UserType} from '../../types';

export default function SettingsTab() {
  const [currentUser, setCurrentUser] = useState<UserType>({
    id: 'admin-id',
    name: 'Admin Ilesy',
    email: 'admin@ilesy.com',
    role: 'ADMIN' as any
  });

  // Load from localStorage if present
  useEffect(() => {
    try {
      const saved = localStorage.getItem('user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.role === 'ADMIN') {
          setCurrentUser(parsed);
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Form profile state
  const [profileName, setProfileName] = useState(currentUser.name || 'Admin Ilesy');
  const [profileEmail, setProfileEmail] = useState(currentUser.email || 'admin@ilesy.com');
  const [academyName, setAcademyName] = useState('Ilesy Academy');
  const [supportEmail, setSupportEmail] = useState('support@ilesy.com');
  
  // Toggles state
  const [allowSelfReg, setAllowSelfReg] = useState(true);
  const [aiHelper, setAiHelper] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [passingThreshold, setPassingThreshold] = useState(70);

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    // Simulate backend saving
    setTimeout(() => {
      setSaving(false);
      setSavedSuccess(true);
      
      // Update local storage too
      const updatedUser = {...currentUser, name: profileName, email: profileEmail};
      setCurrentUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      setTimeout(() => {
        setSavedSuccess(false);
      }, 3000);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Platform Settings</h2>
        <p className="text-slate-500 mt-1">Manage global configurations, personal profile details, and academic guidelines for Ilesy Academy.</p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-8">
        {savedSuccess && (
          <motion.div
            initial={{opacity: 0, y: -10}}
            animate={{opacity: 1, y: 0}}
            className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl flex items-center gap-2.5 text-xs font-bold"
          >
            <Check size={16} /> All changes have been successfully saved!
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Column 1: Personal Profile Info */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-2 border-b border-slate-50 pb-3">
              <User size={18} className="text-blue-600" /> Personal Profile
            </h3>

            <div className="space-y-4">
              <div>
                <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Full Name</label>
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={e => setProfileName(e.target.value)}
                  className="w-full mt-1.5 p-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Email Address</label>
                <input
                  type="email"
                  required
                  value={profileEmail}
                  onChange={e => setProfileEmail(e.target.value)}
                  className="w-full mt-1.5 p-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">System Role</label>
                <div className="mt-1.5 p-3.5 rounded-2xl bg-slate-50 text-slate-500 text-sm font-bold border border-slate-100 uppercase tracking-wider flex items-center gap-2">
                  <Shield size={16} className="text-blue-600" /> {currentUser.role}
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Academy Branding & Configurations */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-2 border-b border-slate-50 pb-3">
              <Globe size={18} className="text-indigo-600" /> Academy Settings
            </h3>

            <div className="space-y-4">
              <div>
                <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Academy Name</label>
                <input
                  type="text"
                  required
                  value={academyName}
                  onChange={e => setAcademyName(e.target.value)}
                  className="w-full mt-1.5 p-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Support Email</label>
                <input
                  type="email"
                  required
                  value={supportEmail}
                  onChange={e => setSupportEmail(e.target.value)}
                  className="w-full mt-1.5 p-3.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Passing Threshold ({passingThreshold}%)</label>
                <div className="mt-1.5 flex items-center gap-4">
                  <input
                    type="range"
                    min="50"
                    max="90"
                    step="5"
                    value={passingThreshold}
                    onChange={e => setPassingThreshold(Number(e.target.value))}
                    className="flex-1 accent-blue-600 cursor-pointer"
                  />
                  <span className="font-black text-slate-800 text-sm bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl">{passingThreshold}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Platform Rules and Toggles */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-2 border-b border-slate-50 pb-3">
              <Bell size={18} className="text-amber-500" /> Platform Rules & Policies
            </h3>

            <div className="space-y-5 pt-2">
              {/* Toggle 1 */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Allow Self-Registration</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Allow students to create accounts themselves.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setAllowSelfReg(!allowSelfReg)}
                  className={`w-12 h-6.5 rounded-full transition-all flex items-center p-1 cursor-pointer ${allowSelfReg ? 'bg-blue-600 justify-end' : 'bg-slate-200 justify-start'}`}
                >
                  <span className="w-4.5 h-4.5 bg-white rounded-full shadow-sm"></span>
                </button>
              </div>

              {/* Toggle 2 */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">AI Helper Enabled</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Enable the automated AI virtual learning assistant.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setAiHelper(!aiHelper)}
                  className={`w-12 h-6.5 rounded-full transition-all flex items-center p-1 cursor-pointer ${aiHelper ? 'bg-blue-600 justify-end' : 'bg-slate-200 justify-start'}`}
                >
                  <span className="w-4.5 h-4.5 bg-white rounded-full shadow-sm"></span>
                </button>
              </div>

              {/* Toggle 3 */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm text-red-600">Maintenance Mode</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Temporarily restrict access to the system for maintenance.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMaintenanceMode(!maintenanceMode)}
                  className={`w-12 h-6.5 rounded-full transition-all flex items-center p-1 cursor-pointer ${maintenanceMode ? 'bg-rose-600 justify-end' : 'bg-slate-200 justify-start'}`}
                >
                  <span className="w-4.5 h-4.5 bg-white rounded-full shadow-sm"></span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-4 rounded-2xl flex items-center gap-2 transition-all shadow-md shadow-blue-500/15 cursor-pointer"
          >
            {saving ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
