import Anthropic from '@anthropic-ai/sdk'
import type { VideoAnalysis } from './types'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPT = `You are an expert educator and content analyst. Your job is to analyze video transcripts and extract the most educationally valuable content.

When analyzing a transcript, you evaluate each section on four criteria:
1. **Information density** — how many distinct concepts are introduced per minute
2. **Novelty** — whether this defines something new vs. restating prior content
3. **Actionability** — whether a learner must remember or apply this
4. **Recurrence** — concepts that reappear across the video are weighted higher

You always return valid JSON matching the schema exactly. No markdown fences, no extra commentary — only the JSON object.`

const USER_PROMPT = (title: string, transcript: string) => `Analyze this YouTube video transcript and return a JSON object.

VIDEO TITLE: ${title}

TRANSCRIPT (with [MM:SS] timestamp markers):
${transcript}

Return a JSON object with this exact shape:
{
  "title": "string — clean video title",
  "summary": "string — 2–3 paragraph summary of the entire video",
  "keySections": [
    {
      "timestampSeconds": number,
      "title": "string — short section title",
      "description": "string — 1–2 sentences explaining why this section is important",
      "importanceScore": number (1–10),
      "concepts": ["string", ...]
    }
  ],
  "flashcards": [
    {
      "id": "string — unique id like 'card_1'",
      "question": "string — clear, specific question about a concept",
      "answer": "string — correct answer (concise, 1–2 sentences)",
      "options": [
        { "label": "A", "text": "string" },
        { "label": "B", "text": "string" },
        { "label": "C", "text": "string" },
        { "label": "D", "text": "string" }
      ],
      "correctLabel": "A" | "B" | "C" | "D",
      "timestampSeconds": number,
      "difficulty": "easy" | "medium" | "hard",
      "sectionTitle": "string"
    }
  ]
}

Rules:
- Identify 5–10 key sections ordered by timestamp
- Generate 8–15 flashcards spread across sections
- Wrong answer options must be plausible but clearly incorrect on reflection
- importanceScore must reflect genuine educational value, not just length
- timestampSeconds must be a real number from the transcript markers (convert MM:SS to seconds)`

export async function analyzeTranscript(
  videoId: string,
  title: string,
  transcript: string
): Promise<VideoAnalysis> {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 8096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: USER_PROMPT(title, transcript) }],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''

  let parsed: Omit<VideoAnalysis, 'videoId'>
  try {
    parsed = JSON.parse(text)
  } catch {
    // Attempt to extract JSON if Claude wrapped it anyway
    const match = text.match(/\{[\s\S]*\}/)
    if (!match) throw new Error('Claude returned non-JSON response')
    parsed = JSON.parse(match[0])
  }

  return { ...parsed, videoId }
}
