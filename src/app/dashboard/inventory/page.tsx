"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { Recipe } from '@/types';

interface PantryItem {
  id: string;
  name: string;
  category: "Dairy" | "Produce" | "Grains" | "Protein";
  expiryDate: string;
}

interface DisplayItem extends PantryItem {
  expiryDays: number;
  expiryText: string;
  progressWidth: string;
  barColor: string;
  bgContainer: string;
  borderColor: string;
  hasRecipe: false;
}

interface ExpiryStatus {
  text: string;
  progress: string;
  bar: string;
  bg: string;
  border: string;
  days: number;
}

const calculateExpiryStatus = (targetDate: string): ExpiryStatus => {
  if (!targetDate) return { text: 'No Date Set', progress: '100%', bar: 'bg-primary', bg: 'bg-secondary-container', border: 'border-primary', days: 999 };
  
  const today = new Date();
  const expiry = new Date(targetDate);
  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays <= 1) {
    return { text: 'Expires Tomorrow!', progress: '10%', bar: 'bg-[#ba1a1a]', bg: 'bg-[#ffdad6]', border: 'border-[#ba1a1a]', days: diffDays };
  } else if (diffDays <= 3) {
    return { text: `${diffDays} Days Left`, progress: '35%', bar: 'bg-[#FF9800]', bg: 'bg-[#FFF3E0]', border: 'border-[#FF9800]', days: diffDays };
  } else {
    return { text: `${diffDays} Days Left`, progress: '90%', bar: 'bg-[#0d631b]', bg: 'bg-[#d9e6da]', border: 'border-[#0d631b]', days: diffDays };
  }
};

