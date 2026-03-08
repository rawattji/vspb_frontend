function getBaseUrl() {
  const url = process.env.REACT_APP_API_URL;
  if (!url) {
    throw new Error('REACT_APP_API_URL is not set. Copy .env.example to .env and configure it.');
  }
  return url;
}

export async function parsePipeline(nodes, edges) {
  const response = await fetch(`${getBaseUrl()}/pipelines/parse`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ nodes, edges })
  });
  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(errorBody || `Request failed: ${response.status}`);
  }
  return response.json();
}
