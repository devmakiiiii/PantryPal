import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

interface SustainabilityProduct {
  name: string;
  co2PerServing: number;
  waterLiters: number;
  description: string;
}

async function generateSustainabilityComparisonAI(
  originalProduct: string,
  substituteName?: string
): Promise<SustainabilityProduct | null> {
  const openrouterApiKey = process.env.OPENROUTER_API_KEY;
  const geminiApiKey = process.env.GOOGLE_API_KEY;
  const apiKey = process.env.OPENAI_API_KEY;

  const logPrefix = `[Sustainability:${originalProduct}]`;

  const prompt = substituteName
    ? `Compare environmental impact of ${originalProduct} vs ${substituteName}. Return ONLY a valid JSON:
{"originalProduct":"${originalProduct}","originalCo2":0.7,"originalWater":74,"substituteProduct":"${substituteName}","substituteCo2":0.4,"substituteWater":10,"co2Reduction":43,"waterReduction":86,"description":"Summary of environmental benefits"}`
    : `Find an eco-friendly substitute for ${originalProduct} and compare environmental impact. Return ONLY a valid JSON:
{"originalProduct":"${originalProduct}","originalCo2":0.7,"originalWater":74,"substituteProduct":"Eco alternative name","substituteCo2":0.4,"substituteWater":10,"co2Reduction":43,"waterReduction":86,"description":"Summary of environmental benefits"}`;

  // Try OpenRouter first
  if (openrouterApiKey) {
    try {
      console.log(`${logPrefix} Trying OpenRouter API...`);
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openrouterApiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://pantrypal.app",
          "X-Title": "PantryPal Sustainability",
        },
        body: JSON.stringify({
          model: "meta-llama/llama-3.1-70b-instruct",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 500,
          temperature: 0.7,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;
        if (content) {
          try {
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0]);
              return {
                name: parsed.substituteProduct,
                co2PerServing: parsed.substituteCo2,
                waterLiters: parsed.substituteWater,
                description: parsed.description || `${parsed.co2Reduction}% lower carbon footprint`,
              };
            }
          } catch {
            console.log(`${logPrefix} JSON parse failed, raw (first 200):`, content.substring(0, 200));
          }
        }
      }
} catch {
       console.log(`${logPrefix} OpenRouter error`);
     }
  }

  // Try Gemini
  if (geminiApiKey && !openrouterApiKey) {
    try {
      console.log(`${logPrefix} Trying Gemini API...`);
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 500, temperature: 0.8 },
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (content) {
          try {
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0]);
              return {
                name: parsed.substituteProduct,
                co2PerServing: parsed.substituteCo2,
                waterLiters: parsed.substituteWater,
                description: parsed.description || `${parsed.co2Reduction}% lower carbon footprint`,
              };
            }
} catch {
             console.log(`${logPrefix} Gemini JSON parse failed (first 200):`, content.substring(0, 200));
           }
        }
      }
} catch {
       console.log(`${logPrefix} Gemini error`);
     }
  }

  // Try OpenAI
  if (apiKey) {
    try {
      console.log(`${logPrefix} Trying OpenAI API...`);
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 500,
          temperature: 0.7,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;
        if (content) {
          try {
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0]);
              return {
                name: parsed.substituteProduct,
                co2PerServing: parsed.substituteCo2,
                waterLiters: parsed.substituteWater,
                description: parsed.description || `${parsed.co2Reduction}% lower carbon footprint`,
              };
            }
} catch {
             console.log(`${logPrefix} OpenAI JSON parse failed (first 200):`, content.substring(0, 200));
           }
        }
      }
} catch {
       console.log(`${logPrefix} OpenAI error`);
     }
  }

  console.log(`${logPrefix} All AI failed, returning null`);
  return null;
}

const SUSTAINABILITY_FALLBACKS: Record<string, SustainabilityProduct> = {
  "almond milk": { name: "Oat Milk", co2PerServing: 0.4, waterLiters: 10, description: "43% lower carbon footprint, 86% less water" },
  "beef": { name: "Chicken", co2PerServing: 2.5, waterLiters: 300, description: "70% lower carbon footprint" },
  "pork": { name: "Tofu", co2PerServing: 1.2, waterLiters: 50, description: "60% lower carbon footprint" },
  "cheese": { name: "Nutritional Yeast", co2PerServing: 0.3, waterLiters: 15, description: "70% lower carbon footprint" },
  "rice": { name: "Quinoa", co2PerServing: 0.5, waterLiters: 20, description: "50% less water usage" },
  "pasta": { name: "Lentil Pasta", co2PerServing: 0.4, waterLiters: 15, description: "40% lower carbon footprint" },
  "milk": { name: "Oat Milk", co2PerServing: 0.4, waterLiters: 10, description: "43% lower carbon footprint" },
  "default": { name: "Plant-Based Alternative", co2PerServing: 0.3, waterLiters: 15, description: "Lower environmental impact" },
};

function getFallbackSubstitute(productName: string): SustainabilityProduct {
  const lower = productName.toLowerCase();
  for (const [key, value] of Object.entries(SUSTAINABILITY_FALLBACKS)) {
    if (lower.includes(key)) return value;
  }
  return SUSTAINABILITY_FALLBACKS.default;
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const itemId = searchParams.get("itemId");

    if (!itemId) {
      return NextResponse.json({ error: "itemId parameter required" }, { status: 400 });
    }

    const item = await db.findItemById(itemId);
    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    if (item.userId !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const aiResult = await generateSustainabilityComparisonAI(item.name);
    
    if (aiResult) {
      return NextResponse.json({
        originalProduct: {
          name: item.name,
          co2PerServing: 0.7,
          waterLiters: 74,
          description: "Original product environmental impact",
        },
        substituteProduct: aiResult,
      });
    }

    const fallback = getFallbackSubstitute(item.name);
    return NextResponse.json({
      originalProduct: {
        name: item.name,
        co2PerServing: 0.7,
        waterLiters: 74,
        description: "Original product environmental impact",
      },
      substituteProduct: fallback,
    });
  } catch (error) {
    console.error("[Sustainability] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}