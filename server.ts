import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { enrichProductDeterministic } from './src/services/enrichmentEngine.ts';
import { RawProduct, EnrichedProduct } from './src/types.ts';
import { REFERENCE_PATTERNS } from './src/data/referencePatterns.ts';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));

// Initialize GoogleGenAI client lazily or when GEMINI_API_KEY is present
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Health endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    geminiAvailable: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString()
  });
});

// Get reference rules
app.get('/api/rules', (req, res) => {
  res.json({
    patterns: REFERENCE_PATTERNS,
    totalRules: REFERENCE_PATTERNS.length,
    goldenDatasetCount: 200
  });
});

// Single Product Enrichment (Deterministic + Optional Gemini AI Enhancement)
app.post('/api/enrich-single', async (req, res) => {
  try {
    const raw: RawProduct = req.body.raw;
    const useAi: boolean = req.body.useAi ?? false;
    const customPrompt: string = req.body.customPrompt || '';

    if (!raw || !raw.Mfg_Part_Num) {
      return res.status(400).json({ error: 'Missing raw product data or Mfg_Part_Num' });
    }

    // Step 1: Run deterministic reference-pattern based enrichment
    const baseEnriched: EnrichedProduct = enrichProductDeterministic(raw);

    const ai = getGenAI();
    if (useAi && ai) {
      try {
        const prompt = `You are an expert Unilog Industrial Product Data Catalog Architect.
Enrich this raw product record strictly adhering to the 200-row Reference Dataset delivery schema and Unilog standards.

Raw Product:
- Part Number: ${raw.Mfg_Part_Num}
- Description: ${raw.Part_Desc}
- Manufacturer Input: ${raw.Part_Manuf}
- Brand Inputs: E1: ${raw.E1_Brand}, Unilog: ${raw.Unilog_Brand}, DIB: ${raw.DIB_Brand}

Current Baseline Extracted:
- Manufacturer: ${baseEnriched.MANUFACTURER_NAME}
- Brand: ${baseEnriched.BRAND_NAME}
- Classpath: ${baseEnriched.Classpath}

${customPrompt ? `Additional Instructions: ${customPrompt}` : ''}

Return a JSON object containing refined properties:
{
  "MANUFACTURER_NAME": "Official legal corporation name",
  "BRAND_NAME": "Standard brand name with registered mark if applicable (e.g. Milwaukee®, DEWALT®, Trex®)",
  "TRADE_NAME": "Series or sub-brand name",
  "Classpath": "TopCategory>SubCategory>FineCategory",
  "Product_Name": "Normalized base noun product title",
  "INVOICE_DESC": "MAX 40 CHARS STRICT UPPERCASE INVOICE SUMMARY",
  "SHORT_DESC": "Concise standard marketing description",
  "LONG_DESC1": "Detailed technical spec listing comma separated",
  "MARKETING_DESCRIPTION": "2-3 sentence professional industrial narrative",
  "ITEM_FEATURES": ["Feature bullet 1", "Feature bullet 2", "Feature bullet 3", "Feature bullet 4"],
  "attributes": [
    {"index": 1, "label": "Voltage Rating", "value": "120", "uom": "V"},
    {"index": 2, "label": "Material", "value": "Stainless Steel", "uom": ""}
  ]
}`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.7-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                MANUFACTURER_NAME: { type: Type.STRING },
                BRAND_NAME: { type: Type.STRING },
                TRADE_NAME: { type: Type.STRING },
                Classpath: { type: Type.STRING },
                Product_Name: { type: Type.STRING },
                INVOICE_DESC: { type: Type.STRING },
                SHORT_DESC: { type: Type.STRING },
                LONG_DESC1: { type: Type.STRING },
                MARKETING_DESCRIPTION: { type: Type.STRING },
                ITEM_FEATURES: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                attributes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      index: { type: Type.INTEGER },
                      label: { type: Type.STRING },
                      value: { type: Type.STRING },
                      uom: { type: Type.STRING }
                    },
                    required: ['label', 'value']
                  }
                }
              }
            }
          }
        });

        if (response.text) {
          const aiData = JSON.parse(response.text);
          if (aiData.MANUFACTURER_NAME) baseEnriched.MANUFACTURER_NAME = aiData.MANUFACTURER_NAME;
          if (aiData.BRAND_NAME) baseEnriched.BRAND_NAME = aiData.BRAND_NAME;
          if (aiData.TRADE_NAME) baseEnriched.TRADE_NAME = aiData.TRADE_NAME;
          if (aiData.Classpath) baseEnriched.Classpath = aiData.Classpath;
          if (aiData.Product_Name) baseEnriched.Product_Name = aiData.Product_Name;
          if (aiData.INVOICE_DESC) baseEnriched.INVOICE_DESC = aiData.INVOICE_DESC.slice(0, 40).toUpperCase();
          if (aiData.SHORT_DESC) baseEnriched.SHORT_DESC = aiData.SHORT_DESC;
          if (aiData.LONG_DESC1) baseEnriched.LONG_DESC1 = aiData.LONG_DESC1;
          if (aiData.MARKETING_DESCRIPTION) baseEnriched.MARKETING_DESCRIPTION = aiData.MARKETING_DESCRIPTION;
          if (Array.isArray(aiData.ITEM_FEATURES) && aiData.ITEM_FEATURES.length > 0) {
            baseEnriched.ITEM_FEATURES = aiData.ITEM_FEATURES;
          }
          if (Array.isArray(aiData.attributes) && aiData.attributes.length > 0) {
            baseEnriched.attributes = aiData.attributes.map((a: any, i: number) => ({
              index: i + 1,
              label: a.label || '',
              value: a.value || '',
              uom: a.uom || ''
            }));
          }

          baseEnriched.method = 'ai_gemini';
          baseEnriched.confidence.overall = Math.min(99, baseEnriched.confidence.overall + 8);
          baseEnriched.confidence.descriptionScore = 98;
          baseEnriched.confidence.taxonomyScore = 98;
          baseEnriched.status = 'approved';
        }
      } catch (aiErr) {
        console.warn('Gemini AI enhancement failed, returning deterministic baseline:', aiErr);
      }
    }

    res.json(baseEnriched);
  } catch (err: any) {
    console.error('Error in enrich-single:', err);
    res.status(500).json({ error: err.message || 'Enrichment failed' });
  }
});

// Batch Product Enrichment
app.post('/api/enrich-batch', async (req, res) => {
  try {
    const rawList: RawProduct[] = req.body.items || [];
    if (!Array.isArray(rawList) || rawList.length === 0) {
      return res.status(400).json({ error: 'No products provided' });
    }

    const results: EnrichedProduct[] = rawList.map(raw => enrichProductDeterministic(raw));
    res.json({
      total: results.length,
      approved: results.filter(r => r.status === 'approved').length,
      review: results.filter(r => r.status === 'review').length,
      items: results
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Batch enrichment failed' });
  }
});

// Setup Vite development server / production static handling
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Unilog Industrial Product Enrichment Platform running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
