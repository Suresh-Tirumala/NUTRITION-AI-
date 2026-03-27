import { FoodAnalysis, MealPlanResponse, Recipe, ModelInfo, AIConfig } from "./types.ts";

const getApiKey = () => {
  const key =
    (import.meta as any).env?.VITE_GROQ_API_KEY ||
    (window as any).process?.env?.GROQ_API_KEY ||
    "";
  if (!key || key === "your_groq_api_key_here") {
    throw new Error("Groq API Key missing. Update your .env file.");
  }
  return key;
};

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

const callGroq = async (payload: any) => {
  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${getApiKey()}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || "Groq API Request Failed");
  }

  return response.json();
};

export const PROMPT_TEMPLATES = {
  nutritional_info: {
    template: "Provide detailed nutritional information for the following food items: {food_items}. You must return a valid JSON object following this schema: { name: string, calories: number, macros: { protein: { amount: number, unit: string, name: 'Protein' }, fat: { amount: number, unit: string, name: 'Fat' }, carbs: { amount: number, unit: string, name: 'Carbohydrates' } }, micros: [{ name: string, amount: number, unit: string }], healthScore: number (1-100), tips: string[] }.",
    input_variables: ["food_items"]
  },
  meal_planner: {
    template: "Create a 7-day personalized meal plan based on these user characteristics: {preferences}. Return a JSON object with: { days: [{ day: string, meals: { breakfast: Meal, lunch: Meal, dinner: Meal, snack: Meal } }], groceryList: string[], totalWeeklyCalories: number }. A Meal object has: { id: string, title: string, calories: number, protein: string, carbs: string, fat: string, description: string }.",
    input_variables: ["preferences"]
  }
};

export const listAvailableModels = async (): Promise<ModelInfo[]> => {
  try {
    const response = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { "Authorization": `Bearer ${getApiKey()}` }
    });
    const data = await response.json();
    return data.data.map((m: any) => ({
      name: m.id,
      display_name: m.id,
      version: "v1",
      description: `Owned by ${m.owned_by}`
    }));
  } catch (error) {
    console.error("Groq model discovery failed:", error);
    return [];
  }
};

export const analyzeFood = async (
  input: string | { data: string; mimeType: string },
  config: AIConfig = { temperature: 0.1 }
): Promise<FoodAnalysis> => {
  const isImage = typeof input !== 'string';
  const model = isImage ? "llama-3.2-11b-vision-preview" : "llama-3.3-70b-versatile";
  
  const prompt = isImage 
    ? "Analyze this food image and return detailed nutritional JSON data." 
    : PROMPT_TEMPLATES.nutritional_info.template.replace('{food_items}', input);

  const messages: any[] = [
    { 
      role: "system", 
      content: "You are a clinical nutrition researcher. Output must be strictly valid JSON. Do not include markdown code blocks or any text outside the JSON object." 
    }
  ];

  if (isImage) {
    messages.push({
      role: "user",
      content: [
        { type: "text", text: PROMPT_TEMPLATES.nutritional_info.template.replace('{food_items}', "this image") },
        { type: "image_url", image_url: { url: `data:${(input as any).mimeType};base64,${(input as any).data}` } }
      ]
    });
  } else {
    messages.push({ role: "user", content: prompt });
  }

  const result = await callGroq({
    model,
    messages,
    temperature: config.temperature,
    response_format: { type: "json_object" }
  });

  return JSON.parse(result.choices[0].message.content);
};

export const generateMealPlan = async (
  preferences: string,
  config: AIConfig = { temperature: 0.1 }
): Promise<MealPlanResponse> => {
  const prompt = PROMPT_TEMPLATES.meal_planner.template.replace('{preferences}', preferences);

  const result = await callGroq({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: "You are a performance nutritionist. Return strictly valid JSON." },
      { role: "user", content: prompt }
    ],
    temperature: config.temperature,
    response_format: { type: "json_object" }
  });

  return JSON.parse(result.choices[0].message.content);
};

export const coachChatStream = async function* (history: any[], message: string, config: AIConfig) {
  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${getApiKey()}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: "You are NutriAI Clinical Coach. Use precision science to advise users." },
        ...history,
        { role: "user", content: message }
      ],
      temperature: config.temperature,
      stream: true
    })
  });

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  if (!reader) return;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed === "data: [DONE]") continue;
      if (trimmed.startsWith("data: ")) {
        try {
          const json = JSON.parse(trimmed.slice(6));
          const content = json.choices[0]?.delta?.content;
          if (content) yield content;
        } catch (e) {
          console.error("Streaming error", e);
        }
      }
    }
  }
};

export const getRecipe = async (mealTitle: string, preferences: string): Promise<Recipe> => {
  const prompt = `Generate a detailed recipe for "${mealTitle}" with constraints: ${preferences}. JSON output with: prepTime, cookTime, ingredients (array of {item, amount}), instructions (array of strings).`;
  
  const result = await callGroq({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: "You are a professional chef. Return strictly valid JSON." },
      { role: "user", content: prompt }
    ],
    response_format: { type: "json_object" }
  });

  return JSON.parse(result.choices[0].message.content);
};
