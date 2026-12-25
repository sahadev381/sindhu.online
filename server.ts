import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please verify your API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function handleAiError(res: Response, err: unknown, label: string) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[${label}] error:`, message);
  const lower = message.toLowerCase();
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('not configured')) {
    res.status(503).json({
      error:
        'AI service requires a valid Gemini API key. Please check Settings > Secrets and try again.',
    });
    return;
  }
  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    res.status(429).json({
      error: 'AI quota reached temporarily. Please wait a moment or check Settings > Secrets.',
    });
    return;
  }
  res.status(502).json({
    error: `Unable to reach AI ${label} right now. Please try again in a moment.`,
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.post('/api/ai/agri-advisor', async (req: Request, res: Response) => {
    try {
      const { crop, region, season, issue, lang } = req.body ?? {};
      const safeCrop = String(crop || 'Vegetables').trim().slice(0, 80);
      const safeRegion = String(region || 'Sindhupalchok (Mid-Hills 1200m)').trim().slice(0, 100);
      const safeSeason = String(season || 'Monsoon / Current Season').trim().slice(0, 60);
      const safeIssue = String(issue || 'General yield improvement and disease prevention')
        .trim()
        .slice(0, 500);
      const isNepali = lang === 'ne';

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: [
          'You are an experienced Nepali agricultural extension officer specializing in Sindhupalchok and Nepal mid-hill/high-hill farming.',
          'Provide practical, safe, field-ready advice tailored to smallholder terrace farms.',
          isNepali
            ? 'Respond completely in clear, natural Nepali (Devanagari script) for every text field.'
            : 'Respond in clear, concise English with locally relevant Nepal terms where helpful.',
          'Keep action steps crisp and specific. Avoid dangerous chemical over-application.',
        ].join(' '),
        input: `Crop: ${safeCrop}\nLocation/Altitude: ${safeRegion}\nSeason/Soil: ${safeSeason}\nFarmer Question/Issue: ${safeIssue}\n\nProvide structured farming guidance.`,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
              diagnosis: { type: 'string' },
              actionSteps: {
                type: 'array',
                items: { type: 'string' },
              },
              organicTips: {
                type: 'array',
                items: { type: 'string' },
              },
              recommendedSupplies: {
                type: 'array',
                items: { type: 'string' },
              },
              warningNote: { type: 'string' },
            },
            required: [
              'summary',
              'diagnosis',
              'actionSteps',
              'organicTips',
              'recommendedSupplies',
              'warningNote',
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'No advice returned by AI service.' });
        return;
      }
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err, 'Agri Advisor');
    }
  });

  app.post('/api/ai/crop-scan', async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType, cropHint, lang } = req.body ?? {};
      const cleanBase64 = String(imageBase64 || '').replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      const safeMime =
        mimeType === 'image/png' || mimeType === 'image/webp' ? mimeType : 'image/jpeg';
      if (!cleanBase64 || cleanBase64.length < 32) {
        res.status(400).json({ error: 'Please upload a valid crop or leaf photo to scan.' });
        return;
      }
      const isNepali = lang === 'ne';
      const safeHint = String(cropHint || 'Field crop').trim().slice(0, 80);

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: [
          'You are a Nepali plant pathologist and Sindhupalchok terrace farming specialist.',
          'Inspect the provided crop or leaf image carefully and identify visible disease, nutrient deficiency, pest damage, or healthy growth.',
          'Provide practical, safe organic and field-tested recommendations for smallholder farmers.',
          isNepali
            ? 'Respond completely in clear, natural Nepali (Devanagari script) for every text field.'
            : 'Respond in clear, concise English.',
        ].join(' '),
        input: [
          {
            type: 'image',
            mime_type: safeMime,
            data: cleanBase64,
          },
          {
            type: 'text',
            text: `Crop hint: ${safeHint}. Scan this photo for diseases, pests, or nutrient deficiencies and return structured guidance.`,
          },
        ],
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
              diagnosis: { type: 'string' },
              actionSteps: { type: 'array', items: { type: 'string' } },
              organicTips: { type: 'array', items: { type: 'string' } },
              recommendedSupplies: { type: 'array', items: { type: 'string' } },
              warningNote: { type: 'string' },
            },
            required: [
              'summary',
              'diagnosis',
              'actionSteps',
              'organicTips',
              'recommendedSupplies',
              'warningNote',
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'No scan diagnosis returned by AI service.' });
        return;
      }
      res.json(JSON.parse(raw));
    } catch (err) {
      handleAiError(res, err, 'Crop Scanner');
    }
  });

  app.post('/api/ai/trip-planner', async (req: Request, res: Response) => {
    try {
      const { destination, days, budgetNpr, travelers, interests, lang } = req.body ?? {};
      const safeDest = String(destination || 'Ama Yangri & Helambu, Sindhupalchok')
        .trim()
        .slice(0, 120);
      const safeDays = Math.min(7, Math.max(1, Number(days) || 2));
      const safeBudget = Math.max(1000, Math.min(500000, Number(budgetNpr) || 8500));
      const safeTravelers = Math.min(20, Math.max(1, Number(travelers) || 2));
      const safeInterests = String(interests || 'Sunrise views, local food, homestays, culture')
        .trim()
        .slice(0, 240);
      const isNepali = lang === 'ne';

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: [
          'You are a knowledgeable Nepal and Sindhupalchok travel planner.',
          'Create realistic, safe, day-by-day itineraries with accurate mountain travel pacing, Araniko/Melamchi road awareness, homestay/lodge tips, and realistic NPR cost estimates.',
          isNepali
            ? 'Respond completely in clear, natural Nepali (Devanagari script) for every text field.'
            : 'Respond in clear, engaging English.',
        ].join(' '),
        input: `Destination: ${safeDest}\nDuration: ${safeDays} days\nTravelers: ${safeTravelers}\nBudget: NPR ${safeBudget}\nInterests: ${safeInterests}\n\nGenerate a practical day-by-day Nepal trip plan.`,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              bestSeason: { type: 'string' },
              estimatedBudgetNpr: { type: 'integer' },
              transportTip: { type: 'string' },
              daysPlan: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    day: { type: 'integer' },
                    title: { type: 'string' },
                    highlights: {
                      type: 'array',
                      items: { type: 'string' },
                    },
                    stayTip: { type: 'string' },
                  },
                  required: ['day', 'title', 'highlights', 'stayTip'],
                },
              },
              packingList: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: [
              'title',
              'bestSeason',
              'estimatedBudgetNpr',
              'transportTip',
              'daysPlan',
              'packingList',
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'No itinerary returned by AI service.' });
        return;
      }
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err, 'Trip Planner');
    }
  });

  app.post('/api/ai/listing-writer', async (req: Request, res: Response) => {
    try {
      const { notes, vertical, category, priceHintNpr, location, lang } = req.body ?? {};
      const safeNotes = String(notes || '').trim().slice(0, 600);
      if (!safeNotes) {
        res.status(400).json({ error: 'Please enter a short description or rough notes about your item.' });
        return;
      }
      const safeVertical = String(vertical || 'market').trim().slice(0, 24);
      const safeCategory = String(category || 'general').trim().slice(0, 40);
      const safeLocation = String(location || 'Sindhupalchok').trim().slice(0, 80);
      const safePriceHint = Number(priceHintNpr) > 0 ? Number(priceHintNpr) : undefined;
      const isNepali = lang === 'ne';

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: [
          'You are an e-commerce copywriter for a local marketplace in Sindhupalchok and Nepal.',
          'Turn rough vendor notes into a crisp, trustworthy, high-converting listing draft with realistic NPR pricing.',
          isNepali
            ? 'Respond completely in natural Nepali (Devanagari script) for title, subtitle, specs, and seoTags.'
            : 'Respond in clear, punchy English tailored to Nepal buyers.',
          'Keep specs concise (single line separated by middots). Suggested price must be a realistic positive integer in NPR.',
        ].join(' '),
        input: `Vertical: ${safeVertical}\nCategory: ${safeCategory}\nLocation: ${safeLocation}\nPrice Hint: ${safePriceHint ? `NPR ${safePriceHint}` : 'Not provided'}\nVendor Notes: ${safeNotes}\n\nGenerate a structured marketplace listing draft.`,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              subtitle: { type: 'string' },
              category: { type: 'string' },
              specs: { type: 'string' },
              suggestedPriceNpr: { type: 'integer' },
              seoTags: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['title', 'subtitle', 'category', 'specs', 'suggestedPriceNpr', 'seoTags'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'No listing draft returned by AI service.' });
        return;
      }
      res.json(JSON.parse(raw));
    } catch (err) {
      handleAiError(res, err, 'Listing Writer');
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next) => {
      if (req.method === 'GET' && !req.path.startsWith('/api/')) {
        const indexPath = path.join(distDir, 'index.html');
        if (fs.existsSync(indexPath)) {
          res.sendFile(indexPath);
          return;
        }
      }
      next();
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SINDU ONLINE server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
