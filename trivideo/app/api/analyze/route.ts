import { NextRequest, NextResponse } from 'next/server'
import { extractVideoId, fetchTranscript, formatTranscriptForAnalysis } from '@/lib/transcript'
import { analyzeTranscript } from '@/lib/claude'

// Fetch the video title from YouTube oEmbed (no API key needed)
async function fetchVideoTitle(videoId: string): Promise<string> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
    )
    if (!res.ok) return 'Untitled Video'
    const data = await res.json()
    return data.title ?? 'Untitled Video'
  } catch {
    return 'Untitled Video'
  }
}

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json()

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'Missing video URL' }, { status: 400 })
    }

    const videoId = extractVideoId(url)
    if (!videoId) {
      return NextResponse.json(
        { error: 'Could not parse a YouTube video ID from that URL. Please use a standard youtube.com or youtu.be link.' },
        { status: 400 }
      )
    }

    // Fetch transcript and title in parallel
    const [segments, title] = await Promise.all([
      fetchTranscript(videoId),
      fetchVideoTitle(videoId),
    ])

    if (segments.length === 0) {
      return NextResponse.json(
        { error: 'No transcript available for this video. The video may not have captions enabled.' },
        { status: 422 }
      )
    }

    const formattedTranscript = formatTranscriptForAnalysis(segments)
    const analysis = await analyzeTranscript(videoId, title, formattedTranscript)

    return NextResponse.json(analysis)
  } catch (err: unknown) {
    console.error('[/api/analyze]', err)
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
