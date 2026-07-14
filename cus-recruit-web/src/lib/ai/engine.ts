import { GoogleGenerativeAI } from "@google/generative-ai";

import { AiBusyError, type AiJsonResult, type AiTextResult } from "./types";

type ChatMessage = { role: "user"; content: string };

const MISTRAL_MODELS = [
  "mistral-large-latest",
  "mistral-medium-latest",
  "mistral-small-latest",
] as const;

const GROQ_MODELS = [
  "llama-3.3-70b-versatile",
  "mixtral-8x7b-32768",
  "llama-3.1-8b-instant",
] as const;

function parseJsonContent<T>(raw: string): T {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const payload = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(payload) as T;
}

function readApiKey(name: string): string | undefined {
  const raw = process.env[name];
  if (!raw) return undefined;
  // Support `.env` lines like KEY = "value" / KEY = 'value'
  return raw.trim().replace(/^['"]|['"]$/g, "") || undefined;
}

async function tryGeminiJson<T>(prompt: string): Promise<AiJsonResult<T>> {
  const apiKey = readApiKey("GEMINI_API_KEY");
  if (!apiKey) throw new Error("Missing primary AI key");

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    generationConfig: { responseMimeType: "application/json" },
  });
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  return { data: parseJsonContent<T>(text) };
}

async function tryGeminiText(prompt: string): Promise<AiTextResult> {
  const apiKey = readApiKey("GEMINI_API_KEY");
  if (!apiKey) throw new Error("Missing primary AI key");

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
  const result = await model.generateContent(prompt);
  return { text: result.response.text() };
}

async function tryOpenAiCompatibleJson<T>(
  url: string,
  apiKey: string | undefined,
  models: readonly string[],
  prompt: string,
  label: string,
): Promise<AiJsonResult<T>> {
  if (!apiKey) throw new Error(`Missing ${label} key`);

  for (const modelId of models) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: modelId,
          messages: [{ role: "user", content: prompt } satisfies ChatMessage],
          response_format: { type: "json_object" },
        }),
      });

      if (!res.ok) {
        console.warn(`[ai] ${label} model failed (status ${res.status}), skipping...`);
        continue;
      }

      const body = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = body.choices?.[0]?.message?.content;
      if (!content) {
        console.warn(`[ai] ${label} empty response, skipping...`);
        continue;
      }

      return { data: parseJsonContent<T>(content) };
    } catch (error) {
      console.warn(`[ai] ${label} model error, skipping...`, error);
    }
  }

  throw new Error(`${label} chain exhausted`);
}

async function tryOpenAiCompatibleText(
  url: string,
  apiKey: string | undefined,
  models: readonly string[],
  prompt: string,
  label: string,
): Promise<AiTextResult> {
  if (!apiKey) throw new Error(`Missing ${label} key`);

  for (const modelId of models) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: modelId,
          messages: [{ role: "user", content: prompt } satisfies ChatMessage],
        }),
      });

      if (!res.ok) {
        console.warn(`[ai] ${label} model failed (status ${res.status}), skipping...`);
        continue;
      }

      const body = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = body.choices?.[0]?.message?.content;
      if (!content) {
        console.warn(`[ai] ${label} empty response, skipping...`);
        continue;
      }

      return { text: content };
    } catch (error) {
      console.warn(`[ai] ${label} model error, skipping...`, error);
    }
  }

  throw new Error(`${label} chain exhausted`);
}

/**
 * Multipurpose JSON generation with primary → secondary → tertiary fallback.
 * Provider names are never returned to callers for client serialization.
 */
export async function generateJson<T>(prompt: string): Promise<AiJsonResult<T>> {
  try {
    const result = await tryGeminiJson<T>(prompt);
    console.info("[ai] generation succeeded (primary)");
    return result;
  } catch (primaryError) {
    console.warn("[ai] primary failed, trying secondary...", primaryError);
    try {
      const result = await tryOpenAiCompatibleJson<T>(
        "https://api.mistral.ai/v1/chat/completions",
        readApiKey("MISTRAL_API_KEY"),
        MISTRAL_MODELS,
        prompt,
        "secondary",
      );
      console.info("[ai] generation succeeded (secondary)");
      return result;
    } catch (secondaryError) {
      console.warn("[ai] secondary failed, trying tertiary...", secondaryError);
      try {
        const result = await tryOpenAiCompatibleJson<T>(
          "https://api.groq.com/openai/v1/chat/completions",
          readApiKey("GROQ_API_KEY"),
          GROQ_MODELS,
          prompt,
          "tertiary",
        );
        console.info("[ai] generation succeeded (tertiary)");
        return result;
      } catch (tertiaryError) {
        console.error("[ai] all engines busy", tertiaryError);
        throw new AiBusyError();
      }
    }
  }
}

/**
 * Multipurpose plain-text generation with the same fallback chain.
 */
export async function generateText(prompt: string): Promise<AiTextResult> {
  try {
    const result = await tryGeminiText(prompt);
    console.info("[ai] text generation succeeded (primary)");
    return result;
  } catch (primaryError) {
    console.warn("[ai] primary text failed, trying secondary...", primaryError);
    try {
      const result = await tryOpenAiCompatibleText(
        "https://api.mistral.ai/v1/chat/completions",
        readApiKey("MISTRAL_API_KEY"),
        MISTRAL_MODELS,
        prompt,
        "secondary",
      );
      console.info("[ai] text generation succeeded (secondary)");
      return result;
    } catch (secondaryError) {
      console.warn("[ai] secondary text failed, trying tertiary...", secondaryError);
      try {
        const result = await tryOpenAiCompatibleText(
          "https://api.groq.com/openai/v1/chat/completions",
          readApiKey("GROQ_API_KEY"),
          GROQ_MODELS,
          prompt,
          "tertiary",
        );
        console.info("[ai] text generation succeeded (tertiary)");
        return result;
      } catch (tertiaryError) {
        console.error("[ai] all engines busy", tertiaryError);
        throw new AiBusyError();
      }
    }
  }
}
