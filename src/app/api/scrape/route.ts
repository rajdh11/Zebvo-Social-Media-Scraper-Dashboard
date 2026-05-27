import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ScraperService } from '@/services/scraper';
import { NLPService } from '@/services/nlp';

export async function POST(req: Request) {
  try {
    const { count = 10 } = await req.json().catch(() => ({ count: 10 }));
    
    // 1. Scrape raw posts
    const rawPosts = await ScraperService.scrapeRecentPosts(count);
    let processedCount = 0;
    
    // 2. Process with NLP and store
    for (const post of rawPosts) {
      const nlpResult = await NLPService.processPost(post);
      let cluster = await prisma.cluster.findFirst({
        where: { topic: nlpResult.clusterTopic }
      });
      
      if (!cluster) {
        cluster = await prisma.cluster.create({
          data: { topic: nlpResult.clusterTopic }
        });
      }

      await prisma.post.create({
        data: {
          platform: post.platform,
          content: post.content,
          author: post.author,
          authorHandle: post.authorHandle,
          publishedAt: post.publishedAt,
          region: post.region,
          language: post.language,
          engagement: post.engagement,
          category: nlpResult.category,
          summary: nlpResult.summary,
          sentiment: nlpResult.sentiment,
          isGibberish: nlpResult.isGibberish,
          clusterId: cluster.id,
        }
      });
      processedCount++;
    }
    
    return NextResponse.json({ success: true, processedCount });
  } catch (error) {
    console.error('[API Scrape Error]', error);
    return NextResponse.json({ success: false, error: 'Failed to run scraper pipeline' }, { status: 500 });
  }
}
