import { isGeminiConfigured } from './lmsRepository';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isDemoMode?: boolean;
}

interface GeminiCandidate {
  content?: {
    parts?: Array<{ text?: string }>;
  };
}

export async function askDoubtSolver(params: {
  question: string;
  courseContextTitle?: string;
  lessonContextTitle?: string;
  history: ChatMessage[];
  academyName: string;
}): Promise<{ reply: string; isDemoMode: boolean }> {
  const { question, courseContextTitle, lessonContextTitle, history, academyName } = params;

  if (!isGeminiConfigured()) {
    const contextLabel = lessonContextTitle
      ? ` regarding "${lessonContextTitle}" (${courseContextTitle || 'Course'})`
      : courseContextTitle
        ? ` in "${courseContextTitle}"`
        : '';

    return {
      isDemoMode: true,
      reply:
        `Demo Mode (VITE_GEMINI_API_KEY not configured): Here is a structured study guide for your question${contextLabel} at ${academyName}:

` +
        `1. Core Concept: Break "${question.trim()}" down into inputs, state/data flow, and expected output.
` +
        `2. Step-by-Step Check: Verify your prerequisites in the current lesson before moving to the next module.
` +
        `3. Practice Prompt: Write a small self-contained example and test both normal and edge-case inputs.

` +
        `Add VITE_GEMINI_API_KEY in your environment variables to enable live Gemini responses.`,
    };
  }

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string;
  const systemInstruction =
    `You are a clear, encouraging academic tutor for ${academyName}. ` +
    `Explain concepts step by step, answer student doubts concisely, and suggest helpful next study steps. ` +
    (courseContextTitle ? `Active course: ${courseContextTitle}. ` : '') +
    (lessonContextTitle ? `Active lesson: ${lessonContextTitle}.` : '');

  const contents = [
    ...history.slice(-8).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.text }],
    })),
    {
      role: 'user',
      parts: [{ text: question }],
    },
  ];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini request failed with status ${response.status}`);
  }

  const data = (await response.json()) as { candidates?: GeminiCandidate[] };
  const text =
    data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || '')
      .join('')
      .trim() || 'No response text returned by Gemini.';

  return { reply: text, isDemoMode: false };
}
