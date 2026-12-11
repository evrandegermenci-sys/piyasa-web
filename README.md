# Piyasa web

Herkese açık site (gizlilik, KVKK, koşullar, destek, hesap silme) ve yönetim paneli (`/yonetim`). Supabase projesi `piyasa` ile çalışır.

## Çalıştırma
```
cp .env.example .env.local   # değerleri doldur
npm install
npm run dev
```

## Ortam değişkenleri
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: herkese açık. Yetkiyi veritabanındaki RLS belirler.
- `SUPABASE_SERVICE_ROLE_KEY`: gizli, yalnızca sunucuda (Vercel ortam değişkeni). Sadece herkese açık destek ve silme formu kullanır. Yönetim paneli yöneticinin kendi oturumuyla çalışır.

## Yönetim paneli güvenliği
- Giriş: e-posta + parola, ardından zorunlu 2 adımlı doğrulama (TOTP). Middleware `aal2` olmayan oturumu `/yonetim/dogrula`'ya yollar.
- Rol: `admin_users` tablosu (sahip, moderatör, destek, salt okunur). Kayıt yoksa "Yetkin yok" görünür.
- Kararlar (şikayet, askıya alma, rozet geri alma) veritabanı fonksiyonlarıyla yapılır; yetki ve gerekçe orada denetlenir, `audit_log`'a yazılır.
- Maskeli alanı "Göster" demek de denetim kaydı oluşturur.

## İlk yönetici
Supabase panelinde Authentication > Users'tan bir kullanıcı oluştur, sonra SQL editöründe:
```
insert into public.admin_users(user_id, role) values ('<kullanıcı uuid>', 'owner');
```

## Henüz yok
Duyurular, abonelikler, yöneticiler ve ayarlar sayfaları (tasarımda var, kod yok).
