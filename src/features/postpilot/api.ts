import { appClient } from '../../platform/client';

export const generateLinkedInPost = async (payload: { topic: string; target_audience?: string; tone?: string }) => {
  const response = await appClient.post('/api/v1/ai/linkedin-post', payload);
  return response.data;
};

export const publishLinkedInPost = async (payload: { commentary: string; author_urn?: string }) => {
  const response = await appClient.post('/api/v1/ai/linkedin-publish', payload);
  return response.data;
};
