import {useState, useEffect, FormEvent} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {Search, UserPlus, Trash2, Edit3, ShieldAlert, Check, X, Shield, GraduationCap, Users, RefreshCw} from 'lucide-react';
import {Role, User} from '../../types';

export default function UsersTab() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string>('ALL');
  const [showModal, setShowModal] = useState(false);
  
  // Form State
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState<Role>(Role.STUDENT);
  const [formPassword, setFormPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (e) {
      console.error('Failed to fetch users:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingUser(null);
    setFormName('');
    setFormEmail('');
    setFormRole(Role.STUDENT);
    setFormPassword('');
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setFormName(user.name || '');
    setFormEmail(user.email);
    setFormRole(user.role);
    setFormPassword('');
    setFormError('');
    setShowModal(true);
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setUsers(users.filter(u => u.id !== id));
      } else {
        alert('Deletion failed.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    if (!formName || !formEmail) {
      setFormError('Please enter both name and email.');
      setSubmitting(false);
      return;
    }

    const payload = {
      name: formName,
      email: formEmail,
      role: formRole,
      ...(editingUser ? {} : {password: formPassword || 'password123'}),
    };

    try {
      if (editingUser) {
        const res = await fetch(`/api/admin/users/${editingUser.id}`, {
          method: 'PUT',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const updated = await res.json();
          setUsers(users.map(u => u.id === editingUser.id ? updated : u));
          setShowModal(false);
        } else {
          const err = await res.json();
          setFormError(err.error || 'Update failed.');
        }
      } else {
        const res = await fetch('/api/admin/users', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const created = await res.json();
          setUsers([created, ...users]);
          setShowModal(false);
        } else {
          const err = await res.json();
          setFormError(err.error || 'User creation failed.');
        }
      }
    } catch (e) {
      setFormError('A technical error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      (user.name || '').toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());
    
    if (filterRole === 'ALL') return matchesSearch;
    return matchesSearch && user.role === filterRole;
  });

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">User Management</h2>
          <p className="text-slate-500 mt-1">Manage user data, including students, lecturers, and administrators.</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-3 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-500/10 cursor-pointer self-start sm:self-auto"
        >
          <UserPlus size={18} /> Add User
        </button>
      </div>

      {/* Control Panel (Search + Filter Tabs) */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
        <div className="relative w-full md:max-w-xs">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
          />
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          {['ALL', Role.STUDENT, Role.LECTURER, Role.ADMIN].map(role => (
            <button
              key={role}
              onClick={() => setFilterRole(role)}
              className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wide uppercase transition-all shrink-0 cursor-pointer ${
                filterRole === role
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800'
              }`}
            >
              {role === 'ALL' ? 'All' : role === Role.STUDENT ? 'Student' : role === Role.LECTURER ? 'Lecturer' : 'Admin'}
            </button>
          ))}
          <button
            onClick={fetchUsers}
            className="p-2.5 text-slate-400 hover:text-blue-600 rounded-xl hover:bg-slate-50 transition-colors"
            title="Refresh Data"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Users Table / Grid Layout */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center gap-3">
            <RefreshCw size={36} className="animate-spin text-blue-500" />
            <p className="text-slate-400 text-sm font-medium">Loading user data...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center text-center gap-4">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400">
              <Users size={32} />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-700">No users found</h4>
              <p className="text-slate-400 text-sm mt-1 max-w-sm">No users match your criteria or exist in the database.</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/75 text-slate-400 text-xs font-extrabold uppercase tracking-wider border-b border-slate-100">
                  <th className="py-4.5 px-6">Magaca & Email</th>
                  <th className="py-4.5 px-6">Role</th>
                  <th className="py-4.5 px-6">User ID</th>
                  <th className="py-4.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                    {/* User profile details */}
                    <td className="py-4 px-6 flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full font-bold flex items-center justify-center shrink-0 ${
                        user.role === Role.ADMIN 
                          ? 'bg-blue-100 text-blue-700' 
                          : user.role === Role.LECTURER 
                            ? 'bg-indigo-100 text-indigo-700' 
                            : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {(user.name || user.email)[0].toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 line-clamp-1">{user.name || 'Anonymous'}</p>
                        <p className="text-slate-400 text-xs line-clamp-1">{user.email}</p>
                      </div>
                    </td>

                    {/* Role badge */}
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        user.role === Role.ADMIN
                          ? 'bg-blue-50 text-blue-700 border border-blue-100'
                          : user.role === Role.LECTURER
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      }`}>
                        {user.role === Role.ADMIN ? <Shield size={12} /> : user.role === Role.LECTURER ? <GraduationCap size={12} /> : <Users size={12} />}
                        {user.role}
                      </span>
                    </td>

                    {/* User ID */}
                    <td className="py-4 px-6 font-mono text-xs text-slate-400">
                      {user.id.substring(0, 8)}...
                    </td>

                    {/* Action buttons */}
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(user)}
                        className="p-2 text-slate-400 hover:text-blue-600 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer inline-block"
                        title="Edit User"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="p-2 text-slate-400 hover:text-red-600 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer inline-block"
                        title="Delete User"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slide-over or Modal Overlay for Creating/Editing Users */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
            />

            {/* Modal Body */}
            <motion.div
              initial={{x: '100%'}}
              animate={{x: 0}}
              exit={{x: '100%'}}
              transition={{type: 'spring', damping: 25, stiffness: 200}}
              className="relative w-full max-w-md h-full bg-white shadow-2xl flex flex-col justify-between"
            >
              <div className="p-8 overflow-y-auto flex-1">
                <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-5">
                  <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                    {editingUser ? <Edit3 size={20} className="text-blue-600" /> : <UserPlus size={20} className="text-blue-600" />}
                    {editingUser ? 'Edit User' : 'Add User'}
                  </h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {formError && (
                    <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl flex items-start gap-2.5 text-xs font-semibold">
                      <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                      <div>{formError}</div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Full Name</label>
                    <input
                      type="text"
                      placeholder="e.g. John Doe"
                      value={formName}
                      onChange={e => setFormName(e.target.value)}
                      className="w-full p-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Email Address</label>
                    <input
                      type="email"
                      placeholder="e.g. john.doe@example.com"
                      value={formEmail}
                      onChange={e => setFormEmail(e.target.value)}
                      className="w-full p-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
                    />
                  </div>

                  {!editingUser && (
                    <div className="space-y-2">
                      <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Password</label>
                      <input
                        type="password"
                        placeholder="Leave blank for the default password"
                        value={formPassword}
                        onChange={e => setFormPassword(e.target.value)}
                        className="w-full p-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-slate-500 text-xs font-bold tracking-wide uppercase">Role</label>
                    <select
                      value={formRole}
                      onChange={e => setFormRole(e.target.value as Role)}
                      className="w-full p-3.5 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                    >
                      <option value={Role.STUDENT}>STUDENT</option>
                      <option value={Role.LECTURER}>LECTURER</option>
                      <option value={Role.ADMIN}>ADMIN</option>
                    </select>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex gap-4">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold py-3.5 rounded-2xl transition-all cursor-pointer text-sm"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-2xl transition-all shadow-md shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-2 text-sm"
                    >
                      {submitting ? <RefreshCw size={16} className="animate-spin" /> : <Check size={16} />}
                      {editingUser ? 'Save Changes' : 'Create User'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
