import OpenAI from "openai";

/**
 * OpenAI client configured for the BeatDrop music map.
 *
 * In production, proxy all requests through your own backend so the API key
 * is never shipped to the browser.  The `dangerouslyAllowBrowser` flag is
 * enabled here only for local development / prototyping.
 */
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true, // Use a backend proxy in production
});

/**
 * Send a chat-completion request and return the assistant's text.
 *
 * @param {string} prompt  – The user message to send.
 * @param {object} [opts]  – Optional overrides.
 * @param {string} [opts.model]       – Model id (default: gpt-4o-mini).
 * @param {number} [opts.maxTokens]   – Max tokens in the response.
 * @param {number} [opts.temperature] – Sampling temperature (0-2).
 * @returns {Promise<string>} The assistant's reply text.
 */
export async function getLlmResponse(prompt, opts = {}) {
  const {
    model = "gpt-4o-mini",
    maxTokens = 1024,
    temperature = 0.7,
  } = opts;

  try {
    const chatCompletion = await openai.chat.completions.create({
      model,
      max_tokens: maxTokens,
      temperature,
      messages: [{ role: "user", content: prompt }],
    });

    return chatCompletion.choices[0].message.content;
  } catch (error) {
    if (error instanceof OpenAI.APIError) {
      console.error(
        `OpenAI API error ${error.status}: ${error.message}`,
      );

      if (error.status === 429) {
        console.error(
          "Rate-limited — see https://platform.openai.com/docs/guides/rate-limits",
        );
      }
    } else {
      console.error("Unexpected error calling OpenAI:", error);
    }
    throw error;
  }
}

export default openai;
