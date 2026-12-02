const BOT_TOKEN = process.env.BOT_TOKEN;
const CHAT_ID = process.env.CHAT_ID;

async function sendTelegram(text) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: CHAT_ID, text })
    });
    const data = await res.json();
    if (!data.ok) process.stderr.write('Telegram error: ' + JSON.stringify(data) + '\n');
  } catch (err) {
    process.stderr.write('Telegram request failed: ' + err.message + '\n');
  }
}

function connectTelegramLogging() {
  const originalLog = console.log;
  console.log = (...args) => {
    originalLog(...args);
    sendTelegram(args.join(' '));
  };
}

module.exports = { connectTelegramLogging, sendTelegram };