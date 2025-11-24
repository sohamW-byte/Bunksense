// config/gemini.ts
import { GoogleGenerativeAI } from '@google/generative-ai';

// GEMINI API KEY FROM .env
const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

// Throw an error if API key is missing
if (!API_KEY) {
  throw new Error('EXPO_PUBLIC_GEMINI_API_KEY is not defined in environment variables');
}

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(API_KEY);

// FREE TIER MODEL
export const geminiModel = genAI.getGenerativeModel({ 
  model: 'gemini-2.5-flash'
});

// Helper function with better error handling
export const generateAIResponse = async (prompt: string) => {
  try {
    console.log('🤖 Sending to Gemini...');

    const result = await geminiModel.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    console.log('✅ Gemini responded successfully');
    return { success: true, text };
  } catch (error: any) {
    console.error('❌ Gemini Error:', error);

    if (error.message?.includes('API_KEY_INVALID')) {
      return { success: false, error: 'Invalid API key. Regenerate it.' };
    }
    if (error.message?.includes('PERMISSION_DENIED')) {
      return { success: false, error: 'Missing API permissions.' };
    }
    if (error.message?.includes('quota')) {
      return { success: false, error: 'API quota exceeded.' };
    }

    return { success: false, error: error.message || 'AI request failed' };
  }
};
