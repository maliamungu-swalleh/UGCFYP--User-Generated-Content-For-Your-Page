import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  generateAiBusinessDraft,
  mapGeminiError,
  validateAiRequest,
} from './server/aiToolsHandler.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '256kb' }));

app.post('/api/ai-tools/generate', async (req, res) => {
  const validated = validateAiRequest(req.body);
  if (!validated.ok) {
    res.status(400).json({ error: validated.error });
    return;
  }

  try {
    const result = await generateAiBusinessDraft(validated.data);
    res.json(result);
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

const distDir = path.resolve(__dirname, 'dist');
app.use(express.static(distDir));

// SPA fallback for client-side routes
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    next();
    return;
  }
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(`UGCFYP server listening on http://localhost:${port}`);
});
