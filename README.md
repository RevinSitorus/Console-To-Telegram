# Console to Telegram <!-- omit in toc -->

<!--
<div align="center">
<img style="max-width: 500px; width: 100%;" src="./Preview.png" alt="preview">
</div>
-->

Forward your browser's `console.log` output to a Telegram chat through your own bot. A tiny Express server receives the logs from the page and relays them to the Telegram Bot API.

## ⚠️ Disclaimer

**This project is for experimental purposes only and is designed to run on `localhost`.**

- The `/telegram-log` endpoint has **no authentication**. Do not expose it to the internet or deploy it as-is.
- Every `console.log` on the page (including objects) is sent to Telegram. Don't log passwords, tokens or personal data.
- Use at your own risk, I do not responsible for any risk that may arise from using this project.

## Table of contents <!-- omit in toc -->

- [How it works](#how-it-works)
- [Requirements](#requirements)
- [Setup](#setup)
  - [1. Initialize the Node.js project](#1-initialize-the-nodejs-project)
  - [2. Create a Telegram bot](#2-create-a-telegram-bot)
  - [3. Get your chat ID](#3-get-your-chat-id)
  - [4. Add the project files](#4-add-the-project-files)
  - [5. Configure environment variables](#5-configure-environment-variables)
- [Running](#running)
- [Troubleshooting](#troubleshooting)

## How it works

```
Browser (main.html)  ──POST /telegram-log──▶  Express (index.js)  ──▶  Telegram Bot API (tele.js)  ──▶  Your chat
```

- `main.html` overrides `console.log` in the browser. Each call still prints to the DevTools console, and is also sent to the server.
- `index.js` exposes the endpoints:
  - `POST /start-telegram-logging` makes the **server's** own `console.log` also go to Telegram.
  - `POST /telegram-log` receives `{ "text": "..." }` from the page and forwards it to Telegram.
- `tele.js` holds the Telegram helper (`sendTelegram`) that calls the Bot API.

> **Telegram only.** WhatsApp is not supported.

## Requirements

- [Node.js](https://nodejs.org/) **18 or newer** (the code uses the built-in `fetch`)
- A [Telegram](https://telegram.org/) account
- A static server for `main.html` on `http://127.0.0.1:5500`, for example the VS Code [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension

## Setup

### 1. Initialize the Node.js project

```sh
mkdir console-to-telegram
cd console-to-telegram
npm init -y
```

Make sure the generated `package.json` uses CommonJS (this is the default, and the code relies on `require`):

```json
{
  "type": "commonjs"
}
```

Install the dependencies:

```sh
npm install express cors
```

### 2. Create a Telegram bot

1. Open Telegram and search for **[@BotFather](https://t.me/BotFather)** (the official bot with the blue verified check).
2. Send `/newbot`.
3. Enter a **name** for your bot (shown in chats, can be anything).
4. Enter a **username** for your bot. It must be unique and end in `bot`, for example `my_console_logger_bot`.
5. BotFather replies with your **bot token**, which looks like this:

```
123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ
```

> **Keep this token secret.** Anyone who has it can control your bot. If it leaks, send `/revoke` to @BotFather to generate a new one.

6. Open your new bot in Telegram and press **Start** (or send it any message). A bot can't message you until you do this.

### 3. Get your chat ID

The chat ID tells the bot where to send messages.

1. Send any message to your bot.
2. Open this URL in your browser, replacing `<BOT_TOKEN>` with your token:

```
https://api.telegram.org/bot<BOT_TOKEN>/getUpdates
```

3. Find `"chat":{"id":123456789,...}` in the response. That number is your `CHAT_ID`.

> Alternatively, message **@userinfobot** on Telegram and it will reply with your user ID, which works as the chat ID for private chats.

### 4. Add the project files

Place the files in your project folder like this:

```
console-to-telegram/
├── index.js          # Express server
├── tele.js           # Telegram helper
├── main.html         # Demo page with the console.log override
├── package.json
└── .env              # Your secrets (never commit this)
```

### 5. Configure environment variables

`tele.js` reads `BOT_TOKEN` and `CHAT_ID` from the environment. Create a `.env` file in the project root:

```env
BOT_TOKEN=123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ
CHAT_ID=123456789
```

Then add it to `.gitignore` so your token never reaches the repository:

```sh
echo ".env" >> .gitignore
echo "node_modules/" >> .gitignore
```

## Running

**1. Start the server**

With Node.js 20.6 or newer, load the `.env` file directly:

```sh
node --env-file=.env index.js
```

Or set the variables manually:

```sh
# macOS / Linux
BOT_TOKEN=your_token CHAT_ID=your_chat_id node index.js
```

```powershell
# Windows (PowerShell)
$env:BOT_TOKEN="your_token"; $env:CHAT_ID="your_chat_id"; node index.js
```

You should see:

```
Running at http://localhost:3000
```

**2. Open the page**

Open `main.html` with Live Server so it is served from **`http://127.0.0.1:5500`**. This origin is the only one allowed by CORS in `index.js`.

**3. Test it**

Open DevTools on the page and run:

```js
console.log('Hello from the browser!');
```

The message should show up in your Telegram chat. You can also test the server directly without the browser:

```sh
curl -X POST http://localhost:3000/telegram-log \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello from curl!"}'
```

Clicking **Start Telegram logging** on the page calls `/start-telegram-logging`, which also forwards the server's own `console.log` output to Telegram.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Nothing arrives in Telegram | Make sure you pressed **Start** on your bot, and that `BOT_TOKEN` and `CHAT_ID` are set. Telegram errors are printed to the server's terminal. |
| `Telegram error: ... chat not found` | The `CHAT_ID` is wrong, or you haven't messaged the bot yet. Redo [step 3](#3-get-your-chat-id). |
| `Telegram error: ... Unauthorized` | The `BOT_TOKEN` is wrong or was revoked. |
| CORS error in the browser console | Open the page at `http://127.0.0.1:5500`, not `localhost:5500` or `file://`. Or change the `origin` in `index.js` to match yours. |
| `fetch is not defined` | Your Node.js is older than 18. Update Node.js. |
| Messages are duplicated | `connectTelegramLogging()` wraps `console.log` every time it's called. Restart the server instead of clicking the button repeatedly. |
