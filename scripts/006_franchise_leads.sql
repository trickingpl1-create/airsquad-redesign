-- =====================================================
-- 006: lista zainteresowanych franczyzą (formularz /franczyza/)
-- Uruchom ręcznie w Supabase SQL editor (docs/09-franczyza-zajawka.md).
-- Anon może tylko dopisać zgłoszenie; czytać mogą wyłącznie zalogowani (panel).
-- =====================================================
CREATE TABLE IF NOT EXISTS franchise_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  city text NOT NULL,
  role text NOT NULL CHECK (role IN ('trener', 'klub', 'inwestor', 'inne')),
  message text CHECK (message IS NULL OR char_length(message) <= 1000),
  consent boolean NOT NULL CHECK (consent = true),
  source text DEFAULT 'franczyza'
);

ALTER TABLE franchise_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "franchise_leads_public_insert" ON franchise_leads
  FOR INSERT TO anon, authenticated WITH CHECK (consent = true);

CREATE POLICY "franchise_leads_admin_read" ON franchise_leads
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "franchise_leads_admin_delete" ON franchise_leads
  FOR DELETE USING (auth.role() = 'authenticated');
