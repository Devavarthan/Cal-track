-- =============================================================================
-- KaloriQ Database Schema — Migration 001: Initial Schema
-- Run this in your Supabase SQL editor
-- =============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- for fast text search

-- =============================================================================
-- ENUMS
-- =============================================================================

CREATE TYPE activity_level AS ENUM (
  'sedentary',
  'lightly_active',
  'moderately_active',
  'very_active',
  'extremely_active'
);

CREATE TYPE goal_type AS ENUM (
  'lose_weight',
  'maintain_weight',
  'gain_weight'
);

CREATE TYPE gender_type AS ENUM (
  'male',
  'female',
  'other'
);

CREATE TYPE unit_system AS ENUM (
  'metric',
  'imperial'
);

CREATE TYPE meal_type AS ENUM (
  'breakfast',
  'lunch',
  'snacks',
  'dinner'
);

CREATE TYPE cuisine_region AS ENUM (
  'south_indian',
  'north_indian',
  'east_indian',
  'west_indian',
  'pan_indian',
  'international',
  'packaged'
);

CREATE TYPE serving_unit AS ENUM (
  'g', 'ml', 'piece',
  'idli', 'dosa', 'chapati', 'roti',
  'bowl', 'katori', 'cup', 'glass',
  'ladle', 'tablespoon', 'tbsp', 'teaspoon', 'tsp',
  'serving', 'plate', 'portion'
);

CREATE TYPE diary_source AS ENUM (
  'search', 'ai_scan', 'barcode', 'manual', 'recipe'
);

CREATE TYPE ai_analysis_status AS ENUM (
  'pending', 'processing', 'completed', 'failed'
);

CREATE TYPE confidence_level AS ENUM (
  'high', 'medium', 'low'
);

-- =============================================================================
-- USER PROFILES
-- =============================================================================

CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  age INTEGER CHECK (age >= 10 AND age <= 120),
  gender gender_type,
  height_cm NUMERIC(5,1) CHECK (height_cm >= 50 AND height_cm <= 300),
  weight_kg NUMERIC(5,1) CHECK (weight_kg >= 20 AND weight_kg <= 500),
  activity_level activity_level DEFAULT 'sedentary',
  goal goal_type DEFAULT 'maintain_weight',
  target_weight_kg NUMERIC(5,1),
  unit_system unit_system DEFAULT 'metric',
  calorie_goal INTEGER DEFAULT 2000 CHECK (calorie_goal >= 800 AND calorie_goal <= 10000),
  onboarding_completed BOOLEAN DEFAULT FALSE,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- =============================================================================
-- FOOD CATEGORIES
-- =============================================================================

CREATE TABLE food_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  name_hi TEXT, -- Hindi name
  icon TEXT,    -- emoji or icon name
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO food_categories (name, name_hi, icon, sort_order) VALUES
  ('Breakfast', 'नाश्ता', '🌅', 1),
  ('Rice & Grains', 'चावल और अनाज', '🍚', 2),
  ('Bread & Roti', 'रोटी', '🫓', 3),
  ('Dal & Legumes', 'दाल', '🫘', 4),
  ('Vegetables', 'सब्जी', '🥦', 5),
  ('Curry & Gravy', 'करी', '🍛', 6),
  ('Snacks', 'नाश्ता', '🥨', 7),
  ('Sweets & Desserts', 'मिठाई', '🍮', 8),
  ('Beverages', 'पेय', '☕', 9),
  ('Fruits', 'फल', '🍎', 10),
  ('Dairy', 'डेयरी', '🥛', 11),
  ('Eggs & Meat', 'अंडे और मांस', '🥚', 12),
  ('Fish & Seafood', 'मछली', '🐟', 13),
  ('Nuts & Seeds', 'मेवे', '🥜', 14),
  ('Oils & Fats', 'तेल', '🫙', 15),
  ('Spices & Condiments', 'मसाले', '🌶️', 16),
  ('Packaged & Branded', 'पैकेज्ड', '📦', 17);

-- =============================================================================
-- BRANDS
-- =============================================================================

