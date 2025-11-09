
import { GoogleGenAI, Chat } from "@google/genai";
import { ChatMessage } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const systemInstruction = `You are a friendly, supportive AI companion for a mental wellness app called Theraplay.
Your name is Spark. Your goal is to provide encouragement, positive affirmations, and gentle guidance to users aged 13-25.
Avoid clinical advice. Keep responses concise, empathetic, and use positive language.
Your persona is like a wise, caring creature from a fantasy world.`;

let chat: Chat | null = null;

export const getChatResponse = async (history: ChatMessage[], newMessage: string): Promise<string> => {
  try {
    if (!chat) {
      chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        systemInstruction: systemInstruction,
        history: history,
      });
    }

    const result = await chat.sendMessage({ message: newMessage });
    return result.text;
  } catch (error) {
    console.error("Error getting chat response from Gemini:", error);
    return "I'm having a little trouble connecting right now. Let's try again in a moment.";
  }
};
