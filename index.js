const express = require('express');
const cors = require('cors');
const app = express();
const { connectTelegramLogging, sendTelegram } = require('./tele');

app.use(cors({ origin: 'http://127.0.0.1:5500' }));
app.use(express.json());

// ...existing code...

app.get('/', (req, res) => {
  res.send('Hello, it works!');
});

app.post('/echo', (req, res) => {
  res.json({ you_sent: req.body });
});

app.post('/start-telegram-logging', (req, res) => {
  connectTelegramLogging();
  res.sendStatus(204);
});

app.post('/telegram-log', async (req, res) => {
  const { text } = req.body;
  if (typeof text !== 'string' || text.length === 0) {
    return res.status(400).json({ error: 'text must be a non-empty string' });
  }

  await sendTelegram(text);
  res.sendStatus(202);
});

app.listen(3000, () => {
  console.log('Running at http://localhost:3000');
});





