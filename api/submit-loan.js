const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const {
    firstName,
    lastName,
    phone,
    loanAmount,
    loanPurpose,
    duration,
    totalRepayment,
  } = req.body || {};

  if (!firstName || !lastName || !phone || !loanAmount) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const applicationId = `APP_${Date.now()}`;

  const message = `🏦 MoMo Loan Application

Name: ${firstName} ${lastName}
Phone: ${phone}
Loan: ${loanPurpose}
Amount: ZMW ${loanAmount}
Duration: ${duration} months Loan
Total Repayment: ZMW ${totalRepayment}
ID: ${applicationId}`;

  const replyMarkup = {
    inline_keyboard: [
      [
        { text: '✓ Approved', callback_data: `approve:${applicationId}` },
        { text: '✗ Declined', callback_data: `decline:${applicationId}` },
      ],
      [{ text: '⚠️ Already Applied', callback_data: `applied:${applicationId}` }],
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
