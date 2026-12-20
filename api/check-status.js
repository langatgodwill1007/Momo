const UPSTASH_URL =
  process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const UPSTASH_TOKEN =
  process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

async function redisGet(key) {
  const res = await fetch(
    `${UPSTASH_URL}/get/${encodeURIComponent(key)}`,
    {
      headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` },
    }
  );
  const data = await res.json();
  return data.result;
}

module.exports = async function handler(req, res) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'Missing application id' });
  }

  try {
    const status = (await redisGet(`status:${id}`)) || 'expired';
    return res.status(200).json({ id, status });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Status check failed' });
  }
};