CREATE TABLE brands (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  country TEXT DEFAULT 'India',
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- FOODS (master food database)
-- =============================================================================

CREATE TABLE foods (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  name_hi TEXT,         -- Hindi name
  name_ta TEXT,         -- Tamil name
  name_te TEXT,         -- Telugu name
  name_kn TEXT,         -- Kannada name
  name_ml TEXT,         -- Malayalam name
  aliases TEXT[],       -- alternate search terms
  category_id UUID REFERENCES food_categories(id),
  cuisine_region cuisine_region DEFAULT 'pan_indian',
  serving_size NUMERIC(8,2) NOT NULL DEFAULT 100,
  serving_unit serving_unit NOT NULL DEFAULT 'g',
  calories NUMERIC(8,1) NOT NULL DEFAULT 0,
  protein_g NUMERIC(6,2) DEFAULT 0,
  carbs_g NUMERIC(6,2) DEFAULT 0,
  fat_g NUMERIC(6,2) DEFAULT 0,
  fiber_g NUMERIC(6,2) DEFAULT 0,
  sugar_g NUMERIC(6,2) DEFAULT 0,
  sodium_mg NUMERIC(8,2) DEFAULT 0,
  is_verified BOOLEAN DEFAULT FALSE,
  is_custom BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES auth.users(id),
  brand_id UUID REFERENCES brands(id),
  barcode TEXT,
  image_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- BARCODES
-- =============================================================================

CREATE TABLE barcodes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  barcode TEXT NOT NULL UNIQUE,
  food_id UUID REFERENCES foods(id) ON DELETE CASCADE,
  source TEXT DEFAULT 'database', -- 'database' | 'open_food_facts'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- FOOD DIARY ENTRIES
-- =============================================================================

CREATE TABLE food_diary_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  meal_type meal_type NOT NULL,
  food_id UUID REFERENCES foods(id),
  food_name TEXT NOT NULL, -- denormalized for deleted foods
  quantity NUMERIC(8,2) NOT NULL DEFAULT 1,
  serving_unit serving_unit NOT NULL DEFAULT 'g',
  serving_size NUMERIC(8,2) NOT NULL DEFAULT 100,
  calories_calculated NUMERIC(8,1) NOT NULL,
  protein_g NUMERIC(6,2) DEFAULT 0,
  carbs_g NUMERIC(6,2) DEFAULT 0,
  fat_g NUMERIC(6,2) DEFAULT 0,
  source diary_source DEFAULT 'search',
  ai_analysis_id UUID,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- DAILY GOALS (per-day override)
-- =============================================================================

CREATE TABLE daily_goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  calorie_goal INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- =============================================================================
-- RECIPES
-- =============================================================================

CREATE TABLE recipes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  servings INTEGER NOT NULL DEFAULT 1 CHECK (servings >= 1),
  total_calories NUMERIC(8,1) DEFAULT 0,
  calories_per_serving NUMERIC(8,1) DEFAULT 0,
  image_url TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE recipe_ingredients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  food_id UUID REFERENCES foods(id),
  food_name TEXT NOT NULL,
  quantity NUMERIC(8,2) NOT NULL,
  serving_unit serving_unit NOT NULL DEFAULT 'g',
  calories NUMERIC(8,1) NOT NULL DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- AI FOOD ANALYSES
-- =============================================================================

CREATE TABLE ai_food_analyses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  storage_path TEXT, -- Supabase Storage path
  status ai_analysis_status DEFAULT 'pending',
  total_estimated_calories NUMERIC(8,1) DEFAULT 0,
  overall_confidence confidence_level,
  analysis_notes TEXT,
  raw_response JSONB,
  error_message TEXT,
  processing_time_ms INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_detected_food_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  analysis_id UUID NOT NULL REFERENCES ai_food_analyses(id) ON DELETE CASCADE,
  food_name TEXT NOT NULL,
  local_name TEXT,
  estimated_portion NUMERIC(8,2) NOT NULL,
  portion_unit serving_unit DEFAULT 'g',
  estimated_calories NUMERIC(8,1) NOT NULL,
  confidence confidence_level DEFAULT 'medium',
  matched_food_id UUID REFERENCES foods(id),
  user_confirmed BOOLEAN DEFAULT FALSE,
  user_corrected_calories NUMERIC(8,1),
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- WEIGHT HISTORY
-- =============================================================================

CREATE TABLE weight_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  weight_kg NUMERIC(5,1) NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- =============================================================================
-- FAVORITE FOODS
-- =============================================================================

CREATE TABLE favorite_foods (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  food_id UUID NOT NULL REFERENCES foods(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, food_id)
);

-- =============================================================================
-- RECENTLY USED FOODS (auto-maintained)
-- =============================================================================

CREATE TABLE recent_foods (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  food_id UUID NOT NULL REFERENCES foods(id) ON DELETE CASCADE,
  use_count INTEGER DEFAULT 1,
  last_used_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, food_id)
);

-- =============================================================================
-- UPDATED_AT TRIGGER
-- =============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_foods_updated_at
  BEFORE UPDATE ON foods
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_diary_entries_updated_at
  BEFORE UPDATE ON food_diary_entries
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_recipes_updated_at
  BEFORE UPDATE ON recipes
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_ai_analyses_updated_at
  BEFORE UPDATE ON ai_food_analyses
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
