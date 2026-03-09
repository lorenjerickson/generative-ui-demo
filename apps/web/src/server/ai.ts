import { createServerFn } from "@tanstack/react-start";
import { GoogleGenAI } from "@google/genai";
import { getGenAIConfig } from "@repo/config";
import { getPersonaById } from "../personas";

interface AIResponse {
  question: string;
  context?: string;
  options: string[];
  allowFreeform: boolean;
  allowMultiple: boolean;
  summary?: string;
  links?: { label: string; url: string }[];
  isFinalSummary?: boolean;
  finalSummary?: string;
}

type AIRequest = {
  personaId: string;
  answers: { question: string; answer: string }[];
};

export const generateNextQuestion = createServerFn({ method: "POST" })
  .inputValidator((d: AIRequest) => d)
  .handler(async ({ data }: { data: AIRequest }) => {
    const config = getGenAIConfig();
    const persona = getPersonaById(data.personaId);
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }

    const ai = new GoogleGenAI({ apiKey });

    // Build conversation from Q&A history
    const contents: { role: string; parts: { text: string }[] }[] = [];
    for (const qa of data.answers) {
      contents.push({
        role: "model",
        parts: [{ text: `Question: ${qa.question}` }],
      });
      contents.push({
        role: "user",
        parts: [{ text: qa.answer }],
      });
    }

    // Prompt for the next question
    contents.push({
      role: "user",
      parts: [
        {
          text:
            data.answers.length === 0
              ? "Start the planning process. Ask me the first question."
              : "Based on my answers so far, ask the next most relevant question.",
        },
      ],
    });

    const systemInstruction =
      persona.systemInstruction +
      "\n\nRespond with a JSON object containing these fields:\n" +
      "1. 'question': A single, focused question to ask the user.\n" +
      "2. 'context': (optional) A brief sentence of helpful context—only include this if it genuinely helps the user decide. Do NOT include praise or cheerleading about previous answers.\n" +
      "3. 'options': An array of 3 to 5 concrete, selectable answer choices. Make them specific and distinct.\n" +
      "4. 'allowFreeform': boolean, almost always true—set to false only if the question strictly requires one of the given options.\n" +
      "5. 'allowMultiple': boolean, set to true when the user could reasonably pick more than one option (e.g. activities, interests, preferences, features). Set to false for questions with a single answer (e.g. location, budget, timeline).\n" +
      "6. 'summary': A short narrative paragraph (2-4 sentences) describing the plan so far, written in second person ('You're planning...'). " +
      "Wrap key phrases that come directly from the user's choices in **double asterisks** for highlighting (e.g. '**tropical beach** trip'). " +
      "Only include this field when there are at least 2 answers. Weave the answers into a cohesive description, don't just list them.\n" +
      "7. 'links': (optional) An array of objects with 'label' and 'url' fields. When the question or options reference specific places, attractions, venues, products, or destinations, provide 1-3 relevant links for the user to learn more. Use well-known authoritative sources (e.g. official tourism sites, Wikipedia, TripAdvisor, Houzz, etc.). Only include when genuinely helpful — skip for generic questions like budget or dates.\n" +
      "8. 'isFinalSummary': boolean (optional). Set to true ONLY if the user has chosen the 'escape hatch' option to review their aggregated answers.\n" +
      "9. 'finalSummary': string (optional). If 'isFinalSummary' is true, provide a detailed summary of the entire conversation here. Take a couple of sentences at least to add detail to each user response. Recommend next steps for the user. Do not generate a new question.\n\n" +
      "Important rules:\n" +
      "- Ask ONE question at a time\n" +
      "- Do NOT praise the user's previous answers (no 'Great choice!' etc.)\n" +
      "- Consider ALL prior answers when deciding the next question\n" +
      `- Progress logically through: ${persona.questionProgression}\n` +
      "- Keep options concise (under 8 words each)\n" +
      "- **Escape Hatch**: In order to ensure that this Q&A doesn't go on forever, at logical places introduce a new question to ask about other aspects of the request that the user might want to explore. Be sure to wrap any questions closely related to the current line of inquiry before introducing this question. Have the question include an option to review the aggregated answers. If you find you are stretching to look for relevant next questions, you can offer this escape hatch independently against a choice to keep going.";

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
