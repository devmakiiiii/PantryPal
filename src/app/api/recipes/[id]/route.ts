import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

const RECIPE_DATA: Record<string, {
  title: string;
  image: string;
  carbonSaved: string;
  time: string;
  difficulty: string;
  energy: string;
  ingredients: { name: string; quantity: string }[];
  instructions: string[];
}> = {
  'smoothie': {
    title: 'Creamy Spinach Smoothie',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCAfMoIFYzHfAHiPci3_wvFzzwQVRXnz2e9EWJZhAcy-R-qdT1sO2o63Wuhs1hxo724KO-kHzy6MBPKOfNzCXtfHx-vkBZ-6z-2Ir8C91Cu7e8zTqDV0_b3DOJwTF5B9AZBXwnXsVwXrpOfcVNuHC1NtuqAODSOZeg4PBusfUZH1yCNb7g4MKvCEXDXBv8kKNmV6YfYgttks-3cdIOkkfRkwb54nrxoKDFX0sWYI--xkRHwUyRGLcGJnA36kIcaeJj-EoHWu42gRt8',
    carbonSaved: '0.4kg CO2 Saved',
    time: '5 mins',
    difficulty: 'Easy',
    energy: '210 kcal',
    ingredients: [
      { name: 'Spinach', quantity: '2 cups' },
      { name: 'Almond Milk', quantity: '1 cup' },
      { name: 'Frozen Banana', quantity: '1' },
      { name: 'Chia Seeds', quantity: '1 tbsp' },
      { name: 'Honey', quantity: '1 tsp' },
    ],
    instructions: [
      'Add the frozen banana, spinach, and almond milk into your high-speed blender base.',
      'Toss in the chia seeds and honey. If you prefer a thicker texture, add a handful of ice cubes.',
      'Blend on high for 45-60 seconds until the mixture is completely smooth and vibrant green.',
      'Pour into a glass and serve immediately. Top with extra chia seeds for an added crunch!',
    ],
  },
  'overnight-oats': {
    title: 'Almond Milk Overnight Oats',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBtjt7oN8w7yj1dZIEUMLbqecz57KIoibYBJkkRmoCvjtzluOIfXy9OBf7xfm5VoTNlv2kcQkBH4YnesioNRxlFpsdAZCsgdtPDkvZAm6KRJDGZ8G3FKOV--acI38iuo8lDAwz0Z6Mtl_GO0CSgwCC31o8F8lhBZciAdXpMno4HvLy1pwCkh0QlQTrw9J_OWbX0u417vZjio-TQGKO80oj68M16vEk5F0-r65GT35ZaKAO_1YlxTI_VzU3DbOchOCeaj0VLeQ5wntI',
    carbonSaved: '0.2kg CO2 Saved',
    time: '10 mins + Prep',
    difficulty: 'Beginner',
    energy: '320 kcal',
    ingredients: [
      { name: 'Rolled Oats', quantity: '1/2 cup' },
      { name: 'Almond Milk', quantity: '1 cup' },
      { name: 'Chia Seeds', quantity: '1 tbsp' },
      { name: 'Honey', quantity: '1 tsp' },
      { name: 'Berries', quantity: '1/4 cup' },
    ],
    instructions: [
      'Combine oats, chia seeds, and almond milk in a jar.',
      'Add honey and stir well.',
      'Cover and refrigerate overnight.',
      'Top with berries before serving.',
    ],
  },
  'stir-fry': {
    title: 'Quick Stir Fry',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCxDO3Ju8KGflJ_25YVH8c_G01VJMidzWrouJMn_Rda2ffumEL4jYSPQOKaKCvUbvpY_Oz7FpOalEWaN_R7afI8uEKMHumrWOvBRnqyNFpO5uiQXzorVDvL39fPXdSdT4p9IRISKGHw1jGaZ-f96fL8os7TWdmugPCO5y0Jk0ZMdi3RCjjuKKI7Xi2C-fzJ0UYOrQwk9zPHFFbpcxagQyRTAPT59pyhSOz9HxUFY8h9oIGJwqSMPwz-JDxcGORHdV_9EREsLHebOj4',
    carbonSaved: '0.5kg CO2 Saved',
    time: '12 mins',
    difficulty: 'Easy',
    energy: '410 kcal',
    ingredients: [
      { name: 'Chicken', quantity: '1 cup' },
      { name: 'Broccoli', quantity: '1 cup' },
      { name: 'Bell Peppers', quantity: '1/2 cup' },
      { name: 'Soy Sauce', quantity: '2 tbsp' },
      { name: 'Garlic', quantity: '2 cloves' },
    ],
    instructions: [
      'Heat oil in a large pan over medium-high heat.',
      'Add garlic and stir for 30 seconds.',
      'Add chicken and cook until browned.',
      'Add vegetables and stir-fry for 5-7 minutes.',
      'Pour in soy sauce and toss to combine.',
    ],
  },
};

