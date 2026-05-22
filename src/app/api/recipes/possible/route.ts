import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

interface Ingredient {
  id: string;
  name: string;
  amount: string;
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
    id: `recipe-${Date.now()}-${i}-${Math.random().toString(36).slice(2)}`,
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

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const items = await db.findItemsByUserId(user.id);
    
    if (!items || items.length === 0) {
      return NextResponse.json([]);
    }

    const allRecipes: RecipeSuggestion[] = [];
    const seenTitles = new Set<string>();

    for (const item of items) {
      const recipes = generateLocalRecipes(item.name);
      
      for (const recipe of recipes) {
        if (!seenTitles.has(recipe.title)) {
          seenTitles.add(recipe.title);
          allRecipes.push(recipe);
        }
      }
    }

    return NextResponse.json(allRecipes);
  } catch (error) {
    console.error("[Possible Recipes] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}