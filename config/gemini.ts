// config/gemini.ts
import { GoogleGenerativeAI } from '@google/generative-ai';

// YOUR GEMINI API KEY
const API_KEY = 'AIzaSyAzDgFwdUrJ_8xa9rMV0B9M2ehZajKv4nA';

const genAI = new GoogleGenerativeAI(API_KEY);

// FREE TIER MODEL - gemini-1.5-flash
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
    
    // Better error messages
    if (error.message?.includes('API_KEY_INVALID')) {
      return { success: false, error: 'Invalid API key. Get a new one from https://aistudio.google.com/app/apikey' };
    }
    if (error.message?.includes('PERMISSION_DENIED')) {
      return { success: false, error: 'API key doesn\'t have permission. Enable Generative Language API.' };
    }
    if (error.message?.includes('quota')) {
      return { success: false, error: 'API quota exceeded. Wait a bit or upgrade your plan.' };
    }
    
    return { success: false, error: error.message || 'AI request failed' };
  }
};