// Helper function to generate ingredients and instructions based on ingredient type
function generateRecipeContent(ingredient: string): {
  ingredients: { id: number; name: string; owned: boolean }[];
  instructions: string[];
} {
  const lower = ingredient.toLowerCase();
  
  const baseIngredients = [
    { id: 1, name: `2 cups ${ingredient}`, owned: false },
  ];
  
  let instructions: string[];
  
  if (["chicken", "beef", "pork", "tofu", "fish", "shrimp", "eggs"].some(p => lower.includes(p))) {
    baseIngredients.push(
      { id: 2, name: '2 cloves Garlic, minced', owned: false },
      { id: 3, name: '1/2 cup Onion, sliced', owned: false },
      { id: 4, name: '1 cup Bell peppers, sliced', owned: false },
      { id: 5, name: '2 tbsp Soy sauce', owned: false },
    );
    instructions = [
      `Prepare ${ingredient} by washing and cutting into bite-sized pieces.`,
      'Heat oil in a large pan over medium-high heat.',
      'Add minced garlic and stir for 30 seconds until fragrant.',
      `Add ${ingredient} and cook until nearly done, about 5-6 minutes.`,
      'Add vegetables and stir-fry until tender-crisp, 3-4 minutes.',
      'Season with soy sauce and toss to combine.',
      'Serve hot with rice or noodles.',
    ];
  } else if (["milk", "cream", "yogurt", "cheese"].some(d => lower.includes(d))) {
    baseIngredients.push(
      { id: 2, name: '2 tbsp Flour', owned: false },
      { id: 3, name: '2 tbsp Butter', owned: false },
      { id: 4, name: 'Salt to taste', owned: false },
    );
    instructions = [
      `Prepare ${ingredient} by measuring out the required amount.`,
      'Create a smooth mixture with flour and cold water.',
      `Add ${ingredient} gradually while whisking to prevent lumps.`,
      'Cook over medium heat, stirring constantly until thickened.',
      'Season with salt and pepper to taste.',
      'Serve warm or chilled.',
    ];
  } else if (["spinach", "tomatoes", "carrots", "broccoli", "cauliflower", "zucchini", "mushrooms"].some(v => lower.includes(v))) {
    baseIngredients.push(
      { id: 2, name: '2 tbsp Olive oil', owned: false },
      { id: 3, name: '2 cloves Garlic, minced', owned: false },
      { id: 4, name: '1 tbsp Lemon juice', owned: false },
      { id: 5, name: 'Salt to taste', owned: false },
    );
    instructions = [
      `Prepare ${ingredient} by washing and cutting into bite-sized pieces.`,
      'Heat olive oil in a large pan over medium heat.',
      'Add garlic and sauté until golden, about 1 minute.',
      `Add ${ingredient} and cook, stirring frequently, for 4-5 minutes.`,
      'Season with salt and drizzle with lemon juice.',
      'Toss well and serve immediately.',
    ];
  } else if (["rice", "pasta", "quinoa", "oats"].some(g => lower.includes(g))) {
    baseIngredients.push(
      { id: 2, name: '2 cups Water or broth', owned: false },
      { id: 3, name: '1/2 Onion, diced', owned: false },
      { id: 4, name: '1 tbsp Oil', owned: false },
      { id: 5, name: 'Salt to taste', owned: false },
    );
    instructions = [
      `Rinse ${ingredient} under cold water.`,
      'Heat oil in a pot and sauté onion until translucent.',
      `Add ${ingredient} and toast for 1-2 minutes.`,
      'Add water/broth, bring to boil, then simmer covered.',
      'Cook until liquid is absorbed and grain is tender.',
    ];
  } else {
    baseIngredients.push(
      { id: 2, name: '2 tbsp Olive oil', owned: false },
      { id: 3, name: 'Salt to taste', owned: false },
      { id: 4, name: 'Pepper to taste', owned: false },
      { id: 5, name: '1 tsp Herbs', owned: false },
    );
    instructions = [
      `Preheat oven to 400°F (200°C).`,
      `Toss ${ingredient} with olive oil, salt, and pepper.`,
      'Spread on a baking sheet and roast for 20-25 minutes.',
      'Sprinkle with fresh herbs before serving.',
      'Enjoy as a healthy side dish.',
    ];
  }
  
  return { ingredients: baseIngredients, instructions };
}

