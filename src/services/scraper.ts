import { GoogleGenerativeAI } from "@google/generative-ai";

export interface RawScrapedPost {
  platform: string;
  content: string;
  author: string;
  authorHandle: string;
  publishedAt: Date;
  region: string;
  language: string;
  engagement: number;
}

const PASSPORT_TOPICS = [
  "My passport renewal is taking forever. It's been 3 months!",
  "Finally got my US Visa! The passport came back in just 2 days.",
  "Is the Tatkal passport service in India actually faster?",
  "Lost my passport while traveling in Spain. The embassy was very helpful.",
  "Does anyone know the latest processing times for UK passports?",
  "Beware of fake websites claiming to expedite your passport application.",
  "Just submitted my passport application. Fingers crossed it comes before my trip.",
  "Passport office appointments are fully booked until next year! This is ridiculous.",
  "Got a new passport but they misspelled my name. What should I do?",
  "The new e-passports look so cool and modern.",
  "Can I travel to Canada if my passport expires in 3 months?",
  "I was scammed by an agent promising a quick passport renewal.",
  "Official announcement: Passport fees are increasing next month.",
  "The passport tracking system is completely broken and shows 'processing' for weeks.",
  "My passport was damaged in the wash. Do I need a new one?",
];

const PLATFORMS = ["Twitter", "Facebook", "Reddit", "LinkedIn", "Instagram", "YouTube", "TikTok"];
const REGIONS = ["USA", "India", "UK", "Canada", "Australia", "Germany", "France", "Japan"];
const LANGUAGES = ["en", "hi", "es", "fr", "de"];

const generateRandomPost = (): RawScrapedPost => {
  const contentTemplate = PASSPORT_TOPICS[Math.floor(Math.random() * PASSPORT_TOPICS.length)];
  // Add some randomness to content to make it unique
  const content = `${contentTemplate} ${Math.random().toString(36).substring(7)}`;
  
  const now = new Date();
  const past24Hours = new Date(now.getTime() - Math.random() * 24 * 60 * 60 * 1000);
  
  return {
    platform: PLATFORMS[Math.floor(Math.random() * PLATFORMS.length)],
    content,
    author: `User_${Math.floor(Math.random() * 10000)}`,
    authorHandle: `@user${Math.floor(Math.random() * 10000)}`,
    publishedAt: past24Hours,
    region: REGIONS[Math.floor(Math.random() * REGIONS.length)],
    language: "en", // For simplicity, we mostly generate English, but we can add random language tags
    engagement: Math.floor(Math.random() * 5000),
  };
};

export const ScraperService = {
  async scrapeRecentPosts(count: number = 10): Promise<RawScrapedPost[]> {
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "mock-key") {
      try {
        console.log(`[Scraper] Generating ${count} realistic mock posts using Gemini...`);
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `
        Generate a JSON array containing ${count} realistic social media posts about passports.
        Each object in the array must strictly follow this JSON structure:
        - platform: A string (e.g., Twitter, Facebook, Reddit, LinkedIn, Instagram, YouTube, TikTok).
        - content: A string representing the text of the post. Make them diverse (complaints, renewals, visas, news, scams, etc.).
        - author: A realistic name of the author.
        - authorHandle: A realistic social media handle (e.g., @john_doe123).
        - publishedAt: An ISO-8601 string representing a date and time within the past 24 hours.
        - region: A country name (e.g., USA, India, UK, Canada, Australia).
        - language: A language code (e.g., en, hi, es, fr).
        - engagement: An integer representing likes/retweets/shares.

        Respond ONLY with a valid JSON array.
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

        const parsedPosts: any[] = JSON.parse(text);
        
        return parsedPosts.map(post => ({
          ...post,
          publishedAt: new Date(post.publishedAt)
        })) as RawScrapedPost[];
        
      } catch (error) {
        console.error("[Scraper] Error generating with Gemini, falling back to mock:", error);
      }
    }

    // In a real application, this would call APIs or run headless browsers.
    // For this assignment, we generate realistic mock data.
    console.log(`[Scraper] Generating ${count} mock passport-related posts...`);
    const posts: RawScrapedPost[] = [];
    for (let i = 0; i < count; i++) {
      posts.push(generateRandomPost());
    }
    
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    return posts;
  }
};
