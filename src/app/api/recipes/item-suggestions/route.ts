import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

interface Ingredient {
  id: string;
  name: string;
  amount: string;
}

interface AIRecipeResponse {
  title?: string;
  categoryTags?: string[];
  carbonSaved?: string;
  time?: string;
  difficulty?: string;
  ingredients?: Ingredient[];
  instructions?: string[];
}

interface RecipeSuggestion {
  id: string;
  title: string;
  categoryTags: string[];
  image: string;
  carbonSaved: string;
  time: string;
  difficulty: string;
  ingredientUsed: string;
  ingredients: Ingredient[];
  instructions: string[];
}

const RECIPE_TEMPLATES = [
  { title: "Quick Stir Fry", categoryTags: ["Quick", "Easy"], time: "15 mins", difficulty: "Easy" },
  { title: "Simple Pasta", categoryTags: ["Quick", "Italian"], time: "12 mins", difficulty: "Easy" },
  { title: "Fresh Salad", categoryTags: ["Healthy", "Quick"], time: "5 mins", difficulty: "Easy" },
  { title: "One-Pan Meal", categoryTags: ["Easy", "Quick"], time: "20 mins", difficulty: "Easy" },
  { title: "Simple Soup", categoryTags: ["Comfort", "Easy"], time: "25 mins", difficulty: "Easy" },
  { title: "Roasted Dish", categoryTags: ["Oven", "Easy"], time: "30 mins", difficulty: "Easy" },
  { title: "Pan-Seared Special", categoryTags: ["Quick", "Gourmet"], time: "18 mins", difficulty: "Medium" },
  { title: "Slow Cooker Recipe", categoryTags: ["Easy", "Set It & Forget It"], time: "4 hours", difficulty: "Easy" },
  { title: "Sheet Pan Dinner", categoryTags: ["Easy", "One Pan"], time: "35 mins", difficulty: "Easy" },
  { title: "Creamy Casserole", categoryTags: ["Comfort", "Easy"], time: "45 mins", difficulty: "Easy" },
];

const TAG_CATEGORIES = {
  protein: ["High Protein", "Healthy", "Nutritious"],
  dairy: ["Creamy", "Rich", "Comfort"],
  vegetable: ["Healthy", "Light", "Fresh"],
  grain: ["Hearty", "Filling", "Energy"],
};

