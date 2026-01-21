-- Create users/kasir profiles table linked to Supabase auth
CREATE TABLE IF NOT EXISTS kasir_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nama VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  telp VARCHAR(20),
  role VARCHAR(50) NOT NULL DEFAULT 'kasir',
  foto_url TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE kasir_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "kasir_profiles_select_own"
  ON kasir_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "kasir_profiles_update_own"
  ON kasir_profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "kasir_profiles_insert_own"
  ON kasir_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_kategori VARCHAR(255) NOT NULL UNIQUE,
  deskripsi TEXT,
  parent_id UUID REFERENCES categories(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "categories_select_all" ON categories FOR SELECT TO authenticated USING (true);
CREATE POLICY "categories_admin_insert" ON categories FOR INSERT TO authenticated WITH CHECK (
  (SELECT role FROM kasir_profiles WHERE id = auth.uid()) = 'admin'
);
CREATE POLICY "categories_admin_update" ON categories FOR UPDATE TO authenticated USING (
  (SELECT role FROM kasir_profiles WHERE id = auth.uid()) = 'admin'
);
CREATE POLICY "categories_admin_delete" ON categories FOR DELETE TO authenticated USING (
  (SELECT role FROM kasir_profiles WHERE id = auth.uid()) = 'admin'
);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kode_produk VARCHAR(100) UNIQUE NOT NULL,
  nama VARCHAR(255) NOT NULL,
  deskripsi TEXT,
  kategori_id UUID REFERENCES categories(id),
  harga_jual NUMERIC(15, 2) NOT NULL,
  harga_grosir NUMERIC(15, 2),
  harga_beli NUMERIC(15, 2),
  stok INTEGER NOT NULL DEFAULT 0,
  satuan VARCHAR(50) NOT NULL DEFAULT 'pcs',
  minimal_stok INTEGER DEFAULT 10,
  barcode VARCHAR(100) UNIQUE,
  gambar_url TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "products_select_all" ON products FOR SELECT TO authenticated USING (true);
CREATE POLICY "products_manager_insert" ON products FOR INSERT TO authenticated WITH CHECK (
  (SELECT role FROM kasir_profiles WHERE id = auth.uid()) IN ('admin', 'manager')
);
CREATE POLICY "products_manager_update" ON products FOR UPDATE TO authenticated USING (
  (SELECT role FROM kasir_profiles WHERE id = auth.uid()) IN ('admin', 'manager')
);
CREATE POLICY "products_manager_delete" ON products FOR DELETE TO authenticated USING (
  (SELECT role FROM kasir_profiles WHERE id = auth.uid()) IN ('admin', 'manager')
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nomor_invoice VARCHAR(100) UNIQUE NOT NULL,
  kasir_id UUID NOT NULL REFERENCES kasir_profiles(id),
  tanggal_transaksi TIMESTAMP NOT NULL,
  subtotal NUMERIC(15, 2) NOT NULL DEFAULT 0,
  diskon NUMERIC(15, 2) NOT NULL DEFAULT 0,
  pajak NUMERIC(15, 2) NOT NULL DEFAULT 0,
  grand_total NUMERIC(15, 2) NOT NULL,
  metode_pembayaran VARCHAR(100),
  status VARCHAR(50) NOT NULL DEFAULT 'completed',
  catatan TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "transactions_select_own" ON transactions FOR SELECT TO authenticated USING (
  kasir_id = auth.uid() OR (SELECT role FROM kasir_profiles WHERE id = auth.uid()) IN ('admin', 'manager')
);

CREATE POLICY "transactions_insert_own" ON transactions FOR INSERT TO authenticated WITH CHECK (
  kasir_id = auth.uid()
);

CREATE POLICY "transactions_update_own" ON transactions FOR UPDATE TO authenticated USING (
  kasir_id = auth.uid() OR (SELECT role FROM kasir_profiles WHERE id = auth.uid()) IN ('admin', 'manager')
);

CREATE POLICY "transactions_delete_own" ON transactions FOR DELETE TO authenticated USING (
  (SELECT role FROM kasir_profiles WHERE id = auth.uid()) IN ('admin', 'manager')
);

-- Create transaction items table
CREATE TABLE IF NOT EXISTS transaction_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  qty INTEGER NOT NULL,
  harga_satuan NUMERIC(15, 2) NOT NULL,
  subtotal NUMERIC(15, 2) NOT NULL,
  diskon_item NUMERIC(15, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE transaction_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "transaction_items_select" ON transaction_items FOR SELECT TO authenticated USING (
  EXISTS (
    SELECT 1 FROM transactions t 
    WHERE t.id = transaction_items.transaction_id 
    AND (t.kasir_id = auth.uid() OR (SELECT role FROM kasir_profiles WHERE id = auth.uid()) IN ('admin', 'manager'))
  )
);

CREATE POLICY "transaction_items_insert" ON transaction_items FOR INSERT TO authenticated WITH CHECK (
  EXISTS (
    SELECT 1 FROM transactions t 
    WHERE t.id = transaction_id 
    AND t.kasir_id = auth.uid()
  )
);

-- Create stock history table
CREATE TABLE IF NOT EXISTS stock_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id),
  tipe VARCHAR(50) NOT NULL,
  qty INTEGER NOT NULL,
  keterangan TEXT,
  kasir_id UUID REFERENCES kasir_profiles(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE stock_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "stock_history_select" ON stock_history FOR SELECT TO authenticated USING (true);

-- Create transaction logs table
CREATE TABLE IF NOT EXISTS transaction_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kasir_id UUID NOT NULL REFERENCES kasir_profiles(id),
  aksi VARCHAR(255) NOT NULL,
  deskripsi TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE transaction_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "transaction_logs_select_own" ON transaction_logs FOR SELECT TO authenticated USING (
  kasir_id = auth.uid() OR (SELECT role FROM kasir_profiles WHERE id = auth.uid()) IN ('admin', 'manager')
);

-- Create settings table
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_setting VARCHAR(255) UNIQUE NOT NULL,
  value TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_products_kategori ON products(kategori_id);
CREATE INDEX idx_products_barcode ON products(barcode);
CREATE INDEX idx_products_kode ON products(kode_produk);
CREATE INDEX idx_transactions_kasir ON transactions(kasir_id);
CREATE INDEX idx_transactions_tanggal ON transactions(tanggal_transaksi);
CREATE INDEX idx_transactions_nomor_invoice ON transactions(nomor_invoice);
CREATE INDEX idx_transaction_items_transaction ON transaction_items(transaction_id);
CREATE INDEX idx_transaction_items_product ON transaction_items(product_id);
CREATE INDEX idx_stock_history_product ON stock_history(product_id);
CREATE INDEX idx_stock_history_created ON stock_history(created_at);
CREATE INDEX idx_transaction_logs_kasir ON transaction_logs(kasir_id);

-- Insert default categories
INSERT INTO categories (nama_kategori, deskripsi) VALUES
  ('Makanan', 'Kategori makanan siap saji'),
  ('Minuman', 'Kategori minuman'),
  ('Rokok', 'Kategori rokok dan tembakau'),
  ('Kebutuhan Rumah Tangga', 'Kategori kebutuhan sehari-hari'),
  ('Lainnya', 'Kategori lainnya')
ON CONFLICT (nama_kategori) DO NOTHING;

-- Insert default settings
INSERT INTO settings (nama_setting, value) VALUES
  ('nama_warung', 'Warung Go Digital'),
  ('alamat_warung', 'Jl. Raya Warung Digital No. 1'),
  ('telp_warung', '085123456789'),
  ('ppn_aktif', 'false'),
  ('ppn_persentase', '10'),
  ('mata_uang', 'Rp'),
  ('format_tanggal', 'dd/MM/yyyy'),
  ('format_jam', 'HH:mm:ss')
ON CONFLICT (nama_setting) DO NOTHING;

-- 02-automation-triggers.sql
-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.kasir_profiles (id, nama, email, role, status)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nama', 'User Baru'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'kasir'),
    'aktif'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to execute function on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Additional RLS for initial insert (optional but good for consistency)
CREATE POLICY "kasir_profiles_system_insert" ON public.kasir_profiles
  FOR INSERT WITH CHECK (true);
