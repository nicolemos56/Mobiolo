CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  image_url TEXT NOT NULL,
  is_active BOOLEAN DEFAULT false,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Inserir um produto inicial ativo para teste da montra
INSERT INTO products (title, description, price, stock, image_url, is_active, expires_at)
VALUES (
  'NOVA CHRONOS X-1',
  'Pulseira de Couro Premium. Display AMOLED 1.4". Resiste à Água (5ATM). Rastreamento Fitness Avançado.',
  899.00,
  14,
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop',
  true,
  NOW() + INTERVAL '21 hours 34 minutes 57 seconds'
);