function generateAIStyleContent(ingredient: string): { ingredients: Ingredient[]; instructions: string[] } {
  const lower = ingredient.toLowerCase();
  
  const baseIngredients: Ingredient[] = [
    { id: "ing-1", name: ingredient, amount: "2 cups" },
  ];
  
  const baseInstructions = [
    `Prepare ${ingredient} by washing and cutting into bite-sized pieces.`,
    `Heat a pan or wok over medium-high heat with 1-2 tbsp oil.`,
  ];
  
  if (["chicken", "beef", "pork", "tofu", "fish", "shrimp", "eggs"].some(p => lower.includes(p))) {
    baseIngredients.push(
      { id: "ing-2", name: "Garlic", amount: "2 cloves, minced" },
      { id: "ing-3", name: "Onion", amount: "1/2 cup, sliced" },
      { id: "ing-4", name: "Bell peppers", amount: "1 cup, sliced" },
      { id: "ing-5", name: "Soy sauce", amount: "2 tbsp" },
      { id: "ing-6", name: "Ginger", amount: "1 tsp, grated" }
    );
    baseInstructions.push(
      "Add minced garlic and ginger, sauté for 30 seconds until fragrant.",
      `Add ${ingredient} and cook until nearly done, about 5-6 minutes.`,
      "Add vegetables and stir-fry until tender-crisp, 3-4 minutes.",
      "Season with soy sauce and toss to combine.",
      "Serve hot with rice or noodles."
    );
  } else if (["milk", "cream", "yogurt", "cheese"].some(d => lower.includes(d))) {
    baseIngredients.push(
      { id: "ing-2", name: "Flour", amount: "2 tbsp" },
      { id: "ing-3", name: "Butter", amount: "2 tbsp" },
      { id: "ing-4", name: "Salt", amount: "to taste" },
      { id: "ing-5", name: "Pepper", amount: "to taste" }
    );
    baseInstructions.push(
      "Create a smooth mixture with flour and cold water.",
      `Add ${ingredient} gradually while whisking to prevent lumps.`,
      "Cook over medium heat, stirring constantly until thickened.",
      "Season with salt and pepper to taste.",
      "Serve warm or chilled."
    );
  } else if (["spinach", "tomatoes", "carrots", "broccoli", "cauliflower", "zucchini", "mushrooms"].some(v => lower.includes(v))) {
    baseIngredients.push(
      { id: "ing-2", name: "Olive oil", amount: "2 tbsp" },
      { id: "ing-3", name: "Garlic", amount: "2 cloves, minced" },
      { id: "ing-4", name: "Lemon juice", amount: "1 tbsp" },
      { id: "ing-5", name: "Salt", amount: "to taste" }
    );
    baseInstructions.push(
      "Heat olive oil in a large pan over medium heat.",
      "Add garlic and sauté until golden, about 1 minute.",
      `Add ${ingredient} and cook, stirring frequently, for 4-5 minutes.`,
      "Season with salt and drizzle with lemon juice.",
      "Toss well and serve immediately."
    );
  } else if (["rice", "pasta", "quinoa", "oats"].some(g => lower.includes(g))) {
    baseIngredients.push(
      { id: "ing-2", name: "Water or broth", amount: "2 cups" },
      { id: "ing-3", name: "Onion", amount: "1/2, diced" },
      { id: "ing-4", name: "Oil", amount: "1 tbsp" },
      { id: "ing-5", name: "Salt", amount: "to taste" }
    );
    baseInstructions.push(
      "Rinse the grain under cold water.",
      "Heat oil in a pot and sauté onion until translucent.",
      `Add ${ingredient} and toast for 1-2 minutes.`,
      "Add water/broth, bring to boil, then simmer covered.",
      "Cook until liquid is absorbed and grain is tender."
    );
  } else {
    baseIngredients.push(
      { id: "ing-2", name: "Olive oil", amount: "2 tbsp" },
      { id: "ing-3", name: "Salt", amount: "to taste" },
      { id: "ing-4", name: "Pepper", amount: "to taste" },
      { id: "ing-5", name: "Herbs", amount: "1 tsp" }
    );
    baseInstructions.push(
      "Preheat oven to 400°F (200°C).",
      `Toss ${ingredient} with olive oil, salt, and pepper.`,
      "Spread on a baking sheet and roast for 20-25 minutes.",
      "Sprinkle with fresh herbs before serving.",
      "Enjoy as a healthy side dish."
    );
  }
  
  return { ingredients: baseIngredients, instructions: baseInstructions };
}