export default function PantryPalInventory() {
   const router = useRouter();
   const [activeCategory, setActiveCategory] = useState('All Items');
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState<DisplayItem[]>([]);
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState<'Dairy' | 'Produce' | 'Grains' | 'Protein'>('Dairy');
  const [expiryDate, setExpiryDate] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [hiddenCardIds, setHiddenCardIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [consumedCount, setConsumedCount] = useState(0);
  const [showIdeasModal, setShowIdeasModal] = useState(false);
  const [ideasItem, setIdeasItem] = useState<DisplayItem | null>(null);
  const [suggestedRecipes, setSuggestedRecipes] = useState<Recipe[]>([]);
  const [ideasLoading, setIdeasLoading] = useState(false);

  const categories = ['All Items', 'Dairy', 'Produce', 'Grains', 'Protein'];

  const fetchItems = async () => {
    try {
      const response = await fetch('/api/items');
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch items');
      }
      const data = await response.json();
      const displayItems: DisplayItem[] = data.map((item: PantryItem) => {
        const status = calculateExpiryStatus(item.expiryDate);
        return {
          ...item,
          expiryDays: status.days,
          expiryText: status.text,
          progressWidth: status.progress,
          barColor: status.bar,
          bgContainer: status.bg,
          borderColor: status.border,
          hasRecipe: false,
        };
      });
      setItems(displayItems);
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;

    setFormLoading(true);

    try {
      const response = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: itemName, category, expiryDate }),
      });

      if (!response.ok) {
        throw new Error('Failed to add item');
      }

      const newItem = await response.json();
      const status = calculateExpiryStatus(newItem.expiryDate);

      setItems((prev) => [{
        ...newItem,
        expiryDays: status.days,
        expiryText: status.text,
        progressWidth: status.progress,
        barColor: status.bar,
        bgContainer: status.bg,
        borderColor: status.border,
        hasRecipe: false,
      }, ...prev]);

      setFormSuccess(true);

      setTimeout(() => {
        setFormSuccess(false);
        setItemName('');
        setExpiryDate('');
      }, 1500);
    } catch (error) {
      console.error('Error adding item:', error);
    } finally {
      setFormLoading(false);
    }
  };

  const handleConsumeItem = async (id: string) => {
    const item = items.find(i => i.id === id);
    if (item && item.expiryDays <= 3) {
      setConsumedCount(prev => prev + 1);
    }
    setHiddenCardIds((prev) => [...prev, id]);
    try {
      await fetch(`/api/items/${id}`, { method: 'DELETE' });
      setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== id));
        setHiddenCardIds((prev) => prev.filter((cardId) => cardId !== id));
      }, 300);
    } catch (error) {
      console.error('Error deleting item:', error);
      setHiddenCardIds((prev) => prev.filter((cardId) => cardId !== id));
    }
  };

  const handleGetIdeas = async (item: DisplayItem) => {
    setIdeasItem(item);
    setIdeasLoading(true);
    try {
      const response = await fetch(`/api/recipes/item-suggestions?itemId=${item.id}`);
      if (response.ok) {
        const recipes = await response.json();
        setSuggestedRecipes(recipes);
        setShowIdeasModal(true);
      } else {
        console.error('Failed to fetch recipe ideas');
      }
    } catch (error) {
      console.error('Error fetching recipe ideas:', error);
    } finally {
      setIdeasLoading(false);
    }
  };

  const expiringItems = items.filter(item => item.expiryDays <= 3);

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All Items' || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const expiringDisplayItems = expiringItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All Items' || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  }).map(item => ({
    id: item.id,
    name: item.name,
    location: item.category,
    amount: '1 unit',
    expiresIn: item.expiryText,
    percentage: item.expiryDays <= 1 ? 20 : item.expiryDays <= 3 ? 60 : 90,
    colorClass: item.barColor,
    borderClass: item.borderColor,
    textColorClass: item.barColor.replace('bg-', 'text-'),
  }));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f9f9f9]">
        <span className="material-symbols-outlined text-4xl text-[#0d631b] animate-spin">sync</span>
      </div>
    );
  }

  return (
    <div className="bg-[#f9f9f9] text-[#1a1c1c] font-sans min-h-screen selection:bg-[#a3f69c]">
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

      <style>{`
        .material-symbols-outlined {
          font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
        .fill-icon {
          font-variation-settings: 'FILL' 1;
        }
        .inventory-card {
          transition: transform 200ms ease-in-out, box-shadow 200ms ease-in-out;
        }
        .inventory-card:hover {
          transform: translateY(-4px);
          box-shadow: 0px 8px 30px rgba(38, 50, 56, 0.08);
        }
        .quick-action {
          opacity: 0;
          transition: opacity 200ms ease-in-out;
        }
        .inventory-card:hover .quick-action {
          opacity: 1;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      <header className="fixed top-0 w-full z-50 flex justify-end items-center px-6 md:px-12 h-16 bg-[#f9f9f9] border-b border-[#ECEFF1] shadow-sm">
        <div className="flex items-center gap-6">
          <div className="hidden sm:flex items-center bg-[#eeeeee] rounded-full px-3 py-1">
            <span className="material-symbols-outlined text-[#40493d] mr-1 text-xl">search</span>
            <input 
              className="bg-transparent border-none focus:ring-0 text-sm w-48 p-0 text-[#1a1c1c] placeholder-[#40493d]/60 focus:outline-none" 
              placeholder="Search inventory..." 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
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
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-[#1a1c1c] tracking-tight">Your Inventory</h1>
              <p className="text-[#40493d] text-sm mt-1">
                Manage <span className="font-bold text-[#00490e]">{items.length} items</span> currently across your kitchen.
              </p>
            </div>
           
            <div className="flex flex-wrap gap-3">
<div className="flex bg-white border border-[#ECEFF1] rounded-lg p-1 shadow-sm">
                 <button 
                   className="px-4 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 bg-[#eeeeee] text-[#1a1c1c]"
                   disabled
                 >
                   <span className="material-symbols-outlined text-sm">grid_view</span>
                   Grid
                 </button>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
            <div className="xl:col-span-3 space-y-8">
              
              <div className="bg-white border border-[#ECEFF1] rounded-xl p-4 flex flex-col md:flex-row gap-4 items-center shadow-sm">
                <div className="w-full md:flex-1 relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#40493d]">search</span>
                  <input 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-2.5 bg-[#f9f9f9] border border-[#bfcaba] rounded-lg focus:ring-2 focus:ring-[#00490e] focus:border-transparent text-sm text-[#1a1c1c] outline-none transition-shadow placeholder-[#40493d]/60" 
                    placeholder="Find ingredients (e.g. Tomatoes, Milk...)" 
                    type="text"
                  />
                </div>
                <div className="flex gap-1 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 no-scrollbar">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap transition-colors ${
                        activeCategory === cat
                          ? 'bg-[#00490e] text-white'
                          : 'bg-[#e8e8e8] text-[#40493d] hover:bg-[#0d631b] hover:text-[#8bdd86]'
                      }`}
                    >
{cat}
                    </button>
                  ))}
