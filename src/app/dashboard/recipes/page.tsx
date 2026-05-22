"use client";

import React, { useState, useEffect } from 'react';
import { Recipe } from '@/types';
import Link from 'next/link';

interface PossibleRecipe extends Recipe {
  ingredientUsed: string;
}

export default function RecipesPage() {
  const [userName, setUserName] = useState('Alex');
  const [recipes, setRecipes] = useState<PossibleRecipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.firstName) setUserName(data.firstName);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    fetch('/api/recipes/possible')
      .then(res => res.json())
      .then(data => {
        setRecipes(data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-[#f9f9f9] font-sans text-[#1a1c1c] min-h-screen antialiased relative">
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"/>
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet"/>

      <style>{`
        .material-symbols-outlined {
          font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
      `}</style>

      {loading && (
        <div className="fixed inset-0 bg-white/80 z-50 flex items-center justify-center">
          <span className="material-symbols-outlined text-4xl text-[#0d631b] animate-spin">refresh</span>
        </div>
      )}

      <div className="fixed inset-0 z-0 flex flex-col md:flex-row">
        <aside className="hidden md:flex flex-col h-full w-64 bg-white border-r border-[#bfcaba]/20 p-24 gap-xl">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#0d631b]" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
            <span className="text-xl font-bold text-[#0d631b]">PantryPal</span>
          </div>
          <nav className="flex flex-col gap-2 flex-grow">
            <div className="flex items-center gap-2 text-[#40493d] px-24 py-12 hover:bg-[#e8e8e8] rounded-lg transition-all cursor-pointer">
              <span className="material-symbols-outlined">dashboard</span>
              <span className="text-xs uppercase tracking-wider font-semibold">Dashboard</span>
            </div>
            <div className="flex items-center gap-2 text-[#40493d] px-24 py-12 hover:bg-[#e8e8e8] rounded-lg transition-all cursor-pointer">
              <span className="material-symbols-outlined">inventory_2</span>
              <span className="text-xs uppercase tracking-wider font-semibold">Inventory</span>
            </div>
            <div className="flex items-center gap-2 bg-[#d9e6da] text-[#0d631b] rounded-lg px-24 py-12 font-bold cursor-pointer">
              <span className="material-symbols-outlined">restaurant_menu</span>
              <span className="text-xs uppercase tracking-wider font-semibold">Recipes</span>
            </div>
            <div className="flex items-center gap-2 text-[#40493d] px-24 py-12 hover:bg-[#e8e8e8] rounded-lg transition-all cursor-pointer">
              <span className="material-symbols-outlined">eco</span>
              <span className="text-xs uppercase tracking-wider font-semibold">Sustainability</span>
            </div>
          </nav>
        </aside>

        <main className="flex-grow p-5 md:p-12 bg-[#f9f9f9] overflow-y-auto">
          <header className="mb-10">
            <h1 className="text-3xl font-bold text-[#0d631b]">Good Morning, {userName}</h1>
            <p className="text-[#40493d]">Your pantry is currently 84% waste-free.</p>
          </header>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-[#0d631b] mb-6">Recipes from Your Pantry</h2>
            
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="bg-white rounded-xl shadow-sm p-4 border border-[#bfcaba]/10 animate-pulse">
                    <div className="aspect-video bg-[#f3f3f4] rounded-lg mb-3"></div>
                    <div className="h-5 bg-[#f3f3f4] rounded mb-2"></div>
                    <div className="h-4 bg-[#f3f3f4] rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : recipes.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-[#bfcaba]/10">
                <span className="material-symbols-outlined text-6xl text-[#bfcaba] mb-4">restaurant_menu</span>
                <p className="text-[#40493d] text-lg">No recipes available. Add items to your pantry first!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recipes.map((recipe) => (
                  <Link href={`/dashboard/recipes/${recipe.id}`} key={recipe.id}>
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-[#bfcaba]/10 hover:shadow-md transition-shadow cursor-pointer">
                      <div className="aspect-video relative overflow-hidden">
                        <img 
                          src={recipe.image} 
                          alt={recipe.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="text-lg font-bold text-[#0d631b] mb-2">{recipe.title}</h3>
                        <div className="flex flex-wrap gap-1 mb-2">
                          {recipe.categoryTags.map((tag, idx) => (
                            <span key={idx} className="text-xs px-2 py-0.5 bg-[#d9e6da] text-[#0d631b] rounded-full">
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between text-xs text-[#40493d]">
                          <span>{recipe.time}</span>
                          <span>{recipe.difficulty}</span>
                        </div>
                        <p className="text-xs text-[#0d631b] font-medium mt-2">Using: {recipe.ingredientUsed}</p>
                        <p className="text-xs text-[#5b675e] mt-1">{recipe.carbonSaved}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center px-4 py-2 pb-safe bg-white shadow-lg z-30 border-t border-[#bfcaba]/10 rounded-t-xl">
        <div className="flex flex-col items-center justify-center text-[#40493d] px-4 py-2 opacity-50 cursor-pointer">
          <span className="material-symbols-outlined">home</span>
          <span className="text-xs font-medium uppercase tracking-wider">Home</span>
        </div>
        <div className="flex flex-col items-center justify-center text-[#40493d] px-4 py-2 opacity-50 cursor-pointer">
          <span className="material-symbols-outlined">kitchen</span>
          <span className="text-xs font-medium uppercase tracking-wider">Pantry</span>
        </div>
        <div className="flex flex-col items-center justify-center bg-[#d9e6da] text-[#5b675e] rounded-full px-6 py-1 cursor-pointer">
          <span className="material-symbols-outlined">receipt_long</span>
          <span className="text-xs font-medium uppercase tracking-wider">Recipes</span>
        </div>
        <div className="flex flex-col items-center justify-center text-[#40493d] px-4 py-2 opacity-50 cursor-pointer">
          <span className="material-symbols-outlined">auto_awesome</span>
          <span className="text-xs font-medium uppercase tracking-wider">Impact</span>
        </div>
      </nav>
    </div>
  );
}