function generateLocalRecipes(ingredient: string): RecipeSuggestion[] {
  const lower = ingredient.toLowerCase();
  const tags: string[] = ["Quick", "Easy"];
  
  if (["chicken", "beef", "fish", "tofu", "eggs"].some(p => lower.includes(p))) {
    tags.push(...TAG_CATEGORIES.protein);
  } else if (["milk", "cheese", "yogurt", "butter"].some(d => lower.includes(d))) {
    tags.push(...TAG_CATEGORIES.dairy);
  } else if (["spinach", "tomatoes", "carrots", "lettuce"].some(v => lower.includes(v))) {
    tags.push(...TAG_CATEGORIES.vegetable);
  } else if (["rice", "pasta", "bread", "oats"].some(g => lower.includes(g))) {
    tags.push(...TAG_CATEGORIES.grain);
  }

  const imageSeed = encodeURIComponent(ingredient).replace(/%/g, '');
  const { ingredients: baseIngredients, instructions: baseInstructions } = generateAIStyleContent(ingredient);
  
  // Create recipe name variations based on ingredient type
  const getRecipeName = (template: typeof RECIPE_TEMPLATES[0], ing: string): string => {
    const variations = [
      `${template.title} with ${ing}`,
      `${ing} ${template.title}`,
      `Savory ${ing} ${template.title}`,
      `${template.title}: ${ing} Style`,
      `${ing}-Inspired ${template.title}`,
    ];
    return variations[Math.floor(Math.random() * variations.length)];
  };
  
  return RECIPE_TEMPLATES.map((template, i) => ({
    id: `recipe-${Date.now()}-${i}`,
    title: getRecipeName(template, ingredient),
    categoryTags: [...new Set([...template.categoryTags, ...tags])],
    image: `https://picsum.photos/seed/${imageSeed}-${i}/300/200`,
    carbonSaved: `${(0.1 + Math.random() * 0.5).toFixed(1)}kg CO2 Saved`,
    time: template.time,
    difficulty: template.difficulty,
    ingredientUsed: ingredient,
    ingredients: baseIngredients.map((ing, idx) => ({
      ...ing,
      id: `ing-${Date.now()}-${i}-${idx}`,
    })),
    instructions: baseInstructions,
  }));
}

/**
 * Attempts to fix common JSON issues from AI responses
 * - Removes trailing commas before ] or }
 * - Extracts JSON from markdown code blocks
 * - Handles unclosed brackets/escapes
 * - Closes unclosed brackets for truncated responses
 * - Handles truncated/unclosed strings
 */
