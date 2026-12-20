const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const UPSTASH_URL =
  process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const UPSTASH_TOKEN =
  process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

async function redisSet(key, value, exSeconds = 3600) {
  const response = await fetch(
    `${UPSTASH_URL}/set/${encodeURIComponent(key)}/${encodeURIComponent(value)}?EX=${exSeconds}`,
    {
      headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` },
    }
  );
  if (!response.ok) throw new Error('Could not save final review status');
}

async function redisGet(key) {
  const response = await fetch(
    `${UPSTASH_URL}/get/${encodeURIComponent(key)}`,
    {
      headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` },
    }
  );
  if (!response.ok) throw new Error('Could not verify application status');
  const result = await response.json();
  return result.result;
}

async function redisDelete(key) {
  const response = await fetch(
    `${UPSTASH_URL}/del/${encodeURIComponent(key)}`,
    {
      headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` },
    }
  );
  if (!response.ok) throw new Error('Could not clear final review status');
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { applicationId } = req.body || {};
  if (typeof applicationId !== 'string' || !/^MOMO\d{6}$/.test(applicationId)) {
    return res.status(400).json({ error: 'Invalid application reference' });
  }

  try {
    const applicationStatus = await redisGet(`status:${applicationId}`);
    if (applicationStatus !== 'approved') {
      return res.status(409).json({ error: 'Application must be approved before final review' });
    }

    const reviewKey = `final-review:${applicationId}`;
    const existingReview = await redisGet(reviewKey);
    if (existingReview) {
      return res.status(409).json({ error: 'Final review has already been requested' });
    }

    await redisSet(reviewKey, 'pending');

    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: `Final application review\nReference: ${applicationId}`,
          reply_markup: {
            inline_keyboard: [[
              { text: '✓ Approve', callback_data: `final_approve:${applicationId}` },
              { text: '✗ Decline', callback_data: `final_decline:${applicationId}` },
            ]],
          },
        }),
      }
    );
    const telegramResult = await telegramResponse.json();
    if (!telegramResponse.ok || !telegramResult.ok) {
      console.error('Telegram final review request failed', telegramResult);
      await redisDelete(reviewKey);
      return res.status(502).json({ error: 'Could not send final review request' });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Final review request failed', error);
    return res.status(500).json({ error: 'Could not request final review' });
  }
};
