"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import LogoutModal from '../../components/LogoutModal';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return pathname === '/dashboard' || pathname === '/dashboard/';
    }
    return pathname.startsWith(path);
  };

  const activeLinkClass = "flex items-center gap-2 bg-[#d9e6da] text-[#0d631b] rounded-lg px-6 py-3 font-bold";
  const inactiveLinkClass = "flex items-center gap-2 text-[#40493d] px-6 py-3 hover:bg-[#e8e8e8] rounded-lg transition-all";

  return (
    <>
      {/* Desktop Side Navigation Panel */}
      <aside className="hidden md:flex flex-col h-screen w-64 fixed left-0 top-0 bg-white border-r border-[#bfcaba]/20 p-6 gap-10 z-50">
        <div className="flex flex-col gap-1">
          <h1 className="text-[20px] leading-[1.4] font-bold text-[#0d631b]">PantryPal</h1>
        </div>

        <nav className="flex flex-col gap-3 flex-grow">
          <Link className={isActive('/dashboard') ? activeLinkClass : inactiveLinkClass} href="/dashboard">
            <span className="material-symbols-outlined">dashboard</span>
            <span className="text-[12px] font-medium tracking-wide">Dashboard</span>
          </Link>
          <Link className={isActive('/dashboard/inventory') ? activeLinkClass : inactiveLinkClass} href="/dashboard/inventory">
            <span className="material-symbols-outlined">inventory_2</span>
            <span className="text-[12px] font-medium tracking-wide">Inventory</span>
          </Link>
          <Link className={isActive('/dashboard/recipes') ? activeLinkClass : inactiveLinkClass} href="/dashboard/recipes">
            <span className="material-symbols-outlined">restaurant</span>
            <span className="text-[12px] font-medium tracking-wide">Recipes</span>
          </Link>
          <Link className={isActive('/dashboard/sustainability') ? activeLinkClass : inactiveLinkClass} href="/dashboard/sustainability">
            <span className="material-symbols-outlined">eco</span>
            <span className="text-[12px] font-medium tracking-wide">Sustainability</span>
          </Link>
          <Link className={isActive('/dashboard/settings') ? activeLinkClass : inactiveLinkClass} href="/dashboard/settings">
            <span className="material-symbols-outlined">settings</span>
            <span className="text-[12px] font-medium tracking-wide">Settings</span>
          </Link>
        </nav>

        <div className="mt-auto flex flex-col gap-3">
          <Link className="flex items-center gap-2 text-[#40493d] px-6 py-3 hover:bg-[#e8e8e8] rounded-lg transition-all" href="#help">
            <span className="material-symbols-outlined">help</span>
            <span className="text-[12px] font-medium tracking-wide">Help</span>
          </Link>
          <button onClick={() => setShowLogoutModal(true)} className="flex items-center gap-2 text-[#40493d] px-6 py-3 hover:bg-[#e8e8e8] rounded-lg transition-all w-full text-left">
            <span className="material-symbols-outlined">logout</span>
            <span className="text-[12px] font-medium tracking-wide">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Framework Offset Frame */}
      <div className="md:ml-64 flex flex-col min-h-screen">
        {children}
      </div>

      <LogoutModal isOpen={showLogoutModal} onClose={() => setShowLogoutModal(false)} />
    </>
  );
}