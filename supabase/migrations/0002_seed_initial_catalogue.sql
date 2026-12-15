-- GreenCart Phase 2: initial catalogue seed
-- Safe to re-run: category and product slugs are unique and upserted.
-- Prices are stored in paise (INR 1 = 100 paise).

insert into public.categories (name, slug, description, sort_order)
values
  ('Fruits', 'fruits', 'Fresh and juicy seasonal fruits.', 1),
  ('Vegetables', 'vegetables', 'Farm-picked everyday vegetables.', 2),
  ('Dairy', 'dairy', 'Daily dairy essentials.', 3),
  ('Pantry', 'pantry', 'Kitchen and breakfast staples.', 4),
  ('Snacks', 'snacks', 'Convenient snacks and feel-good bites.', 5)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  sort_order = excluded.sort_order,
  updated_at = now();

insert into public.products
  (category_id, name, slug, description, image_url, price_paise, unit, stock_quantity, is_active)
values
  ((select id from public.categories where slug='fruits'), 'Organic Mango', 'organic-mango',
   'Sweet, juicy mangoes selected for everyday freshness.',
   'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=700&q=85', 9900, '1 kg', 24, true),
  ((select id from public.categories where slug='vegetables'), 'Fresh Broccoli', 'fresh-broccoli',
   'Crisp green broccoli, perfect for salads and quick meals.',
   'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&w=700&q=85', 8900, '500 g', 18, true),
  ((select id from public.categories where slug='vegetables'), 'Cherry Tomato', 'cherry-tomato',
   'Bright, flavourful tomatoes for salads, sauces and snacks.',
   'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=700&q=85', 7900, '500 g', 30, true),
  ((select id from public.categories where slug='vegetables'), 'Fresh Spinach', 'fresh-spinach',
   'Fresh leafy greens for healthy everyday cooking.',
   'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=700&q=85', 4900, '1 bunch', 15, true),
  ((select id from public.categories where slug='vegetables'), 'Carrot', 'carrot',
   'Naturally sweet and crunchy carrots.',
   'https://images.unsplash.com/photo-1445282768818-728615cc910a?auto=format&fit=crop&w=700&q=85', 3900, '500 g', 40, true),
  ((select id from public.categories where slug='fruits'), 'Blueberry', 'blueberry',
   'Juicy blueberries for breakfast bowls and desserts.',
   'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=700&q=85', 19900, '125 g', 12, true),
  ((select id from public.categories where slug='dairy'), 'Farm Fresh Milk', 'farm-fresh-milk',
   'Everyday milk for tea, coffee and family meals.',
   'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=700&q=85', 6400, '1 litre', 22, true),
  ((select id from public.categories where slug='pantry'), 'Almonds', 'almonds',
   'Crunchy almonds, a versatile pantry essential.',
   'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=700&q=85', 24900, '250 g', 9, true),
  ((select id from public.categories where slug='fruits'), 'Red Apple', 'red-apple',
   'Crisp apples for a refreshing snack.',
   'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=700&q=85', 14900, '1 kg', 20, true),
  ((select id from public.categories where slug='pantry'), 'Rolled Oats', 'rolled-oats',
   'A wholesome breakfast pantry staple.',
   'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=700&q=85', 12900, '500 g', 16, true),
  ((select id from public.categories where slug='dairy'), 'Greek Yogurt', 'greek-yogurt',
   'Creamy yogurt for breakfast, dips and smoothies.',
   'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=700&q=85', 11000, '400 g', 14, true),
  ((select id from public.categories where slug='snacks'), 'Trail Mix', 'trail-mix',
   'A tasty mix for convenient on-the-go snacking.',
   'https://images.unsplash.com/photo-1599599810694-b5b37304c8e6?auto=format&fit=crop&w=700&q=85', 17900, '200 g', 11, true)
on conflict (slug) do update set
  category_id = excluded.category_id,
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  price_paise = excluded.price_paise,
  unit = excluded.unit,
  stock_quantity = excluded.stock_quantity,
  is_active = excluded.is_active,
  updated_at = now();
