-- Preserve the price on existing orders and mandates. Only new offers use version 4.
INSERT INTO price_catalog (offer,version,months,amount,currency) VALUES
  ('pro-1m-v4',4,1,19000,'IDR'),
  ('pro-6m-v4',4,6,102000,'IDR'),
  ('pro-12m-v4',4,12,192000,'IDR');
