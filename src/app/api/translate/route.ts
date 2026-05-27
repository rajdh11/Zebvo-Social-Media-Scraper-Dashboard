import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { NLPService } from '@/services/nlp';

export async function POST(req: Request) {
  try {
    const { postId, targetLanguage } = await req.json();
    
    if (!postId || !targetLanguage) {
      return NextResponse.json({ success: false, error: 'Missing parameters' }, { status: 400 });
    }

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      return NextResponse.json({ success: false, error: 'Post not found' }, { status: 404 });
    }

    const translatedContent = await NLPService.translateContent(post.content, targetLanguage);

    const updatedPost = await prisma.post.update({
      where: { id: postId },
      data: { translatedContent }
    });

    return NextResponse.json({ success: true, translatedContent: updatedPost.translatedContent });
  } catch (error) {
    console.error('[API Translate Error]', error);
    return NextResponse.json({ success: false, error: 'Failed to translate post' }, { status: 500 });
  }
}