// RECIPE_TEMPLATES for generating titles
const RECIPE_TEMPLATES = [
  { title: "Quick Stir Fry", time: "15 mins", difficulty: "Easy", energy: "400 kcal" },
  { title: "Simple Pasta", time: "12 mins", difficulty: "Easy", energy: "380 kcal" },
  { title: "Fresh Salad", time: "5 mins", difficulty: "Easy", energy: "150 kcal" },
  { title: "One-Pan Meal", time: "20 mins", difficulty: "Easy", energy: "450 kcal" },
  { title: "Simple Soup", time: "25 mins", difficulty: "Easy", energy: "200 kcal" },
  { title: "Roasted Dish", time: "30 mins", difficulty: "Easy", energy: "350 kcal" },
];

function getRecipeName(template: typeof RECIPE_TEMPLATES[0], ingredient: string): string {
  const variations = [
    `${template.title} with ${ingredient}`,
    `${ingredient} ${template.title}`,
    `Savory ${ingredient} ${template.title}`,
    `${template.title}: ${ingredient} Style`,
    `${ingredient}-Inspired ${template.title}`,
  ];
  return variations[Math.floor(Math.random() * variations.length)];
}

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    
    // First check if it's a hardcoded recipe
    const recipe = RECIPE_DATA[id];
    if (recipe) {
      const items = await db.findItemsByUserId(user.id);
      const ownedIngredientNames = new Set(
        items.map((item) => item.name.toLowerCase())
      );

      const ingredients = recipe.ingredients.map((ing, idx) => ({
        id: idx + 1,
        name: `${ing.quantity} ${ing.name}`,
        owned: ownedIngredientNames.has(ing.name.toLowerCase()),
      }));

      return NextResponse.json({
        title: recipe.title,
        image: recipe.image,
        carbonSaved: recipe.carbonSaved,
        time: recipe.time,
        difficulty: recipe.difficulty,
        energy: recipe.energy,
        ingredients,
        instructions: recipe.instructions,
      });
    }

    // Handle dynamically generated recipes from /api/recipes/possible
    // ID format: recipe-${timestamp}-${index}-${random} or ai-recipe-${timestamp}-${index}
    if (id.startsWith('recipe-') || id.startsWith('ai-recipe-')) {
      // Get user's pantry items to regenerate the recipe
      const items = await db.findItemsByUserId(user.id);
      if (!items || items.length === 0) {
        return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
      }

      // Extract timestamp and index from ID to find the matching recipe
      const parts = id.split('-');
      const timestamp = parts[1];
      const index = parseInt(parts[2]) || 0;

      // Use the first pantry item to regenerate a recipe
      const ingredient = items[0].name;
      
      // Get recipe template based on index
      const template = RECIPE_TEMPLATES[index % RECIPE_TEMPLATES.length];
      const title = getRecipeName(template, ingredient);
      const imageSeed = encodeURIComponent(ingredient).replace(/%/g, '');
      
      // Generate content based on ingredient type
      const { ingredients: genIngredients, instructions } = generateRecipeContent(ingredient);

      // Mark ingredients as owned if they match user's pantry
      const ownedIngredientNames = new Set(
        items.map((item) => item.name.toLowerCase())
      );

      const ingredients = genIngredients.map((ing) => {
        const ingLower = ing.name.toLowerCase();
        const isOwned = ownedIngredientNames.has(ingLower) || 
                        Array.from(ownedIngredientNames).some((owned: string) => ingLower.includes(owned) || owned.includes(ingLower.split(' ').pop() || ''));
        return {
          ...ing,
          owned: isOwned,
        };
      });

      return NextResponse.json({
        title,
        image: `https://picsum.photos/seed/${imageSeed}-${index}/300/200`,
        carbonSaved: `${(0.1 + Math.random() * 0.5).toFixed(1)}kg CO2 Saved`,
        time: template.time,
        difficulty: template.difficulty,
        energy: template.energy,
        ingredients,
        instructions,
      });
    }

    return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}