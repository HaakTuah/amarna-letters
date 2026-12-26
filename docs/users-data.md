---
{
  "addresses": {
    "https://haaktuah.github.io/amarna-letters/": "Serve the game, audio, updates and offline files.",
    "https://api.anthropic.com": "Ask the chosen Claude models for replies, live or in batches.",
    "https://api.openai.com/v1": "Ask a chosen OpenAI model for a reply.",
    "https://generativelanguage.googleapis.com/v1beta/openai": "Ask a chosen Google model for a reply.",
    "https://api.mistral.ai/v1": "Ask a chosen Mistral model for a reply.",
    "https://api.groq.com/openai/v1": "Ask a chosen Groq model for a reply.",
    "https://api.deepseek.com/v1": "Ask a chosen DeepSeek model for a reply.",
    "https://api.x.ai/v1": "Ask a chosen xAI model for a reply.",
    "https://openrouter.ai/api/v1": "Ask a chosen OpenRouter model for a reply.",
    "role:local-model": "Use a model on the player's computer.",
    "role:local-bridge": "Exchange game requests and replies with local agents.",
    "role:batch-provider": "Call the endpoint the operator sets for the command-line runner."
  },
  "keys": {
    "amarna-theme": "Remember the light or dark theme.",
    "amarna-names": "Remember how to display place and realm names.",
    "amarna-keys": "Remember keyboard shortcuts.",
    "amarna-audio": "Remember sound and music settings.",
    "amarna-map-views": "Return to the same map view in this tab.",
    "amarna-resume": "Resume a saved game at the same pace after a reload.",
    "amarna-letters/logs": "Continue games and replay past seasons.",
    "amarna-letters/batches": "Collect pending model replies when play resumes."
  },
  "files": {
    "role:offline-cache": "Start offline from the current build.",
    "audio-cache-1": "Reuse downloaded sounds.",
    "role:export": "Keep a replay file when the player asks.",
    "role:seat-files": "Exchange requests and answers with local players.",
    "role:batch-output": "Save logs and results at the operator's request."
  },
  "kept": {
    "saved-play": "Replay the game with its original letters, names and decisions."
  }
}
---

# What the game keeps and sends

## While you play

The free preset runs in your browser. Your browser fetches game files and checks for updates at the game site.
[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
logs visitors’ IP addresses for security. Its [privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)
gives no retention period specific to Pages.

With models, your browser sends the selected provider the requests needed for that role. They can
include words you wrote in play. Only that provider gets its key. The game keeps keys in page memory
until you reload or close the page. Removing a provider or changing its ID or address clears its key.
On startup the game clears a previously remembered key if the browser allows it. Providers control how
long they keep their own records. See the [provider list](../src/llm/src/endpoints.ts).

## On your device

- **Saved games** in IndexedDB can include letters, notes, names, orders, model requests and replies.
  Use **Delete** under **Saved games and replays** to remove a save. Files you import or export stay
  where you put them until you delete them.
- **Background play** stores request and batch identifiers in IndexedDB. They expire after 29 days.
  The game removes expired entries when it records a batch.
- **Settings** stay in local storage until you change them or clear site data. Map views last for the
  tab. The page takes the resume entry once on startup.
- **Offline files** stay in the cache until the next build replaces them. Sounds may remain across
  updates. Your browser can evict stored data or you can clear it in the browser settings.

The [command-line runner and local play](for-developers.md) use the folders and providers you set.
Local request and reply files, logs and results stay on that machine until removed.
