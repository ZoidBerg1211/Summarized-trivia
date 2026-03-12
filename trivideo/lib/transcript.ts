import { YoutubeTranscript } from 'youtube-transcript'

export type TranscriptSegment = {
  text: string
  offset: number // milliseconds
  duration: number
}

export function extractVideoId(url: string): string | null {
  try {
    const parsed = new URL(url)
    // Standard: https://www.youtube.com/watch?v=ID
    if (parsed.hostname.includes('youtube.com')) {
      return parsed.searchParams.get('v')
    }
    // Short: https://youtu.be/ID
    if (parsed.hostname === 'youtu.be') {
      return parsed.pathname.slice(1)
    }
    return null
  } catch {
    return null
  }
}

export async function fetchTranscript(videoId: string): Promise<TranscriptSegment[]> {
  const raw = await YoutubeTranscript.fetchTranscript(videoId)
  return raw.map((s) => ({
    text: s.text,
    offset: s.offset,
    duration: s.duration,
  }))
}

/**
 * Converts transcript segments into a single string with [MM:SS] markers
 * every `markerIntervalSeconds` seconds.
 */
export function formatTranscriptForAnalysis(
  segments: TranscriptSegment[],
  markerIntervalSeconds = 30
): string {
  let output = ''
  let lastMarkerTime = -markerIntervalSeconds

  for (const seg of segments) {
    const seconds = Math.floor(seg.offset / 1000)
    if (seconds - lastMarkerTime >= markerIntervalSeconds) {
      const mm = Math.floor(seconds / 60).toString().padStart(2, '0')
      const ss = (seconds % 60).toString().padStart(2, '0')
      output += `\n[${mm}:${ss}] `
      lastMarkerTime = seconds
    }
    output += seg.text.trim() + ' '
  }

  return output.trim()
}
