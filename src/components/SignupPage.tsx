import {useState, FormEvent} from 'react';
import {useNavigate, Link} from 'react-router-dom';
import {Eye, EyeOff, X} from 'lucide-react';
import {Role} from '../types';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState(Role.STUDENT);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/signup', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email, password, name, role}),
    });
    if (res.ok) {
      navigate('/login');
    } else {
      const data = await res.json();
      setError(data.error + (data.details ? `: ${data.details}` : '') || 'Signup failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
      <form onSubmit={handleSignup} className="bg-white p-8 rounded-3xl w-full max-w-md border border-slate-100 shadow-xl relative">
        <Link to="/" className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 transition-colors">
          <X size={24} />
        </Link>
        <h2 className="text-2xl font-bold mb-6 text-slate-900">Sign up</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="w-full p-3 rounded-xl mb-4 border border-slate-200" />
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 rounded-xl mb-4 border border-slate-200" />
        <div className="relative mb-4">
          <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 rounded-xl border border-slate-200" />
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        <select value={role} onChange={e => setRole(e.target.value as Role)} className="w-full p-3 rounded-xl mb-6 border border-slate-200">
          <option value={Role.STUDENT}>Student</option>
          <option value={Role.LECTURER}>Lecturer</option>
          <option value={Role.ADMIN}>Admin</option>
        </select>
        <button type="submit" className="w-full bg-blue-600 p-3 rounded-xl font-bold text-white">Sign up</button>
      </form>
    </div>
  );
}