function sanitizeJsonString(jsonStr: string): string {
  let str = jsonStr.trim();

  // Remove markdown code block markers
  str = str.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '');
  str = str.replace(/```\s*/gi, '');

  // Find the outermost JSON array or object
  const arrayMatch = str.match(/\[[\s\S]*/);
  const objectMatch = str.match(/\{[\s\S]*/);

  if (arrayMatch) {
    str = arrayMatch[0];
  } else if (objectMatch) {
    str = objectMatch[0];
  }

  // Remove trailing commas before ] or }
  str = str.replace(/,\s*([}\]])/g, '$1');

  // Fix unescaped newlines in strings (common AI issue)
  str = str.replace(/([^"])\n([^"]*?"[^"]*")/g, '$1\\n$2');

  // Handle truncated strings - find unclosed strings and handle them
  let inString = false;
  let escape = false;
  
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    
    if (escape) {
      escape = false;
      continue;
    }
    
    if (char === '\\') {
      escape = true;
      continue;
    }
    
    if (char === '"') {
      inString = !inString;
    }
  }
  
  // If we're still inside a string, the JSON is truncated
  if (inString) {
    // Find patterns that indicate a complete recipe object
    const patterns = ['}}],', '}]}"', '}}}'];
    let found = false;
    for (const pattern of patterns) {
      const idx = str.lastIndexOf(pattern);
      if (idx > 0) {
        str = str.substring(0, idx + pattern.length - 1);
        found = true;
        break;
      }
    }
    if (!found) {
      // Fallback: truncate at last complete }
      const lastCompleteObj = str.lastIndexOf('}');
      if (lastCompleteObj > 0) {
        str = str.substring(0, lastCompleteObj + 1);
      }
    }
  }

  // Count brackets/braces using depth tracking
  let depth = 0;
  inString = false;
  escape = false;
  
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    
    if (escape) {
      escape = false;
      continue;
    }
    
    if (char === '\\') {
      escape = true;
      continue;
    }
    
    if (char === '"' && !escape) {
      inString = !inString;
      continue;
    }
    
    if (!inString) {
      if (char === '[' || char === '{') {
        depth++;
      } else if (char === ']') {
        depth--;
      } else if (char === '}') {
        depth--;
      }
    }
  }
  
  // Close remaining open brackets/braces
  while (depth < 0) {
    str += ']';
    depth++;
  }
  while (depth > 0) {
    str += (depth % 2 === 1 ? ']' : '}');
    depth--;
  }

  return str;
}

/**
 * Attempts to parse JSON with multiple recovery strategies
 */
function tryParseJson(jsonStr: string): any | null {
  try {
    return JSON.parse(jsonStr);
  } catch (e) {
    // Try sanitization
    try {
      return JSON.parse(sanitizeJsonString(jsonStr));
    } catch (e2) {
      return null;
    }
  }
}

/**
 * Extracts and tries to parse JSON from AI response content
 * Uses multiple strategies to find valid JSON arrays
 */
function extractJsonArray(content: string): any[] | null {
  // Strategy 1: Find complete JSON array with balanced brackets
  let depth = 0;
  let startIdx = -1;
  
  for (let i = 0; i < content.length; i++) {
    if (content[i] === '[') {
      if (depth === 0) startIdx = i;
      depth++;
    } else if (content[i] === ']') {
      depth--;
      if (depth === 0 && startIdx !== -1) {
        const candidate = content.substring(startIdx, i + 1);
        const parsed = tryParseJson(candidate);
        if (parsed && Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    }
  }
  
  // Strategy 2: Try regex match and sanitization (handles truncation better)
  const jsonMatch = content.match(/\[[\s\S]*?\]/);
  if (jsonMatch) {
    const parsed = tryParseJson(jsonMatch[0]);
    if (parsed && Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  }
  
  // Strategy 3: Handle truncated JSON (no closing bracket found)
  // Find opening bracket and try to parse with sanitization
  const openIdx = content.indexOf('[');
  if (openIdx !== -1) {
    const truncatedContent = content.substring(openIdx);
    const sanitized = sanitizeJsonString(truncatedContent);
    const parsed = tryParseJson(sanitized);
    if (parsed && Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  }
  
  // Strategy 4: Try to find individual JSON objects and create array
  try {
    // Find all complete objects
    const objects: any[] = [];
    const objPattern = /\{[^{}]*\}/g;
    let match;
    while ((match = objPattern.exec(content)) !== null) {
      const obj = tryParseJson(match[0]);
      if (obj && typeof obj === 'object') {
        objects.push(obj);
      }
    }
    if (objects.length > 0) {
      return objects;
    }
  } catch (e) {
    // ignore
  }
  
  return null;
}

async function generateRecipesWithAI(ingredient: string): Promise<RecipeSuggestion[]> {
  const openrouterApiKey = process.env.OPENROUTER_API_KEY;
  const geminiApiKey = process.env.GOOGLE_API_KEY;
  const apiKey = process.env.OPENAI_API_KEY;
  const hfApiKey = process.env.HF_API_KEY;

  const logPrefix = `[AI:${ingredient}]`;

  // Try OpenRouter first (free tier: 200 req/day, 20 req/min)
  if (openrouterApiKey) {
    try {
      console.log(`${logPrefix} Trying OpenRouter API...`);
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openrouterApiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://pantrypal.app",
          "X-Title": "PantryPal Recipe Generator",
        },
body: JSON.stringify({
           model: "meta-llama/llama-3.1-70b-instruct",
           messages: [{
             role: "user",
             content: `Create 3 creative recipes using ${ingredient}. Return ONLY a valid JSON array (no extra text):

[{"title":"Recipe Name","categoryTags":["Quick","Easy"],"time":"15 mins","difficulty":"Easy","carbonSaved":"0.3kg CO2 Saved","ingredients":[{"id":"1","name":"${ingredient}","amount":"1 cup"}],"instructions":["Step 1","Step 2"]}]`
           }],
           max_tokens: 800,
           temperature: 0.7,
         }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;
        if (content) {
          const recipes = extractJsonArray(content);
          if (recipes) {
            console.log(`${logPrefix} OpenRouter success, got ${recipes.length} recipes`);
            return recipes.map((r: AIRecipeResponse, i: number) => ({
              id: `ai-recipe-${Date.now()}-${i}`,
              title: r.title || `${ingredient} Recipe`,
              categoryTags: r.categoryTags || ["Quick", "Easy"],
              image: `https://picsum.photos/seed/${encodeURIComponent(r.title || ingredient)}-${i}/300/200`,
              carbonSaved: r.carbonSaved || "0.3kg CO2 Saved",
              time: r.time || "15 mins",
              difficulty: r.difficulty || "Easy",
              ingredientUsed: ingredient,
              ingredients: r.ingredients || [{ id: "1", name: ingredient, amount: "1 cup" }],
              instructions: r.instructions || ["Combine ingredients and cook."],
            }));
          }
          // Log full content for debugging (truncated for readability)
          console.log(`${logPrefix} OpenRouter JSON parse failed`);
          console.log(`${logPrefix} Content length: ${content.length}, starts with: ${content.substring(0, 100)}`);
          console.log(`${logPrefix} Content ends with: ${content.substring(Math.max(0, content.length - 200))}`);
        }
      } else {
        const errText = await response.text();
        console.log(`${logPrefix} OpenRouter failed:`, response.status, errText?.substring(0, 300));
      }
    } catch (e) {
      console.log(`${logPrefix} OpenRouter error:`, e instanceof Error ? e.message : String(e));
    }
  }

  // Try Gemini as backup
  if (geminiApiKey) {
    try {
      console.log(`${logPrefix} Trying Gemini API...`);
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `Create 3 creative recipes using ${ingredient}. Return only a valid JSON array format:

[{"title":"Recipe Name","categoryTags":["tag1","tag2"],"time":"15 mins","difficulty":"Easy","carbonSaved":"0.3kg CO2 Saved","ingredients":[{"id":"1","name":"Ingredient","amount":"1 cup"}],"instructions":["Step 1","Step 2"]}]`
              }]
            }],
            generationConfig: {
              maxOutputTokens: 800,
              temperature: 0.8
            }
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (content) {
          const recipes = extractJsonArray(content);
          if (recipes) {
            console.log(`${logPrefix} Gemini success, got ${recipes.length} recipes`);
            return recipes.map((r: AIRecipeResponse, i: number) => ({
              id: `ai-recipe-${Date.now()}-${i}`,
              title: r.title || `${ingredient} Recipe`,
              categoryTags: r.categoryTags || ["Quick", "Easy"],
              image: `https://picsum.photos/seed/${encodeURIComponent(r.title || ingredient)}-${i}/300/200`,
              carbonSaved: r.carbonSaved || "0.3kg CO2 Saved",
              time: r.time || "15 mins",
              difficulty: r.difficulty || "Easy",
              ingredientUsed: ingredient,
              ingredients: r.ingredients || [{ id: "1", name: ingredient, amount: "1 cup" }],
              instructions: r.instructions || ["Combine ingredients and cook."],
            }));
          }
          console.log(`${logPrefix} Gemini JSON parse failed, raw (first 300):`, content.substring(0, 300));
        }
      } else {
        const errText = await response.text();
        console.log(`${logPrefix} Gemini failed:`, response.status, errText?.substring(0, 300));
      }
    } catch (e) {
      console.log(`${logPrefix} Gemini error:`, e instanceof Error ? e.message : String(e));
    }
  }

  // Try OpenAI as backup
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
          messages: [{ 
            role: "user", 
            content: `Create 3 creative recipes using ${ingredient}. Return ONLY a valid JSON array (no extra text):

[{"title":"Recipe Name","categoryTags":["Quick","Easy"],"time":"15 mins","difficulty":"Easy","carbonSaved":"0.3kg CO2 Saved","ingredients":[{"id":"1","name":"${ingredient}","amount":"1 cup"}],"instructions":["Step 1","Step 2"]}]`
          }],
          max_tokens: 800,
          temperature: 0.7,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;
        if (content) {
          const recipes = extractJsonArray(content);
          if (recipes) {
            console.log(`${logPrefix} OpenAI success, got ${recipes.length} recipes`);
            return recipes.map((r: AIRecipeResponse, i: number) => ({
              id: `ai-recipe-${Date.now()}-${i}`,
              title: r.title || `${ingredient} Recipe`,
              categoryTags: r.categoryTags || ["Quick", "Easy"],
              image: `https://picsum.photos/seed/${encodeURIComponent(r.title || ingredient)}-${i}/300/200`,
              carbonSaved: r.carbonSaved || "0.3kg CO2 Saved",
              time: r.time || "15 mins",
              difficulty: r.difficulty || "Easy",
              ingredientUsed: ingredient,
              ingredients: r.ingredients || [{ id: "1", name: ingredient, amount: "1 cup" }],
              instructions: r.instructions || ["Combine ingredients and cook."],
            }));
          }
          console.log(`${logPrefix} OpenAI JSON parse failed, raw (first 300):`, content.substring(0, 300));
        }
      } else {
        const errText = await response.text();
        console.log(`${logPrefix} OpenAI failed:`, response.status, errText?.substring(0, 300));
      }
    } catch (e) {
      console.log(`${logPrefix} OpenAI error:`, e instanceof Error ? e.message : String(e));
    }
  }

  // Try Hugging Face as third option
  if (hfApiKey) {
    try {
      console.log(`${logPrefix} Trying Hugging Face API...`);
      const hfResponse = await fetch("https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${hfApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: `<s>[INST] Create 3 creative recipes using ${ingredient}. Return ONLY a valid JSON array:

[{"title":"Recipe Name","categoryTags":["Quick","Easy"],"time":"15 mins","difficulty":"Easy","carbonSaved":"0.3kg CO2 Saved","ingredients":[{"id":"1","name":"${ingredient}","amount":"1 cup"}],"instructions":["Step 1","Step 2"]}] [/INST]</s>`,
          parameters: { max_new_tokens: 800, temperature: 0.7, return_full_text: false },
        }),
      });

      if (hfResponse.ok) {
        const hfData = await hfResponse.json();
        const hfText = hfData[0]?.generated_text || hfData?.generated_text || "";
        const hfRecipes = extractJsonArray(hfText);
        if (hfRecipes) {
          console.log(`${logPrefix} HF success, got ${hfRecipes.length} recipes`);
          return hfRecipes.map((r: AIRecipeResponse, i: number) => ({
            id: `ai-recipe-${Date.now()}-${i}`,
            title: r.title || `${ingredient} Recipe`,
            categoryTags: r.categoryTags || ["Quick", "Easy"],
            image: `https://picsum.photos/seed/${encodeURIComponent(r.title || ingredient)}-${i}/300/200`,
            carbonSaved: r.carbonSaved || "0.3kg CO2 Saved",
            time: r.time || "15 mins",
            difficulty: r.difficulty || "Easy",
            ingredientUsed: ingredient,
            ingredients: r.ingredients || [{ id: "1", name: ingredient, amount: "1 cup" }],
            instructions: r.instructions || ["Combine ingredients and cook."],
          }));
        }
        console.log(`${logPrefix} HF JSON parse failed, raw (first 300):`, hfText.substring(0, 300));
      } else {
        const hfErr = await hfResponse.text();
        console.log(`${logPrefix} HF failed:`, hfResponse.status, hfErr?.substring(0, 300));
      }
    } catch (e) {
      console.log(`${logPrefix} HF error:`, e instanceof Error ? e.message : String(e));
    }
  }

  // All AI failed, use enhanced local fallback
  console.log(`${logPrefix} All AI failed, using enhanced local fallback`);
  return generateLocalRecipes(ingredient);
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

    const ingredientName = item.name;
    const recipes = await generateRecipesWithAI(ingredientName);
    
    console.log("[AI] Final recipe count:", recipes.length, "for ingredient:", ingredientName);
    return NextResponse.json(recipes);
  } catch (error) {
    console.error("[AI] Error in GET handler:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}