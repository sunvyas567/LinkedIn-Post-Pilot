export type BrowserAIAvailability = 'unavailable' | 'downloadable' | 'downloading' | 'available';

interface BrowserModel {
  availability(): Promise<BrowserAIAvailability>;
  create(): Promise<{ prompt(text: string): Promise<string>; destroy(): void }>;
}

const model = () => (globalThis as typeof globalThis & { LanguageModel?: BrowserModel }).LanguageModel;

export async function browserAIAvailability(): Promise<BrowserAIAvailability> {
  return await model()?.availability() ?? 'unavailable';
}

export async function runBrowserAI(prompt: string): Promise<string> {
  const api = model();
  if (!api) throw new Error('The browser model is unavailable.');
  const session = await api.create();
  try {
    const result = await session.prompt(prompt);
    if (!result.trim()) throw new Error('The browser model returned an empty response.');
    return result;
  } finally {
    session.destroy();
  }
}
