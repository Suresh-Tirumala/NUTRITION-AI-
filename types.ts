
export enum View {
  AUTH = 'AUTH',
  DASHBOARD = 'DASHBOARD',
  MEAL_PLANNER = 'MEAL_PLANNER',
  INSIGHTS = 'INSIGHTS',
  COACH = 'COACH'
}

export interface AIConfig {
  temperature: number;
  topK?: number;
  topP?: number;
}

export interface Nutrient {
  name: string;
  amount: number;
  unit: string;
}

export interface FoodAnalysis {
  name: string;
  calories: number;
  macros: {
    protein: Nutrient;
    fat: Nutrient;
    carbs: Nutrient;
  };
  micros: Nutrient[];
  healthScore: number;
  tips: string[];
}

export interface Ingredient {
  item: string;
  amount: string;
}

export interface Recipe {
  ingredients: Ingredient[];
  instructions: string[];
  prepTime: string;
  cookTime: string;
}

export interface Meal {
  id: string;
  title: string;
  calories: number;
  protein: string;
  carbs: string;
  fat: string;
  description: string;
}

export interface DailyPlan {
  day: string;
  meals: {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
    snack: Meal;
  };
}

export interface MealPlanResponse {
  days: DailyPlan[];
  groceryList: string[];
  totalWeeklyCalories: number;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface ModelInfo {
  name: string;
  version: string;
  display_name: string;
  description: string;
}
