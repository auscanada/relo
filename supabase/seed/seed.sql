insert into public.cost_data_sources (name, category, source_type, geographic_granularity, notes)
values
  ('Demo housing placeholder', 'Housing', 'placeholder', 'state', 'Replace with HUD FMR/SAFMR or listing data.'),
  ('Demo utilities placeholder', 'Utilities', 'placeholder', 'state', 'Replace with EIA and utility territory data.'),
  ('Demo fuel placeholder', 'Transportation / fuel', 'placeholder', 'state', 'Replace with EIA, AAA, route distance, or fuel-price provider.'),
  ('Demo healthcare placeholder', 'Healthcare', 'placeholder', 'state', 'Replace with CMS, ACA rating areas, or employer plan data.'),
  ('Demo taxes placeholder', 'Taxes', 'placeholder', 'state', 'Replace with tax engine and local jurisdiction boundary logic.'),
  ('Demo insurance placeholder', 'Insurance', 'placeholder', 'state', 'Replace with NAIC or paid quote/rating data.'),
  ('Demo grocery index placeholder', 'Groceries / general cost index', 'placeholder', 'state', 'Replace with USDA and regional grocery index data.');
