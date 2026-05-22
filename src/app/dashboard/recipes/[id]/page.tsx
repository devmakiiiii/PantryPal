"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Ingredient {
  id: number;
  name: string;
  owned: boolean;
}

interface RecipeDetail {
  title: string;
  image: string;
  carbonSaved: string;
  time: string;
  difficulty: string;
  energy: string;
  ingredients: Ingredient[];
  instructions: string[];
}

export default function RecipeDetail({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [recipe, setRecipe] = useState<RecipeDetail | null>(null);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { id } = await params;

        const response = await fetch(`/api/recipes/${id}`);
        if (!response.ok) {
          if (response.status === 401) {
            router.push('/login');
            return;
          }
          throw new Error('Failed to fetch recipe');
        }
        const data = await response.json();
        setRecipe(data);
        setIngredients(data.ingredients || []);
      } catch (error) {
        console.error('Error fetching recipe:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [params, router]);

  const toggleIngredient = (id: number) => {
    setIngredients(ingredients.map(item => 
      item.id === id ? { ...item, owned: !item.owned } : item
    ));
  };

  if (loading) {
    return (
      <div className="bg-[#f9f9f9] text-[#1a1c1c] font-sans min-h-screen antialiased flex items-center justify-center">
        <span className="material-symbols-outlined text-4xl text-[#0d631b] animate-spin">sync</span>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="bg-[#f9f9f9] text-[#1a1c1c] font-sans min-h-screen antialiased flex items-center justify-center">
        <span className="text-[#40493d]">Recipe not found</span>
      </div>
    );
  }

  return (
    <div className="bg-[#f9f9f9] text-[#1a1c1c] font-sans min-h-screen antialiased selection:bg-[#a3f69c] selection:text-[#002204]">
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"/>
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet"/>

      <style>{`
        .material-symbols-outlined {
          font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
        .glass-effect {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }
      `}</style>

      <header className="md:hidden sticky top-0 z-40 bg-white/80 backdrop-blur-md shadow-sm h-16 flex items-center px-5">
        <button onClick={() => router.back()} className="p-2 -ml-2 text-[#0d631b] active:scale-90 transition-transform flex items-center">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <span className="ml-4 text-2xl font-bold text-[#0d631b]">PantryPal</span>
      </header>

      <main className="max-w-7xl mx-auto pb-36 md:pb-32">
        <section className="relative w-full h-[409px] md:h-[614px] overflow-hidden md:rounded-b-xl shadow-lg">
          <img 
            className="w-full h-full object-cover" 
            alt={recipe.title}
            src={recipe.image}
          />
          <div className="absolute top-12 left-12 hidden md:flex items-center gap-6">
            <button onClick={() => router.back()} className="glass-effect p-2 rounded-full text-[#0d631b] hover:bg-[#f3f3f4] transition-colors shadow-sm flex items-center">
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <div className="glass-effect px-4 py-2 rounded-xl flex items-center gap-1 shadow-sm">
              <span className="text-2xl font-bold text-[#0d631b]">PantryPal</span>
            </div>
          </div>
        </section>

        <div className="px-5 md:px-12 mt-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-2">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="bg-[#d9e6da] text-[#5b675e] px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">eco</span>
                  {recipe.carbonSaved}
                </span>
              </div>
              <h1 className="text-[28px] md:text-3xl font-bold tracking-tight text-[#1a1c1c]">{recipe.title}</h1>
            </div>

            <div className="flex gap-6 mt-4 md:mt-0">
              <div className="flex flex-col">
                <span className="text-xs font-medium text-[#707a6c] tracking-wider uppercase">Time</span>
                <span className="text-base font-medium">{recipe.time}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-[#707a6c] tracking-wider uppercase">Difficulty</span>
                <span className="text-base font-medium">{recipe.difficulty}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-[#707a6c] tracking-wider uppercase">Energy</span>
                <span className="text-base font-medium">{recipe.energy}</span>
              </div>
            </div>
          </div>

          <hr className="mt-10 border-[#bfcaba]/30"/>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-10">
            
            <div className="lg:col-span-5 space-y-10">
              <section>
                <h2 className="text-xl font-bold text-[#1a1c1c] mb-6">Ingredients</h2>
                <ul className="space-y-3">
                  {ingredients.map((ingredient) => (
                    <li 
                      key={ingredient.id}
                      onClick={() => toggleIngredient(ingredient.id)}
                      className={`flex items-center justify-between p-4 rounded-lg border transition-all cursor-pointer select-none ${
                        ingredient.owned 
                          ? 'bg-white border-[#bfcaba]/20 shadow-sm' 
                          : 'bg-white/50 border-[#bfcaba]/10'
                      }`}
                    >
                      <div className={`flex items-center gap-4 ${ingredient.owned ? 'text-[#1a1c1c]' : 'text-[#40493d]'}`}>
                        <span className={`material-symbols-outlined transition-colors ${ingredient.owned ? 'text-[#0d631b]' : 'text-[#707a6c]'}`}>
                          {ingredient.owned ? 'check_circle' : 'radio_button_unchecked'}
                        </span>
                        <span className="text-base">{ingredient.name}</span>
                      </div>
                      {ingredient.owned && (
                        <span className="bg-[#d9e6da] text-[#5b675e] px-2.5 py-1 rounded-full text-xs font-medium">
                          From Your Pantry
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="bg-[#d9e6da]/30 p-6 rounded-xl border border-[#d9e6da]/50">
                <div className="flex items-start gap-4">
                  <div className="bg-[#2e7d32] text-[#cbffc2] p-2 rounded-lg flex items-center justify-center">
                    <span className="material-symbols-outlined">auto_awesome</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#0d631b] mb-1">Eco-Impact Hero</h3>
                    <p className="text-sm text-[#40493d] leading-relaxed">
                      This recipe is a powerhouse of waste reduction! By using ingredients from your pantry that were expiring soon, you&apos;ve saved money and prevented potential food waste.
                    </p>
                  </div>
                </div>
              </section>
            </div>

            <div className="lg:col-span-7">
              <section>
                <h2 className="text-xl font-bold text-[#1a1c1c] mb-6">Instructions</h2>
                <div className="space-y-6">
                  {recipe.instructions.map((text, index) => (
                    <div key={index} className="flex gap-4 group">
                      <span className="flex-shrink-0 w-10 h-10 rounded-full bg-[#e8e8e8] flex items-center justify-center text-xl font-bold text-[#0d631b] transition-all group-hover:bg-[#0d631b] group-hover:text-white group-hover:shadow-md">
                        {index + 1}
                      </span>
                      <div className="pt-2">
                        <p className="text-base text-[#1a1c1c] leading-relaxed">{text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <div className="mt-16 p-6 bg-white border border-[#bfcaba]/30 rounded-xl flex items-center justify-between shadow-sm">
                <div>
                  <span className="text-xs font-medium text-[#707a6c] tracking-wider uppercase">Weekly Progress</span>
                  <h4 className="text-xl font-bold mt-1 text-[#1a1c1c]">Sustainability Tracker</h4>
                </div>
                <div className="relative w-20 h-20">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle className="text-[#e8e8e8]" cx="40" cy="40" fill="transparent" r="34" stroke="currentColor" strokeWidth="8"></circle>
                    <circle className="text-[#0d631b]" cx="40" cy="40" fill="transparent" r="34" stroke="currentColor" strokeDasharray="213" stroke-dashoffset="64" stroke-width="8"></circle>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-bold text-[#0d631b]">70%</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 p-5 md:p-12 bg-white/90 backdrop-blur-xl border-t border-[#bfcaba]/10 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex-1 h-12 bg-[#0d631b] text-white font-bold rounded-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-transform shadow-sm"
          >
            <span className="material-symbols-outlined">done_all</span>
            Mark as Cooked
          </button>
          <button className="flex-1 md:flex-initial md:w-48 h-12 border border-[#0d631b] text-[#0d631b] font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-[#f3f3f4] active:scale-[0.98] transition-transform">
            <span className="material-symbols-outlined">share</span>
            Share
          </button>
        </div>
      </div>

      <div className={`fixed inset-0 bg-[#1a1c1c]/40 backdrop-blur-sm z-[100] flex items-center justify-center transition-opacity duration-300 ${isModalOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className={`bg-white p-10 rounded-2xl shadow-xl max-w-sm w-full mx-5 text-center transform transition-transform duration-300 ${isModalOpen ? 'scale-100' : 'scale-90'}`}>
          <div className="w-20 h-20 bg-[#cbffc2] text-[#005312] rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <span className="material-symbols-outlined text-4xl">celebration</span>
          </div>
          <h2 className="text-2xl font-bold text-[#1a1c1c] mb-2">Great Work!</h2>
          <p className="text-sm text-[#40493d] mb-8 leading-relaxed">You&apos;ve just saved {recipe.carbonSaved} and reduced food waste in your household.</p>
          <button 
            onClick={() => setIsModalOpen(false)}
            className="w-full h-12 bg-[#0d631b] text-white font-bold rounded-lg transition-all active:scale-[0.98] shadow-sm"
          >
            Back to Pantry
          </button>
        </div>
      </div>
    </div>
  );
}