# Social Media Scraper Dashboard

A full-stack Next.js application that aggregates and intelligenty organizes social media content related to passports. 

## Features
- **Real-time generation**: Mocks realistic passport-related posts across platforms (Twitter, Facebook, Reddit, etc.) for demonstration purposes without requiring paid third-party scraping APIs.
- **NLP Processing (Gemini AI)**: Analyzes posts for sentiment, auto-categorizes them, detects gibberish/spam, assigns a cluster topic, and generates a short AI summary. Fallback mock NLP exists if no API key is provided.
- **Multilingual Translation**: On-demand translation to 10 different languages using Gemini AI.
- **Clustered View**: Intelligently groups repetitive posts together under a single "topic cluster" to clean up the feed.
- **Filter & Sort**: Advanced filtering by platform, category, sentiment, gibberish status, region, language, creator handle, and min engagement. Sort by time or engagement.
- **Search**: Keyword search across original content, AI summaries, creator names, and translated content.
- **Export**: Download filtered results as CSV or PDF.
- **Premium UI**: Built with Vanilla CSS, featuring a modern glassmorphism design system.

## Setup Instructions

1. **Install dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

2. **Database Setup (SQLite):**
   \`\`\`bash
   npx prisma db push
   npx prisma generate
   \`\`\`

3. **Environment Variables:**
   Create a \`.env\` file in the root directory and add the following:
   \`\`\`env
   DATABASE_URL="file:./dev.db"
   GEMINI_API_KEY="your_gemini_api_key" # Optional: Will use mock NLP if omitted
   \`\`\`

4. **Run the Development Server:**
   \`\`\`bash
   npm run dev
   \`\`\`
   Access the dashboard at [http://localhost:3000](http://localhost:3000).

## Architecture

- **Frontend**: Next.js (App Router), React, Vanilla CSS.
- **Backend**: Next.js API Routes.
- **Database**: SQLite via Prisma ORM.
- **AI/NLP**: Google Generative AI (\`gemini-1.5-flash\`).

## API Endpoints

- \`GET /api/posts\`: Fetch and filter stored posts. Accepts query params: \`search\`, \`platform\`, \`category\`, \`sentiment\`, \`hideGibberish\`.
- \`POST /api/scrape\`: Trigger the mock scraper and run the NLP pipeline to generate new data. Body: \`{ count: number }\`.
- \`POST /api/translate\`: Translate a post's content. Body: \`{ postId: string, targetLanguage: string }\`.
