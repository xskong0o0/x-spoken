# X Spoken
**Think deeply. Speak freely.**

A standalone, English-first speaking-learning project, separate from X Lexicon. English is the default; CN reveals Chinese topic names, vocabulary meanings and model-expression translations. Questions remain in English to encourage active recall.

## Deploy
1. Create a GitHub repository named `x-spoken`.
2. Upload **index.html** and **topics.js** (and this README) to the repository root.
3. In repository Settings → Pages, select Deploy from a branch, main, / (root).
4. Open https://xskong0o0.github.io/x-spoken/ after deployment.

No build step, API key, or install needed. Microphone recording requires HTTPS or localhost, permission and browser support; recordings are temporary and can be replayed until leaving the topic. Speech uses the device's available English text-to-speech voices, not the book's audio.

## Content
12 independently organised categories and 96 original topics, 288 bilingual vocabulary / collocation items, 96 original model expressions and 96 original speaking prompts. The topic-based learning approach is inspired by Andy Smart's IELTS Breaker (FLTRP, ISBN 9787521361537); this is not a digital copy of the book.

## Expand
Edit `topics.js` to append groups or topic objects. Use unique, stable IDs; never change an existing topic ID if you want to preserve its progress. Each topic has:
```js
{
  id: "t97",
  name: "Example topic",
  cn: "示例话题",
  vocab: [{en: "useful expression", cn: "实用表达"}],
  prompt: "What is your perspective?",
  sample: "An original English sample.",
  translation: "中文翻译。"
}
```
The topic list, search and progress expand automatically. The overview network supports up to 14 categories; larger collections display the list automatically.

## Storage
Progress, notes, saved expressions and preferences use localStorage under `x-spoken-v1`. Review supports JSON backup import/export and export of saved bilingual expressions. Import replaces local data only after confirmation. No account or real-time multi-device sync is implemented yet. X Lexicon link and JSON expression export are independent; automatic Lexicon import and Firebase authentication/sync are future work. To add sync, replace or augment the persist()/initial-load adapter with a per-user authenticated data store, keeping stable topic IDs.
