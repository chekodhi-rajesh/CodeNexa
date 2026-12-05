export interface ChatHistoryItem {
  role: 'user' | 'assistant' | 'model';
  content: string;
}

export interface AskBotOptions {
  message: string;
  history?: ChatHistoryItem[];
  currentDay?: number;
  currentTopic?: string;
  learnerName?: string;
  apiKey?: string;
  model?: string;
  fetchImpl?: typeof fetch;
}

export interface AskBotResult {
  reply: string;
  mode: 'gemini' | 'demo';
  model: string;
}

export declare function buildSystemPrompt(options?: {
  currentDay?: number;
  currentTopic?: string;
  learnerName?: string;
}): string;

export declare function sanitizeHistory(
  history: unknown
): Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>;

export declare function generateDemoReply(options: {
  message: string;
  currentDay?: number;
  currentTopic?: string;
}): string;

export declare function askCodeNexaBot(options: AskBotOptions): Promise<AskBotResult>;
