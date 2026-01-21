import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input, Button } from '../components/UI';

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('demo@subcontrol.app');
  const [password, setPassword] = useState('123456');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate API Calldds
    setTimeout(() => {
      localStorage.setItem('sc_session', JSON.stringify({ email, timestamp: Date.now() }));
      setLoading(false);
      navigate('/dashboard');
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl">
        <div className="flex justify-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-2xl text-white">S</div>
        </div>
        <h2 className="text-2xl font-bold text-center text-white mb-2">Bem-vindo</h2>
        <p className="text-slate-400 text-center mb-8">Faça login para gerenciar assinaturas</p>

        <form onSubmit={handleLogin}>
          <Input
            label="E-mail"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <Input
            label="Senha"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          <Button type="submit" className="w-full mt-4" isLoading={loading}>
            Entrar
          </Button>
        </form>

        <p className="mt-4 text-xs text-center text-slate-500">
          (Login fake: use qualquer credencial)
        </p>
      </div>
    </div>
  );
}
