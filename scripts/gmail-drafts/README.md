# Reply drafts for the contact form

A note goes to Telegram first. Then the site asks OpenAI for a reply, saves it as a Gmail draft through `Code.gs`, and shows it under the
note. Nothing is ever sent by itself. Without the settings below, each part switches off and the note still arrives.

| Setting in Vercel | What it is |
|---|---|
| `OPENAI_KEY` or `OPENAI_API_KEY` | OpenAI key. `OPENAI_MODEL` is optional (default `gpt-6-luna`) |
| `SERVICE_PRICES` | Price ranges by service in plain numbers, such as `{"cleanup":[500],"advice":[60,80,"hour"]}`. The AI never sees or sets them |
| `GMAIL_SCRIPT_URL` | Web app address of the Google script |
| `GMAIL_SCRIPT_KEY` | Long random password. The same value goes in the script as `KEY` |
| `TELEGRAM_WEBHOOK_SECRET` | Long random password, so only Telegram can use the buttons |

## Google script

1. Put both PDFs named at the top of `Code.gs` in Google Drive.
2. Make a project at https://script.google.com. Paste `Code.gs`. In Project Settings, turn on "Show appsscript.json" and paste that file too.
3. In Project Settings, Script Properties, add `KEY`.
4. Choose `test`, press Run and allow it. A test draft appears in Gmail.
5. Deploy, New deployment, Web app. Run as you, access for anyone. The address ends in `/exec`.

The script may create drafts and read files in Drive. It can't read mail. Google's drafts permission also covers sending, which the code never does.

## Buttons

Run once after a deploy: `node --env-file=.env.local scripts/gmail-drafts/connect.mjs`
