-- =============================================================================
-- KaloriQ — Migration 003: Indexes for Performance
-- =============================================================================

-- Full text search on food names (trigram for partial matches)
CREATE INDEX idx_foods_name_trgm ON foods USING gin(name gin_trgm_ops);
CREATE INDEX idx_foods_name_hi_trgm ON foods USING gin(name_hi gin_trgm_ops) WHERE name_hi IS NOT NULL;
CREATE INDEX idx_foods_name_ta_trgm ON foods USING gin(name_ta gin_trgm_ops) WHERE name_ta IS NOT NULL;

-- Category and cuisine filtering
CREATE INDEX idx_foods_category_id ON foods(category_id);
CREATE INDEX idx_foods_cuisine_region ON foods(cuisine_region);
CREATE INDEX idx_foods_is_verified ON foods(is_verified);
CREATE INDEX idx_foods_is_custom ON foods(is_custom, created_by) WHERE is_custom = TRUE;
CREATE INDEX idx_foods_barcode ON foods(barcode) WHERE barcode IS NOT NULL;

-- Diary queries (by user + date is the most common query)
CREATE INDEX idx_diary_user_date ON food_diary_entries(user_id, date DESC);
CREATE INDEX idx_diary_user_date_meal ON food_diary_entries(user_id, date, meal_type);

-- Weight history
CREATE INDEX idx_weight_user_date ON weight_history(user_id, date DESC);

-- AI analyses
CREATE INDEX idx_ai_analyses_user ON ai_food_analyses(user_id, created_at DESC);
CREATE INDEX idx_ai_detected_analysis ON ai_detected_food_items(analysis_id);

-- Barcodes
CREATE INDEX idx_barcodes_code ON barcodes(barcode);

-- Recipes
CREATE INDEX idx_recipes_user ON recipes(user_id, created_at DESC);
CREATE INDEX idx_recipe_ingredients_recipe ON recipe_ingredients(recipe_id, sort_order);

-- Favorites and recents
CREATE INDEX idx_favorites_user ON favorite_foods(user_id);
CREATE INDEX idx_recent_user ON recent_foods(user_id, last_used_at DESC);

-- Daily goals
CREATE INDEX idx_daily_goals_user_date ON daily_goals(user_id, date);

-- =============================================================================
-- Function: Auto-update recent_foods on diary entry insert
-- =============================================================================

CREATE OR REPLACE FUNCTION update_recent_foods()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.food_id IS NOT NULL THEN
    INSERT INTO recent_foods (user_id, food_id, use_count, last_used_at)
    VALUES (NEW.user_id, NEW.food_id, 1, NOW())
    ON CONFLICT (user_id, food_id)
    DO UPDATE SET
      use_count = recent_foods.use_count + 1,
      last_used_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_diary_entry_insert_update_recent
  AFTER INSERT ON food_diary_entries
  FOR EACH ROW EXECUTE PROCEDURE update_recent_foods();

-- =============================================================================
-- Function: Get daily totals for a user on a specific date
-- =============================================================================

CREATE OR REPLACE FUNCTION get_daily_totals(
  p_user_id UUID,
  p_date DATE
)
RETURNS TABLE(
  date DATE,
  goal INTEGER,
  consumed NUMERIC,
  remaining NUMERIC,
  entry_count BIGINT,
  breakfast_cal NUMERIC,
  lunch_cal NUMERIC,
  snacks_cal NUMERIC,
  dinner_cal NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p_date AS date,
    COALESCE(
      (SELECT dg.calorie_goal FROM daily_goals dg WHERE dg.user_id = p_user_id AND dg.date = p_date),
      (SELECT up.calorie_goal FROM user_profiles up WHERE up.user_id = p_user_id),
      2000
    ) AS goal,
    COALESCE(SUM(fde.calories_calculated), 0) AS consumed,
    COALESCE(
      (SELECT dg.calorie_goal FROM daily_goals dg WHERE dg.user_id = p_user_id AND dg.date = p_date),
      (SELECT up.calorie_goal FROM user_profiles up WHERE up.user_id = p_user_id),
      2000
    ) - COALESCE(SUM(fde.calories_calculated), 0) AS remaining,
    COUNT(fde.id) AS entry_count,
    COALESCE(SUM(CASE WHEN fde.meal_type = 'breakfast' THEN fde.calories_calculated ELSE 0 END), 0) AS breakfast_cal,
    COALESCE(SUM(CASE WHEN fde.meal_type = 'lunch' THEN fde.calories_calculated ELSE 0 END), 0) AS lunch_cal,
    COALESCE(SUM(CASE WHEN fde.meal_type = 'snacks' THEN fde.calories_calculated ELSE 0 END), 0) AS snacks_cal,
    COALESCE(SUM(CASE WHEN fde.meal_type = 'dinner' THEN fde.calories_calculated ELSE 0 END), 0) AS dinner_cal
  FROM food_diary_entries fde
  WHERE fde.user_id = p_user_id AND fde.date = p_date;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================================================
-- Function: Get weekly stats
-- =============================================================================

CREATE OR REPLACE FUNCTION get_weekly_stats(
  p_user_id UUID,
  p_start_date DATE,
  p_end_date DATE
)
RETURNS TABLE(
  date DATE,
  consumed NUMERIC,
  goal INTEGER,
  within_goal BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  WITH date_series AS (
    SELECT generate_series(p_start_date, p_end_date, '1 day'::interval)::date AS d
  ),
  user_goal AS (
    SELECT calorie_goal FROM user_profiles WHERE user_id = p_user_id
  )
  SELECT
    ds.d AS date,
    COALESCE(SUM(fde.calories_calculated), 0) AS consumed,
    COALESCE(
      (SELECT dg.calorie_goal FROM daily_goals dg WHERE dg.user_id = p_user_id AND dg.date = ds.d),
      (SELECT ug.calorie_goal FROM user_goal ug),
      2000
    ) AS goal,
    COALESCE(SUM(fde.calories_calculated), 0) <= COALESCE(
      (SELECT dg.calorie_goal FROM daily_goals dg WHERE dg.user_id = p_user_id AND dg.date = ds.d),
      (SELECT ug.calorie_goal FROM user_goal ug),
      2000
    ) AS within_goal
  FROM date_series ds
  LEFT JOIN food_diary_entries fde ON fde.user_id = p_user_id AND fde.date = ds.d
  GROUP BY ds.d
  ORDER BY ds.d;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
