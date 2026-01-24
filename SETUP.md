# Indian Food Ratings App - Setup Guide

## Overview
A simple community-driven food rating application where users can:
- Add food items to the list
- Rate items 1-5 stars (once per item)
- See items sorted by average rating
- All data persisted to Supabase

## Database Setup

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your project URL and anon key

### 2. Run Database Schema
1. Open the Supabase SQL Editor
2. Copy and paste the contents of `database-schema.sql`
3. Execute the SQL to create:
   - `food_items` table
   - `ratings` table
   - Indexes for performance
   - Initial food items

### 3. Configure Environment Variables
Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace the values with your Supabase project credentials.

## Running the App

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Build for Production
```bash
npm run build
npm start
```

## Features

### User Identification
- Users are identified by a UUID stored in `localStorage`
- No authentication required
- Allows "one rating per user per item" functionality

### Rating System
- Each food item can be rated 1-5 stars
- Users can only rate each item once
- Average rating is calculated from all user ratings
- Items are sorted by average rating (highest first)

### Data Persistence
- All data is stored in Supabase PostgreSQL database
- Real-time updates across all users
- Automatic rating aggregation

## Database Schema

### food_items
- `id` (UUID, primary key)
- `name` (TEXT, unique)
- `icon` (TEXT)
- `created_at` (TIMESTAMP)

### ratings
- `id` (UUID, primary key)
- `food_item_id` (UUID, foreign key)
- `user_id` (TEXT, localStorage UUID)
- `rating` (INTEGER, 1-5)
- `created_at` (TIMESTAMP)
- Unique constraint on (food_item_id, user_id)

## Tech Stack
- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Database**: Supabase (PostgreSQL)
- **Hosting**: Vercel (recommended)
