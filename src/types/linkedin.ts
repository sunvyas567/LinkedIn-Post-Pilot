export interface AICapabilities {
  available: 'readily' | 'after-download' | 'no';
}

export interface LanguageModelSession {
  prompt(text: string): Promise<string>;
  promptStreaming(text: string): AsyncIterable<string> | ReadableStream<string>;
  destroy(): void;
}

export interface LanguageModelFactory {
  capabilities(): Promise<AICapabilities>;
  create(options?: { systemPrompt?: string }): Promise<LanguageModelSession>;
}

//declare global {
//  interface Window {
//    ai?: {
//      languageModel?: LanguageModelFactory;
//    };
//  }
//}

export interface PostData {
  contentHtml: string;
  unicodeText: string;
  imageUrl?: string;
  authorName: string;
  authorTitle: string;
  authorAvatarUrl: string;
}

export interface WorkspaceProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  showAuthConfig: boolean;
  setShowAuthConfig: (show: boolean) => void;
}