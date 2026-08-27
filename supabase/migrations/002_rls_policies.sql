-- =============================================================================
-- KaloriQ — Migration 002: Row Level Security Policies
-- =============================================================================

-- Enable RLS on all user-data tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_diary_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_food_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_detected_food_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE weight_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorite_foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE recent_foods ENABLE ROW LEVEL SECURITY;

-- Public read-only tables (food database, categories, brands)
ALTER TABLE foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE barcodes ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- USER PROFILES
-- =============================================================================

CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own profile"
  ON user_profiles FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================================================
-- FOODS (public read, authenticated insert for custom foods)
-- =============================================================================

CREATE POLICY "Anyone can read verified foods"
  ON foods FOR SELECT
  USING (is_verified = TRUE OR created_by = auth.uid() OR is_custom = FALSE);

CREATE POLICY "Authenticated users can create custom foods"
  ON foods FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND is_custom = TRUE AND created_by = auth.uid());

CREATE POLICY "Users can update their own custom foods"
  ON foods FOR UPDATE
  USING (created_by = auth.uid() AND is_custom = TRUE);

CREATE POLICY "Users can delete their own custom foods"
  ON foods FOR DELETE
  USING (created_by = auth.uid() AND is_custom = TRUE);

-- =============================================================================
-- FOOD CATEGORIES & BRANDS (public read)
-- =============================================================================

CREATE POLICY "Anyone can read food categories"
  ON food_categories FOR SELECT
  USING (TRUE);

CREATE POLICY "Anyone can read brands"
  ON brands FOR SELECT
  USING (TRUE);

CREATE POLICY "Anyone can read barcodes"
  ON barcodes FOR SELECT
  USING (TRUE);

-- =============================================================================
-- FOOD DIARY ENTRIES
-- =============================================================================

CREATE POLICY "Users can view own diary entries"
  ON food_diary_entries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own diary entries"
  ON food_diary_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own diary entries"
  ON food_diary_entries FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own diary entries"
  ON food_diary_entries FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================================================
-- DAILY GOALS
-- =============================================================================

CREATE POLICY "Users can manage own daily goals"
  ON daily_goals FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =============================================================================
-- RECIPES
-- =============================================================================

CREATE POLICY "Users can view own recipes"
  ON recipes FOR SELECT
  USING (auth.uid() = user_id OR is_public = TRUE);

CREATE POLICY "Users can create recipes"
  ON recipes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own recipes"
  ON recipes FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own recipes"
  ON recipes FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================================================
-- RECIPE INGREDIENTS
-- =============================================================================

CREATE POLICY "Users can manage recipe ingredients for own recipes"
  ON recipe_ingredients FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM recipes r
      WHERE r.id = recipe_id AND r.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM recipes r
      WHERE r.id = recipe_id AND r.user_id = auth.uid()
    )
  );

-- =============================================================================
-- AI FOOD ANALYSES
-- =============================================================================

CREATE POLICY "Users can view own AI analyses"
  ON ai_food_analyses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own AI analyses"
  ON ai_food_analyses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own AI analyses"
  ON ai_food_analyses FOR UPDATE
  USING (auth.uid() = user_id);

-- =============================================================================
-- AI DETECTED FOOD ITEMS
-- =============================================================================

CREATE POLICY "Users can view own detected food items"
  ON ai_detected_food_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM ai_food_analyses a
      WHERE a.id = analysis_id AND a.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage own detected food items"
  ON ai_detected_food_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM ai_food_analyses a
      WHERE a.id = analysis_id AND a.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM ai_food_analyses a
      WHERE a.id = analysis_id AND a.user_id = auth.uid()
    )
  );

-- =============================================================================
-- WEIGHT HISTORY
-- =============================================================================

CREATE POLICY "Users can manage own weight history"
  ON weight_history FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =============================================================================
-- FAVORITE FOODS
-- =============================================================================

CREATE POLICY "Users can manage own favorites"
  ON favorite_foods FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =============================================================================
-- RECENT FOODS
-- =============================================================================

CREATE POLICY "Users can manage own recent foods"
  ON recent_foods FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
