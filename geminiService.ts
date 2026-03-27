
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { FoodAnalysis, MealPlanResponse, Recipe, ModelInfo, AIConfig } from "./types.ts";

// Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const DEFAULT_CONFIG: AIConfig = {
  temperature: 1.0,
};

export const PROMPT_TEMPLATES = {
  nutritional_info: {
    template: "Provide detailed nutritional information for the following food items: {food_items}. Include macronutrients, micronutrients, and calorie content.",
    input_variables: ["food_items"]
  },
  meal_planner: {
    template: "Create a 7-day personalized meal plan based on these user characteristics: {preferences}. Include all meals and a grocery list.",
    input_variables: ["preferences"]
  }
};

export const listAvailableModels = async (): Promise<ModelInfo[]> => {
  // Static discovery of recommended models for this application
  return [
    { 
      name: 'gemini-3-flash-preview', 
      version: 'v1', 
      display_name: 'Gemini 3 Flash', 
      description: 'Ultra-fast inference for basic nutritional extraction' 
    },
    { 
      name: 'gemini-3-pro-preview', 
      version: 'v1', 
      display_name: 'Gemini 3 Pro', 
      description: 'Advanced clinical reasoning for complex meal planning' 
    },
    { 
      name: 'gemini-2.5-flash-image', 
      version: 'v1', 
      display_name: 'Gemini Flash Image', 
      description: 'High-speed metabolic analysis from food imagery' 
    }
  ];
};

export const analyzeFood = async (
  input: string | { data: string; mimeType: string },
  config: AIConfig = DEFAULT_CONFIG
): Promise<FoodAnalysis> => {
  // Using gemini-3-pro-preview for high-accuracy nutritional data extraction
  const model = 'gemini-3-pro-preview';
  
  const prompt = typeof input === 'string' 
    ? PROMPT_TEMPLATES.nutritional_info.template.replace('{food_items}', input)
    : "Extract detailed nutritional data from this food item image.";

  const response = await ai.models.generateContent({
    model,
    contents: typeof input === 'string' 
      ? { parts: [{ text: prompt }] }
      : { parts: [{ inlineData: input }, { text: prompt }] },
    config: {
      ...config,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          calories: { type: Type.NUMBER },
          macros: {
            type: Type.OBJECT,
            properties: {
              protein: { type: Type.OBJECT, properties: { amount: { type: Type.NUMBER }, unit: { type: Type.STRING }, name: { type: Type.STRING } }, required: ['amount', 'unit'] },
              fat: { type: Type.OBJECT, properties: { amount: { type: Type.NUMBER }, unit: { type: Type.STRING }, name: { type: Type.STRING } }, required: ['amount', 'unit'] },
              carbs: { type: Type.OBJECT, properties: { amount: { type: Type.NUMBER }, unit: { type: Type.STRING }, name: { type: Type.STRING } }, required: ['amount', 'unit'] },
            },
            required: ['protein', 'fat', 'carbs']
          },
          micros: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, amount: { type: Type.NUMBER }, unit: { type: Type.STRING } } } },
          healthScore: { type: Type.NUMBER },
          tips: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['name', 'calories', 'macros', 'micros', 'healthScore', 'tips']
      }
    }
  });

  // Access .text property directly, do not call as a method
  return JSON.parse(response.text?.trim() || "{}");
};

export const generateMealPlan = async (
  preferences: string,
  config: AIConfig = DEFAULT_CONFIG
): Promise<MealPlanResponse> => {
  const prompt = PROMPT_TEMPLATES.meal_planner.template.replace('{preferences}', preferences);

  const mealSchema = {
    type: Type.OBJECT, 
    properties: { 
      id: { type: Type.STRING },
      title: { type: Type.STRING }, 
      calories: { type: Type.NUMBER }, 
      protein: { type: Type.STRING }, 
      carbs: { type: Type.STRING }, 
      fat: { type: Type.STRING }, 
      description: { type: Type.STRING } 
    },
    required: ['id', 'title', 'calories', 'protein', 'carbs', 'fat', 'description']
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts: [{ text: prompt }] },
    config: {
      ...config,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          days: { 
            type: Type.ARRAY, 
            items: { 
              type: Type.OBJECT, 
              properties: { 
                day: { type: Type.STRING }, 
                meals: { 
                  type: Type.OBJECT, 
                  properties: { breakfast: mealSchema, lunch: mealSchema, dinner: mealSchema, snack: mealSchema },
                  required: ['breakfast', 'lunch', 'dinner', 'snack']
                } 
              },
              required: ['day', 'meals']
            } 
          },
          groceryList: { type: Type.ARRAY, items: { type: Type.STRING } },
          totalWeeklyCalories: { type: Type.NUMBER }
        },
        required: ['days', 'groceryList', 'totalWeeklyCalories']
      }
    }
  });

  return JSON.parse(response.text?.trim() || "{}");
};

export const getRecipe = async (mealTitle: string, preferences: string, config: AIConfig = DEFAULT_CONFIG): Promise<Recipe> => {
  const prompt = `Recipe for ${mealTitle} (${preferences}). JSON: prepTime, cookTime, ingredients (item, amount), instructions (array).`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts: [{ text: prompt }] },
    config: {
      ...config,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          ingredients: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { item: { type: Type.STRING }, amount: { type: Type.STRING } } } },
          instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
          prepTime: { type: Type.STRING },
          cookTime: { type: Type.STRING }
        },
        required: ['ingredients', 'instructions', 'prepTime', 'cookTime']
      }
    }
  });

  return JSON.parse(response.text?.trim() || "{}");
};

export const coachChatStream = async (history: any[], message: string, config: AIConfig = DEFAULT_CONFIG) => {
  // Format history for Gemini SDK: [{ role: 'user' | 'model', parts: [{ text: string }] }]
  const formattedHistory = history.map(h => ({
    role: h.role === 'user' ? 'user' : 'model',
    parts: [{ text: h.content }]
  }));

  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    history: formattedHistory,
    config: {
      ...config,
      systemInstruction: 'You are NutriAI Clinical Coach. Use precision science to advise users.'
    }
  });
  
  // Returns an AsyncGenerator of GenerateContentResponse chunks
  return await chat.sendMessageStream({ message });
};
