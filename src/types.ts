export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: number;
  role: ChatRole;
  text: string;
}

export interface ChatResponse {
  intent: string;
  reply: string;
  suggestions: string[];
  confidence: number;
}
