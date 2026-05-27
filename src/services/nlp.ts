import { GoogleGenerativeAI } from "@google/generative-ai";
import { RawScrapedPost } from "./scraper";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "mock-key");

export interface NLPResult {
  category: string;
  summary: string;
  sentiment: string;
  isGibberish: boolean;
  clusterTopic: string;
}

export const NLPService = {
  async processPost(post: RawScrapedPost): Promise<NLPResult> {
    if (!process.env.GEMINI_API_KEY) {
      // Mock fallback if no API key is provided
      return this.mockProcess(post);
    }

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `
      Analyze the following social media post about passports:
      "${post.content}"
      
      Provide a JSON response with the following strictly formatted fields:
      - category: A single string categorising the post (e.g., Application, Renewal, Appointments, Tatkal, Visa, Travel Issues, Government Announcements, Scams/Fraud, News, Personal Experiences).
      - summary: A concise ~15-30 word summary of the post.
      - sentiment: The sentiment of the post (Positive, Negative, or Neutral).
      - isGibberish: A boolean (true/false) indicating if the post is spam, a bot post, or unintelligible gibberish.
      - clusterTopic: A very short 2-3 word topic representing the core subject of the post (e.g., "US Visa Delay", "Tatkal Process", "Passport Scams"). This will be used to group similar posts together.
      
      Respond ONLY with valid JSON.
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      let text = response.text().trim();
      
      // Clean up potential markdown formatting around JSON
      if (text.startsWith("\`\`\`json")) {
        text = text.substring(7, text.length - 3);
      } else if (text.startsWith("\`\`\`")) {
        text = text.substring(3, text.length - 3);
      }

      const parsed: NLPResult = JSON.parse(text);
      return {
        category: parsed.category || "Uncategorized",
        summary: parsed.summary || post.content,
        sentiment: parsed.sentiment || "Neutral",
        isGibberish: parsed.isGibberish || false,
        clusterTopic: parsed.clusterTopic || "General",
      };
    } catch (error) {
      console.error("[NLPService] Error processing post:", error);
      return this.mockProcess(post);
    }
  },

  async translateContent(content: string, targetLanguage: string): Promise<string> {
    if (!process.env.GEMINI_API_KEY) {
        return `[Translated to ${targetLanguage}]: ${content}`;
    }
    
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `Translate the following text into ${targetLanguage}:\n\n"${content}"\n\nProvide only the translated text.`;
        const result = await model.generateContent(prompt);
        return result.response.text().trim();
    } catch (error) {
        console.error("[NLPService] Error translating:", error);
        return content;
    }
  },

  mockProcess(post: RawScrapedPost): NLPResult {
    // Simple heuristic-based mock categorisation
    const c = post.content.toLowerCase();
    let category = "Personal Experiences";
    if (c.includes("renew")) category = "Renewal";
    if (c.includes("apply") || c.includes("application")) category = "Application";
    if (c.includes("appointment")) category = "Appointments";
    if (c.includes("tatkal")) category = "Tatkal";
    if (c.includes("visa")) category = "Visa";
    if (c.includes("scam") || c.includes("fake")) category = "Scams/Fraud";

    let sentiment = "Neutral";
    if (c.includes("finally") || c.includes("helpful") || c.includes("cool")) sentiment = "Positive";
    if (c.includes("ridiculous") || c.includes("forever") || c.includes("broken") || c.includes("scam")) sentiment = "Negative";

    return {
      category,
      summary: `This post discusses a passport-related topic, specifically categorized as ${category}. The overall tone is ${sentiment}.`,
      sentiment,
      isGibberish: Math.random() < 0.05, // 5% chance of being marked as gibberish
      clusterTopic: category,
    };
  }
};
