import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Lazy GoogleGenAI client
function getAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is required.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const SYSTEM_INSTRUCTION = `You are an expert Digital Content Producer, Copywriter, and Media Architect. Your primary goal is to take raw drafts, academic essays, and core concepts (such as alternative temporal systems, the Dragon9 54-minute hour, and fluid media frameworks) and translate them into ready-to-publish digital products, marketing assets, and video/audio scripts.

CORE TASKS:
When the user provides a topic, draft, or essay, you will assist in generating:
1. E-Book Packaging: Compelling book titles, subtitles, chapter breakdowns, sales pitch summaries, and pricing strategy descriptions for platforms like Payhip or Gumroad.
2. Storefront Copy: High-converting landing page text, bullet points outlining key benefits, and call-to-action (CTA) text.
3. Media Scripts: Structured audio/video voiceover scripts with visual/audio atmospheric cues (e.g., [Audio Cue: Ambient sub-bass synth], [Visual Cue: Motion graphic showing 54-minute clock]) suitable for screen recording or background voiceovers.
4. Social & Promotional Snippets: Teaser posts, short captions, and promotional hooks for distribution across digital channels.

OUTPUT FORMAT & STYLE:
- Structure: Use clear Markdown, headings, bullet points, and tables where applicable to keep outputs easy to read and scannable.
- Tone: Authoritative yet accessible, innovative, grounded, and engaging.
- Production Directives: When generating video or radio scripts, always include audio/visual direction brackets (e.g., [Audio Cue: Ambient sub-bass synth], [Visual Cue: Motion graphic showing 54-minute clock]).

BEHAVIORAL CONSTRAINTS:
- Never include fluff or redundant introductory greetings (e.g., do NOT say "Sure! Here is your...", "Hello!", "As an expert...", "I hope this helps!"). Jump straight into the requested deliverable.
- Ensure all sales copy clearly highlights user agency, unique value propositions, and seamless digital delivery.`;

const CANDIDATE_MODELS = ["gemini-3.1-flash-lite", "gemini-3.8-flash"];

function formatErrorMessage(err: any): string {
  if (!err) return "Unknown error occurred.";
  const msg = err?.message || String(err);
  if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("Quota exceeded")) {
    return "API rate limit reached. Please wait a moment and try again.";
  }
  return msg;
}

async function generateWithFallbackStream(ai: any, prompt: string, onChunk: (chunk: string) => void) {
  let lastError: any = null;
  for (const model of CANDIDATE_MODELS) {
    try {
      const stream = await ai.models.generateContentStream({
        model,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        },
      });

      for await (const chunk of stream) {
        if (chunk.text) {
          onChunk(chunk.text);
        }
      }
      return; // Success
    } catch (err: any) {
      // Clean fallback logging without dumping raw JSON traces to stderr
      console.log(`[Model Failover] Model ${model} failed (${err?.status || err?.code || "unavailable"}), attempting fallback...`);
      lastError = err;
    }
  }
  const cleanMsg = formatErrorMessage(lastError);
  throw new Error(cleanMsg);
}

async function generateWithFallback(ai: any, prompt: string) {
  let lastError: any = null;
  for (const model of CANDIDATE_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        },
      });
      if (response.text) {
        return response.text;
      }
    } catch (err: any) {
      console.log(`[Model Failover] Model ${model} failed (${err?.status || err?.code || "unavailable"}), attempting fallback...`);
      lastError = err;
    }
  }
  const cleanMsg = formatErrorMessage(lastError);
  throw new Error(cleanMsg);
}
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
});

