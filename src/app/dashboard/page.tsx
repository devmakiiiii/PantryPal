"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { DashboardStats } from '@/types';

export default function DashboardOverview() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const quickActions = [
    { label: 'View Inventory', href: '/dashboard/inventory', icon: 'inventory_2' },
    { label: 'Find Recipes', href: '/dashboard/recipes', icon: 'restaurant' },
    { label: 'Sustainability Tips', href: '/dashboard/sustainability', icon: 'eco' },
  ];

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard/stats');
        if (!response.ok) {
          if (response.status === 401) {
            router.push('/login');
            return;
          }
          throw new Error('Failed to fetch stats');
        }
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [router]);

  const displayStats = stats
    ? [
        { label: 'Total Items', value: stats.totalItems.toString(), icon: 'inventory_2', color: 'bg-[#0d631b]' },
        { label: 'Expiring Soon', value: stats.expiringSoon.toString(), icon: 'warning', color: 'bg-[#FF9800]' },
        { label: 'Waste Prevented', value: stats.wastePrevented, icon: 'eco', color: 'bg-[#2e7d32]' },
        { label: 'Est. Value', value: stats.estimatedValue, icon: 'attach_money', color: 'bg-[#00490e]' },
      ]
    : [
        { label: 'Total Items', value: '-', icon: 'inventory_2', color: 'bg-[#0d631b]' },
        { label: 'Expiring Soon', value: '-', icon: 'warning', color: 'bg-[#FF9800]' },
        { label: 'Waste Prevented', value: '-', icon: 'eco', color: 'bg-[#2e7d32]' },
        { label: 'Est. Value', value: '-', icon: 'attach_money', color: 'bg-[#00490e]' },
      ];

  return (
    <div className="bg-[#f9f9f9] text-[#1a1c1c] font-sans min-h-screen selection:bg-[#a3f69c]">
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

      <style>{`
        .material-symbols-outlined {
          font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
      `}</style>

      <header className="fixed top-0 w-full z-50 flex justify-end items-center px-6 md:px-12 h-16 bg-[#f9f9f9] border-b border-[#ECEFF1] shadow-sm">
        <div className="flex items-center gap-6">
          <div className="flex gap-2">
            <button className="material-symbols-outlined p-1 hover:bg-[#eeeeee] rounded-full transition-all text-xl text-[#40493d]">notifications</button>
            <button className="material-symbols-outlined p-1 hover:bg-[#eeeeee] rounded-full transition-all text-xl text-[#40493d]">help</button>
          </div>
          <img 
            alt="User Profile" 
            className="w-8 h-8 rounded-full border border-[#ECEFF1] object-cover" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAQSQvfxzL_tx1zFILdeYMqTduksLI1WuJOSHESpa4xhgZusldtYdFIt5RESjzykgAellu9hAkKDRUdZgVuK6_Q4TZ-zyi16xr5PQPmY0DJxXoRuApUvKETn1AVO-uSSiyra0ClanaRnywYPg8zSS9DtoRbo5J8p6JOAapZ6S4su9H4KTO2lQxEMj6rWGVgpmI9Bh7azDZrfJMRt8qReMAP931eVG_lTFS3gPdZ1p390NkyMeFF3zHxa49oACro2t5TYonhrIUqLGc"
          />
        </div>
      </header>

      <main className="pt-24 px-5 md:px-12 pb-16">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#1a1c1c] tracking-tight">Dashboard</h1>
            <p className="text-[#40493d] text-sm mt-1">Welcome back! Here&apos;s an overview of your pantry.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {displayStats.map((stat) => (
              <div key={stat.label} className="bg-white border border-[#ECEFF1] rounded-xl p-6 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-lg ${stat.color} flex items-center justify-center`}>
                    <span className="material-symbols-outlined text-white text-2xl">{stat.icon}</span>
                  </div>
                  <div>
                    <p className="text-[12px] font-medium text-[#40493d] uppercase tracking-wider">{stat.label}</p>
                    <p className="text-2xl font-bold text-[#1a1c1c]">{loading ? '-' : stat.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#ECEFF1] rounded-xl p-6 shadow-sm mb-10">
            <h2 className="text-xl font-bold text-[#1a1c1c] mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {quickActions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="flex items-center gap-3 bg-[#f9f9f9] border border-[#ECEFF1] rounded-lg p-4 hover:bg-[#eeeeee] transition-all"
                >
                  <span className="material-symbols-outlined text-[#0d631b] text-2xl">{action.icon}</span>
                  <span className="font-medium text-[#1a1c1c]">{action.label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-[#0d631b] text-white rounded-2xl p-6 relative overflow-hidden shadow-sm">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-white opacity-10 rounded-full"></div>
            <div className="relative z-10">
              <div className="bg-white/20 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-[28px]">eco</span>
              </div>
              <h3 className="text-lg font-bold mb-1">Waste Prevented</h3>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl font-extrabold tracking-tight">{loading ? '-' : stats?.wastePrevented.replace('kg', '')}</span>
                <span className="text-xs font-medium opacity-90">kg this month</span>
              </div>
              <div className="bg-black/10 p-3 rounded-lg backdrop-blur-sm">
                <p className="text-xs font-medium opacity-95 leading-snug">
                  You&apos;ve saved about <span className="font-bold text-[#8bdd86]">$42.00</span> and reduced CO2 emissions by 24kg!
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}