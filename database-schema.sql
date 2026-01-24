-- Database Schema for Indian Food Ratings App
-- Execute this in your Supabase SQL editor

-- Table: food_items
-- Stores all food items added by users
CREATE TABLE IF NOT EXISTS food_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  icon TEXT DEFAULT '🍽️',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: ratings
-- Stores user ratings for food items
CREATE TABLE IF NOT EXISTS ratings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  food_item_id UUID REFERENCES food_items(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL, -- Browser-based user identifier (UUID stored in localStorage)
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(food_item_id, user_id) -- Ensures one rating per user per food item
);

-- Create an index for faster lookups
CREATE INDEX IF NOT EXISTS idx_ratings_food_item ON ratings(food_item_id);
CREATE INDEX IF NOT EXISTS idx_ratings_user ON ratings(user_id);

-- View: food_items_with_ratings
-- Aggregates food items with their average ratings and rating counts
CREATE OR REPLACE VIEW food_items_with_ratings AS
SELECT
  fi.id,
  fi.name,
  fi.icon,
  fi.created_at,
  COALESCE(AVG(r.rating), 0) as average_rating,
  COUNT(r.id) as rating_count
FROM food_items fi
LEFT JOIN ratings r ON fi.id = r.food_item_id
GROUP BY fi.id, fi.name, fi.icon, fi.created_at
ORDER BY average_rating DESC, rating_count DESC;

-- Insert some initial food items
INSERT INTO food_items (name, icon) VALUES
  ('Pani Puri', '🥘'),
  ('Chai', '☕'),
  ('Biryani', '🍚'),
  ('Dosa', '🥞'),
  ('Samosa', '🔺'),
  ('Butter Chicken', '🍗'),
  ('Chole Bhature', '🥘'),
  ('Vada Pav', '🍔')
ON CONFLICT (name) DO NOTHING;