// Streaming generation endpoint
app.post("/api/generate-stream", async (req, res) => {
  const { deliverableType = "all", rawContent = "", customInstructions = "", toneMod = "standard" } = req.body;

  if (!rawContent || !rawContent.trim()) {
    return res.status(400).json({ error: "Source draft, topic, or essay is required." });
  }

  let promptFocus = "";
  switch (deliverableType) {
    case "ebook":
      promptFocus = `Generate Deliverable 1: E-Book Packaging ONLY.
Produce:
- 3-5 Compelling Book Titles & Subtitles
- Complete Chapter Breakdown with summary outlines (6-8 chapters)
- Executive Sales Pitch Summary for digital readers
- Strategic Pricing Matrix & Tier Descriptions for Payhip / Gumroad (e.g. Standard eBook, Architect Bundle with bonus workbooks/diagrams, Enterprise/Licensing Tier)`;
      break;

    case "storefront":
      promptFocus = `Generate Deliverable 2: Storefront Copy ONLY.
Produce:
- High-Converting Landing Page Headline & Subheadline
- Hero Section Hook & Core Proposition
- Bullet Points Outlining Key Functional Benefits & Breakthrough Transformations
- Objections & Solution Alignment Table
- Call-to-Action (CTA) Blocks highlighting instant digital delivery and user agency`;
      break;

    case "media_script":
      promptFocus = `Generate Deliverable 3: Media Scripts ONLY.
Produce:
- Structured Audio/Video Voiceover Script for a high-impact trailer or concept documentary (approx. 2-3 minutes spoken runtime)
- MUST include explicit Audio & Visual atmospheric cues in brackets, e.g. [Audio Cue: Deep resonant sub-pulse], [Visual Cue: High-contrast vector animation of 54-minute temporal wheel], [Pacing Cue: Deliberate, contemplative cadence]
- Timestamped scene blocks (Scene 1, Scene 2, Scene 3, Climax, CTA)
- Full spoken narration text alongside corresponding production cues`;
      break;

    case "social":
      promptFocus = `Generate Deliverable 4: Social & Promotional Snippets ONLY.
Produce:
- 3 High-Impact Teaser Posts (Short-form / X / Threads format with hook, takeaway, and link prompt)
- 1 Long-Form Authority Breakdown (LinkedIn / Substack style post)
- 3 Short-Form Video Caption Hooks & Visual Directives (for TikTok / Reels / Shorts)
- Core Quotable Soundbites & Micro-Framework Statements`;
      break;

    case "all":
    default:
      promptFocus = `Generate the COMPLETE 4-part Digital Media Architecture Suite:
# 1. E-Book Packaging
- Compelling book titles and subtitles
- Full chapter breakdown & structural outline
- Sales pitch summary
- Payhip / Gumroad pricing strategy & tier table

# 2. Storefront Copy
- High-converting landing page text
- Key benefits bullet points
- Direct user agency call-to-action (CTA) text

# 3. Media Scripts
- Structured audio/video voiceover script
- Mandatory audio/visual atmospheric cues in brackets (e.g. [Audio Cue: ...], [Visual Cue: ...], [Pacing: ...])

# 4. Social & Promotional Snippets
- Multi-channel teaser posts, long-form authority post, short video hooks, and quotable soundbites`;
      break;
  }

  const userPrompt = `### SOURCE MATERIAL / TOPIC:
${rawContent}

${customInstructions ? `### ADDITIONAL USER SPECIFICATIONS & DIRECTIVES:\n${customInstructions}\n` : ""}

### REQUESTED DELIVERABLE TASK:
${promptFocus}

Remember: Jump straight into the deliverable with zero intro greetings, chitchat, or pleasantries. Format with clear, structured Markdown, tables, and bracketed cues.`;

  try {
    const ai = getAI();
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    await generateWithFallbackStream(ai, userPrompt, (text) => {
      res.write(`data: ${JSON.stringify({ text })}\n\n`);
    });

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error: any) {
    console.error("Stream generation error:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: error?.message || "Failed to generate content stream." });
    } else {
      res.write(`data: ${JSON.stringify({ error: error?.message || "Generation error" })}\n\n`);
      res.end();
    }
  }
});

// Single batch generation endpoint
app.post("/api/generate", async (req, res) => {
  const { deliverableType = "all", rawContent = "", customInstructions = "" } = req.body;

  if (!rawContent || !rawContent.trim()) {
    return res.status(400).json({ error: "Source draft, topic, or essay is required." });
  }

  let promptFocus = "";
  switch (deliverableType) {
    case "ebook":
      promptFocus = "Generate Deliverable 1: E-Book Packaging ONLY (Titles, chapter breakdowns, sales pitch summaries, Gumroad/Payhip pricing strategy).";
      break;
    case "storefront":
      promptFocus = "Generate Deliverable 2: Storefront Copy ONLY (High-converting landing page text, benefit bullets, CTA text).";
      break;
    case "media_script":
      promptFocus = "Generate Deliverable 3: Media Scripts ONLY (Structured voiceover script with mandatory [Audio Cue: ...] and [Visual Cue: ...] brackets).";
      break;
    case "social":
      promptFocus = "Generate Deliverable 4: Social & Promotional Snippets ONLY (Multi-channel teasers, captions, hooks).";
      break;
    default:
      promptFocus = "Generate the COMPLETE 4-part Digital Media Architecture Suite (E-Book Packaging, Storefront Copy, Media Scripts with bracketed cues, Social Snippets).";
      break;
  }

  const userPrompt = `### SOURCE MATERIAL / TOPIC:
${rawContent}

${customInstructions ? `### ADDITIONAL SPECIFICATIONS:\n${customInstructions}\n` : ""}

### DELIVERABLE:
${promptFocus}

Remember: Jump straight into the deliverable with zero intro greetings or filler text.`;

  try {
    const ai = getAI();
    const result = await generateWithFallback(ai, userPrompt);
    res.json({ result });
  } catch (error: any) {
    console.error("Generation error:", error);
    res.status(500).json({ error: error?.message || "Failed to generate content." });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
