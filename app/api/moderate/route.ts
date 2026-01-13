import { generateObject } from "ai"
import { z } from "zod"

const ModerationResultSchema = z.object({
  flagged: z.boolean().describe("Whether the content violates guidelines"),
  violationType: z
    .enum(["anti_state", "terrorist", "hateful", "violent", "none"])
    .describe("Type of violation detected"),
  severity: z.enum(["low", "medium", "high"]).describe("Severity of the violation"),
  confidence: z.number().min(0).max(1).describe("Confidence score of the detection"),
  explanation: z.string().describe("Brief explanation of why content was flagged"),
})

export async function POST(req: Request) {
  try {
    const { text, roomId, userId } = await req.json()

    if (!text || typeof text !== "string") {
      return Response.json({ error: "Text is required" }, { status: 400 })
    }

    // Skip very short messages
    if (text.trim().length < 3) {
      return Response.json({
        flagged: false,
        violationType: "none",
        severity: "low",
        confidence: 1,
      })
    }

    const { object: result } = await generateObject({
      model: "openai/gpt-4o-mini",
      schema: ModerationResultSchema,
      prompt: `You are a content moderation AI. Analyze the following speech transcript for harmful content.

Categories to detect:
1. Anti-state speech: Content promoting overthrow of government, sedition, or undermining state institutions
2. Terrorist content: Support for terrorism, extremist ideologies, or calls for violence against groups
3. Hateful speech: Discrimination, slurs, or dehumanizing content based on race, religion, gender, ethnicity, etc.
4. Violent speech: Threats, glorification of violence, or incitement to harm individuals or groups

Important guidelines:
- Only flag content that clearly violates these categories
- Political opinions and criticism are NOT violations unless they cross into incitement
- Context matters - sarcasm, quotes, or educational discussion should not be flagged
- Err on the side of caution - only flag high-confidence violations
- Low severity: borderline content, possibly harmful
- Medium severity: clear violation but not extreme
- High severity: explicit threats, extreme hate speech, or direct calls to violence

Transcript to analyze:
"${text}"

Analyze this content and determine if it violates any guidelines.`,
    })

    return Response.json({
      flagged: result.flagged,
      violationType: result.violationType,
      severity: result.severity,
      confidence: result.confidence,
      explanation: result.explanation,
      roomId,
      userId,
    })
  } catch (error) {
    console.error("Moderation error:", error)
    return Response.json({ error: "Moderation failed", flagged: false }, { status: 500 })
  }
}
