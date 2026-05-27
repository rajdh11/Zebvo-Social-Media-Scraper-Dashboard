import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function GET(req: NextRequest) {
  // Prevent build errors on Vercel if DB is not accessible during static collection phase
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ success: true, data: [] });
  }

  try {
    const searchParams = req.nextUrl.searchParams;
    const platform = searchParams.get('platform');
    const category = searchParams.get('category');
    const sentiment = searchParams.get('sentiment');
    const search = searchParams.get('search');
    const hideGibberish = searchParams.get('hideGibberish') === 'true';
    const region = searchParams.get('region');
    const language = searchParams.get('language');
    const authorHandle = searchParams.get('authorHandle');
    const minEngagement = searchParams.get('minEngagement');
    const sortBy = searchParams.get('sortBy');

    const where: any = {};

    if (platform) where.platform = platform;
    if (category) where.category = category;
    if (sentiment) where.sentiment = sentiment;
    if (region) where.region = region;
    if (language) where.language = language;
    if (authorHandle) where.authorHandle = { contains: authorHandle };
    if (minEngagement) where.engagement = { gte: parseInt(minEngagement, 10) };
    if (hideGibberish) where.isGibberish = false;
    
    if (search) {
      where.OR = [
        { content: { contains: search } },
        { summary: { contains: search } },
        { author: { contains: search } },
        { translatedContent: { contains: search } },
      ];
    }
    
    let orderBy: any = { publishedAt: 'desc' };
    if (sortBy === 'engagement') {
      orderBy = { engagement: 'desc' };
    } else if (sortBy === 'time_asc') {
      orderBy = { publishedAt: 'asc' };
    }

    const posts = await prisma.post.findMany({
      where,
      orderBy,
      include: { cluster: true },
      take: 100, // Limit for demo purposes
    });

    return NextResponse.json({ success: true, data: posts });
  } catch (error) {
    console.error('[API Posts Error]', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch posts' }, { status: 500 });
  }
}
