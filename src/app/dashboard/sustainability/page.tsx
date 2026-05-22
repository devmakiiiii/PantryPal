"use client";

import React, { useState, useEffect, Suspense } from 'react';
import type { PantryItem } from '@/types';
import { useSearchParams } from 'next/navigation';

interface SustainabilityProduct {
  name: string;
  co2PerServing: number;
  waterLiters: number;
  description: string;
}

interface SustainabilityResponse {
  originalProduct?: SustainabilityProduct;
  substituteProduct?: SustainabilityProduct;
  co2Saved?: string;
  waterConserved?: string;
}

function calculateExpiryDays(expiryDate: string): number {
  const today = new Date();
  const expiry = new Date(expiryDate);
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export default function SustainabilityScorecard() {
  return (
    <Suspense fallback={
      <div className="bg-[#f9f9f9] text-[#1a1c1c] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <span className="material-symbols-outlined animate-spin text-4xl text-[#0d631b]">sync</span>
          <p className="mt-4 text-[#40493d]">Loading...</p>
        </div>
      </div>
    }>
      <SustainabilityContent />
    </Suspense>
  );
}

function SustainabilityContent() {
  const searchParams = useSearchParams();
  const itemId = searchParams.get('itemId');

  const [data, setData] = useState<SustainabilityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<PantryItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(itemId);
  const [showInventoryList, setShowInventoryList] = useState(!itemId);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`/api/items`);
        if (!response.ok) throw new Error('Failed to fetch items');
        const itemsData: PantryItem[] = await response.json();
        setItems(itemsData);
        
        const targetItem = itemId ? itemsData.find(i => i.id === itemId) : itemsData[0];
        
        if (!targetItem) {
          setError('No item found');
          setLoading(false);
          return;
        }

        const sustResponse = await fetch(`/api/sustainability?itemId=${targetItem.id}`);
        if (sustResponse.ok) {
          const sustData = await sustResponse.json();
          
          const expiringCount = itemsData.filter(
            (item) => calculateExpiryDays(item.expiryDate) <= 3
          ).length;
          
          const co2Saved = (expiringCount * 1.5).toFixed(1) + ' kg';
          const waterConserved = (expiringCount * 320).toLocaleString() + ' Gal';
          
          setData({
            ...sustData,
            co2Saved,
            waterConserved,
          });
          setSelectedItemId(targetItem.id);
          setShowInventoryList(false);
        } else {
          throw new Error('Failed to fetch sustainability data');
        }
      } catch (err) {
        console.error('Error:', err);
        setError('Failed to load sustainability data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [itemId]);

  const handleSelectItem = async (newItemId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/sustainability?itemId=${newItemId}`);
      if (response.ok) {
        const sustData = await response.json();
        const expiringCount = items.filter(
          (item) => calculateExpiryDays(item.expiryDate) <= 3
        ).length;
        
        const co2Saved = (expiringCount * 1.5).toFixed(1) + ' kg';
        const waterConserved = (expiringCount * 320).toLocaleString() + ' Gal';
        
        setData({
          ...sustData,
          co2Saved,
          waterConserved,
        });
        setSelectedItemId(newItemId);
        setShowInventoryList(false);
      }
    } catch (err) {
      setError('Failed to load sustainability data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#f9f9f9] text-[#1a1c1c] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <span className="material-symbols-outlined animate-spin text-4xl text-[#0d631b]">sync</span>
          <p className="mt-4 text-[#40493d]">Loading sustainability data...</p>
        </div>
      </div>
    );
  }

  if (error || !data?.originalProduct || !data?.substituteProduct) {
    return (
      <div className="bg-[#f9f9f9] text-[#1a1c1c] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <span className="material-symbols-outlined text-4xl text-[#ba1a1a]">error</span>
          <p className="mt-4 text-[#40493d]">{error || 'No sustainability data available'}</p>
        </div>
      </div>
    );
  }

  const original = data.originalProduct;
  const substitute = data.substituteProduct;

  // Show inventory list for quick selection
  if (showInventoryList) {
    return (
      <div className="bg-[#f9f9f9] text-[#1a1c1c] min-h-screen">
        <style>{`
          .material-symbols-outlined {
            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
          }
        `}</style>

        <main className="flex-grow p-5 md:p-12 max-w-6xl mx-auto w-full">
          <div className="mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-[#1a1c1c] mb-2">Select an Item to Compare</h2>
            <p className="text-base text-[#40493d]">Choose from your inventory to see environmental impact comparisons.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => {
              const expiryDays = calculateExpiryDays(item.expiryDate);
              const isExpiring = expiryDays <= 3;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectItem(item.id)}
                  className={`bg-white p-6 rounded-xl shadow-[0px_4px_20px_rgba(38,50,56,0.04)] border-2 transition-all text-left hover:shadow-lg ${
                    isExpiring ? 'border-[#FF9800]' : 'border-[#ECEFF1] hover:border-[#0d631b]'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      isExpiring ? 'bg-[#FFF3E0]' : 'bg-[#d9e6da]'
                    }`}>
                      <span className={`material-symbols-outlined ${
                        isExpiring ? 'text-[#FF9800]' : 'text-[#0d631b]'
                      }`}>restaurant_menu</span>
                    </div>
                    <h3 className="font-semibold text-[#1a1c1c]">{item.name}</h3>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="bg-[#eeeeee] text-[#40493d] px-2 py-1 rounded-full text-[10px] font-bold uppercase">
                      {item.category}
                    </span>
                    <span className={`text-xs font-medium ${
                      expiryDays <= 1 ? 'text-[#ba1a1a]' : expiryDays <= 3 ? 'text-[#FF9800]' : 'text-[#0d631b]'
                    }`}>
                      {expiryDays <= 0 ? 'Expired' : expiryDays === 1 ? '1 day left' : `${expiryDays} days left`}
                    </span>
                  </div>
                </button>
              );
            })}
</div>
       </main>
      </div>
   );
}

  return (
    <div className="bg-[#f9f9f9] text-[#1a1c1c] min-h-screen">
      <style>{`
        .material-symbols-outlined {
          font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
      `}</style>

      <main className="flex-grow p-5 md:p-12 max-w-6xl mx-auto w-full mb-16 md:mb-0">
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl md:text-3xl font-bold text-[#1a1c1c]">Sustainability Comparison Scorecard</h2>
            <button
              onClick={() => setShowInventoryList(true)}
              className="text-sm font-semibold text-[#0d631b] hover:underline flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">list</span>
              Change Item
            </button>
          </div>
          <p className="text-base text-[#40493d]">Measure the environmental impact of your dietary choices and find lower-footprint alternatives.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-stretch gap-4 md:gap-10 mb-10">
          <div className="bg-white rounded-xl p-10 shadow-[0px_4px_20px_rgba(38,50,56,0.04)] border border-[#bfcaba]/10 flex flex-col h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-lg bg-[#e2e2e2] flex items-center justify-center p-1">
                <span className="material-symbols-outlined text-2xl text-[#ba1a1a]">restaurant_menu</span>
              </div>
              <div>
                <span className="text-[12px] font-medium tracking-wider text-[#40493d] uppercase">Original</span>
                <h3 className="text-[20px] font-semibold text-[#1a1c1c]">{original.name}</h3>
              </div>
            </div>

            <div className="space-y-10">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-[#1a1c1c]">CO2 Emissions</span>
                  <span className="text-sm text-[#ba1a1a] font-bold">{original.co2PerServing} kg</span>
                </div>
                <div className="w-full h-3 bg-[#e2e2e2] rounded-full overflow-hidden">
                  <div className="bg-[#ba1a1a] h-full rounded-full" style={{ width: `${Math.min(original.co2PerServing * 100, 100)}%` }}></div>
                </div>
                <p className="text-[12px] text-[#40493d] mt-2">Impact per 200ml serving</p>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-[#1a1c1c]">Water Usage</span>
                  <span className="text-sm text-[#ba1a1a] font-bold">{original.waterLiters} Liters</span>
                </div>
                <div className="w-full h-3 bg-[#e2e2e2] rounded-full overflow-hidden">
                  <div className="bg-[#ba1a1a] h-full rounded-full" style={{ width: `${Math.min(original.waterLiters / 2, 100)}%` }}></div>
                </div>
                <p className="text-[12px] text-[#40493d] mt-2">{original.description}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center py-6 md:py-0">
            <div className="w-12 h-12 rounded-full bg-[#2e7d32] flex items-center justify-center text-[#cbffc2] font-bold shadow-lg z-10 select-none">VS</div>
            <div className="hidden md:block w-px h-full bg-[#bfcaba]/30 mt-4"></div>
          </div>

          <div className="bg-white rounded-xl p-10 shadow-[0px_8px_30px_rgba(38,50,56,0.08)] border-2 border-[#a3f69c] flex flex-col h-full relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-[#2e7d32] text-[#cbffc2] px-4 py-1 rounded-bl-lg text-[12px] font-bold tracking-wide uppercase select-none">
              ECO CHOICE
            </div>
            
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-lg bg-[#d9e6da] flex items-center justify-center p-1">
                <span className="material-symbols-outlined text-2xl text-[#0d631b]">eco</span>
              </div>
              <div>
                <span className="text-[12px] font-medium tracking-wider text-[#0d631b] uppercase">Substitute</span>
                <h3 className="text-[20px] font-semibold text-[#1a1c1c]">{substitute.name}</h3>
              </div>
            </div>

            <div className="space-y-10">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-[#1a1c1c]">CO2 Emissions</span>
                  <span className="text-sm text-[#0d631b] font-bold">{substitute.co2PerServing} kg</span>
                </div>
                <div className="w-full h-3 bg-[#e2e2e2] rounded-full overflow-hidden">
                  <div className="bg-[#0d631b] h-full rounded-full" style={{ width: `${Math.min(substitute.co2PerServing * 100, 100)}%` }}></div>
                </div>
                <p className="text-[12px] text-[#40493d] mt-2">{substitute.description}</p>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-[#1a1c1c]">Water Usage</span>
                  <span className="text-sm text-[#0d631b] font-bold">{substitute.waterLiters} Liters</span>
                </div>
                <div className="w-full h-3 bg-[#e2e2e2] rounded-full overflow-hidden">
                  <div className="bg-[#0d631b] h-full rounded-full" style={{ width: `${Math.min(substitute.waterLiters / 2, 100)}%` }}></div>
                </div>
                <p className="text-[12px] text-[#40493d] mt-2">Lower water footprint</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#d9e6da]/30 border border-[#d9e6da] rounded-xl p-10 flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-[#2e7d32] flex items-center justify-center text-[#cbffc2] flex-shrink-0">
              <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>auto_awesome</span>
            </div>
            <div>
              <h4 className="text-[20px] font-semibold text-[#005312]">Net Sustainability Gains</h4>
              <p className="text-sm text-[#3e4a41]">Based on your expiring items preventing waste</p>
            </div>
          </div>
          
          <div className="flex gap-10">
            <div className="text-center">
              <span className="block text-2xl font-bold text-[#0d631b]">{data.co2Saved?.replace(' kg', '') || '-'} kg</span>
              <span className="text-[12px] font-medium text-[#40493d]">CO2 Saved</span>
            </div>
            <div className="text-center">
              <span className="block text-2xl font-bold text-[#0d631b]">{data.waterConserved?.replace(' Gal', '') || '-'}</span>
              <span className="text-[12px] font-medium text-[#40493d]">Water Conserved</span>
            </div>
          </div>
</div>
       </main>
     </div>
   );
}