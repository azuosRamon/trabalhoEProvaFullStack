import React, {useState} from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login =()=>{
    const [email, setEmail] = useState('');
    const [password, setPassword] =useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const {login} = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) =>{
        e.preventDefault();
        setError('');
        setSubmitting(true);

        const result = await login(email, password);

        if (result.success){
            navigate('/');
        } else {
            setError(result.message);
            setSubmitting(false);
        }
    }

    return (
    <div className="relative flex min-h-screen items-center justify-center bg-radial from-slate-900 to-gray-950 px-4 overflow-hidden">
      {/* Luzes decorativas Âmbar */}
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-amber-500/5 blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-yellow-500/5 blur-3xl"></div>
      {/* Card (Glassmorphism) */}
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
        
        {/* Cabeçalho */}
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-400 to-yellow-500 bg-clip-text text-transparent">
            OmniMarket
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Acesse a vitrine premium de negócios
          </p>
        </div>
        {/* Alerta de erro */}
        {error && (
          <div className="mt-6 flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{error}</span>
          </div>
        )}
        {/* Formulário */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Email */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
              Endereço de E-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@email.com"
              className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition duration-200 focus:border-amber-500 focus:bg-white/10 focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
          {/* Senha */}
          <div>
            <div className="flex justify-between items-center">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
                Senha
              </label>
              <Link to="/esqueci-senha" className="text-xs font-medium text-amber-400 hover:text-amber-300 transition">
                Esqueceu a senha?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition duration-200 focus:border-amber-500 focus:bg-white/10 focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
          {/* Botão de Envio */}
          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center rounded-lg bg-amber-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-amber-600/20 outline-none transition-all duration-200 hover:bg-amber-500 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
          >
            {submitting ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              'Entrar na Plataforma'
            )}
          </button>
        </form>
        {/* Link para Cadastro */}
        <div className="mt-8 text-center text-sm text-gray-400">
          Ainda não tem uma conta?{' '}
          <Link to="/cadastro" className="font-semibold text-amber-400 hover:text-amber-300 transition">
            Cadastre-se grátis
          </Link>
        </div>
        {/* Botão para Voltar ao Catálogo */}
        <div className="mt-6 text-center border-t border-white/5 pt-4">
          <Link to="/" className="text-xs text-gray-400 hover:text-white transition">
            Voltar ao Catálogo
          </Link>
        </div>
      </div>
    </div>
  );
}
export default Login;
