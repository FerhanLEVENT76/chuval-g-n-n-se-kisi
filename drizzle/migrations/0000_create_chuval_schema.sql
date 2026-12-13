CREATE OR REPLACE FUNCTION public.current_drop_date()
RETURNS date LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT ((now() AT TIME ZONE 'Europe/Istanbul') - interval '12 hours')::date
$$;

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  story text NOT NULL,
  dimensions text NOT NULL,
  material_period text NOT NULL,
  condition_note text NOT NULL,
  price_try integer NOT NULL CHECK (price_try > 0),
  photos text[] NOT NULL CHECK (array_length(photos, 1) BETWEEN 1 AND 5),
  publish_date date NOT NULL,
  is_featured boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold')),
  sold_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_publish_date_idx ON public.products (publish_date DESC);
CREATE UNIQUE INDEX products_one_featured_per_day ON public.products (publish_date) WHERE is_featured;

CREATE OR REPLACE FUNCTION public.enforce_daily_product_limit()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF (SELECT count(*) FROM public.products WHERE publish_date = NEW.publish_date AND id <> NEW.id) >= 3 THEN
    RAISE EXCEPTION 'DAILY_LIMIT_REACHED';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER products_daily_limit BEFORE INSERT OR UPDATE OF publish_date ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.enforce_daily_product_limit();

GRANT SELECT ON public.products TO anon, authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published products are public" ON public.products FOR SELECT TO anon, authenticated
  USING (((publish_date::timestamp + interval '12 hours') AT TIME ZONE 'Europe/Istanbul') <= now());

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  product_name text NOT NULL,
  price_try integer NOT NULL,
  full_name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  city text NOT NULL,
  district text NOT NULL,
  neighborhood text NOT NULL,
  address_line text NOT NULL,
  invoice_type text NOT NULL CHECK (invoice_type IN ('bireysel', 'kurumsal')),
  tckn text,
  tax_number text,
  tax_office text,
  company_title text,
  return_policy_accepted_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'odeme_onaylandi_kargo_bekliyor'
    CHECK (status IN ('odeme_onaylandi_kargo_bekliyor', 'kargoya_verildi')),
  tracking_number text,
  payment_provider text NOT NULL,
  payment_reference text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  shipped_at timestamptz
);
CREATE INDEX orders_product_id_idx ON public.orders (product_id);
CREATE INDEX orders_created_at_idx ON public.orders (created_at DESC);
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.site_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  whatsapp_number text NOT NULL
);
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Settings are public" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.admin_credentials (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  password_hash text NOT NULL,
  is_default boolean NOT NULL DEFAULT true
);
GRANT ALL ON public.admin_credentials TO service_role;
ALTER TABLE public.admin_credentials ENABLE ROW LEVEL SECURITY;

-- Marks the piece sold and records the order in one step; fails if the piece is no longer on sale today.
CREATE OR REPLACE FUNCTION public.place_order(
  p_product_id uuid, p_full_name text, p_phone text, p_email text,
  p_city text, p_district text, p_neighborhood text, p_address_line text,
  p_invoice_type text, p_tckn text, p_tax_number text, p_tax_office text, p_company_title text,
  p_payment_provider text, p_payment_reference text
) RETURNS public.orders LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_product public.products;
  v_order public.orders;