</div>
               </div>

              <section id="add-section" className="bg-white p-6 rounded-xl shadow-sm border border-[#ECEFF1]">
                   <form onSubmit={handleAddItem} className="flex flex-col md:flex-row items-end gap-6">
                     <div className="w-full md:flex-1 space-y-2">
                      <label className="text-xs font-medium text-[#707a6c] block">Item Name</label>
                      <input 
                        className="w-full h-12 border-[#bfcaba] bg-white rounded-lg focus:ring-2 focus:ring-[#0d631b] focus:border-[#0d631b] px-4 outline-none text-sm border" 
                        placeholder="e.g. Organic Milk" 
                        type="text"
                        value={itemName}
                        onChange={(e) => setItemName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="w-full md:w-48 space-y-2">
                      <label className="text-xs font-medium text-[#707a6c] block">Category</label>
                      <select 
                        className="w-full h-12 border-[#bfcaba] bg-white rounded-lg focus:ring-2 focus:ring-[#0d631b] focus:border-[#0d631b] px-4 outline-none text-sm border"
                        value={category}
                        onChange={(e) => setCategory(e.target.value as 'Dairy' | 'Produce' | 'Grains' | 'Protein')}
                      >
                        <option value="Dairy">Dairy</option>
                        <option value="Produce">Produce</option>
                        <option value="Grains">Grains</option>
                        <option value="Protein">Protein</option>
                      </select>
                    </div>
                    <div className="w-full md:w-48 space-y-2">
                      <label className="text-xs font-medium text-[#707a6c] block">Expiry Date</label>
                      <input 
                        className="w-full h-12 border-[#bfcaba] bg-white rounded-lg focus:ring-2 focus:ring-[#0d631b] focus:border-[#0d631b] px-4 outline-none text-sm border" 
                        type="date"
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(e.target.value)}
                        required
                      />
                    </div>
                    <button 
                      className={`w-full md:w-12 h-12 rounded-lg flex items-center justify-center transition-all active:scale-95 ${
                        formSuccess ? 'bg-green-600 text-white' : 'bg-[#0d631b] text-white hover:bg-[#2e7d32]'
                      }`} 
                      type="submit"
                      disabled={formLoading}
                    >
                      {formLoading ? (
                        <span className="material-symbols-outlined animate-spin">progress_activity</span>
                      ) : formSuccess ? (
                        <span className="material-symbols-outlined">done</span>
                      ) : (
                        <span className="material-symbols-outlined">add</span>
                      )}
                    </button>
                  </form>
                </section>

