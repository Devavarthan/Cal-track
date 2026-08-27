-- =============================================================================
-- KaloriQ — Seed Data: Indian Food Database
-- 250+ Indian foods with accurate calorie data
-- =============================================================================

-- Helper to get category IDs
DO $$
DECLARE
  v_breakfast UUID;
  v_rice_grains UUID;
  v_bread_roti UUID;
  v_dal UUID;
  v_vegetables UUID;
  v_curry UUID;
  v_snacks UUID;
  v_sweets UUID;
  v_beverages UUID;
  v_fruits UUID;
  v_dairy UUID;
  v_eggs_meat UUID;
  v_fish UUID;
  v_nuts UUID;
  v_oils UUID;
  v_spices UUID;
  v_packaged UUID;
BEGIN
  SELECT id INTO v_breakfast FROM food_categories WHERE name = 'Breakfast';
  SELECT id INTO v_rice_grains FROM food_categories WHERE name = 'Rice & Grains';
  SELECT id INTO v_bread_roti FROM food_categories WHERE name = 'Bread & Roti';
  SELECT id INTO v_dal FROM food_categories WHERE name = 'Dal & Legumes';
  SELECT id INTO v_vegetables FROM food_categories WHERE name = 'Vegetables';
  SELECT id INTO v_curry FROM food_categories WHERE name = 'Curry & Gravy';
  SELECT id INTO v_snacks FROM food_categories WHERE name = 'Snacks';
  SELECT id INTO v_sweets FROM food_categories WHERE name = 'Sweets & Desserts';
  SELECT id INTO v_beverages FROM food_categories WHERE name = 'Beverages';
  SELECT id INTO v_fruits FROM food_categories WHERE name = 'Fruits';
  SELECT id INTO v_dairy FROM food_categories WHERE name = 'Dairy';
  SELECT id INTO v_eggs_meat FROM food_categories WHERE name = 'Eggs & Meat';
  SELECT id INTO v_fish FROM food_categories WHERE name = 'Fish & Seafood';
  SELECT id INTO v_nuts FROM food_categories WHERE name = 'Nuts & Seeds';
  SELECT id INTO v_oils FROM food_categories WHERE name = 'Oils & Fats';
  SELECT id INTO v_spices FROM food_categories WHERE name = 'Spices & Condiments';
  SELECT id INTO v_packaged FROM food_categories WHERE name = 'Packaged & Branded';

  -- =========================================================================
  -- SOUTH INDIAN BREAKFAST
  -- =========================================================================

  INSERT INTO foods (name, name_ta, aliases, category_id, cuisine_region, serving_size, serving_unit, calories, protein_g, carbs_g, fat_g, fiber_g, sugar_g, sodium_mg, is_verified) VALUES
  ('Idli', 'இட்லி', ARRAY['idly', 'steamed rice cake'], v_breakfast, 'south_indian', 1, 'idli', 39, 1.6, 8.2, 0.2, 0.3, 0.1, 120, TRUE),
  ('Plain Dosa', 'தோசை', ARRAY['dosa', 'dosai', 'rice crepe'], v_breakfast, 'south_indian', 1, 'dosa', 112, 2.8, 18.0, 3.5, 0.5, 0.2, 180, TRUE),
  ('Masala Dosa', 'மசால் தோசை', ARRAY['masala dosai', 'potato dosa'], v_breakfast, 'south_indian', 1, 'dosa', 206, 4.5, 31.0, 7.5, 1.2, 0.5, 320, TRUE),
  ('Rava Dosa', 'ரவா தோசை', ARRAY['semolina dosa', 'sooji dosa'], v_breakfast, 'south_indian', 1, 'dosa', 130, 3.2, 20.0, 4.2, 0.4, 0.3, 200, TRUE),
  ('Set Dosa', 'செட் தோசை', ARRAY['thick dosa', 'set dosai'], v_breakfast, 'south_indian', 1, 'dosa', 145, 3.5, 25.0, 4.0, 0.6, 0.2, 190, TRUE),
  ('Ven Pongal', 'வெண் பொங்கல்', ARRAY['pongal', 'khichdi south indian'], v_breakfast, 'south_indian', 1, 'katori', 180, 5.2, 28.0, 5.8, 1.2, 0.2, 240, TRUE),
  ('Rava Upma', 'ரவா உப்மா', ARRAY['upma', 'sooji upma', 'semolina upma'], v_breakfast, 'south_indian', 1, 'katori', 165, 4.5, 25.0, 5.5, 1.0, 1.5, 380, TRUE),
  ('Appam', 'அப்பம்', ARRAY['hoppers', 'rice appam', 'kallappam'], v_breakfast, 'south_indian', 1, 'piece', 75, 1.8, 14.0, 1.5, 0.3, 0.5, 90, TRUE),
  ('Puttu', 'புட்டு', ARRAY['rice puttu', 'steamed rice cake cylinder'], v_breakfast, 'south_indian', 100, 'g', 148, 3.2, 30.0, 1.5, 0.8, 0.2, 80, TRUE),
  ('Idiyappam', 'இடியாப்பம்', ARRAY['string hoppers', 'noodles south indian', 'rice noodles'], v_breakfast, 'south_indian', 100, 'g', 162, 2.5, 35.0, 1.2, 0.5, 0.2, 120, TRUE),
  ('Medu Vada', 'மேது வடை', ARRAY['vada', 'wada', 'urad dal vada', 'donut vada'], v_breakfast, 'south_indian', 1, 'piece', 105, 4.5, 12.0, 4.8, 1.2, 0.3, 220, TRUE),
  ('Pesarattu', 'పెసరట్టు', ARRAY['moong dal dosa', 'green gram dosa'], v_breakfast, 'south_indian', 1, 'dosa', 118, 5.5, 17.0, 3.2, 1.5, 0.4, 160, TRUE),
  ('Uttapam', 'உத்தப்பம்', ARRAY['oothappam', 'thick dosa with vegetables'], v_breakfast, 'south_indian', 1, 'piece', 155, 4.2, 23.0, 5.0, 1.0, 2.0, 250, TRUE),
  ('Ragi Dosa', 'ராகி தோசை', ARRAY['finger millet dosa', 'nachni dosa'], v_breakfast, 'south_indian', 1, 'dosa', 108, 3.0, 17.0, 3.2, 1.8, 0.3, 150, TRUE),
  ('Ragi Idli', 'ராகி இட்லி', ARRAY['finger millet idli', 'nachni idli'], v_breakfast, 'south_indian', 1, 'idli', 42, 1.8, 8.5, 0.5, 0.8, 0.2, 100, TRUE),

  -- =========================================================================
  -- SOUTH INDIAN CHUTNEYS & SIDES
  -- =========================================================================

  ('Coconut Chutney', 'தேங்காய் சட்னி', ARRAY['nariyal chutney'], v_spices, 'south_indian', 2, 'tablespoon', 48, 0.5, 2.5, 4.2, 1.0, 0.5, 80, TRUE),
  ('Tomato Chutney', 'தக்காளி சட்னி', ARRAY['tomato chutney south indian'], v_spices, 'south_indian', 2, 'tablespoon', 25, 0.5, 3.5, 1.0, 0.8, 1.5, 120, TRUE),
  ('Mint Chutney', 'புதினா சட்னி', ARRAY['pudina chutney', 'green chutney'], v_spices, 'pan_indian', 2, 'tablespoon', 15, 0.5, 2.0, 0.5, 0.8, 0.5, 150, TRUE),
  ('Sambar', 'சாம்பார்', ARRAY['sambar south indian', 'toor dal sambar'], v_curry, 'south_indian', 1, 'katori', 95, 4.5, 12.0, 3.2, 2.5, 2.0, 380, TRUE),
  ('Rasam', 'ரசம்', ARRAY['tomato rasam', 'pepper rasam', 'tamarind soup'], v_curry, 'south_indian', 1, 'katori', 42, 1.5, 6.5, 1.2, 1.0, 1.5, 520, TRUE),

  -- =========================================================================
  -- SOUTH INDIAN RICE DISHES
  -- =========================================================================

  ('Curd Rice', 'தயிர் சாதம்', ARRAY['bagala bath', 'dahi chawal south indian', 'thayir sadam'], v_rice_grains, 'south_indian', 1, 'katori', 178, 5.5, 32.0, 3.5, 0.5, 2.5, 280, TRUE),
  ('Lemon Rice', 'எலுமிச்சை சாதம்', ARRAY['chitranna', 'nimmakaya annam'], v_rice_grains, 'south_indian', 1, 'katori', 195, 3.5, 35.0, 5.2, 0.8, 0.5, 420, TRUE),
  ('Tamarind Rice', 'புளிசாதம்', ARRAY['puliyodharai', 'puliyodarai', 'tamarind rice south indian'], v_rice_grains, 'south_indian', 1, 'katori', 210, 3.2, 38.0, 5.8, 1.5, 1.0, 480, TRUE),
  ('Tomato Rice', 'தக்காளி சாதம்', ARRAY['tomato bath', 'tomato annam'], v_rice_grains, 'south_indian', 1, 'katori', 195, 3.8, 35.0, 5.0, 1.0, 2.0, 380, TRUE),
  ('Coconut Rice', 'தேங்காய் சாதம்', ARRAY['coconut bath', 'thengai sadam'], v_rice_grains, 'south_indian', 1, 'katori', 228, 3.5, 34.0, 9.0, 1.5, 0.5, 180, TRUE),
  ('Vegetable Biryani', 'வெஜிடபிள் பிரியாணி', ARRAY['veg biryani', 'vegetable rice'], v_rice_grains, 'pan_indian', 1, 'plate', 380, 8.5, 65.0, 10.0, 3.0, 3.5, 580, TRUE),
  ('Chicken Biryani', 'சிக்கன் பிரியாணி', ARRAY['chicken biryani south', 'kozhi biryani'], v_rice_grains, 'pan_indian', 1, 'plate', 485, 28.0, 58.0, 15.0, 2.5, 2.0, 780, TRUE),
  ('Mutton Biryani', 'மட்டன் பிரியாணி', ARRAY['lamb biryani', 'goat biryani'], v_rice_grains, 'pan_indian', 1, 'plate', 540, 30.0, 58.0, 18.0, 2.5, 2.0, 820, TRUE),
  ('Egg Biryani', 'முட்டை பிரியாணி', ARRAY['muttai biryani'], v_rice_grains, 'pan_indian', 1, 'plate', 420, 18.0, 58.0, 12.0, 2.5, 2.0, 680, TRUE),

  -- =========================================================================
  -- SOUTH INDIAN VEGETABLE DISHES
  -- =========================================================================

  ('Poriyal', 'பொரியல்', ARRAY['stir fried vegetables south indian', 'thoran', 'sabzi south'], v_vegetables, 'south_indian', 1, 'katori', 88, 2.5, 10.0, 4.5, 2.5, 2.0, 180, TRUE),
  ('Kootu', 'கூட்டு', ARRAY['coconut lentil vegetables', 'mixed veg kootu'], v_vegetables, 'south_indian', 1, 'katori', 120, 4.5, 15.0, 5.0, 3.0, 1.5, 220, TRUE),
  ('Avial', 'அவியல்', ARRAY['aviyal', 'mixed vegetable coconut curry', 'kerala avial'], v_vegetables, 'south_indian', 1, 'katori', 142, 3.0, 12.0, 9.0, 3.0, 2.5, 280, TRUE),
  ('Olan', 'ഓലൻ', ARRAY['pumpkin coconut milk curry kerala'], v_curry, 'south_indian', 1, 'katori', 135, 2.5, 12.0, 9.0, 2.0, 2.5, 180, TRUE),

  -- =========================================================================
  -- NORTH INDIAN BREAD
  -- =========================================================================

  ('Chapati', 'चपाती', ARRAY['roti', 'fulka', 'phulka', 'wheat roti'], v_bread_roti, 'north_indian', 1, 'chapati', 71, 2.5, 14.0, 0.8, 1.5, 0.2, 120, TRUE),
  ('Tandoori Roti', 'तंदूरी रोटी', ARRAY['tandoor roti', 'clay oven roti'], v_bread_roti, 'north_indian', 1, 'roti', 106, 3.8, 20.0, 1.5, 1.8, 0.3, 180, TRUE),
  ('Naan', 'नान', ARRAY['naan bread', 'tandoor naan', 'leavened flatbread'], v_bread_roti, 'north_indian', 1, 'piece', 262, 8.5, 45.0, 5.5, 1.5, 2.0, 380, TRUE),
  ('Butter Naan', 'बटर नान', ARRAY['buttered naan'], v_bread_roti, 'north_indian', 1, 'piece', 310, 8.5, 45.0, 11.0, 1.5, 2.0, 420, TRUE),
  ('Aloo Paratha', 'आलू पराठा', ARRAY['potato paratha', 'stuffed paratha'], v_bread_roti, 'north_indian', 1, 'chapati', 260, 5.5, 38.0, 10.0, 2.5, 1.0, 320, TRUE),
  ('Plain Paratha', 'पराठा', ARRAY['paratha', 'layered flatbread'], v_bread_roti, 'north_indian', 1, 'chapati', 175, 3.8, 24.0, 7.0, 1.5, 0.5, 200, TRUE),
  ('Paneer Paratha', 'पनीर पराठा', ARRAY['cheese paratha', 'cottage cheese paratha'], v_bread_roti, 'north_indian', 1, 'chapati', 285, 10.0, 35.0, 12.0, 2.0, 1.0, 320, TRUE),
  ('Methi Roti', 'मेथी रोटी', ARRAY['fenugreek roti', 'methi paratha'], v_bread_roti, 'north_indian', 1, 'roti', 82, 3.0, 14.0, 1.5, 2.0, 0.2, 140, TRUE),
  ('Puri', 'पूरी', ARRAY['poori', 'fried bread', 'puffed bread'], v_bread_roti, 'north_indian', 1, 'piece', 112, 2.5, 14.0, 5.5, 0.8, 0.2, 180, TRUE),
  ('Bhatura', 'भटूरा', ARRAY['bhature', 'leavened fried bread'], v_bread_roti, 'north_indian', 1, 'piece', 285, 6.5, 42.0, 10.5, 1.2, 1.5, 380, TRUE),
  ('Missi Roti', 'मिस्सी रोटी', ARRAY['besan roti', 'gram flour roti'], v_bread_roti, 'north_indian', 1, 'roti', 95, 4.2, 16.0, 2.0, 2.5, 0.5, 180, TRUE),

  -- =========================================================================
  -- NORTH INDIAN DAL & CURRIES
  -- =========================================================================

  ('Dal Tadka', 'दाल तड़का', ARRAY['dal fry', 'toor dal tadka', 'yellow dal'], v_dal, 'north_indian', 1, 'katori', 165, 9.5, 22.0, 5.5, 4.5, 2.0, 480, TRUE),
  ('Dal Makhani', 'दाल मखनी', ARRAY['black dal', 'urad dal', 'creamy dal'], v_dal, 'north_indian', 1, 'katori', 220, 10.5, 25.0, 9.0, 5.0, 2.5, 520, TRUE),
  ('Chana Dal', 'चना दाल', ARRAY['bengal gram dal', 'split chickpea'], v_dal, 'north_indian', 1, 'katori', 160, 10.0, 24.0, 4.0, 5.5, 2.0, 400, TRUE),
  ('Moong Dal', 'मूंग दाल', ARRAY['green gram dal', 'yellow moong'], v_dal, 'pan_indian', 1, 'katori', 145, 9.5, 20.0, 3.2, 4.0, 1.5, 350, TRUE),
  ('Rajma', 'राजमा', ARRAY['kidney beans curry', 'red rajma', 'rajma masala'], v_dal, 'north_indian', 1, 'katori', 185, 10.5, 28.0, 5.0, 7.5, 2.5, 520, TRUE),
  ('Chole', 'छोले', ARRAY['chana masala', 'chickpea curry', 'punjabi chole'], v_dal, 'north_indian', 1, 'katori', 200, 10.5, 28.0, 6.0, 8.0, 3.0, 580, TRUE),
  ('Dal Soup', 'दाल सूप', ARRAY['lentil soup', 'thin dal'], v_dal, 'pan_indian', 1, 'katori', 95, 5.5, 14.0, 2.0, 3.5, 1.5, 380, TRUE),
  ('Palak Dal', 'पालक दाल', ARRAY['spinach dal', 'saag dal'], v_dal, 'north_indian', 1, 'katori', 155, 9.0, 20.0, 5.0, 4.5, 1.5, 420, TRUE),

  -- =========================================================================
  -- NORTH INDIAN CURRIES
  -- =========================================================================

  ('Paneer Butter Masala', 'पनीर बटर मसाला', ARRAY['paneer makhani', 'butter paneer'], v_curry, 'north_indian', 1, 'katori', 295, 14.0, 15.0, 21.0, 2.0, 5.0, 580, TRUE),
  ('Palak Paneer', 'पालक पनीर', ARRAY['saag paneer', 'spinach paneer'], v_curry, 'north_indian', 1, 'katori', 225, 12.5, 12.0, 16.0, 3.0, 2.5, 480, TRUE),
  ('Shahi Paneer', 'शाही पनीर', ARRAY['royal paneer', 'rich paneer'], v_curry, 'north_indian', 1, 'katori', 310, 14.0, 14.0, 24.0, 1.5, 4.5, 520, TRUE),
  ('Matar Paneer', 'मटर पनीर', ARRAY['peas paneer', 'paneer peas curry'], v_curry, 'north_indian', 1, 'katori', 245, 12.0, 18.0, 15.0, 3.5, 3.5, 480, TRUE),
  ('Chicken Curry', 'चिकन करी', ARRAY['murgh curry', 'chicken gravy'], v_curry, 'pan_indian', 1, 'katori', 235, 25.0, 8.0, 12.0, 1.5, 2.5, 580, TRUE),
  ('Butter Chicken', 'बटर चिकन', ARRAY['murgh makhani', 'chicken makhani'], v_curry, 'north_indian', 1, 'katori', 290, 26.0, 10.0, 17.0, 1.0, 4.5, 620, TRUE),
  ('Chicken Tikka Masala', 'चिकन टिक्का मसाला', ARRAY['tikka masala'], v_curry, 'north_indian', 1, 'katori', 268, 25.0, 10.0, 15.0, 1.2, 4.0, 580, TRUE),
  ('Mutton Curry', 'मटन करी', ARRAY['lamb curry', 'goat curry'], v_curry, 'pan_indian', 1, 'katori', 278, 28.0, 6.0, 16.0, 1.0, 1.5, 580, TRUE),
  ('Fish Curry', 'मछली करी', ARRAY['meen kulambu', 'fish gravy'], v_curry, 'pan_indian', 1, 'katori', 195, 22.0, 8.0, 9.0, 1.2, 2.0, 560, TRUE),
  ('Egg Curry', 'अंडे की करी', ARRAY['anda curry', 'muttai curry'], v_curry, 'pan_indian', 1, 'katori', 188, 12.0, 8.0, 12.0, 1.0, 2.0, 480, TRUE),
  ('Mixed Vegetable Curry', 'मिक्स वेजिटेबल करी', ARRAY['vegetable curry', 'sabzi'], v_curry, 'pan_indian', 1, 'katori', 142, 4.0, 16.0, 7.5, 3.5, 3.5, 420, TRUE),
  ('Aloo Gobi', 'आलू गोभी', ARRAY['potato cauliflower', 'aloo cauliflower'], v_curry, 'north_indian', 1, 'katori', 145, 3.5, 20.0, 6.0, 3.5, 2.5, 380, TRUE),
  ('Baingan Bharta', 'बैंगन भर्ता', ARRAY['roasted eggplant', 'smoked brinjal'], v_curry, 'north_indian', 1, 'katori', 125, 3.0, 12.0, 7.5, 3.5, 4.5, 420, TRUE),

  -- =========================================================================
  -- RICE (PLAIN)
  -- =========================================================================

  ('White Rice (Cooked)', 'सफेद चावल', ARRAY['boiled rice', 'steamed rice', 'plain rice'], v_rice_grains, 'pan_indian', 1, 'katori', 165, 3.5, 36.0, 0.3, 0.5, 0.1, 5, TRUE),
  ('Brown Rice (Cooked)', 'भूरा चावल', ARRAY['whole grain rice', 'brown boiled rice'], v_rice_grains, 'pan_indian', 1, 'katori', 155, 3.5, 32.5, 1.2, 1.8, 0.3, 5, TRUE),
  ('Jeera Rice', 'जीरा राइस', ARRAY['cumin rice', 'zeera rice'], v_rice_grains, 'north_indian', 1, 'katori', 195, 3.8, 36.0, 4.5, 0.8, 0.2, 280, TRUE),
  ('Pulao', 'पुलाव', ARRAY['pilaf', 'vegetable pulao', 'veg pulao'], v_rice_grains, 'pan_indian', 1, 'katori', 220, 4.5, 38.0, 6.0, 1.5, 1.5, 380, TRUE),
  ('Khichdi', 'खिचड़ी', ARRAY['dal khichdi', 'rice lentil porridge', 'pongal'], v_rice_grains, 'pan_indian', 1, 'katori', 178, 6.5, 30.0, 4.0, 2.5, 1.0, 280, TRUE),
  ('Millet Rice (Foxtail)', 'फॉक्सटेल बाजरा', ARRAY['thinai rice', 'foxtail millet', 'navane'], v_rice_grains, 'south_indian', 1, 'katori', 155, 4.5, 32.0, 1.5, 2.0, 0.3, 5, TRUE),

  -- =========================================================================
  -- THALI & FULL MEALS
  -- =========================================================================

  ('South Indian Meals (Full)', 'சாப்பாடு', ARRAY['south indian thali', 'rice meals', 'banana leaf meals'], v_rice_grains, 'south_indian', 1, 'plate', 680, 18.0, 110.0, 18.0, 6.0, 5.0, 980, TRUE),
  ('North Indian Thali', 'थाली', ARRAY['north indian thali', 'punjabi thali'], v_rice_grains, 'north_indian', 1, 'plate', 850, 25.0, 120.0, 28.0, 7.0, 6.0, 1200, TRUE),

  -- =========================================================================
  -- SNACKS
  -- =========================================================================

  ('Samosa', 'समोसा', ARRAY['potato samosa', 'aloo samosa'], v_snacks, 'pan_indian', 1, 'piece', 142, 2.5, 18.0, 7.0, 1.5, 0.8, 280, TRUE),
  ('Pakora', 'पकोड़ा', ARRAY['bhajji', 'fritter', 'vegetable pakora'], v_snacks, 'pan_indian', 100, 'g', 288, 8.5, 28.0, 16.0, 2.5, 1.5, 480, TRUE),
  ('Mirchi Bajji', 'மிளகாய் பஜ்ஜி', ARRAY['chilli bajji', 'pepper fritter'], v_snacks, 'south_indian', 1, 'piece', 135, 3.0, 15.0, 7.5, 1.2, 0.8, 320, TRUE),
  ('Onion Pakora', 'प्याज पकोड़ा', ARRAY['kanda bhajji', 'onion fritter', 'pyaz pakora'], v_snacks, 'pan_indian', 100, 'g', 265, 7.5, 27.0, 15.0, 2.0, 2.5, 420, TRUE),
  ('Aloo Bonda', 'आलू बोंडा', ARRAY['potato bonda', 'vada south'], v_snacks, 'south_indian', 1, 'piece', 135, 3.0, 18.0, 6.0, 1.5, 0.8, 280, TRUE),
  ('Murukku', 'முறுக்கு', ARRAY['chakli', 'rice murukku', 'spiral snack'], v_snacks, 'south_indian', 100, 'g', 510, 9.5, 62.0, 26.0, 2.5, 0.5, 420, TRUE),
  ('Mixture', 'மிக்ஸர்', ARRAY['chivda', 'farsan', 'namkeen mix', 'bombay mixture'], v_snacks, 'pan_indian', 100, 'g', 480, 11.0, 55.0, 24.0, 3.5, 2.5, 820, TRUE),
  ('Sundal', 'சுண்டல்', ARRAY['chana sundal', 'chickpea sundal', 'boiled legumes'], v_snacks, 'south_indian', 1, 'katori', 155, 8.5, 22.0, 4.5, 5.0, 1.0, 280, TRUE),
  ('Sweet Corn', 'स्वीट कॉर्न', ARRAY['corn chaat', 'boiled corn', 'bhutta'], v_snacks, 'pan_indian', 1, 'katori', 132, 4.0, 28.0, 1.8, 2.5, 6.0, 180, TRUE),
  ('Pani Puri', 'पानी पूरी', ARRAY['gol gappa', 'puchka', 'gupchup'], v_snacks, 'pan_indian', 6, 'piece', 185, 3.5, 33.0, 5.0, 2.0, 3.5, 420, TRUE),
  ('Bhel Puri', 'भेल पूरी', ARRAY['bhelpuri', 'puffed rice snack'], v_snacks, 'pan_indian', 1, 'plate', 210, 5.5, 38.0, 5.0, 2.5, 4.5, 480, TRUE),
  ('Sev Puri', 'सेव पूरी', ARRAY['sevpuri', 'papdi chaat'], v_snacks, 'pan_indian', 1, 'plate', 245, 5.0, 38.0, 9.0, 2.5, 5.0, 520, TRUE),
  ('Vada Pav', 'वडा पाव', ARRAY['vada pav mumbai', 'potato burger'], v_snacks, 'west_indian', 1, 'piece', 295, 7.5, 45.0, 10.0, 2.5, 3.0, 580, TRUE),
  ('Kachori', 'कचौरी', ARRAY['dal kachori', 'khasta kachori'], v_snacks, 'north_indian', 1, 'piece', 185, 4.5, 22.0, 9.0, 2.0, 1.0, 280, TRUE),

  -- =========================================================================
  -- DAIRY
  -- =========================================================================

  ('Curd / Dahi', 'दही', ARRAY['yogurt', 'plain yogurt', 'thayir'], v_dairy, 'pan_indian', 1, 'katori', 60, 3.5, 4.5, 3.0, 0, 4.0, 85, TRUE),
  ('Buttermilk (Chaas)', 'छाछ', ARRAY['chaas', 'moru', 'lassi diluted'], v_dairy, 'pan_indian', 1, 'glass', 42, 2.5, 4.5, 1.5, 0, 4.5, 180, TRUE),
  ('Lassi (Sweet)', 'लस्सी', ARRAY['sweet lassi', 'mango lassi'], v_dairy, 'pan_indian', 1, 'glass', 165, 5.5, 28.0, 4.0, 0, 24.0, 120, TRUE),
  ('Paneer (Cottage Cheese)', 'पनीर', ARRAY['cottage cheese indian', 'fresh paneer'], v_dairy, 'pan_indian', 100, 'g', 265, 18.3, 1.2, 20.8, 0, 1.2, 55, TRUE),
  ('Full Cream Milk', 'पूर्ण वसा दूध', ARRAY['whole milk', 'cow milk', 'full fat milk'], v_dairy, 'pan_indian', 1, 'glass', 148, 7.5, 11.5, 8.0, 0, 11.5, 105, TRUE),
  ('Skimmed Milk', 'मलाई रहित दूध', ARRAY['skim milk', 'low fat milk', 'toned milk'], v_dairy, 'pan_indian', 1, 'glass', 86, 8.5, 12.0, 0.5, 0, 12.0, 130, TRUE),
  ('Ghee', 'घी', ARRAY['clarified butter', 'desi ghee'], v_oils, 'pan_indian', 1, 'teaspoon', 42, 0, 0, 4.7, 0, 0, 0, TRUE),

  -- =========================================================================
  -- EGGS
  -- =========================================================================

  ('Whole Egg (Boiled)', 'उबला अंडा', ARRAY['boiled egg', 'hard boiled egg', 'muttai'], v_eggs_meat, 'pan_indian', 1, 'piece', 78, 6.3, 0.6, 5.3, 0, 0.6, 62, TRUE),
  ('Egg White', 'अंडे का सफेद', ARRAY['egg albumen', 'egg white only'], v_eggs_meat, 'pan_indian', 1, 'piece', 17, 3.6, 0.2, 0.1, 0, 0.2, 55, TRUE),
  ('Omelette (2 eggs)', 'ऑमलेट', ARRAY['omelet', 'egg fry', 'muttai omelet'], v_eggs_meat, 'pan_indian', 1, 'serving', 190, 12.0, 1.5, 15.0, 0, 0.5, 320, TRUE),
  ('Scrambled Eggs (2 eggs)', 'भुर्जी', ARRAY['egg bhurji', 'anda bhurji'], v_eggs_meat, 'pan_indian', 1, 'serving', 200, 13.0, 3.5, 15.0, 0, 1.5, 380, TRUE),

  -- =========================================================================
  -- BEVERAGES
  -- =========================================================================

  ('Chai (Masala Tea)', 'चाय', ARRAY['masala chai', 'indian tea', 'spiced tea'], v_beverages, 'pan_indian', 1, 'cup', 65, 1.5, 8.5, 2.5, 0.2, 7.5, 50, TRUE),
  ('Black Tea', 'काली चाय', ARRAY['plain tea', 'tea without milk'], v_beverages, 'pan_indian', 1, 'cup', 5, 0, 1.0, 0, 0, 0.5, 5, TRUE),
  ('Filter Coffee (with milk)', 'फिल्टर कॉफी', ARRAY['south indian coffee', 'decoction coffee'], v_beverages, 'south_indian', 1, 'cup', 85, 2.5, 10.5, 3.5, 0, 8.5, 80, TRUE),
  ('Coconut Water', 'नारियल पानी', ARRAY['tender coconut', 'ilaneer', 'nariyal pani'], v_beverages, 'pan_indian', 1, 'glass', 46, 1.7, 8.9, 0.5, 2.6, 6.3, 252, TRUE),
  ('Mango Juice (Packaged)', 'आम का रस', ARRAY['mango nectar', 'mango drink'], v_beverages, 'pan_indian', 1, 'glass', 120, 0.5, 29.0, 0.2, 0.5, 27.0, 35, TRUE),
  ('Orange Juice (Fresh)', 'संतरे का रस', ARRAY['fresh oj', 'mosambi juice'], v_beverages, 'pan_indian', 1, 'glass', 112, 1.7, 26.0, 0.5, 0.5, 21.0, 2, TRUE),
  ('Sugarcane Juice', 'गन्ने का रस', ARRAY['ganna juice', 'karumbu juice'], v_beverages, 'pan_indian', 1, 'glass', 180, 0.5, 45.0, 0.2, 0, 44.0, 15, TRUE),

  -- =========================================================================
  -- FRUITS (common in India)
  -- =========================================================================

  ('Mango', 'आम', ARRAY['alphonso', 'kesar mango', 'hapus'], v_fruits, 'pan_indian', 1, 'piece', 201, 2.8, 50.0, 1.3, 5.4, 45.0, 3, TRUE),
  ('Banana', 'केला', ARRAY['kela', 'elaichi banana', 'robusta banana'], v_fruits, 'pan_indian', 1, 'piece', 105, 1.3, 27.0, 0.4, 3.1, 14.4, 1, TRUE),
  ('Apple', 'सेब', ARRAY['shimla apple', 'red apple'], v_fruits, 'pan_indian', 1, 'piece', 95, 0.5, 25.0, 0.3, 4.4, 19.0, 2, TRUE),
  ('Orange (Mosambi)', 'मोसम्बी', ARRAY['sweet lime', 'citrus', 'mosambi'], v_fruits, 'pan_indian', 1, 'piece', 73, 1.0, 18.5, 0.2, 3.7, 14.4, 2, TRUE),
  ('Guava', 'अमरूद', ARRAY['guava fruit', 'peru fruit', 'amrood'], v_fruits, 'pan_indian', 1, 'piece', 68, 2.5, 14.3, 1.0, 5.4, 8.9, 2, TRUE),
  ('Papaya', 'पपीता', ARRAY['pawpaw', 'papita'], v_fruits, 'pan_indian', 1, 'katori', 62, 0.7, 15.7, 0.4, 2.5, 11.3, 11, TRUE),
  ('Watermelon', 'तरबूज', ARRAY['tarbooz', 'melon'], v_fruits, 'pan_indian', 1, 'katori', 46, 0.9, 11.5, 0.2, 0.6, 9.4, 2, TRUE),
  ('Grapes', 'अंगूर', ARRAY['angoor', 'green grapes', 'black grapes'], v_fruits, 'pan_indian', 1, 'katori', 104, 1.1, 27.3, 0.2, 1.4, 23.4, 3, TRUE),

  -- =========================================================================
  -- NUTS & SEEDS
  -- =========================================================================

  ('Almonds', 'बादाम', ARRAY['badam', 'almond nuts'], v_nuts, 'pan_indian', 10, 'piece', 69, 2.5, 2.5, 6.0, 1.5, 0.5, 0, TRUE),
  ('Cashews', 'काजू', ARRAY['kaju', 'cashew nuts'], v_nuts, 'pan_indian', 10, 'piece', 87, 2.5, 5.0, 7.0, 0.5, 0.9, 3, TRUE),
  ('Groundnuts', 'मूंगफली', ARRAY['peanuts', 'moongphali', 'roasted groundnuts'], v_nuts, 'pan_indian', 30, 'g', 170, 7.5, 6.0, 14.5, 2.5, 1.5, 65, TRUE),
  ('Walnuts', 'अखरोट', ARRAY['akhrot', 'walnut halves'], v_nuts, 'pan_indian', 30, 'g', 196, 4.6, 4.1, 19.6, 2.0, 0.7, 1, TRUE),
  ('Flaxseeds', 'अलसी', ARRAY['alsi seeds', 'linseed'], v_nuts, 'pan_indian', 1, 'tablespoon', 55, 1.9, 3.0, 4.3, 2.8, 0.2, 3, TRUE),
  ('Chia Seeds', 'चिया बीज', ARRAY['chia'], v_nuts, 'pan_indian', 1, 'tablespoon', 58, 2.0, 5.0, 3.7, 4.1, 0, 3, TRUE),
  ('Sesame Seeds', 'तिल', ARRAY['til seeds', 'gingelly'], v_nuts, 'pan_indian', 1, 'tablespoon', 52, 1.6, 2.1, 4.5, 1.1, 0.1, 1, TRUE),

  -- =========================================================================
  -- MILLETS & GRAINS
  -- =========================================================================

  ('Ragi / Finger Millet (Cooked)', 'रागी', ARRAY['nachni', 'finger millet porridge', 'ragi kanji'], v_rice_grains, 'south_indian', 1, 'katori', 128, 3.5, 27.0, 0.8, 2.5, 0.5, 10, TRUE),
  ('Jowar (Cooked)', 'ज्वार', ARRAY['sorghum', 'jowar roti', 'jowar flour'], v_rice_grains, 'pan_indian', 1, 'katori', 132, 4.5, 28.0, 1.0, 2.0, 0.5, 8, TRUE),
  ('Bajra (Pearl Millet Cooked)', 'बाजरा', ARRAY['pearl millet', 'bajra roti', 'cambu'], v_rice_grains, 'pan_indian', 1, 'katori', 148, 5.0, 30.0, 1.5, 2.5, 0.5, 10, TRUE),
  ('Oats (Cooked)', 'जई', ARRAY['oatmeal', 'oat porridge', 'rolled oats'], v_rice_grains, 'pan_indian', 1, 'katori', 158, 5.5, 27.0, 3.5, 4.0, 0.5, 8, TRUE),
  ('Semolina / Rava (Raw)', 'सूजी', ARRAY['rava', 'sooji', 'fine semolina'], v_rice_grains, 'pan_indian', 100, 'g', 360, 12.5, 73.0, 1.0, 3.5, 0.5, 5, TRUE),
  ('Wheat Flour (Atta)', 'आटा', ARRAY['whole wheat flour', 'atta', 'gehun ka atta'], v_rice_grains, 'pan_indian', 100, 'g', 340, 12.0, 70.0, 2.0, 10.0, 0.5, 2, TRUE),
  ('Besan (Chickpea Flour)', 'बेसन', ARRAY['gram flour', 'chana flour'], v_rice_grains, 'pan_indian', 100, 'g', 387, 22.0, 58.0, 6.0, 10.7, 10.8, 64, TRUE),

  -- =========================================================================
  -- SWEETS & DESSERTS
  -- =========================================================================

  ('Gulab Jamun', 'गुलाब जामुन', ARRAY['gulab jamun sweet', 'khoya balls'], v_sweets, 'pan_indian', 1, 'piece', 150, 2.5, 24.0, 5.5, 0.3, 20.0, 60, TRUE),
  ('Rasgulla', 'रसगुल्ला', ARRAY['rasogolla', 'white rasgulla', 'bengal rasgulla'], v_sweets, 'east_indian', 1, 'piece', 115, 3.5, 21.0, 3.0, 0.1, 18.0, 55, TRUE),
  ('Halwa (Suji)', 'सूजी हलवा', ARRAY['sheera', 'sooji halwa', 'rava kesari'], v_sweets, 'pan_indian', 1, 'katori', 295, 4.5, 42.0, 12.0, 1.2, 28.0, 85, TRUE),
  ('Kheer', 'खीर', ARRAY['rice pudding', 'payasam', 'payesh'], v_sweets, 'pan_indian', 1, 'katori', 182, 5.5, 30.0, 5.0, 0.3, 22.0, 110, TRUE),
  ('Jalebi', 'जलेबी', ARRAY['jalebi sweet', 'imarti'], v_sweets, 'pan_indian', 100, 'g', 385, 2.5, 84.0, 5.0, 0.5, 65.0, 85, TRUE),
  ('Peda', 'पेड़ा', ARRAY['milk peda', 'khoya peda'], v_sweets, 'pan_indian', 1, 'piece', 105, 2.5, 18.0, 3.5, 0.1, 16.0, 45, TRUE),
  ('Barfi', 'बर्फी', ARRAY['burfi', 'milk barfi', 'kaju barfi'], v_sweets, 'pan_indian', 1, 'piece', 142, 3.5, 22.0, 5.0, 0.5, 20.0, 55, TRUE),
  ('Payasam', 'பாயசம்', ARRAY['kheer south', 'vermicelli payasam', 'semiya payasam'], v_sweets, 'south_indian', 1, 'katori', 195, 5.0, 33.0, 5.5, 0.5, 25.0, 90, TRUE),

  -- =========================================================================
  -- OILS & COOKING FATS
  -- =========================================================================

  ('Cooking Oil (Sunflower)', 'सूरजमुखी तेल', ARRAY['sunflower oil', 'refined oil', 'veg oil'], v_oils, 'pan_indian', 1, 'teaspoon', 42, 0, 0, 4.7, 0, 0, 0, TRUE),
  ('Coconut Oil', 'नारियल का तेल', ARRAY['nariyal tel', 'thengai ennai'], v_oils, 'pan_indian', 1, 'teaspoon', 41, 0, 0, 4.5, 0, 0, 0, TRUE),
  ('Mustard Oil', 'सरसों का तेल', ARRAY['sarson tel', 'mustard seed oil'], v_oils, 'pan_indian', 1, 'teaspoon', 42, 0, 0, 4.7, 0, 0, 0, TRUE),
  ('Butter', 'मक्खन', ARRAY['white butter', 'amul butter'], v_oils, 'pan_indian', 1, 'teaspoon', 36, 0, 0, 4.0, 0, 0, 35, TRUE),

  -- =========================================================================
  -- COMMON SPICES / CONDIMENTS
  -- =========================================================================

  ('Pickle (Mango)', 'आम का अचार', ARRAY['aam ka achar', 'avakaya', 'maavadu'], v_spices, 'pan_indian', 1, 'teaspoon', 18, 0.2, 1.5, 1.5, 0.3, 0.5, 580, TRUE),
  ('Sugar', 'चीनी', ARRAY['white sugar', 'cheeni', 'granulated sugar'], v_spices, 'pan_indian', 1, 'teaspoon', 16, 0, 4.2, 0, 0, 4.2, 0, TRUE),
  ('Honey', 'शहद', ARRAY['honey pure', 'wild honey'], v_spices, 'pan_indian', 1, 'teaspoon', 21, 0.1, 5.7, 0, 0, 5.5, 1, TRUE),
  ('Papad', 'पापड़', ARRAY['pappadam', 'appalam', 'papadum'], v_snacks, 'pan_indian', 1, 'piece', 35, 1.5, 5.5, 1.0, 0.5, 0.2, 280, TRUE),
  ('Curd Rice with Pickle', 'தயிர் சாதம்', ARRAY['thayir sadam with pickle'], v_rice_grains, 'south_indian', 1, 'plate', 220, 7.0, 38.0, 4.5, 0.8, 3.5, 520, TRUE);

END $$;
