"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Recipe, Ingredient } from '@/types';

export default function RecipeDetail() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [ingredients, setIngredients] = useState<(Ingredient & { owned?: boolean })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const dataParam = searchParams.get('data');
    
    if (dataParam) {
      try {
        const data = JSON.parse(dataParam) as Recipe;
        setRecipe(data);
        setIngredients((data.ingredients || []).map(ing => ({ ...ing, owned: false })));
      } catch (error) {
        console.error('Error loading recipe:', error);
      }
    }
    setLoading(false);
  }, [searchParams]);

  const toggleIngredient = (id: string) => {
    setIngredients(prev => prev.map(item => 
      item.id === id ? { ...item, owned: !item.owned } : item
    ));
  };

  if (loading) {
    return (
      <div className="bg-[#f9f9f9] text-[#1a1c1c] min-h-screen antialiased flex items-center justify-center">
        <span className="material-symbols-outlined text-4xl text-[#0d631b] animate-spin">sync</span>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="bg-[#f9f9f9] text-[#1a1c1c] min-h-screen antialiased flex items-center justify-center">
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
              <span className="material-symbols-outlined text-[#0d631b]" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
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
                <span className="text-base font-medium">0.3kWh</span>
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
                        <div>
                          <span className="text-base">{ingredient.name}</span>
                          <span className="text-xs text-[#707a6c] ml-2">{ingredient.amount}</span>
                        </div>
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
                  {(recipe.instructions || []).map((text, index) => (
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
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}