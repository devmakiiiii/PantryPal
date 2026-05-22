import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

interface RecipeSuggestion {
  id: string;
  title: string;
  categoryTags: string[];
  image: string;
  carbonSaved: string;
  time: string;
  difficulty: string;
}

const RECIPE_TEMPLATES: RecipeSuggestion[] = [
  {
    id: 'smoothie',
    title: 'Green Smoothie',
    categoryTags: ['Use Spinach', 'No Waste'],
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBpDDryxwcTWioFoioczcm_zgAoWwKjXbO3Vphgj6rusm24P2hTYt_vH-lxSPTpKJYvuxzYtzkwDCmJBwi6nF7rvyHgTPI-hewC7S5vqeMRCRIwi6E9Ab3xPHZpXw6Mkt3ZynIE-XjJHhVYAmBvO_KRTU7ev4z1CJGKV8D51Bo0BcLJJpitwCc34UPvxXNNor7BcF1gp3Nazo-Ix9Z8pTBHc41FeehQFVfhTt7aeAHQSQsX_RGGYoAlPKzF02bkT5o34AE-6nPrqMU',
    carbonSaved: '0.4kg CO2 Saved',
    time: '5 mins',
    difficulty: 'Easy',
  },
  {
    id: 'overnight-oats',
    title: 'Overnight Oats',
    categoryTags: ['Use Grains', 'No Waste'],
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBtjt7oN8w7yj1dZIEUMLbqecz57KIoibYBJkkRmoCvjtzluOIfXy9OBf7xfm5VoTNlv2kcQkBH4YnesioNRxlFpsdAZCsgdtPDkvZAm6KRJDGZ8G3FKOV--acI38iuo8lDAwz0Z6Mtl_GO0CSgwCC31o8F8lhBZciAdXpMno4HvLy1pwCkh0QlQTrw9J_OWbX0u417vZjio-TQGKO80oj68M16vEk5F0-r65GT35ZaKAO_1YlxTI_VzU3DbOchOCeaj0VLeQ5wntI',
    carbonSaved: '0.2kg CO2 Saved',
    time: '10 mins + Prep',
    difficulty: 'Beginner',
  },
  {
    id: 'stir-fry',
    title: 'Quick Stir Fry',
    categoryTags: ['Use Protein', 'Use Vegetables'],
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCxDO3Ju8KGflJ_25YVH8c_G01VJMidzWrouJMn_Rda2ffumEL4jYSPQOKaKCvUbvpY_Oz7FpOalEWaN_R7afI8uEKMHumrWOvBRnqyNFpO5uiQXzorVDvL39fPXdSdT4p9IRISKGHw1jGaZ-f96fL8os7TWdmugPCO5y0Jk0ZMdi3RCjjuKKI7Xi2C-fzJ0UYOrQwk9zPHFFbpcxagQyRTAPT59pyhSOz9HxUFY8h9oIGJwqSMPwz-JDxcGORHdV_9EREsLHebOj4',
    carbonSaved: '0.5kg CO2 Saved',
    time: '12 mins',
    difficulty: 'Easy',
  },
];

function calculateExpiryDays(expiryDate: string): number {
  const today = new Date();
  const expiry = new Date(expiryDate);
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function generateTags(itemNames: string[]): string[] {
  const tags = [];
  const lowerNames = itemNames.map(n => n.toLowerCase());
  
  if (lowerNames.some(n => ['spinach', 'lettuce', 'tomatoes', 'carrots', 'broccoli', 'peppers'].includes(n))) {
    tags.push('Use Vegetables');
  }
  if (lowerNames.some(n => ['milk', 'cheese', 'yogurt', 'butter'].includes(n))) {
    tags.push('Use Dairy');
  }
  if (lowerNames.some(n => ['chicken', 'beef', 'fish', 'eggs', 'tofu'].includes(n))) {
    tags.push('Use Protein');
  }
  if (lowerNames.some(n => ['bread', 'pasta', 'rice', 'oats'].includes(n))) {
    tags.push('Use Grains');
  }
  if (tags.length === 0) tags.push('No Waste');
  return tags;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const items = await db.findItemsByUserId(user.id);
    const expiringItems = items.filter(
      (item) => calculateExpiryDays(item.expiryDate) <= 3
    );

    if (expiringItems.length === 0) {
      return NextResponse.json([]);
    }

    const itemNames = expiringItems.map((item) => item.name);
    const tags = generateTags(itemNames);

    const recipes = RECIPE_TEMPLATES.map((template) => ({
      ...template,
      id: `${template.id}-${Date.now()}`,
      categoryTags: tags.length > 0 ? tags.slice(0, 2) : template.categoryTags,
    }));

    return NextResponse.json(recipes);
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}