<section>
                   <div className="flex items-center justify-between gap-2 mb-4">
                     <div className="flex items-center gap-2">
                       <h2 className="text-xl font-bold text-[#1a1c1c]">Expiring Soon</h2>
                       <span className="bg-[#ffdad6] text-[#93000a] px-2.5 py-0.5 rounded-full text-xs font-semibold">{expiringDisplayItems.length} Items</span>
                     </div>
                     {expiringDisplayItems.length > 0 && (
                       <button
                         onClick={() => router.push('/dashboard/sustainability')}
                         className="text-xs font-semibold text-[#00490e] hover:underline flex items-center gap-1"
                       >
                         <span className="material-symbols-outlined text-[16px]">eco</span>
                         Compare impact for these items
                       </button>
                     )}
                   </div>
{expiringDisplayItems.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                        {expiringDisplayItems.map((item) => (
<div 
                             key={item.id} 
                             className={`inventory-card bg-white p-6 rounded-xl shadow-[0px_4px_20px_rgba(38,50,56,0.04)] border-l-4 ${item.borderClass} flex flex-col justify-between h-48 group`}
                           >
                             <div className="flex justify-between items-start">
                               <div>
                                 <span className="bg-[#d9e6da] text-[#5b675e] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                   {item.location}
                                 </span>
                                 <h3 className="text-xl font-semibold mt-2 text-[#1a1c1c]">{item.name}</h3>
                               </div>
                               <div className="flex gap-1">
                                 <button 
                                   type="button"
                                   onClick={() => {
                                     const originalItem = items.find(i => i.id === item.id);
                                     if (originalItem) handleGetIdeas(originalItem);
                                   }}
                                   className="bg-[#e8e8e8] p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#0d631b] hover:text-white active:scale-90" 
                                   title="Get Recipe Ideas"
                                 >
                                   <span className="material-symbols-outlined">lightbulb</span>
                                 </button>
                                 <button 
                                   type="button"
                                   onClick={() => {
                                     const originalItem = items.find(i => i.id === item.id);
                                     if (originalItem) handleConsumeItem(originalItem.id);
                                   }}
                                   className="bg-[#f3f3f4] p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#0d631b] hover:text-white active:scale-90" 
                                   title="Mark as Used"
                                 >
                                   <span className="material-symbols-outlined">check</span>
                                 </button>
                               </div>
                             </div>
                             <div className="mt-auto">
                               <div className="flex justify-between items-end mb-2">
                                 <span className={`font-semibold text-sm ${item.percentage <= 20 ? 'text-[#ba1a1a]' : 'text-[#FF9800]'}`}>
                                   {item.expiresIn}
                                 </span>
                                 <span className="text-xs font-medium text-[#707a6c]">Remaining</span>
                               </div>
                               <div className="w-full bg-[#FFF3E0] rounded-full h-2">
                                 <div className={`${item.colorClass} h-2 rounded-full`} style={{ width: `${item.percentage}%` }}></div>
                               </div>
                             </div>
                           </div>
                        ))}
                      </div>
                    )}
                </section>

