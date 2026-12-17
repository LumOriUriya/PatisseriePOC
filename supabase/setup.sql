-- PatisseriePOC (MIEL pâtisserie demo): schema patisserie_poc in "LumOU DB". Run once in the Supabase SQL editor. Safe to re-run.
-- Public: read active products + settings. Only LumOriUriya@gmail.com can write (RLS).
-- After running: Project Settings → API (Data API) → "Exposed schemas" must include patisserie_poc.
-- Until the products table has rows, the site shows its built-in vitrine + house collection (brands.js). This script seeds it with that same data once.

create schema if not exists patisserie_poc;

create table if not exists patisserie_poc.products (
  id          bigint generated always as identity primary key,
  slug        text not null default '',              -- built-in id (croissant, miel…): the site's own photo when no image is uploaded
  category    text not null default 'morning' check (category in ('morning','small','single','cakes','house')),  -- house = the six cakes on the pedestal photo
  label       text not null default '',              -- house cakes: the French label on the photo (Miel, Citron…)
  price       numeric(10,2) check (price is null or price >= 0),
  seasonal    boolean not null default false,
  name        text not null,                          -- Hebrew (source language)
  name_en text not null default '', name_ru text not null default '', name_ar text not null default '',
  descr       text not null default '',               -- one line under the name, Hebrew
  descr_en text not null default '', descr_ru text not null default '', descr_ar text not null default '',
  images      text[] not null default '{}',           -- uploaded photos; empty = the site's own photo for this slug
  sort        integer not null default 0,
  active      boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table patisserie_poc.products enable row level security;
drop policy if exists "public read active" on patisserie_poc.products;
create policy "public read active" on patisserie_poc.products for select to anon, authenticated
  using (active or lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com');
drop policy if exists "lumou admin write" on patisserie_poc.products;
create policy "lumou admin write" on patisserie_poc.products for all to authenticated
  using (lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com')
  with check (lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com');

create table if not exists patisserie_poc.settings (
  id          smallint primary key default 1 check (id = 1),
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);
alter table patisserie_poc.settings enable row level security;
drop policy if exists "public read" on patisserie_poc.settings;
create policy "public read" on patisserie_poc.settings for select to anon, authenticated using (true);
drop policy if exists "lumou admin write" on patisserie_poc.settings;
create policy "lumou admin write" on patisserie_poc.settings for all to authenticated
  using (lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com')
  with check (lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com');

grant usage on schema patisserie_poc to anon, authenticated;
grant select on patisserie_poc.products, patisserie_poc.settings to anon;
grant select, insert, update, delete on patisserie_poc.products to authenticated;
grant select, insert, update on patisserie_poc.settings to authenticated;
grant usage on all sequences in schema patisserie_poc to authenticated;

-- photo bucket: public read, admin-only write
insert into storage.buckets (id, name, public) values ('patisserie-poc', 'patisserie-poc', true) on conflict (id) do nothing;
drop policy if exists "patisserie poc admin select" on storage.objects;
drop policy if exists "patisserie poc admin insert" on storage.objects;
drop policy if exists "patisserie poc admin update" on storage.objects;
drop policy if exists "patisserie poc admin delete" on storage.objects;
create policy "patisserie poc admin select" on storage.objects for select to authenticated
  using (bucket_id = 'patisserie-poc' and lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com');
create policy "patisserie poc admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'patisserie-poc' and lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com');
create policy "patisserie poc admin update" on storage.objects for update to authenticated
  using (bucket_id = 'patisserie-poc' and lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com');
create policy "patisserie poc admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'patisserie-poc' and lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com');

-- seed: the current vitrine (15) + house collection (6) from brands.js, only while the table is empty
insert into patisserie_poc.products (slug, category, label, price, seasonal, name, name_en, name_ru, name_ar, descr, descr_en, descr_ru, descr_ar, sort)
select * from (values
  ('croissant', 'morning', '', 14, false, 'קרואסון חמאה', 'Butter croissant', 'Круассан на сливочном масле', 'كرواسون بالزبدة', '27 שכבות, חמאה צרפתית AOP, 48 שעות התססה.', '27 layers, French AOP butter, 48-hour proof.', '27 слоёв, французское масло AOP, 48 часов расстойки.', '27 طبقة، زبدة فرنسية AOP، تخمير 48 ساعة.', 10),
  ('pain-au-chocolat', 'morning', '', 16, false, 'פן או שוקולה', 'Pain au chocolat', 'Пэн-о-шоколя', 'بان أو شوكولا', 'שני מקלות שוקולד מריר בבצק עלים שמרים.', 'Two dark-chocolate batons in laminated dough.', 'Две палочки тёмного шоколада в слоёном тесте.', 'عودان من الشوكولاتة الداكنة في عجينة مورّقة.', 20),
  ('kanelbulle', 'morning', '', 15, false, 'קנלבולה קינמון והל', 'Cinnamon-cardamom bun', 'Булочка с корицей и кардамоном', 'كعكة القرفة والهيل', 'קליעה שוודית, סוכר פנינים.', 'Swedish knot, pearl sugar.', 'Шведский узел, жемчужный сахар.', 'عقدة سويدية مع سكر اللؤلؤ.', 30),
  ('canele', 'small', '', 12, false, 'קאנלה בורדו', 'Canelé de Bordeaux', 'Канеле из Бордо', 'كانيليه بوردو', 'קרום קרמל, לב רך של וניל ורום.', 'Caramel crust, soft vanilla-rum heart.', 'Карамельная корочка, нежная середина с ванилью и ромом.', 'قشرة كراميل وقلب طري بالفانيليا والروم.', 40),
  ('macarons', 'small', '', 68, false, 'קופסת מקרונים · 8', 'Macaron box · 8', 'Коробка макарон · 8', 'علبة ماكرون · 8', 'פטל, ורד, תות ווניל.', 'Raspberry, rose, strawberry and vanilla.', 'Малина, роза, клубника и ваниль.', 'توت العليق، ورد، فراولة وفانيليا.', 50),
  ('financier', 'small', '', 11, false, 'פיננסייה חמאה חומה', 'Brown-butter financier', 'Финансье с ореховым маслом', 'فينانسييه بالزبدة البنية', 'שקדים, חמאה שחומה עד ריח של אגוזים.', 'Almond, butter browned to a nutty finish.', 'Миндаль и масло, обжаренное до орехового аромата.', 'لوز وزبدة محمّرة بنكهة البندق.', 60),
  ('religieuse', 'single', '', 26, false, 'רליז׳יז שוקולד', 'Chocolate religieuse', 'Религьёз шоколадный', 'ريليجيوز بالشوكولاتة', 'שני פחזניות, קרם פטיסייר שוקולד, פונדן.', 'Two choux, chocolate pastry cream, fondant.', 'Два заварных шарика, шоколадный крем, помадка.', 'كرتان من الشو، كريمة شوكولاتة، فوندان.', 70),
  ('paris-brest', 'single', '', 28, false, 'פריז־ברסט', 'Paris-Brest', 'Пари-Брест', 'باريس بريست', 'טבעת שו, קרם פרלינה אגוזי לוז.', 'Choux ring, hazelnut praliné cream.', 'Заварное кольцо, крем пралине из фундука.', 'حلقة شو مع كريمة برالين البندق.', 80),
  ('mille-feuille', 'single', '', 27, false, 'מילפיי וניל', 'Vanilla mille-feuille', 'Мильфей ванильный', 'ميل فوي بالفانيليا', 'בצק עלים מקורמל, קרם דיפלומט.', 'Caramelised puff pastry, diplomat cream.', 'Карамелизованное слоёное тесто, крем дипломат.', 'عجين مورّق مكرمل وكريمة ديبلومات.', 90),
  ('lemon-tart', 'single', '', 24, false, 'טארט לימון והדרים', 'Lemon & citrus tart', 'Лимонный тарт', 'تارت الليمون والحمضيات', 'קרם לימון, קליפות הדרים מסוכרות.', 'Lemon cream, candied citrus peel.', 'Лимонный крем, цукаты из цедры.', 'كريمة ليمون وقشر حمضيات مسكّر.', 100),
  ('opera', 'cakes', '', 210, false, 'עוגת אופרה', 'Opéra cake', 'Торт «Опера»', 'كعكة أوبرا', 'ז׳וקונד, סירופ קפה, גנאש, באטרקרים. 8 מנות.', 'Joconde, coffee syrup, ganache, buttercream. Serves 8.', 'Жоконд, кофейный сироп, ганаш, масляный крем. 8 порций.', 'جوكوند، شراب قهوة، غاناش، كريمة زبدة. 8 حصص.', 110),
  ('fraisier', 'cakes', '', 230, false, 'פרזייה תותים', 'Strawberry fraisier', 'Фрезье с клубникой', 'فريزييه بالفراولة', 'תותים טריים, קרם מוסלין, ז׳לה פטל. 8 מנות.', 'Fresh strawberries, mousseline, raspberry gelée. Serves 8.', 'Свежая клубника, муслин, малиновое желе. 8 порций.', 'فراولة طازجة، موسلين، جيلي توت. 8 حصص.', 120),
  ('basque', 'cakes', '', 190, false, 'עוגת גבינה באסקית', 'Basque cheesecake', 'Баскский чизкейк', 'تشيزكيك باسكي', 'שרופה מלמעלה, קרמית בפנים. 10 מנות.', 'Burnt top, creamy inside. Serves 10.', 'Обожжённый верх, кремовая середина. 10 порций.', 'سطح محروق وقلب كريمي. 10 حصص.', 130),
  ('babka', 'cakes', '', 72, false, 'באבקה שוקולד', 'Chocolate babka', 'Шоколадная бабка', 'بابكا بالشوكولاتة', 'קליעה עשירה, שוקולד מריר וחמאה.', 'Rich braid, dark chocolate and butter.', 'Сдобная плетёнка, тёмный шоколад и масло.', 'جديلة غنية بالشوكولاتة الداكنة والزبدة.', 140),
  ('sufganiyot', 'morning', '', 14, true, 'סופגניית ריבת פטל', 'Raspberry sufganiyah', 'Суфгания с малиной', 'سوفغانية بمربى التوت', 'לחנוכה בלבד: בריוש, ריבת פטל ביתית.', 'Hanukkah only: brioche, house raspberry jam.', 'Только на Хануку: бриошь, домашний малиновый джем.', 'للحانوكا فقط: بريوش ومربى توت منزلي.', 150),
  ('miel', 'house', 'Miel', 245, false, 'דבש ומשמש', 'Honey & apricot', 'Мёд и абрикос', 'عسل ومشمش', 'אנטרמה החתימה: מוס וניל ודבש, לב משמש ופסיפלורה, דקואז שקדים. 8 מנות.', 'The signature entremet: vanilla-honey mousse, apricot-passion heart, almond dacquoise. Serves 8.', 'Фирменный антреме: мусс ваниль-мёд, сердце из абрикоса и маракуйи, миндальный дакуаз. 8 порций.', 'كعكة البيت المميزة: موس الفانيليا والعسل، قلب المشمش وفاكهة الآلام، داكواز اللوز. 8 حصص.', 160),
  ('citron', 'house', 'Citron', 225, false, 'לימון וטימין', 'Lemon & thyme', 'Лимон и тимьян', 'ليمون وزعتر', 'קרם לימון, טימין טרי ומרנג קלוי. 8 מנות.', 'Lemon cream, fresh thyme, toasted meringue. Serves 8.', 'Лимонный крем, свежий тимьян, подрумяненная меренга. 8 порций.', 'كريمة ليمون، زعتر طازج وميرينغ محمّص. 8 حصص.', 170),
  ('noisette', 'house', 'Noisette', 240, false, 'שוקולד ואגוז לוז', 'Chocolate & hazelnut', 'Шоколад и фундук', 'شوكولاتة وبندق', 'מוס שוקולד מריר, פרלינה אגוזי לוז, ציפוי מראה. 8 מנות.', 'Dark chocolate mousse, hazelnut praliné, mirror glaze. Serves 8.', 'Мусс из тёмного шоколада, пралине из фундука, зеркальная глазурь. 8 порций.', 'موس شوكولاتة داكنة، برالين البندق، طبقة لامعة. 8 حصص.', 180),
  ('framboise', 'house', 'Framboise', 235, false, 'פטל וליצ׳י', 'Raspberry & lychee', 'Малина и личи', 'توت وليتشي', 'מוס ליצ׳י וורד, לב פטל, פטל טרי. 8 מנות.', 'Lychee-rose mousse, raspberry heart, fresh raspberries. Serves 8.', 'Мусс личи с розой, малиновое сердце, свежая малина. 8 порций.', 'موس الليتشي والورد، قلب التوت، توت طازج. 8 حصص.', 190),
  ('vanille', 'house', 'Vanille', 220, false, 'וניל וקרמל', 'Vanilla & caramel', 'Ваниль и карамель', 'فانيليا وكراميل', 'מוס וניל מדגסקר, קרמל מלוח, בסיס שקדים. 8 מנות.', 'Madagascar vanilla mousse, salted caramel, almond base. Serves 8.', 'Мусс из мадагаскарской ванили, солёная карамель, миндальная основа. 8 порций.', 'موس فانيليا مدغشقر، كراميل مملح، قاعدة لوز. 8 حصص.', 200),
  ('cafe', 'house', 'Café', 230, false, 'קפה והל', 'Coffee & cardamom', 'Кофе и кардамон', 'قهوة وهيل', 'מוס אספרסו, גנאש הל, דיסק שוקולד. 8 מנות.', 'Espresso mousse, cardamom ganache, chocolate disc. Serves 8.', 'Мусс эспрессо, ганаш с кардамоном, шоколадный диск. 8 порций.', 'موس إسبريسو، غاناش الهيل، قرص شوكولاتة. 8 حصص.', 210)
) as v(slug, category, label, price, seasonal, name, name_en, name_ru, name_ar, descr, descr_en, descr_ru, descr_ar, sort)
where not exists (select 1 from patisserie_poc.products);

-- LumOU Hub: point the site's landing-page row at the new admin
update lumou_hub.sites set admin_url = 'https://lumoriuriya.github.io/PatisseriePOC/admin.html'
  where url like 'https://lumoriuriya.github.io/PatisseriePOC%';

notify pgrst, 'reload schema';
