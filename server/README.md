# Palm Reader API 🔮

AI-powered palm reading service using Alibaba Cloud Qwen-VL (千问视觉大模型).

## Setup

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and add your DASHSCOPE_API_KEY

# Development
npm run dev

# Build & run
npm run build && npm start
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/palm/analyze` | POST | Upload palm image (multipart) and get analysis |
| `/api/palm/analyze-base64` | POST | Analyze from base64 image string |
| `/api/palm/result/:id` | GET | Retrieve saved analysis result |
| `/api/health` | GET | Health check |

### Upload Example

```bash
curl -X POST http://localhost:3001/api/palm/analyze \
  -F "image=@palm-photo.jpg"
```

### Base64 Example

```bash
curl -X POST http://localhost:3001/api/palm/analyze-base64 \
  -H "Content-Type: application/json" \
  -d '{"image": "<base64-encoded-image>"}'
```

## Response Format

Returns structured JSON with scores (1-10) and detailed readings for:
- 🔴 生命线 (Vitality Line)
- 🟡 智慧线 (Wisdom Line)
- 💗 感情线 (Emotion Line)
- 🌟 事业线 (Career Line)
- 🌀 命运线 (Fate Line)
- Hand shape analysis
- Fortune predictions (element, lucky color/number)

## Tech Stack

- Node.js + Express + TypeScript
- Alibaba Cloud DashScope API (Qwen-VL)
- Multer for file uploads

## Docker

```bash
npm run build
docker build -t palm-reader-api .
docker run -p 3001:3001 -e DASHSCOPE_API_KEY=your_key palm-reader-api
```
