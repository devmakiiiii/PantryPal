export interface User {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  createdAt: Date;
}

export type ItemCategory = "Dairy" | "Produce" | "Grains" | "Protein";

export interface PantryItem {
  id: string;
  userId: string;
  name: string;
  category: ItemCategory;
  expiryDate: string;
  createdAt: Date;
}

export interface RegisterRequest {
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string;
  };
  token: string;
}

export interface AddItemRequest {
  name: string;
  category: ItemCategory;
  expiryDate: string;
}

export interface UpdateItemRequest {
  name?: string;
  category?: ItemCategory;
  expiryDate?: string;
}

export interface DashboardStats {
  totalItems: number;
  expiringSoon: number;
  wastePrevented: string;
  estimatedValue: string;
}

export interface Ingredient {
  id: string;
  name: string;
  amount: string;
}

export interface Recipe {
  id: string;
  title: string;
  categoryTags: string[];
  image: string;
  carbonSaved: string;
  time: string;
  difficulty: string;
  ingredients?: Ingredient[];
  instructions?: string[];
  ingredientUsed: string;
}