<section>
                   <div className="flex items-center justify-between gap-2 mb-4">
                     <div className="flex items-center gap-2">
                       <h2 className="text-xl font-bold text-[#1a1c1c]">All Items</h2>
                       <span className="bg-[#eeeeee] text-[#40493d] px-2.5 py-0.5 rounded-full text-xs font-semibold">{filteredItems.length} Items</span>
                     </div>
                     {expiringItems.length > 0 && (
                       <button
                         onClick={() => router.push('/dashboard/sustainability')}
                         className="text-xs font-semibold text-[#00490e] hover:underline flex items-center gap-1"
                       >
                         <span className="material-symbols-outlined text-[16px]">eco</span>
                         Compare sustainability for expiring items
                       </button>
                     )}
                   </div>
{filteredItems.length === 0 ? (
                      <div className="text-center py-16 bg-white rounded-xl border border-[#ECEFF1]">
                        <span className="material-symbols-outlined text-5xl text-[#40493d] mb-2">layers_clear</span>
                        <p className="text-sm text-[#40493d] font-medium">No items match your search.</p>
                      </div>
) : (
                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                         {filteredItems.map((item) => {
                           const isHidden = hiddenCardIds.includes(item.id);
                           return (
                             <div 
                               key={item.id} 
                               className={`inventory-card bg-white p-6 rounded-xl shadow-[0px_4px_20px_rgba(38,50,56,0.04)] border-l-4 ${item.borderColor} flex flex-col justify-between h-48 group`}
                               style={{
                                 opacity: isHidden ? 0 : 1,
                                 transform: isHidden ? 'scale(0.9) translateY(20px)' : 'none'
                               }}
                             >
                               <div className="flex justify-between items-start">
                                 <div>
                                   <span className="bg-[#d9e6da] text-[#5b675e] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                     {item.category}
                                   </span>
                                   <h3 className="text-xl font-semibold mt-2 text-[#1a1c1c]">{item.name}</h3>
                                 </div>
                                 <div className="flex gap-1">
                                   <button 
                                     type="button"
                                     onClick={() => router.push(`/dashboard/sustainability?itemId=${item.id}`)}
                                     className="bg-[#e8e8e8] p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#0d631b] hover:text-white active:scale-90" 
                                     title="Compare Sustainability"
                                   >
                                     <span className="material-symbols-outlined">eco</span>
                                   </button>
                                   <button 
                                     type="button"
                                     onClick={() => handleConsumeItem(item.id)}
                                     className="bg-[#f3f3f4] p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#0d631b] hover:text-white active:scale-90" 
                                     title="Mark as Consumed"
                                   >
                                     <span className="material-symbols-outlined">check</span>
                                   </button>
                                 </div>
                               </div>
                               
                               <div className="mt-auto">
                                 <div className="flex justify-between items-end mb-2">
                                   <span className={`font-semibold text-sm ${item.expiryDays <= 1 ? 'text-[#ba1a1a]' : item.expiryDays <= 3 ? 'text-[#FF9800]' : 'text-[#0d631b]'}`}>
                                     {item.expiryText}
                                   </span>
                                   <span className="text-xs font-medium text-[#707a6c]">Remaining</span>
                                 </div>
                                 <div className={`w-full ${item.bgContainer} rounded-full h-2`}>
                                   <div className={`${item.barColor} h-2 rounded-full`} style={{ width: item.progressWidth }}></div>
                                 </div>
                               </div>
                             </div>
                           );
                         })}
                       </div>
                     )}

                     {items.length > 0 && (
                       <section className="mt-12">
                         <div className="flex items-center justify-between mb-6">
                           <h2 className="text-xl font-bold text-[#1a1c1c]">Sustainability Picks</h2>
                           <button
                             onClick={() => router.push('/dashboard/sustainability')}
                             className="text-xs font-semibold text-[#00490e] hover:underline"
                           >
                             View all comparisons
                           </button>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                           {items.slice(0, 3).map((item) => (
                             <button
                               key={item.id}
                               onClick={() => router.push(`/dashboard/sustainability?itemId=${item.id}`)}
                               className="bg-white p-6 rounded-xl shadow-[0px_4px_20px_rgba(38,50,56,0.04)] border border-[#ECEFF1] hover:shadow-lg hover:border-[#0d631b] transition-all text-left"
                             >
                               <div className="flex items-center gap-3 mb-4">
                                 <div className="w-10 h-10 rounded-lg bg-[#d9e6da] flex items-center justify-center">
                                   <span className="material-symbols-outlined text-[#0d631b]">eco</span>
                                 </div>
                                 <h3 className="font-semibold text-[#1a1c1c]">{item.name}</h3>
                               </div>
                               <p className="text-xs text-[#40493d] mb-3">
                                 Compare environmental impact and find sustainable alternatives
                               </p>
                               <div className="flex items-center gap-1 text-[#00490e] text-xs font-semibold">
                                 <span>Compare now</span>
                                 <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                               </div>
                             </button>
                           ))}
                         </div>
                       </section>
                     )}
                  </section>

            </div>

            <aside className="space-y-8">
              <div className="bg-[#0d631b] text-white rounded-2xl p-6 relative overflow-hidden shadow-sm">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-white opacity-10 rounded-full"></div>
                <div className="relative z-10">
                  <div className="bg-white/20 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
                    <span className="material-symbols-outlined text-[28px] fill-icon text-[#8bdd86]">eco</span>
                  </div>
                  <h3 className="text-lg font-bold mb-1">Waste Prevented</h3>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-4xl font-extrabold tracking-tight">{consumedCount}</span>
                    <span className="text-xs font-medium opacity-90">items saved</span>
                  </div>
                  <div className="bg-black/10 p-3 rounded-lg backdrop-blur-sm">
                    <p className="text-xs font-medium opacity-95 leading-snug">
                      Track expiry dates to reduce food waste.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#ECEFF1] rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-[#1a1c1c] mb-4">Inventory Health</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-[#00490e]"></div>
                      <span className="text-sm text-[#40493d]">Fresh & Safe</span>
                    </div>
                    <span className="text-sm font-bold text-[#1a1c1c]">{items.filter(item => item.expiryDays > 3).length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-[#FF9800]"></div>
                      <span className="text-sm text-[#40493d]">Expiring Soon</span>
                    </div>
                    <span className="text-sm font-bold text-[#1a1c1c]">{expiringItems.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-[#ba1a1a]"></div>
                      <span className="text-sm text-[#40493d]">Critical / Expired</span>
                    </div>
                    <span className="text-sm font-bold text-[#1a1c1c]">{items.filter(item => item.expiryDays <= 0).length}</span>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-[#ECEFF1]">
                  <p className="text-[10px] font-bold text-[#40493d] mb-1 uppercase tracking-wider">Total Items</p>
                  <p className="text-2xl font-bold text-[#00490e]">{items.length}</p>
                  <button className="w-full mt-4 py-2.5 border border-[#bfcaba] rounded-lg text-xs font-semibold text-[#40493d] hover:bg-[#eeeeee] transition-colors active:scale-[0.99]">
                    Download Report
                  </button>
                </div>
              </div>

              <div className="bg-[#f3f3f3] rounded-2xl p-6 border border-[#ECEFF1]">
                <div className="flex items-center gap-2 mb-3">
                  <span className="material-symbols-outlined text-[#00490e] text-xl">lightbulb</span>
                  <h3 className="text-base font-bold text-[#1a1c1c]">Eco-Tip</h3>
                </div>
                <p className="text-sm text-[#40493d] italic leading-relaxed">
                  &ldquo;Store your leafy greens with a paper towel in a sealed container to absorb excess moisture and keep them crisp for twice as long.&rdquo;
                </p>
                <button className="mt-4 text-[#00490e] font-bold text-xs flex items-center gap-1 group">
                  Read more tips 
                  <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </button>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <button className="fixed bottom-5 right-5 w-14 h-14 bg-[#00490e] text-white rounded-2xl shadow-lg md:hidden flex items-center justify-center active:scale-95 transition-all z-50">
        <span className="material-symbols-outlined text-2xl">add</span>
      </button>

      {showIdeasModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-[#ECEFF1]">
              <h3 className="text-lg font-bold text-[#1a1c1c]">
                Ideas for {ideasItem?.name}
              </h3>
              <button
                onClick={() => setShowIdeasModal(false)}
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#eeeeee] transition-colors"
              >
                <span className="material-symbols-outlined text-[#40493d]">close</span>
              </button>
            </div>
            <div className="p-6 space-y-4">
{suggestedRecipes.length === 0 ? (
                 <div className="text-center py-8">
                   <span className="material-symbols-outlined text-3xl text-[#40493d] mb-2">restaurant_menu</span>
                   <p className="text-sm text-[#40493d]">No recipes found for this item.</p>
                 </div>
               ) : (
                 suggestedRecipes.map((recipe) => (
                   <article
                     key={recipe.id}
                     onClick={() => router.push(`/dashboard/recipes/item/${recipe.id}?data=${encodeURIComponent(JSON.stringify(recipe))}`)}
                     className="bg-white border border-[#ECEFF1] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer"
                   >
                     <div className="relative h-32 overflow-hidden">
                       <img
                         alt={recipe.title}
                         className="w-full h-full object-cover"
                         src={recipe.image}
                       />
                       <div className="absolute top-2 right-2 bg-[#0d631b]/90 text-white px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1">
                         <span className="material-symbols-outlined text-[12px]">eco</span> {recipe.carbonSaved}
                       </div>
                     </div>
                     <div className="p-4 space-y-2">
                       <div className="flex flex-wrap gap-1">
                         {recipe.categoryTags.map((tag, idx) => (
                           <span key={idx} className="bg-[#d9e6da] text-[#5b675e] px-2 py-0.5 rounded text-[10px] font-medium">
                             {tag}
                           </span>
                         ))}
                       </div>
                       <h4 className="font-semibold text-[#1a1c1c]">{recipe.title}</h4>
                       <div className="flex items-center gap-4 text-xs text-[#40493d]">
                         <span className="flex items-center gap-1">
                           <span className="material-symbols-outlined text-[14px]">schedule</span>
                           {recipe.time}
                         </span>
                         <span>{recipe.difficulty}</span>
                       </div>
                     </div>
                   </article>
                 ))
               )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}