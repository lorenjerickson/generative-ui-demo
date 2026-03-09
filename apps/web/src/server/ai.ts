import { createServerFn } from "@tanstack/react-start";
import { GoogleGenAI } from "@google/genai";
import { getGenAIConfig } from "@repo/config";

interface AIResponse {
  message: string;
  suggestedActions?: string[];
}

type AIRequest = {
  history: { role: "user" | "model"; content: string }[];
  input: string;
};

export const generateNextSteps = createServerFn({ method: "POST" })
  .inputValidator((d: AIRequest) => d)
  .handler(async ({ data }: { data: AIRequest }) => {
    const config = getGenAIConfig();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }

    const ai = new GoogleGenAI({ apiKey });

    // Format history for Gemini
    const contents = data.history.map(
      (msg: { role: string; content: string }) => ({
        role: msg.role === "model" ? "model" : "user",
        parts: [{ text: msg.content }],
      }),
    );

    // Add current user input
    contents.push({ role: "user", parts: [{ text: data.input }] });

    const systemInstruction =
      config.systemInstruction +
      "\n\nRespond with a JSON object containing two fields:\n" +
      "1. 'message': A friendly, happy string response.\n" +
      "2. 'suggestedActions': An array of exactly 3 short, actionable strings representing the best next steps the user could take based on your response. " +
      "Phrase them as actions, not questions (e.g. 'Explore beach destinations', 'Set a budget range', 'Pick travel dates'). " +
      "Each action should be specific enough to drive a meaningful follow-up conversation.";

    try {
      const response = await ai.models.generateContent({
        model: config.model,
        contents,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.7,
        },
      });

      const textResult = response.text;
      if (!textResult) throw new Error("No response from AI");

      const parsed = JSON.parse(textResult) as AIResponse;
      return parsed;
    } catch (e: any) {
      console.error(e);
      throw new Error("Failed to generate response: " + e.message);
    }
  });
