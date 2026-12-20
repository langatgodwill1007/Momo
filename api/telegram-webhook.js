const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET;
const UPSTASH_URL =
  process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const UPSTASH_TOKEN =
  process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

async function redisSet(key, value, exSeconds = 3600) {
  await fetch(
    `${UPSTASH_URL}/set/${encodeURIComponent(key)}/${encodeURIComponent(value)}?EX=${exSeconds}`,
    {
      headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` },
    }
  );
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const secret = req.headers['x-telegram-bot-api-secret-token'];
  if (TELEGRAM_WEBHOOK_SECRET && secret !== TELEGRAM_WEBHOOK_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { callback_query } = req.body || {};
  if (!callback_query) {
    return res.status(200).json({ ok: true });
  }

  const { id: callbackId, message, data } = callback_query;
  const chatId = message.chat.id;
  const messageId = message.message_id;
  const [action, applicationId] = data.split(':');

  const labels = {
    approve: '✓ Approved',
    decline: '✗ Declined',
    already_applied: 'Already Applied',
  };
  const label = labels[action] || 'Updated';

  try {
    if (action === 'approve') {
      await redisSet(`status:${applicationId}`, 'approved', 3600);
    } else if (action === 'decline') {
      await redisSet(`status:${applicationId}`, 'declined', 3600);
    } else if (action === 'already_applied') {
      await redisSet(`status:${applicationId}`, 'already_applied', 3600);
    }

    await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/answerCallbackQuery`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callback_query_id: callbackId, text: label }),
      }
    );

    await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/editMessageText`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          message_id: messageId,
          text: `${message.text}\n\nStatus: ${label}`,
        }),
      }
    );

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Webhook error' });
  }
};