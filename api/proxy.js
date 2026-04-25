export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Check authentication
  const authKey = req.headers['x-auth-key'] || req.body?.auth_key;
  if (authKey !== process.env.AUTH_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { url, method = 'GET', headers = {}, body } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Make the proxied request
    const response = await fetch(url, {
      method,
      headers,
      body: body ? Buffer.from(body, 'base64') : undefined,
    });

    // Get response data
    const contentType = response.headers.get('content-type') || '';
    let responseBody;

    if (contentType.includes('application/json')) {
      responseBody = await response.json();
    } else if (contentType.includes('text')) {
      responseBody = await response.text();
    } else {
      const buffer = await response.arrayBuffer();
      responseBody = Buffer.from(buffer).toString('base64');
    }

    // Return response
    return res.status(200).json({
      status: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      body: responseBody,
    });

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
