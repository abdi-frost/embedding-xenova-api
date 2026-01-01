# Embedding Microservice

A lightweight, high-performance microservice for generating text embeddings using Xenova Transformers. Built with Fastify for optimal performance.

## Features

- 🚀 **Fast**: Built on Fastify, one of the fastest Node.js frameworks
- 🤖 **Smart**: Uses Xenova all-MiniLM-L6-v2 for high-quality embeddings
- 🔒 **Secure**: CORS-enabled with configurable origins
- 📦 **Lightweight**: Minimal dependencies, optimized for microservice deployment
- 🎯 **Simple**: Single endpoint for easy integration
- 🔄 **Batch Support**: Process multiple texts in one request

## API Endpoints

### `GET /`
Returns service information and API documentation.

### `GET /health`
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-01-01T00:00:00.000Z",
  "modelLoaded": true
}
```

### `POST /embed`
Generate embedding for a single text.

**Request:**
```json
{
  "text": "Your text here"
}
```

**Response:**
```json
{
  "embedding": [0.123, -0.456, ...],
  "dimension": 384,
  "text": "Your text here"
}
```

**Constraints:**
- Text length: 1-10,000 characters
- Returns 384-dimensional vector

### `POST /embed/batch`
Generate embeddings for multiple texts in one request.

**Request:**
```json
{
  "texts": ["First text", "Second text", "Third text"]
}
```

**Response:**
```json
{
  "embeddings": [[0.123, ...], [0.456, ...], [0.789, ...]],
  "count": 3,
  "dimension": 384
}
```

**Constraints:**
- Array length: 1-100 texts
- Each text: 1-10,000 characters

## Local Development

### Prerequisites

- Node.js 18 or higher
- pnpm (or npm)

### Setup

1. Install dependencies:
```bash
cd embedding-service
pnpm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Configure environment variables:
```env
PORT=3001
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:3000,https://your-app.com
```

4. Start development server:
```bash
pnpm dev
```

The service will be available at `http://localhost:3001`

### Testing

Test the service with curl:

```bash
# Health check
curl http://localhost:3001/health

# Single embedding
curl -X POST http://localhost:3001/embed \
  -H "Content-Type: application/json" \
  -d '{"text": "This is a test"}'

# Batch embeddings
curl -X POST http://localhost:3001/embed/batch \
  -H "Content-Type: application/json" \
  -d '{"texts": ["First text", "Second text"]}'
```

## Railway Deployment

### Option 1: Deploy with Railway CLI

1. Install Railway CLI:
```bash
npm install -g @railway/cli
```

2. Login to Railway:
```bash
railway login
```

3. Initialize and deploy:
```bash
cd embedding-service
railway init
railway up
```

4. Set environment variables:
```bash
railway variables set ALLOWED_ORIGINS="https://your-main-app.vercel.app"
```

### Option 2: Deploy via GitHub

1. Push your code to GitHub:
```bash
git add .
git commit -m "Add embedding service"
git push
```

2. In Railway dashboard:
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Set root directory to `embedding-service`
   - Railway will auto-detect the Dockerfile

3. Configure environment variables in Railway dashboard:
   - `ALLOWED_ORIGINS`: Your main app URL(s)
   - `PORT`: Leave empty (Railway sets automatically)
   - `NODE_ENV`: production

### Option 3: One-Click Deploy

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new)

After deployment, Railway will provide you with a public URL like:
`https://embedding-service-production.up.railway.app`

## Integration with Main App

Update your main application to use the embedding service:

```typescript
// lib/embed.ts
const EMBEDDING_SERVICE_URL = process.env.EMBEDDING_SERVICE_URL || 'http://localhost:3001';

export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await fetch(`${EMBEDDING_SERVICE_URL}/embed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    throw new Error('Failed to generate embedding');
  }

  const data = await response.json();
  return data.embedding;
}

// For batch processing
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const response = await fetch(`${EMBEDDING_SERVICE_URL}/embed/batch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texts }),
  });

  if (!response.ok) {
    throw new Error('Failed to generate embeddings');
  }

  const data = await response.json();
  return data.embeddings;
}
```

Add to your main app's `.env`:
```env
EMBEDDING_SERVICE_URL=https://your-service.up.railway.app
```

## Performance

- First request: ~2-3s (model loading)
- Subsequent requests: ~100-300ms per embedding
- Batch processing: More efficient for multiple texts
- Memory usage: ~500MB (includes model)

## Monitoring

Railway provides built-in monitoring:
- View logs in real-time
- Monitor CPU and memory usage
- Set up alerts for downtime
- Track request metrics

## Troubleshooting

### Model fails to load
- Ensure sufficient memory (minimum 512MB)
- Check Railway logs for errors
- Verify Node.js version is 18+

### CORS errors
- Verify `ALLOWED_ORIGINS` includes your frontend URL
- Use exact URLs (including protocol)
- Check for trailing slashes

### Slow performance
- First request loads the model (expected)
- Use batch endpoint for multiple texts
- Consider adding caching layer if needed

## Cost Estimation

Railway pricing (as of 2026):
- Free tier: $5 credit/month
- Hobby plan: $5/month + usage
- Estimated cost: ~$5-10/month for low-medium traffic

## Security Best Practices

1. **Always set ALLOWED_ORIGINS** - Never use `*` in production
2. **Rate limiting** - Consider adding rate limiting for production
3. **Authentication** - Add API keys if needed for additional security
4. **HTTPS only** - Railway provides SSL by default

## Scaling

For high traffic:
1. Increase Railway plan for more resources
2. Add horizontal scaling (multiple instances)
3. Implement caching layer (Redis)
4. Consider dedicated embedding service like Pinecone

## License

MIT
