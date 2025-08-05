# QuickMeet - AI-Powered Meeting Summarizer

A full-stack web application that transforms meeting notes into concise summaries and actionable insights using AI.

## Features

- 🤖 **AI-Powered Summaries**: Automatically generate concise meeting summaries using OpenRouter API
- ✅ **Action Item Extraction**: Identify and list action items with owners and deadlines
- 🔐 **Secure Authentication**: Email/password authentication with JWT tokens
- 📱 **Responsive Design**: Clean, modern interface that works on all devices
- 💾 **Personal History**: View and manage all your meeting summaries
- 🚀 **Deployment Ready**: Structured for easy deployment to Vercel + Render

## Tech Stack

### Frontend
- Pure HTML, CSS, and Vanilla JavaScript (no frameworks)
- Responsive design with modern CSS Grid and Flexbox
- Clean, professional UI with smooth animations

### Backend
- Node.js with Express.js
- JWT-based authentication
- PostgreSQL database (Supabase)
- OpenRouter AI integration
- Rate limiting and security middleware

### AI Integration
- OpenRouter API for text processing
- GPT-3.5-turbo model for summaries and action items
- Structured JSON responses

## Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL database (Supabase recommended)
- OpenRouter API key

### Installation

1. **Clone and install dependencies**
   ```bash
   git clone <your-repo-url>
   cd quickmeet
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your credentials:
   ```env
   OPENROUTER_API_KEY=sk-or-your-key-here
   DATABASE_URL=postgresql://user:pass@host:5432/dbname
   JWT_SECRET=your-super-secret-jwt-key
   ```

3. **Set up the database**
   
   Create these tables in your PostgreSQL database:
   
   ```sql
   -- Users table
   CREATE TABLE users (
     id SERIAL PRIMARY KEY,
     email VARCHAR(255) UNIQUE NOT NULL,
     password_hash VARCHAR(255) NOT NULL,
     created_at TIMESTAMP DEFAULT NOW()
   );
   
   -- Meetings table
   CREATE TABLE meetings (
     id SERIAL PRIMARY KEY,
     user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
     title VARCHAR(255),
     meeting_text TEXT NOT NULL,
     summary TEXT NOT NULL,
     action_items JSONB NOT NULL,
     created_at TIMESTAMP DEFAULT NOW()
   );
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   
   Visit `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login user

### Meetings
- `POST /api/meetings/summarize` - Generate AI summary
- `GET /api/meetings/history` - Get user's meeting history
- `GET /api/meetings/:id` - Get specific meeting

## Deployment

### Frontend (Vercel)
1. Push code to GitHub
2. Connect repository to Vercel
3. Deploy automatically

### Backend (Render)
1. Create new Web Service on Render
2. Connect GitHub repository
3. Set build command: `npm install`
4. Set start command: `npm start`
5. Add environment variables in Render dashboard

### Environment Variables for Production
```env
OPENROUTER_API_KEY=your-production-key
DATABASE_URL=your-production-db-url
JWT_SECRET=your-production-secret
NODE_ENV=production
FRONTEND_URL=https://your-vercel-domain.vercel.app
```

## Usage

1. **Sign Up/Login**: Create an account or login with existing credentials
2. **Create Summary**: Paste meeting notes and click "Generate Summary"
3. **View Results**: See AI-generated summary and extracted action items
4. **Manage History**: Access all previous summaries from the dashboard

## Project Structure

```
quickmeet/
├── backend/
│   ├── server.js              # Express server setup
│   ├── config/
│   │   └── database.js        # PostgreSQL connection
│   ├── middleware/
│   │   └── auth.js            # JWT authentication
│   └── routes/
│       ├── auth.js            # Authentication routes
│       └── meetings.js        # Meeting CRUD routes
├── frontend/
│   ├── index.html             # Landing/auth page
│   ├── dashboard.html         # Meeting history
│   ├── summarize.html         # Create new summary
│   ├── result.html            # View summary results
│   ├── styles.css             # All styles
│   ├── auth.js                # Authentication logic
│   ├── dashboard.js           # Dashboard functionality
│   ├── summarize.js           # Summary creation
│   └── result.js              # Result display
├── package.json
├── .env.example
└── README.md
```

## Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Rate limiting on API endpoints
- SQL injection prevention with parameterized queries
- CORS configuration
- Input validation and sanitization

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Support

For issues or questions, please create an issue on GitHub or contact the maintainers.