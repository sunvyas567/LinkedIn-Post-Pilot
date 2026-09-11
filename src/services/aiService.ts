import '../types/linkedin';



export const streamCloudVariant = async (
  endpoint: string,
  prompt: string,
  onChunk: (chunk: string) => void
): Promise<void> => {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  if (!response.body) throw new Error('ReadableStream not supported.');

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk(decoder.decode(value, { stream: true }));
  }
};