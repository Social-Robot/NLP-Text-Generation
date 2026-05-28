import { getSettings } from './storage';

const SYSTEM = `You are an experienced startup coach and entrepreneur. You help founders think through startup ideas, prioritise next steps, identify risks, and maintain momentum even when specific ideas hit dead ends. Be concise, practical, and direct. Ask clarifying questions when useful. Focus on actionable advice.`;

export async function askClaude(messages, ideaContext = null) {
  const { anthropicApiKey } = await getSettings();
  if (!anthropicApiKey) {
    throw new Error('No API key set. Go to Settings to add your Anthropic API key.');
  }

  const system = ideaContext ? `${SYSTEM}\n\nCurrent idea context:\n${ideaContext}` : SYSTEM;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': anthropicApiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system,
      messages,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${response.status}`);
  }

  const data = await response.json();
  return data.content[0].text;
}
