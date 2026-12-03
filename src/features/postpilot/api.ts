import type { CloudProviderOption } from '@sunarc/platform-ui';
import { saasClient } from '../../platform/client';

export interface DraftCapabilities {
  cloud_enabled: boolean;
  providers: CloudProviderOption[];
  tasks: string[];
}

export interface DraftRequest {
  task: 'linkedin.draft_post';
  input: { topic: string; target_audience: string; tone: string };
}

export const getDraftCapabilities = () =>
  saasClient.get<DraftCapabilities>('/api/v1/ai/capabilities');

export const runSharedDraft = (payload: DraftRequest, provider: string, apiKey?: string) =>
  saasClient.post<{ content: string; provider: string; model: string }>('/api/v1/ai/run', { ...payload, provider }, {
    headers: apiKey ? { 'X-AI-Api-Key': apiKey } : undefined,
  });
