"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formStatus, setFormStatus] = useState('idle');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formStatus !== 'idle') return;

    setFormStatus('loading');
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      setFormStatus('success');
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
      setFormStatus('idle');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f9f9f9] text-[#1a1c1c] antialiased">
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

      <style>{`
        body { font-family: 'Inter', sans-serif; }
        .material-symbols-outlined {
          font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
        .custom-shadow {
          box-shadow: 0px 4px 20px rgba(38, 50, 56, 0.04);
        }
        .card-lift:hover {
          transform: translateY(-4px);
          box-shadow: 0px 8px 30px rgba(38, 50, 56, 0.08);
        }
      `}</style>

      <header className="w-full top-0 sticky bg-[#f9f9f9] border-b border-[#ECEFF1] z-50">
        <div className="max-w-7xl mx-auto px-12 flex justify-between items-center h-20">
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[#00490e] text-3xl">
              eco
            </span>
            <span className="text-2xl font-bold text-[#00490e]">PantryPal</span>
          </div>
          <nav className="hidden md:flex gap-10">
            <a className="text-base text-[#40493d] hover:text-[#00490e] transition-opacity duration-200" href="/">Features</a>
            <a className="text-base text-[#40493d] hover:text-[#00490e] transition-opacity duration-200" href="/">About</a>
            <a className="text-base text-[#40493d] hover:text-[#00490e] transition-opacity duration-200" href="/">Pricing</a>
          </nav>
          <div className="flex gap-6">
            <button type="button" className="hidden md:block text-base font-medium text-[#00490e] hover:opacity-80 transition-opacity">
              <a href="/login">Log In</a>
            </button>
            <button type="button" className="bg-[#00490e] text-white px-6 py-2 rounded-lg text-base font-medium hover:opacity-80 active:scale-95 transition-all">
              <a href="/register">Get Started</a>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center p-5 md:p-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#d9e6da] opacity-20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#a3f69c] opacity-20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="w-full max-w-md bg-white rounded-xl border border-[#ECEFF1] custom-shadow p-10 md:p-12 card-lift transition-all duration-300 z-10">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-[#1a1c1c] mb-1">Welcome Back</h1>
            <p className="text-sm text-[#40493d]">Sign in to manage your mindful kitchen.</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-1">
              <label className="text-xs font-semibold tracking-wider text-[#40493d] block ml-1" htmlFor="email">
                Email Address
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#40493d]">mail</span>
                <input 
                  className="w-full pl-12 pr-4 py-3 bg-[#f9f9f9] border border-[#bfcaba] rounded-lg focus:ring-2 focus:ring-[#00490e] focus:border-[#00490e] outline-none transition-all text-sm" 
                  id="email" 
                  type="email" 
                  placeholder="hello@example.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={formStatus === 'loading'}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center px-1">
                <label className="text-xs font-semibold tracking-wider text-[#40493d]" htmlFor="password">
                  Password
                </label>
                <a className="text-xs font-semibold text-[#00490e] hover:underline" href="#forgot">Forgot Password?</a>
              </div>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#40493d]">lock</span>
                <input 
                  className="w-full pl-12 pr-12 py-3 bg-[#f9f9f9] border border-[#bfcaba] rounded-lg focus:ring-2 focus:ring-[#00490e] focus:border-[#00490e] outline-none transition-all text-sm" 
                  id="password" 
                  type={showPassword ? 'text' : 'password'} 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={formStatus === 'loading'}
                />
                <button 
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#40493d] hover:text-[#00490e] transition-colors" 
                  onClick={() => setShowPassword(!showPassword)} 
                  type="button"
                >
                  <span className="material-symbols-outlined">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {error && (
              <div className="text-sm text-[#ba1a1a] bg-[#ffdad6] p-3 rounded-lg">
                {error}
              </div>
            )}

            <button 
              className={`w-full flex justify-center items-center h-12 rounded-lg text-base font-semibold active:scale-95 transition-all mt-2 shadow-sm ${
                formStatus === 'success' 
                  ? 'bg-[#cbffc2] text-[#00490e]' 
                  : 'bg-[#00490e] text-white hover:opacity-90'
              }`} 
              type="submit"
              disabled={formStatus === 'loading'}
            >
              {formStatus === 'idle' && 'Sign In'}
              {formStatus === 'loading' && (
                <span className="material-symbols-outlined animate-spin">sync</span>
              )}
              {formStatus === 'success' && (
                <span className="material-symbols-outlined">check</span>
              )}
            </button>
          </form>

          <p className="mt-10 text-center text-sm text-[#40493d]">
            New to PantryPal?{' '}
            <a className="text-[#00490e] font-bold hover:underline" href="/register">Sign Up</a>
          </p>
        </div>
      </main>

      <footer className="w-full mt-auto bg-[#eeeeee]">
        <div className="max-w-7xl mx-auto px-12 py-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[#00490e] text-2xl">
              eco
            </span>
            <span className="text-lg font-bold text-[#00490e]">PantryPal</span>
          </div>
          <p className="text-xs font-semibold text-[#5b675e] text-center md:text-left">
            © 2026 PantryPal. Mindful Freshness for a Sustainable Future.
          </p>
          <div className="flex gap-6">
            <a className="text-xs font-semibold text-[#5b675e] hover:underline hover:text-[#00490e] transition-all" href="#privacy">Privacy Policy</a>
            <a className="text-xs font-semibold text-[#5b675e] hover:underline hover:text-[#00490e] transition-all" href="#terms">Terms of Service</a>
            <a className="text-xs font-semibold text-[#5b675e] hover:underline hover:text-[#00490e] transition-all" href="#contact">Contact Us</a>
          </div>
        </div>
      </footer>
    </div>
  );
}