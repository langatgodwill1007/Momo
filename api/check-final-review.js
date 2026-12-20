const UPSTASH_URL =
  process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const UPSTASH_TOKEN =
  process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

async function redisGet(key) {
  const response = await fetch(
    `${UPSTASH_URL}/get/${encodeURIComponent(key)}`,
    {
      headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` },
    }
  );
  if (!response.ok) throw new Error('Could not check final review status');
  const result = await response.json();
  return result.result;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { id } = req.query || {};
  if (typeof id !== 'string' || !/^MOMO\d{6}$/.test(id)) {
    return res.status(400).json({ error: 'Invalid application reference' });
  }

  try {
    const status = await redisGet(`final-review:${id}`);
    return res.status(200).json({ id, status: status || 'pending' });
  } catch (error) {
    console.error('Final review status check failed', error);
    return res.status(500).json({ error: 'Could not check final review status' });
  }
};
