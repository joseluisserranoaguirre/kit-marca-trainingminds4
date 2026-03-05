export const config = {
  maxDuration: 60, // 60 seconds timeout (Vercel free plan max)
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { apiKey, prompt, maxTokens } = req.body;

  if (!apiKey || !prompt) {
    return res.status(400).json({ error: 'Faltan apiKey o prompt' });
  }

  // Sanitize API key - remove non-ASCII chars
  const cleanKey = apiKey.replace(/[^\x20-\x7E]/g, '-');

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': cleanKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: maxTokens || 3000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Error ' + response.status
      });
    }

    return res.status(200).json(data);
  } catch (err) {
    return res.status(502).json({
      error: 'Error conectando con Anthropic: ' + (err.message || 'Error desconocido')
    });
  }
}
