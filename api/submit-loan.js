const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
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

  const {
    firstName,
    lastName,
    phone,
    idNumber,
    loanAmount,
    loanPurpose,
    duration,
    totalRepayment,
  } = req.body || {};

  if (!firstName || !lastName || !phone || !idNumber || !loanAmount) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  let phoneDigits = String(phone).replace(/\D/g, '');
  if (phoneDigits.startsWith('260')) phoneDigits = phoneDigits.slice(3);
  if (phoneDigits.startsWith('0')) phoneDigits = phoneDigits.slice(1);
  if (!/^\d{9}$/.test(phoneDigits)) {
    return res.status(400).json({ error: 'Phone number must contain exactly 9 digits' });
  }

  const amount = Number(loanAmount);
  if (!Number.isFinite(amount) || amount < 500 || amount > 100000) {
    return res.status(400).json({ error: 'Loan amount must be between K500 and K100,000' });
  }

  const applicationId = `MOMO${Math.floor(100000 + Math.random() * 900000)}`;

  await redisSet(`status:${applicationId}`, 'pending', 3600);

  const message = `🏦 MoMo Loan Application

Name: ${firstName} ${lastName}
Phone: ${phone}
ID / NRC: ${idNumber}
Loan: ${loanPurpose}
Amount: ZMW ${loanAmount}
Duration: ${duration} months Loan
Total Repayment: ZMW ${totalRepayment}
Reference: ${applicationId}`;

  const replyMarkup = {
    inline_keyboard: [
      [
        { text: '✓ Approved', callback_data: `approve:${applicationId}` },
        { text: '✗ Declined', callback_data: `decline:${applicationId}` },
      ],
    ],
  };

  try {
    const tgRes = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: message,
          reply_markup: replyMarkup,
        }),
      }
    );

    const data = await tgRes.json();
    if (!data.ok) {
      return res.status(500).json({ error: 'Telegram send failed' });
    }

    return res.status(200).json({ success: true, applicationId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
};