BEGIN
  UPDATE public.products SET status = 'sold', sold_at = now()
   WHERE id = p_product_id AND status = 'available' AND publish_date = public.current_drop_date()
   RETURNING * INTO v_product;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'PRODUCT_UNAVAILABLE';
  END IF;
  INSERT INTO public.orders (order_number, product_id, product_name, price_try, full_name, phone, email,
    city, district, neighborhood, address_line, invoice_type, tckn, tax_number, tax_office, company_title,
    return_policy_accepted_at, payment_provider, payment_reference)
  VALUES ('CHV-' || to_char(now() AT TIME ZONE 'Europe/Istanbul', 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5)),
    v_product.id, v_product.name, v_product.price_try, p_full_name, p_phone, p_email,
    p_city, p_district, p_neighborhood, p_address_line, p_invoice_type, p_tckn, p_tax_number, p_tax_office, p_company_title,
    now(), p_payment_provider, p_payment_reference)
  RETURNING * INTO v_order;
  RETURN v_order;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.place_order(uuid, text, text, text, text, text, text, text, text, text, text, text, text, text, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.place_order(uuid, text, text, text, text, text, text, text, text, text, text, text, text, text, text) TO service_role;

INSERT INTO public.site_settings (whatsapp_number) VALUES ('+90 532 000 00 00');
INSERT INTO public.admin_credentials (password_hash) VALUES (encode(sha256('chuval:chuval2026'::bytea), 'hex'));

INSERT INTO public.products (name, story, dimensions, material_period, condition_note, price_try, photos, publish_date, is_featured, status, sold_at) VALUES
('Pirinç Divit — Hokkalı Kalemlik',
 'Kâtiplerin kuşağında taşıdığı, kamış kalem ve mürekkebi bir arada tutan seyyar yazı takımı. Gövdesindeki kalem işi bitki motifleri elde işlenmiş; hokka kapağı hâlâ tok bir sesle kapanıyor. Bir Kapalıçarşı sahafının camekânından çıkma.',
 'Uzunluk 24 cm · Hokka çapı 4,2 cm · Ağırlık 310 g',
 'Dökme ve dövme pirinç · Osmanlı, 19. yüzyıl sonu (tahmini)',
 'Yüzeyde yaşına uygun koyu patina ve yer yer yeşil oksitlenme mevcut. Hokka kapağının menteşesinde hafif boşluk var. Kalemlik ucunda 3 mm''lik eski bir ezik bulunuyor. Mürekkep süngeri eksiktir.',
 6800, ARRAY['/seed/divit-1.jpg','/seed/divit-2.jpg','/seed/divit-3.jpg'], public.current_drop_date(), true, 'available', NULL),
('Kütahya Çini Duvar Tabağı',
 'Kobalt mavisi ve turkuaz lalelerle bezeli, el dekoru bir Kütahya tabağı. Arkasında atölye ustasının fırça imzası ve asma deliği duruyor; yıllarca bir Ege evinin sofasında asılı kalmış.',
 'Çap 22 cm · Derinlik 3 cm',
 'Sır altı el dekoru çini · Kütahya, 1950''ler (tahmini)',
 'Kenar bordüründe 2 adet toplu iğne başı büyüklüğünde sır atığı var. Sır yüzeyinde ışığa tutulunca görülen ince kılcal çatlaklar (krakle) mevcut. Kırık veya tamir yoktur.',
 3450, ARRAY['/seed/cini-1.jpg','/seed/cini-2.jpg'], public.current_drop_date(), false, 'available', NULL),
('Sedef Kakmalı Ceviz Mücevher Kutusu',
 'Şam işi geleneğinde, ceviz gövde üzerine sedef ve tel kakma ile bezenmiş küçük bir çeyiz kutusu. İçi sonradan bordo kadife ile kaplanmış; kapağını açınca hâlâ hafif bir lavanta kokusu geliyor.',
 '18 × 12 × 8 cm',
 'Ceviz ağacı, sedef, pirinç tel · 20. yüzyıl başı (tahmini)',
 'Kapak köşesinde 2 adet küçük sedef parçası eksik. Tabanda yüzeysel çizikler mevcut. Kilit dili çalışıyor ancak anahtarı yoktur. İç kadife sonradan yenilenmiştir.',
 4900, ARRAY['/seed/kutu-1.jpg','/seed/kutu-2.jpg'], public.current_drop_date(), false, 'available', NULL),
('Emaye Kadranlı Köstekli Cep Saati',
 'Beyaz emaye kadranı ve Osmanlı rakamlarıyla, kurmalı bir köstekli cep saati. Arka kapağında elle kazınmış bir monogram taşıyor.',
 'Çap 48 mm · Kalınlık 14 mm · Köstek 28 cm',
 'Gümüş kasa, emaye kadran · 1900''ler başı (tahmini)',
 'Kadranda saat 4 hizasında kılcal çatlak var. Kasa kapağında hafif ezikler mevcut. Mekanizma çalışıyor ancak günde yaklaşık 5 dakika geri kalıyor.',
 9200, ARRAY['/seed/saat-1.jpg'], public.current_drop_date() - 1, true, 'sold', now() - interval '20 hours'),
('Dövme Bakır Cezve — Kalaylı',
 'Tek parça bakırdan çekiçle dövülerek şekillendirilmiş, pirinç saplı bir kahve cezvesi. Gövdesindeki çekiç izleri ustanın elini hâlâ gösteriyor.',
 'Yükseklik 9 cm · Ağız çapı 6 cm · Sap 14 cm',
 'Dövme bakır, pirinç sap · Gaziantep, 1960''lar (tahmini)',
 'İç kalayı yer yer aşınmıştır; kullanılacaksa yeniden kalaylanmalıdır. Tabanda ocak izleri ve hafif yamukluk mevcut.',
 1250, ARRAY['/seed/cezve-1.jpg'], public.current_drop_date() - 1, false, 'available', NULL),
('Opalin Cam Vazo',
 'Süt mavisi opalin camdan üflenmiş, ağzı altın yaldız bordürlü küçük bir vazo. Işığa tutulduğunda içinden sıcak bir turuncu yansıma veriyor.',
 'Yükseklik 17 cm · Gövde çapı 9 cm',
 'Üfleme opalin cam, altın yaldız · 1930''lar (tahmini)',
 'Ağız yaldızında kullanıma bağlı silinmeler var. Tabanda 1 mm''lik eski bir çentik mevcut. Çatlak yoktur.',
 2750, ARRAY['/seed/vazo-1.jpg'], public.current_drop_date() - 2, true, 'sold', now() - interval '45 hours');