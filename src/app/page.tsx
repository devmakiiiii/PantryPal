"use client";

import React, { useEffect, useRef } from 'react';

export default function PantryPal() {
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Setup Interaction Observer for Fade-in Animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('opacity-100', 'translate-y-0');
          entry.target.classList.remove('opacity-0', 'translate-y-10');
        }
      });
    }, observerOptions);

    cardRefs.current.forEach((card) => {
      if (card) observer.observe(card);
    });

    return () => {
      cardRefs.current.forEach((card) => {
        if (card) observer.unobserve(card);
      });
    };
  }, []);

  // Smooth Scroll Handler
  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-surface text-on-surface antialiased selection:bg-primary/20">
      {/* Dynamic Font and Material Icons injection */}
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"/>
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

      {/* Embedded Custom Utilities Style Tag */}
      <style>{`
        body { font-family: 'Inter', sans-serif; }
        .material-symbols-outlined {
          font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
        .bento-grid {
          display: grid;
          grid-template-columns: repeat(12, 1fr);
          gap: 24px;
        }
        .bento-card-hover {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .bento-card-hover:hover {
          transform: translateY(-4px);
          box-shadow: 0px 8px 30px rgba(38, 50, 56, 0.08);
        }
        .glass-morphism {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.3);
        }
        @keyframes subtleBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        .animate-bounce-subtle {
          animation: subtleBounce 3s ease-in-out infinite;
        }
      `}</style>

      {/* TopNavBar */}
      <header className="w-full top-0 sticky z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex justify-between items-center h-20">
          <div className="text-2xl font-bold text-[#00490e] flex items-center gap-1">
            <span className="material-symbols-outlined">eco</span>
            PantryPal
          </div>
          <nav className="hidden md:flex items-center gap-10">
            <a 
              className="text-base text-[#40493d] hover:text-[#00490e] transition-opacity duration-200 font-medium" 
              href="#features"
              onClick={(e) => handleSmoothScroll(e, 'features')}
            >
              Features
            </a>
            <a 
              className="text-base text-[#40493d] hover:text-[#00490e] transition-opacity duration-200 font-medium" 
              href="#about"
              onClick={(e) => handleSmoothScroll(e, 'about')}
            >
              About
            </a>
            <a 
              className="text-base text-[#40493d] hover:text-[#00490e] transition-opacity duration-200 font-medium" 
              href="#pricing"
              onClick={(e) => handleSmoothScroll(e, 'pricing')}
            >
              Pricing
            </a>
          </nav>
          <div className="flex items-center gap-6">
            <button className="text-base font-semibold text-[#00490e] hover:opacity-80 transition-opacity duration-200">
              <a href="/login">Log In</a>
            </button>
            <button className="bg-[#00490e] text-white px-6 py-2 rounded-full text-base font-medium hover:opacity-90 active:scale-95 transition-all">
              <a href="/register">Get Started</a>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-16 pb-16 md:pt-24 md:pb-32">
          <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div className="z-10">
              <span className="inline-block px-4 py-1.5 rounded-full bg-[#d9e6da] text-[#131e17] text-xs font-semibold uppercase tracking-wider mb-6">
                Sustainable Living
              </span>
              <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6 text-[#1a1c1c]">
                Mindful Freshness, <br />
                <span className="text-[#00490e]">Zero Waste</span>
              </h1>
              <p className="text-lg text-[#40493d] mb-10 max-w-lg leading-relaxed">
                Transform your kitchen into an eco-friendly sanctuary. Track your inventory in real-time, reduce food waste, and discover AI-powered recipes that love your ingredients as much as you do.
              </p>
              <div className="flex flex-col sm:flex-row gap-6">
                <button className="bg-[#00490e] text-white px-8 py-4 rounded-full text-lg font-semibold hover:opacity-90 shadow-md transition-all">
                  <a href="/register">Start Your Free Trial</a>
                </button>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -top-12 -right-12 w-64 h-64 bg-[#d9e6da]/50 rounded-full blur-3xl -z-10"></div>
              <div className="rounded-[2rem] overflow-hidden shadow-2xl border border-gray-100">
                <img 
                  alt="Modern sustainable kitchen" 
                  className="w-full h-[500px] object-cover" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAWrta-hi4c71GHmW78GXY2IYqFWGLVIxKgYheXfm9fxRUKIV4lWXoYzlHhZJ5Uhi_P9dts9A5L1T6YGYCOKYWa-Jz_9Niq5O7F8oYWroMB6W9h2JbXymPb4FsXkddzJFUxd_QOv2d4oOYFzSWCUXPNSCfxOjXQk9Kt318LCxB3zXFvPe0GhUWFTzX0l8e4OmioaZa9LNfu_yrTU4E0eiQJa-lwixKL3FVG0rDhIyuIhNCYbofqrpYeYf2y88n5xWR_3kzp6NSyD4g"
                />
              </div>
              {/* Stats Overlay Card */}
              <div className="absolute -bottom-8 -left-8 glass-morphism p-6 rounded-xl shadow-lg animate-bounce-subtle">
                <div className="flex items-center gap-4">
                  <div className="bg-[#cbffc2] p-3 rounded-lg text-[#00490e] flex items-center justify-center">
                    <span className="material-symbols-outlined">eco</span>
                  </div>
                  <div>
                    <p className="text-xs uppercase font-semibold text-[#40493d] tracking-wider">Community Impact</p>
                    <p className="text-lg font-bold text-[#00490e]">50k+ Tons CO2 Saved</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section className="py-20 bg-gray-50/50" id="features">
          <div className="max-w-7xl mx-auto px-6 md:px-12">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-[#1a1c1c] mb-4">Intuitive Tools for Every Kitchen</h2>
              <p className="text-lg text-[#40493d] max-w-2xl mx-auto">Sophisticated features designed to save you time and money while protecting the planet.</p>
            </div>
            
            <div className="bento-grid">
              {/* Feature 1: Inventory */}
              <div 
                ref={(el) => { cardRefs.current[0] = el; }}
                className="col-span-12 md:col-span-8 bg-white p-8 md:p-10 rounded-[2rem] border border-gray-100 flex flex-col md:flex-row gap-8 bento-card-hover opacity-0 translate-y-10 transition-all duration-700"
              >
                <div className="flex-1">
                  <span className="material-symbols-outlined text-[#00490e] text-[40px] mb-6 block">fact_check</span>
                  <h3 className="text-2xl font-bold mb-3 text-[#1a1c1c]">Precision Inventory Tracking</h3>
                  <p className="text-sm text-[#40493d] mb-6 leading-relaxed">Never buy double again. Our smart tracking system categorizes your pantry, fridge, and freezer with expiry alerts that prioritize what needs to be eaten first.</p>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3 text-[#40493d] text-sm">
                      <span className="material-symbols-outlined text-[#00490e] text-lg">check_circle</span> Smart barcode scanning
                    </li>
                    <li className="flex items-center gap-3 text-[#40493d] text-sm">
                      <span className="material-symbols-outlined text-[#00490e] text-lg">check_circle</span> Multi-device synchronization
                    </li>
                  </ul>
                </div>
                <div className="flex-1 bg-gray-100 rounded-xl overflow-hidden min-h-[200px] border border-gray-200/50">
                  <img 
                    alt="Inventory Tracking UI" 
                    className="w-full h-full object-cover" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAKw7dengbstxqTw3Ad1Gti6x8EFAr012RrJrw2oAanEQJXMCZEClUEtyXCRgWdcnIFIYbLdI8hsPhD3TmZkTswsk_Gs4jfEXrCaiDEYXp6LshJn-YP0i4wMqvOQ7Vw-ndEv55MAKt09JSdqBRqDa7r7j8hylpvGKmwuBKmIUzIZn5-uonqz1i1NFC0-qncMAsjBYm6P_IZK5JDtHiJDUmz3aSrjHxL9Kekr4X7gLEwCrngmmbw3lCZHZjiZZPexM_4goqUxeEPAwI"
                  />
                </div>
              </div>

              {/* Feature 2: AI Planning */}
              <div 
                ref={(el) => { cardRefs.current[1] = el; }}
                className="col-span-12 md:col-span-4 bg-[#00490e] text-white p-8 md:p-10 rounded-[2rem] bento-card-hover opacity-0 translate-y-10 transition-all duration-700 flex flex-col justify-between"
              >
                <div>
                  <span className="material-symbols-outlined text-[#a3f69c] text-[40px] mb-6 block">auto_awesome</span>
                  <h3 className="text-2xl font-bold mb-3">AI Meal Planning</h3>
                  <p className="text-sm text-white/80 leading-relaxed mb-6">Our intelligent algorithm crafts recipes based on what's currently in your fridge, focusing on items nearing their expiry date.</p>
                </div>
                <div className="pt-4 border-t border-white/20">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined">restaurant</span>
                    <span className="text-xs font-semibold uppercase tracking-wider">1,200+ Recipes Generated Daily</span>
                  </div>
                </div>
              </div>

              {/* Feature 3: Impact Scorecard */}
              <div 
                ref={(el) => { cardRefs.current[2] = el; }}
                className="col-span-12 md:col-span-4 bg-[#d9e6da] text-[#131e17] p-8 md:p-10 rounded-[2rem] bento-card-hover opacity-0 translate-y-10 transition-all duration-700 flex flex-col justify-between"
              >
                <div>
                  <span className="material-symbols-outlined text-[#00490e] text-[40px] mb-6 block">bar_chart</span>
                  <h3 className="text-2xl font-bold mb-3">Impact Scorecard</h3>
                  <p className="text-sm text-[#3e4a41] mb-6 leading-relaxed">Visualize your sustainability journey with personal metrics on CO2 reduction and money saved.</p>
                </div>
                <div>
                  <div className="h-2 w-full bg-white/50 rounded-full overflow-hidden">
                    <div className="h-full bg-[#00490e] w-3/4 rounded-full"></div>
                  </div>
                  <p className="text-xs font-bold mt-3 text-[#131e17] uppercase tracking-wide">75% Monthly Waste Reduction</p>
                </div>
              </div>

              {/* Feature 4: Community */}
              <div 
                ref={(el) => { cardRefs.current[3] = el; }}
                className="col-span-12 md:col-span-8 bg-white p-8 md:p-10 rounded-[2rem] border border-gray-100 flex flex-col md:flex-row gap-8 bento-card-hover opacity-0 translate-y-10 transition-all duration-700"
              >
                <div className="flex-1 bg-gray-100 rounded-xl overflow-hidden min-h-[200px] border border-gray-200/50">
                  <img 
                    alt="Community sharing" 
                    className="w-full h-full object-cover" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDRYag1k79F9jXxC8ijKEqEHjNPlFCuDQ9EtIHHDkOoeT4iTUqh1ScEYM8ighMq38BPR3dSHPzQ-TlJgGrF_OoVJv9qg155Wbn7empfdDNZymT0CmgQe58c5ueOJobqxGWX0dhbC6RzPAigJyPKcQByg0FKmtmZJ0GfHZPSyHheL6xbCPrJvB3QXHL9Tz21s5Mizktjjpe-ehuA_It4RSnRErzqJ04f7kkdMJvLQYpFuPuvQqpaBYHVjH5LrIhEyWDGtbGEgwHD9rw"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <span className="material-symbols-outlined text-[#00490e] text-[40px] mb-6 block">groups</span>
                    <h3 className="text-2xl font-bold mb-3 text-[#1a1c1c]">Community Sharing</h3>
                    <p className="text-sm text-[#40493d] leading-relaxed">Join a local network to share surplus ingredients. One person's excess is another's inspiration. Together, we can build a world with zero food waste.</p>
                  </div>
                  <button className="mt-6 text-[#00490e] font-bold flex items-center gap-1 hover:gap-2 transition-all group w-fit">
                    Join the Hub <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">arrow_forward</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20 bg-white" id="about">
          <div className="max-w-7xl mx-auto px-6 md:px-12">
            <div className="mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-[#1a1c1c] mb-2">Three Steps to a Greener Kitchen</h2>
              <p className="text-lg text-[#40493d]">Simple habits that create a massive collective impact.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <div className="relative group">
                <div className="mb-6 p-4 bg-white rounded-2xl border border-gray-100 group-hover:border-[#00490e] transition-colors inline-block shadow-sm">
                  <span className="material-symbols-outlined text-[#00490e] text-[32px] block">qr_code_scanner</span>
                </div>
                <h4 className="text-xl font-bold mb-2 text-[#1a1c1c]">1. Track</h4>
                <p className="text-sm text-[#40493d] leading-relaxed">Scan groceries as they come in. Our system automatically fetches expiry dates and nutritional data.</p>
                <div className="absolute -z-10 top-12 left-full w-full h-[1px] bg-gray-200 hidden md:block"></div>
              </div>

              <div className="relative group">
                <div className="mb-6 p-4 bg-white rounded-2xl border border-gray-100 group-hover:border-[#00490e] transition-colors inline-block shadow-sm">
                  <span className="material-symbols-outlined text-[#00490e] text-[32px] block">outdoor_grill</span>
                </div>
                <h4 className="text-xl font-bold mb-2 text-[#1a1c1c]">2. Cook</h4>
                <p className="text-sm text-[#40493d] leading-relaxed">Get smart recipe recommendations that use ingredients before they go bad. Waste less, eat better.</p>
                <div className="absolute -z-10 top-12 left-full w-full h-[1px] bg-gray-200 hidden md:block"></div>
              </div>

              <div className="relative group">
                <div className="mb-6 p-4 bg-white rounded-2xl border border-gray-100 group-hover:border-[#00490e] transition-colors inline-block shadow-sm">
                  <span className="material-symbols-outlined text-[#00490e] text-[32px] block">savings</span>
                </div>
                <h4 className="text-xl font-bold mb-2 text-[#1a1c1c]">3. Save</h4>
                <p className="text-sm text-[#40493d] leading-relaxed">Reduce your grocery bill by 25% and your carbon footprint by tracking your sustainable progress.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Impact Stats */}
        <section className="py-20 bg-[#1a1c1c] text-white">
          <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="p-4">
              <p className="text-5xl font-bold text-[#a3f69c] mb-2">50,000</p>
              <p className="text-xs uppercase font-semibold text-[#c0ccd5] tracking-widest">Tons CO2 Saved</p>
            </div>
            <div className="p-4">
              <p className="text-5xl font-bold text-[#a3f69c] mb-2">12M+</p>
              <p className="text-xs uppercase font-semibold text-[#c0ccd5] tracking-widest">Meals Prevented Waste</p>
            </div>
            <div className="p-4">
              <p className="text-5xl font-bold text-[#a3f69c] mb-2">$850</p>
              <p className="text-xs uppercase font-semibold text-[#c0ccd5] tracking-widest">Avg. Yearly Household Savings</p>
            </div>
            <div className="p-4">
              <p className="text-5xl font-bold text-[#a3f69c] mb-2">4.9/5</p>
              <p className="text-xs uppercase font-semibold text-[#c0ccd5] tracking-widest">User Happiness Rating</p>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-24 bg-white relative overflow-hidden" id="pricing">
          <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
            <div className="mb-10">
              <span className="material-symbols-outlined text-[#00490e] text-[64px] mb-6 block">potted_plant</span>
              <h2 className="text-4xl md:text-5xl font-bold leading-tight mb-4 text-[#1a1c1c]">Ready to start your waste-free journey?</h2>
              <p className="text-lg text-[#40493d] mb-10">Join 200,000+ mindful kitchens today. Your first 30 days are on us.</p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <button className="bg-[#00490e] text-white px-10 py-4 rounded-full text-lg font-semibold hover:opacity-90 shadow-lg active:scale-95 transition-all">
                  <a href="/register">Get Started for Free</a>
                </button>
                <button className="bg-gray-100 text-[#1a1c1c] px-10 py-4 rounded-full text-lg font-semibold hover:bg-gray-200 transition-all">
                  Talk to Sales
                </button>
              </div>
            </div>
          </div>
          {/* Decorative Blobs */}
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#00490e]/5 rounded-full blur-3xl"></div>
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#d9e6da]/50 rounded-full blur-3xl"></div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full bg-gray-100 border-t border-gray-200/50">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start gap-2">
            <div className="text-xl font-bold text-[#00490e] flex items-center gap-1">
              <span className="material-symbols-outlined">eco</span>
              PantryPal
            </div>
            <p className="text-xs text-[#5b675e] text-center md:text-left max-w-xs">
              © 2026 PantryPal. Mindful Freshness for a Sustainable Future.
            </p>
          </div>
          <nav className="flex flex-wrap justify-center gap-8">
            <a className="text-xs font-semibold text-[#5b675e] hover:text-[#00490e] hover:underline transition-all" href="#privacy">Privacy Policy</a>
            <a className="text-xs font-semibold text-[#5b675e] hover:text-[#00490e] hover:underline transition-all" href="#terms">Terms of Service</a>
            <a className="text-xs font-semibold text-[#5b675e] hover:text-[#00490e] hover:underline transition-all" href="#report">Sustainability Report</a>
            <a className="text-xs font-semibold text-[#5b675e] hover:text-[#00490e] hover:underline transition-all" href="#contact">Contact Us</a>
          </nav>
          <div className="flex gap-4">
            <a className="text-[#5b675e] hover:text-[#00490e] transition-colors" href="#share">
              <span className="material-symbols-outlined">share</span>
            </a>
            <a className="text-[#5b675e] hover:text-[#00490e] transition-colors" href="#public">
              <span className="material-symbols-outlined">public</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}