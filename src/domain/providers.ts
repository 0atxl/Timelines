export const providers = {
  gemini: {
    name: "Gemini",
    model: "gemini-3.5-flash-lite",
    label: "Gemini 3.5 Flash-Lite",
    keysUrl: "https://aistudio.google.com/api-keys",
    endpoint:
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
  },
  groq: {
    name: "Groq",
    model: "openai/gpt-oss-120b",
    label: "Groq · GPT-OSS 120B",
    keysUrl: "https://console.groq.com/keys",
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
  },
} as const;

export type Provider = keyof typeof providers;
