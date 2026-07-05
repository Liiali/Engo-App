import {useState, FormEvent} from 'react';
import {useNavigate, Link} from 'react-router-dom';
import {Role} from '../types';
import {X, Eye, EyeOff} from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email, password}),
    });
    if (res.ok) {
      const {user} = await res.json();
      localStorage.setItem('user', JSON.stringify(user));
      if (user.role === Role.ADMIN) navigate('/admin-dashboard');
      else if (user.role === Role.LECTURER) navigate('/lecturer-dashboard');
      else navigate('/student-dashboard');
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
      <form onSubmit={handleLogin} className="bg-white p-8 rounded-3xl w-full max-w-md border border-slate-100 shadow-xl relative">
        <Link to="/" className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 transition-colors">
          <X size={24} />
        </Link>
        <h2 className="text-2xl font-bold mb-6 text-slate-900">Log in</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 rounded-xl mb-4 border border-slate-200" />
        
        <div className="relative mb-6">
          <input 
            type={showPassword ? "text" : "password"} 
            placeholder="Password" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            className="w-full p-3 rounded-xl border border-slate-200" 
          />
          <button 
            type="button" 
            onClick={() => setShowPassword(!showPassword)} 
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        <button type="submit" className="w-full bg-blue-600 p-3 rounded-xl font-bold text-white hover:bg-blue-700 transition-colors">Login</button>
      </form>
    </div>
  );
}
