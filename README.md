# DayOne - Smart Daily Business Assistant

A production-ready web application designed as a smart daily business and digital marketing assistant for non-technical small business owners.

## Features

- **Authentication**: Email or mobile (OTP) login using Supabase Auth
- **Quick Setup**: One-time business configuration on first login
- **Daily Priorities**: Automatically generates up to 3 daily priorities (follow-ups, cash collection, business actions)
- **Follow-up System**: Track and manage customer follow-ups with reminders
- **Cash Flow Alerts**: Track pending payments and get alerts for overdue amounts
- **Digital Marketing**: Daily marketing actions with ready-made templates
- **Customer Management**: Store customer information and identify inactive customers
- **Marketing Campaigns**: Select goals to customize daily marketing actions
- **Multi-tenant Architecture**: Complete data isolation using Supabase Row Level Security (RLS)

## Tech Stack

- **Frontend**: React 19 with modern hooks and clean component structure
- **Backend**: Supabase (PostgreSQL database, Authentication, Edge Functions ready)
- **Routing**: React Router DOM
- **Styling**: CSS with modern, mobile-first design
- **Date Handling**: date-fns

## Prerequisites

- Node.js 18+ and npm
- A Supabase account (free tier works)
- Supabase project with database set up

## Setup Instructions

### 1. Clone and Install

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API
3. Copy your Project URL and anon/public key

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Set Up Database

1. Go to your Supabase project SQL Editor
2. Copy and run the entire contents of `supabase-schema.sql`
3. This will create all necessary tables, RLS policies, and indexes

### 5. Run the Application

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Project Structure

```
src/
├── contexts/
│   └── AuthContext.jsx      # Authentication context
├── lib/
│   ├── supabase.js          # Supabase client configuration
│   ├── priorities.js        # Daily priority generation logic
│   ├── marketing.js         # Marketing action generation
│   ├── followups.js         # Follow-up management
│   ├── customers.js         # Customer management
│   └── payments.js          # Payment/cash flow management
├── pages/
│   ├── Login.jsx            # Authentication page
│   ├── QuickSetup.jsx       # First-time business setup
│   ├── Home.jsx             # Main dashboard
│   ├── Settings.jsx         # Business settings
│   ├── FollowUps.jsx        # Follow-up management
│   ├── Customers.jsx        # Customer management
│   ├── Payments.jsx         # Payment tracking
│   └── MarketingCampaign.jsx # Campaign goal selection
└── App.jsx                  # Main app with routing
```

## Database Schema

The application uses the following main tables:

- `businesses` - Business setup information
- `daily_priorities` - Daily priorities (max 3 per day)
- `follow_ups` - Customer follow-ups
- `customers` - Customer information
- `pending_payments` - Cash flow tracking
- `marketing_actions` - Daily marketing suggestions
- `marketing_campaigns` - User-selected marketing goals

All tables include Row Level Security (RLS) policies ensuring users can only access their own data.

## Key Features Explained

### Daily Priorities System
- Automatically generates up to 3 priorities per day
- Includes: overdue follow-ups, pending payments, and business-specific actions
- Users can mark priorities as complete

### Follow-up System
- Add follow-ups via text or voice (text input)
- Set due dates and get reminders
- Track overdue follow-ups

### Cash Flow Alerts
- Track pending payments with customer names and amounts
- Get alerts for overdue payments
- Mark payments as paid when received

### Marketing Module
- One daily marketing action suggestion
- Ready-made templates for WhatsApp status, customer messages, review requests
- One-click share to WhatsApp or copy text
- Customized based on active marketing campaign

### Customer Management
- Store customer name, contact, and notes
- Track last interaction date
- Identify inactive customers (30-60 days)
- Suggest reactivation actions

## Mobile Conversion

The app is designed with mobile-first principles and can be easily converted to a mobile app using Capacitor:

1. Install Capacitor: `npm install @capacitor/core @capacitor/cli`
2. Initialize: `npx cap init`
3. Add platforms: `npx cap add ios` or `npx cap add android`
4. Build and sync: `npm run build && npx cap sync`

## Security

- All database operations use Row Level Security (RLS)
- Users can only access data where `user_id = auth.uid()`
- Authentication handled securely by Supabase
- No sensitive data stored in client-side code

## Production Deployment

1. Build the app: `npm run build`
2. Deploy the `dist` folder to your hosting provider (Vercel, Netlify, etc.)
3. Ensure environment variables are set in your hosting platform
4. Update Supabase project settings for production URLs

## Future Enhancements

- Voice input for follow-ups
- Push notifications for reminders
- Analytics dashboard (optional, for advanced users)
- Multi-language support expansion
- Integration with payment gateways
- Export functionality for reports

## License

MIT

## Support

For issues or questions, please check the Supabase documentation or create an issue in the repository.
