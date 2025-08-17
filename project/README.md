# AI Chat Assistant

A real-time chat application built with React, Apollo Client, GraphQL, and Nhost backend services.

## Features

- 🔐 **Authentication** - User login/signup with Nhost
- 💬 **Real-time Chat** - Live message updates with GraphQL subscriptions
- 🤖 **AI Bot** - Intelligent bot responses (currently echo bot, easily extensible)
- 📱 **Responsive Design** - Works on desktop and mobile
- 🚀 **Modern Tech Stack** - React 18, TypeScript, Tailwind CSS, Vite

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **State Management**: Apollo Client (GraphQL)
- **Backend**: Nhost (Hasura GraphQL + Auth + Functions)
- **Database**: PostgreSQL (via Hasura)
- **Real-time**: GraphQL Subscriptions

## Prerequisites

- Node.js 18+ 
- npm or yarn
- Nhost account (free tier available)

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Your Nhost Project

1. Go to [Nhost](https://nhost.io) and create a new project
2. Note your project subdomain and region
3. Go to Database → API → GraphQL to get your GraphQL endpoint

### 3. Update Configuration

Edit `src/config.ts` with your actual values:

```typescript
export const config = {
  nhost: {
    subdomain: 'your-actual-subdomain', // e.g., 'myproject'
    region: 'your-actual-region', // e.g., 'eu-central-1'
  },
  graphqlUrl: 'https://your-subdomain.nhost.run/v1/graphql',
  botFunctionUrl: 'https://your-subdomain.functions.nhost.run/v1/bot',
  // ... rest of config
};
```

### 4. Set Up Database Schema

In your Nhost Hasura console, create these tables:

#### Chats Table
```sql
CREATE TABLE chats (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Messages Table
```sql
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  chat_id UUID REFERENCES chats(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Permissions
- Enable `select`, `insert` for authenticated users
- Enable `select`, `insert` for `chat_id` relationships

### 5. Deploy Bot Function

1. Go to Nhost → Functions
2. Create new function named `bot`
3. Upload the contents of `functions/bot/index.ts`
4. Deploy the function

### 6. Run Development Server

```bash
npm run dev
```

Your app will be available at `http://localhost:5173`

## Project Structure

```
src/
├── components/
│   ├── AuthPage.tsx      # Login/Signup page
│   └── ChatPage.tsx      # Main chat interface
├── hooks/
│   └── useAuth.ts        # Authentication hook
├── lib/
│   └── mockAuth.ts       # Mock auth for development
├── apolloClient.ts       # Apollo Client configuration
├── nhost.ts             # Nhost client configuration
├── config.ts            # App configuration
└── main.tsx             # App entry point
```

## GraphQL Operations

### Queries
- `GetMessages` - Fetch messages for a chat (subscription)
- `GetChats` - Fetch user's chats

### Mutations
- `InsertChat` - Create new chat
- `InsertMessage` - Add message to chat

### Subscriptions
- `GetMessages` - Real-time message updates

## Bot Function

The bot function (`/functions/bot/index.ts`) currently implements a simple echo bot with some intelligence:

- Responds to greetings (hello, hi)
- Handles common questions (how are you, help)
- Provides contextual responses
- Easily extensible for more sophisticated AI

## Deployment

### Frontend
- Build: `npm run build`
- Deploy to Vercel, Netlify, or any static hosting

### Backend
- Nhost handles backend deployment automatically
- Bot functions deploy instantly from Nhost dashboard

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_NHOST_SUBDOMAIN=your-subdomain
VITE_NHOST_REGION=your-region
VITE_GRAPHQL_URL=https://your-subdomain.nhost.run/v1/graphql
VITE_BOT_FUNCTION_URL=https://your-subdomain.functions.nhost.run/v1/bot
```

## Troubleshooting

### Common Issues

1. **GraphQL Connection Failed**
   - Check your GraphQL URL in config.ts
   - Verify Nhost project is running

2. **Authentication Errors**
   - Ensure Nhost auth is properly configured
   - Check user permissions in Hasura

3. **Bot Function Not Working**
   - Verify function is deployed in Nhost
   - Check function logs in Nhost dashboard

4. **Real-time Not Working**
   - Ensure GraphQL subscriptions are enabled
   - Check Hasura permissions for subscriptions

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

- Nhost Documentation: [docs.nhost.io](https://docs.nhost.io)
- Hasura Documentation: [hasura.io/docs](https://hasura.io/docs)
- Apollo Client: [apollographql.com/docs/react](https://www.apollographql.com/docs/react)
