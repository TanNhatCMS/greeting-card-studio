import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured. Add your key in Settings > Secrets.'),
      { statusCode: 500, code: 'MISSING_API_KEY' }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function classifyGeminiError(err: unknown): {
  status: number;
  message: string;
  code: string;
  needsPaidKey: boolean;
} {
  const raw = err instanceof Error ? err.message : String(err);
  const statusMaybe =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : typeof err === 'object' && err !== null && 'statusCode' in err
        ? Number((err as { statusCode?: unknown }).statusCode)
        : 500;

  if (
    raw.includes('RESOURCE_EXHAUSTED') ||
    raw.includes('429') ||
    raw.toLowerCase().includes('quota') ||
    statusMaybe === 429
  ) {
    return {
      status: 429,
      code: 'QUOTA_EXCEEDED',
      needsPaidKey: true,
      message:
        'Live image generation requires a billing-enabled API key or additional quota. You can attach one in Settings > Secrets, or continue styling with our curated atelier motifs.',
    };
  }

  if (
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('API_KEY_INVALID') ||
    statusMaybe === 403 ||
    statusMaybe === 401
  ) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      needsPaidKey: true,
      message:
        'API key access was denied for this model. Check your key or select a billing-enabled key in Settings > Secrets.',
    };
  }

  return {
    status: statusMaybe >= 400 && statusMaybe < 600 ? statusMaybe : 500,
    code: 'GENERATION_FAILED',
    needsPaidKey: false,
    message: raw || 'Unable to complete Gemini generation right now.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.post('/api/cards/generate-text', async (req, res) => {
    try {
      const {
        occasion = 'Birthday',
        tone = 'Poetic',
        recipient = 'Clara Vance',
        sender = 'Julian',
        memories = '',
        motifTitle = 'Wild Poppies & Sage Foliage',
        motifSubtitle = 'Botanical Gouache with Gold Foil Trim',
        handLettered = true,
      } = req.body ?? {};

      const ai = createGeminiClient();

      const prompt = [
        `Compose an artisanal letterpress greeting card for the following brief:`,
        `- Occasion: ${String(occasion).slice(0, 80)}`,
        `- Sentiment Tone: ${String(tone).slice(0, 40)}`,
        `- Recipient: ${String(recipient).slice(0, 80)}`,
        `- Sender: ${String(sender).slice(0, 80)}`,
        `- Personal Anecdotes & Memories: ${String(memories).slice(0, 600) || 'A warm seasonal wish celebrating shared joy.'}`,
        `- Preferred Botanical / Visual Motif: ${String(motifTitle).slice(0, 120)} (${String(motifSubtitle).slice(0, 140)})`,
        `- Format preference: ${handLettered ? 'Intimate hand-lettered stationery cadence' : 'Crisp modern editorial typography'}`,
        ``,
        `Return JSON matching the schema with:`,
        `1. headline: Evocative front-cover title (3 to 7 words, title case, poetic and fresh—never generic clichés).`,
        `2. message: Front-cover sentiment quote (1 to 2 lyrical sentences, 14 to 28 words) that fits gracefully on a 3:4 card cover.`,
        `3. insideMessage: A warm, deeply personal 2 to 4 sentence note for the inside page that naturally weaves in the sender's specific memories.`,
        `4. closingSignature: A refined short closing phrase followed by the sender's name (e.g., "Always yours, ${sender || 'Julian'}" or "With endless warmth, ${sender || 'Julian'}").`,
        `5. artPrompt: A vivid 2-sentence art direction prompt for a 3:4 artisanal watercolor & gouache botanical greeting card cover illustration on warm textured cream cotton paper (#fcf9f4) with terracotta (#9f3c16), botanical sage (#446557), warm umber, and delicate gold foil accents, explicitly containing NO text or letters.`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are the head stationery writer and creative director at an heirloom European letterpress greeting card atelier. Your prose is luminous, tactile, emotionally authentic, and tailored tightly to the requested tone (Warm, Witty, or Poetic).',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description: 'Front cover headline, 3 to 7 words in title case.',
              },
              message: {
                type: Type.STRING,
                description: 'Front cover short sentiment quote, 14 to 28 words.',
              },
              insideMessage: {
                type: Type.STRING,
                description: 'Inside page heartfelt letter, 2 to 4 sentences.',
              },
              closingSignature: {
                type: Type.STRING,
                description: 'Closing salutation including sender name.',
              },
              artPrompt: {
                type: Type.STRING,
                description:
                  'Detailed painterly 3:4 paper-goods botanical illustration prompt with no text.',
              },
            },
            required: [
              'headline',
              'message',
              'insideMessage',
              'closingSignature',
              'artPrompt',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini returned an empty response.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        headline: String(parsed.headline ?? '').trim(),
        message: String(parsed.message ?? '').trim(),
        insideMessage: String(parsed.insideMessage ?? '').trim(),
        closingSignature: String(parsed.closingSignature ?? '').trim(),
        artPrompt: String(parsed.artPrompt ?? '').trim(),
      });
    } catch (err) {
      const info = classifyGeminiError(err);
      res.status(info.status).json({
        error: info.message,
        code: info.code,
        needsPaidKey: info.needsPaidKey,
      });
    }
  });

  app.post('/api/cards/generate-artwork', async (req, res) => {
    try {
      const {
        artPrompt = '',
        motifTitle = 'Wild Poppies & Sage Foliage',
        foilLabel = 'Gold Stamped',
      } = req.body ?? {};

      const ai = createGeminiClient();
      const fullPrompt = [
        String(artPrompt).trim() ||
          `Artisanal botanical watercolor and gouache illustration of ${motifTitle} on rich textured cream deckle-edge cotton paper.`,
        `Palette: warm cream stationery paper (#fcf9f4), terracotta sienna (#9f3c16), muted botanical sage green (#446557), warm taupe shadows, and subtle ${foilLabel.toLowerCase()} metallic line highlights.`,
        `Fine European letterpress stationery aesthetic, soft diffused morning window lighting, balanced vertical 3:4 composition with airy margins. Strictly no text, no letters, no words, no watermark.`,
      ].join(' ');

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: {
          parts: [{ text: fullPrompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: '3:4',
          },
        },
      });

      let artworkUrl: string | null = null;
      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType ?? 'image/png';
          artworkUrl = `data:${mime};base64,${part.inlineData.data}`;
          break;
        }
      }

      if (!artworkUrl) {
        res.status(502).json({
          error: 'The image model completed without returning artwork data.',
          code: 'EMPTY_IMAGE',
          needsPaidKey: false,
        });
        return;
      }

      res.json({ artworkUrl });
    } catch (err) {
      const info = classifyGeminiError(err);
      res.status(info.status).json({
        error: info.message,
        code: info.code,
        needsPaidKey: info.needsPaidKey,
      });
    }
  });

  // Safe image proxy limited strictly to Google-hosted Stitch preview artwork so canvas 3:4 PNG export never hits CORS tainting
  app.get('/api/proxy-image', async (req, res) => {
    try {
      const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
      const parsed = new URL(rawUrl);
      if (
        parsed.protocol !== 'https:' ||
        parsed.hostname !== 'lh3.googleusercontent.com'
      ) {
        res.status(400).json({ error: 'Unsupported image origin.' });
        return;
      }

      const upstream = await fetch(parsed.toString());
      if (!upstream.ok) {
        res.status(502).json({ error: 'Failed to fetch upstream image.' });
        return;
      }

      const contentType = upstream.headers.get('content-type') || 'image/jpeg';
      const arrayBuffer = await upstream.arrayBuffer();
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(Buffer.from(arrayBuffer));
    } catch {
      res.status(400).json({ error: 'Invalid image URL.' });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Atelier Greeting Card Studio listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
