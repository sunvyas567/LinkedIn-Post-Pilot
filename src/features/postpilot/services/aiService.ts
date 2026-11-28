import { getHeaders } from '../../../platform/client';
import { APP_API_BASE_URL } from '../../../platform/config';
// src/services/aiService.ts
const API_BASE_URL = `${APP_API_BASE_URL}/api/v1`;

export interface PostGenerationResponse {
  content: string;
  hashtags: string[];
}

export const generatePost = async (
  topic: string, 
  tone: string = 'Conversational', 
  targetAudience: string = 'Tech Professionals'
): Promise<PostGenerationResponse> => {
  const res = await fetch(`${API_BASE_URL}/llm/generate`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      topic,
      tone,
      target_audience: targetAudience
    })
  });

  if (!res.ok) throw new Error('Post generation failed');
  return res.json();
};

export const refinePost = async (currentContent: string, instruction: string): Promise<{ content: string }> => {
  const res = await fetch(`${API_BASE_URL}/llm/refine`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      current_content: currentContent,
      instruction
    })
  });

  if (!res.ok) throw new Error('Post refinement failed');
  return res.json();
};

export const generateHooks = async (topic: string): Promise<{ hooks: string[] }> => {
  const res = await fetch(`${API_BASE_URL}/llm/hooks`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ topic, count: 3 })
  });

  if (!res.ok) throw new Error('Hook generation failed');
  return res.json();
};

export const formatDictationTranscript = async (rawTranscript: string): Promise<{ formatted_text: string }> => {
  const res = await fetch(`${API_BASE_URL}/llm/dictate`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ raw_transcript: rawTranscript })
  });

  if (!res.ok) throw new Error('Transcript formatting failed');
  return res.json();
};

export const publishToLinkedIn = async (postContent: string): Promise<{ status: string; post_id: string }> => {
  const res = await fetch(`${API_BASE_URL}/posts/publish`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ content: postContent })
  });

  if (!res.ok) throw new Error('Publishing restricted. Pro Plan required.');
  return res.json();
};