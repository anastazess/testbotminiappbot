require('dotenv').config();

const express = require('express');
const path = require('path');
const { Telegraf, Markup } = require('telegraf');

const app = express();
const port = Number(process.env.PORT) || 3000;
const webAppUrl = process.env.WEBAPP_URL;
const botToken = process.env.BOT_TOKEN;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

async function start() {
  let parsedWebAppUrl;
  if (botToken) {
    if (!webAppUrl) {
      throw new Error('WEBAPP_URL is required when BOT_TOKEN is set.');
    }

    parsedWebAppUrl = new URL(webAppUrl);
    if (parsedWebAppUrl.protocol !== 'https:') {
      throw new Error('WEBAPP_URL must use HTTPS for Telegram Mini Apps.');
    }
  }

  const server = app.listen(port, () => {
    console.log(`CS2 Scout is running on port ${port}`);
  });

  if (!botToken) {
    console.log('BOT_TOKEN is not set; starting web app without the Telegram bot.');
    return;
  }

  const bot = new Telegraf(botToken);
  const launchButton = Markup.inlineKeyboard([
    Markup.button.webApp('Открыть CS2 Scout', webAppUrl),
  ]);

  bot.start((ctx) => ctx.reply(
    'Привет! Здесь можно быстро посмотреть профили игроков и составы команд CS2.',
    launchButton,
  ));
  bot.help((ctx) => ctx.reply(
    'Нажми кнопку ниже, чтобы открыть каталог игроков и команд.',
    launchButton,
  ));

  try {
    await bot.telegram.setChatMenuButton({
      menu_button: {
        type: 'web_app',
        text: 'CS2 Scout',
        web_app: { url: webAppUrl },
      },
    });
    await bot.launch();
  } catch (error) {
    server.close();
    throw error;
  }
  console.log('Telegram bot is running.');

  const stop = (signal) => {
    console.log(`${signal} received; stopping...`);
    bot.stop(signal);
    server.close(() => process.exit(0));
  };
  process.once('SIGINT', () => stop('SIGINT'));
  process.once('SIGTERM', () => stop('SIGTERM'));
}

start().catch((error) => {
  console.error('Failed to start CS2 Scout:', error);
  process.exitCode = 1;
});
