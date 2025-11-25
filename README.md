# AI-Based Fake News Detector

A comprehensive news verification platform powered by Google's Gemini AI. Users can submit news articles, images, and documents for AI-powered fact-checking and analysis.

## Features

- 🔐 **User Authentication** - Secure login and registration system
- 📝 **News Detection** - Submit news articles for AI analysis
- 📸 **File Upload with Descriptions** - Upload images/documents with detailed descriptions
- 🤖 **Gemini AI Integration** - Advanced AI analysis using Google Gemini API
- 📊 **Comprehensive Results** - Detailed analysis with confidence scores, explanations, and recommendations
- 🔍 **Search & Filter** - Browse and filter detections by region, condition, and location

## Getting Started

### Prerequisites

- Node.js 18+ 
- MySQL database
- Google Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd latestnewsdetection
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env` file in the root directory:
```env
DATABASE_URL="mysql://user:password@localhost:3306/database_name"
SESSION_MAX_AGE=86400
GEMINI_API_KEY="your_gemini_api_key_here" # or GOOGLE_API_KEY / GOOGLE_AI_API_KEY
GEMINI_MODEL="gemini-1.5-pro-latest" # optional override
```

4. Set up the database:
```bash
# Generate Prisma client
npm run db:generate

# Run migrations
npx prisma migrate dev
```

5. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## How It Works

1. **Authentication**: Users must register/login to access the platform
2. **Submit Detection**: Users can submit news content with:
   - Text description
   - Images/documents (up to 5 files)
   - Description for each uploaded file
   - Region and location information

3. **AI Analysis**: The system uses Google Gemini AI to:
   - Analyze the news content
   - Check factual accuracy
   - Cross-reference with known information
   - Provide confidence scores
   - Generate detailed explanations
   - Suggest recommendations

4. **Results Display**: Users see comprehensive analysis including:
   - Verdict (REAL/FAKE)
   - Confidence percentage
   - Detailed explanation
   - Key points
   - Referenced sources
   - Recommendations

## Project Structure

See [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) for detailed information about the codebase organization.

## Technologies Used

- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Prisma** - Database ORM
- **MySQL** - Database
- **Google Gemini AI** - AI analysis engine
- **Custom CSS** - Styling (no Tailwind)
- **bcryptjs** - Password hashing

## API Configuration

### Gemini API Setup

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your `.env` file as `GEMINI_API_KEY` (or `GOOGLE_API_KEY` / `GOOGLE_AI_API_KEY`)
4. (Optional) Set `GEMINI_MODEL` to switch between models like `gemini-1.5-pro-latest` or `gemini-1.5-flash-latest`

The system uses Gemini 1.5 Pro model for comprehensive news analysis.

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate Prisma client

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Google Gemini API](https://ai.google.dev/docs)
