"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Register() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreedToTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formStatus, setFormStatus] = useState('idle');
  const [error, setError] = useState('');

  const [parallaxStyle, setParallaxStyle] = useState({
    transform: 'scale(1.1) translate(0px, 0px)',
    transition: 'transform 0.1s ease-out'
  });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const xValue = e.clientX * 0.01;
      const yValue = e.clientY * 0.01;
      setParallaxStyle((prev) => ({
        ...prev,
        transform: `scale(1.1) translate(${xValue}px, ${yValue}px)`,
      }));
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formStatus !== 'idle') return;

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setFormStatus('loading');
    setError('');

    try {
      const { confirmPassword: _, ...submitData } = formData;
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setFormStatus('success');
      setTimeout(() => router.push('/dashboard'), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
      setFormStatus('idle');
    }
  };

  return (
    <div className="bg-[#f9f9f9] text-[#1a1c1c] antialiased selection:bg-[#00490e]/20 min-h-screen">
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"/>
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

      <style>{`
        body { font-family: 'Inter', sans-serif; }
        .material-symbols-outlined {
          font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
        .form-shadow {
          box-shadow: 0px 4px 20px rgba(38, 50, 56, 0.04);
        }
        .bg-mesh {
          background-color: #f9f9f9;
          background-image: radial-gradient(at 0% 0%, rgba(27, 109, 36, 0.05) 0px, transparent 50%),
                            radial-gradient(at 100% 100%, rgba(27, 109, 36, 0.05) 0px, transparent 50%);
        }
      `}</style>

      <main className="min-h-screen flex flex-col md:flex-row">
        <section className="relative hidden md:flex w-1/2 min-h-screen overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              alt="Fresh produce and ingredients" 
              className="w-full h-full object-cover" 
              style={parallaxStyle}
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBy2KRGJopMGOmdliTYO4iACjOv7gl4PEa0kFrcv1oYZUH7THt3806lCCPgsQNPNWIhrcpnE2YEANreHmDmeiXwE8mbT_IFtpZK7Rg2dcB-enrj8-JP3Gr2Z-QVSDLk665q5f01EiL8jUF3m1_GOOD9wbJZXBxWgH1_SU3uIMBjpfH7SRYjmN7CfMzRhEM8eLEshX4hGMVJ4sc-1EqQjROs3AYzjZFQaP_LZ3e9yfSnUcMCgyNYTO2CQUSFCGcA4yAmQeCb9guegiU"
            />
            <div className="absolute inset-0 bg-[#00490e]/20 backdrop-blur-[2px]"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
          </div>
          <div className="relative z-10 p-16 flex flex-col justify-between w-full">
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[#a3f69c] text-[32px]">eco</span>
              <span className="text-2xl font-bold text-white tracking-tight">PantryPal</span>
            </div>
            <div className="max-w-md">
              <span className="inline-block px-3 py-1 bg-[#0d631b] text-[#8bdd86] rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
                MINDFUL FRESHNESS
              </span>
              <blockquote className="text-white">
                <p className="text-3xl font-bold italic mb-3">"The most sustainable ingredient is the one you already have."</p>
                <footer className="text-sm opacity-90">— Join 50,000+ mindful cooks reducing food waste.</footer>
              </blockquote>
            </div>
          </div>
        </section>

        <section className="w-full md:w-1/2 flex items-center justify-center p-6 md:p-16 bg-mesh">
          <div className="w-full max-w-md">
            <div className="mb-10 md:hidden flex justify-center">
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[#00490e] text-[28px]">eco</span>
                <span className="text-2xl font-bold text-[#00490e] tracking-tight">PantryPal</span>
              </div>
            </div>

            <header className="mb-10 text-center md:text-left">
              <h1 className="text-3xl md:text-4xl font-bold text-[#1a1c1c] mb-1">Create Account</h1>
              <p className="text-[#40493d] text-sm">Start your journey toward a waste-free kitchen today.</p>
            </header>

            <div className="space-y-6">
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold tracking-wider text-[#40493d] ml-1" htmlFor="firstName">FIRST NAME</label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#707a6c]">person</span>
                      <input 
                        className="w-full pl-12 pr-4 py-3 bg-white border border-[#bfcaba] rounded-xl focus:ring-2 focus:ring-[#00490e] focus:border-[#00490e] transition-all duration-200 outline-none text-sm" 
                        id="firstName" 
                        type="text"
                        placeholder="John" 
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold tracking-wider text-[#40493d] ml-1" htmlFor="middleName">MIDDLE NAME (OPTIONAL)</label>
                    <input 
                      className="w-full px-4 py-3 bg-white border border-[#bfcaba] rounded-xl focus:ring-2 focus:ring-[#00490e] focus:border-[#00490e] transition-all duration-200 outline-none text-sm" 
                      id="middleName" 
                      type="text"
                      placeholder="Marie" 
                      value={formData.middleName}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold tracking-wider text-[#40493d] ml-1" htmlFor="lastName">LAST NAME</label>
                  <input 
                    className="w-full px-4 py-3 bg-white border border-[#bfcaba] rounded-xl focus:ring-2 focus:ring-[#00490e] focus:border-[#00490e] transition-all duration-200 outline-none text-sm" 
                    id="lastName" 
                    type="text"
                    placeholder="Doe" 
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold tracking-wider text-[#40493d] ml-1" htmlFor="email">EMAIL ADDRESS</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#707a6c]">mail</span>
                    <input 
                      className="w-full pl-12 pr-4 py-3 bg-white border border-[#bfcaba] rounded-xl focus:ring-2 focus:ring-[#00490e] focus:border-[#00490e] transition-all duration-200 outline-none text-sm" 
                      id="email" 
                      type="email"
                      placeholder="john@example.com" 
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold tracking-wider text-[#40493d] ml-1" htmlFor="password">PASSWORD</label>
                   <div className="relative">
                     <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#707a6c]">lock</span>
                     <input 
                       className="w-full pl-12 pr-12 py-3 bg-white border border-[#bfcaba] rounded-xl focus:ring-2 focus:ring-[#00490e] focus:border-[#00490e] transition-all duration-200 outline-none text-sm" 
                       id="password" 
                       type={showPassword ? 'text' : 'password'}
                       placeholder="••••••••" 
                       value={formData.password}
                       onChange={handleInputChange}
                       required
                     />
                     <button 
                       type="button"
                       onClick={() => setShowPassword(!showPassword)}
                       className="absolute right-3 top-1/2 -translate-y-1/2 text-[#707a6c] hover:text-[#00490e] transition-colors"
                     >
                       <span className="material-symbols-outlined">
                         {showPassword ? 'visibility_off' : 'visibility'}
                       </span>
                     </button>
                   </div>
                 </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold tracking-wider text-[#40493d] ml-1" htmlFor="confirmPassword">CONFIRM PASSWORD</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#707a6c]">lock</span>
                    <input 
                      className="w-full pl-12 pr-12 py-3 bg-white border border-[#bfcaba] rounded-xl focus:ring-2 focus:ring-[#00490e] focus:border-[#00490e] transition-all duration-200 outline-none text-sm" 
                      id="confirmPassword" 
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="••••••••" 
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      required
                    />
                    <button 
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#707a6c] hover:text-[#00490e] transition-colors"
                    >
                      <span className="material-symbols-outlined">
                        {showConfirmPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-1">
                  <input
                    className="mt-1 h-4 w-4 rounded border-[#bfcaba] text-[#00490e] focus:ring-[#00490e]"
                    id="agreedToTerms"
                    type="checkbox"
                    checked={formData.agreedToTerms}
                    onChange={handleInputChange}
                    required
                  />
                  <label className="text-sm text-[#40493d] leading-normal" htmlFor="agreedToTerms">
                    I agree to the <a className="text-[#00490e] hover:underline font-medium" href="#terms">Terms of Service</a> and <a className="text-[#00490e] hover:underline font-medium" href="#privacy">Privacy Policy</a>.
                  </label>
                </div>

                 {error && (
                   <div className="text-sm text-[#ba1a1a] bg-[#ffdad6] p-3 rounded-lg">
                     {error}
                   </div>
                 )}

                 <button 
                   type="submit"
                   className="w-full py-4 bg-[#00490e] text-white rounded-xl text-base font-semibold hover:opacity-90 active:scale-[0.97] transition-all duration-200 shadow-lg shadow-[#00490e]/10 disabled:opacity-50"
                   disabled={formStatus === 'loading'}
                 >
                   {formStatus === 'loading' ? (
                     <span className="material-symbols-outlined animate-spin">sync</span>
                   ) : formStatus === 'success' ? (
                     'Account Created!'
                   ) : (
                     'Create Free Account'
                   )}
                 </button>
              </form>

              <p className="text-center text-sm text-[#40493d] mt-8">
                Already have an account?{' '}
                <a className="text-[#00490e] font-bold hover:underline" href="/login">Log In</a>
              </p>
            </div>

            <footer className="mt-12 text-center">
              <p className="text-xs font-semibold tracking-wide text-[#707a6c]">
                © 2026 PantryPal. Mindful Freshness for a Sustainable Future.
              </p>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}