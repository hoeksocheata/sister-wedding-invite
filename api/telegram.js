// Vercel Serverless Function: /api/telegram
// ត្រូវកំណត់ Environment Variables ក្នុង Vercel: TELEGRAM_BOT_TOKEN និង TELEGRAM_CHAT_ID
const clip = (s, n) => String(s || '').slice(0, n);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return res.status(500).json({ ok: false, error: 'missing env' });

  const b = req.body || {};
  const name = esc(clip(b.name, 80));
  if (!name.trim()) return res.status(400).json({ ok: false });

  const text =
    '💌 <b>សារជូនពរថ្មី</b>\n' +
    '👤 ឈ្មោះ: <b>' + name + '</b>\n' +
    '✅ ស្ថានភាព: ' + esc(clip(b.attend, 40)) + '\n' +
    '👥 ចំនួន: ' + esc(clip(b.count, 20)) + '\n' +
    (b.guest ? '🔗 តំណសម្រាប់: ' + esc(clip(b.guest, 80)) + '\n' : '') +
    '💬 ' + esc(clip(b.msg, 600));

  try {
    const r = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text, parse_mode: 'HTML' })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      return res.status(502).json({ ok: false, detail: data.description || 'telegram_error' });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ ok: false, detail: 'network_error' });
  }
};
