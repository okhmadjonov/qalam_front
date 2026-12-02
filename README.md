# Qalamhaqi — foydalanuvchilar sayti

Kitoblar, maqolalar va jurnallar elektron kutubxonasi. React 19 + TypeScript + SCSS Modules, Vite 8.
Backend: `../qalam_backend`, admin panel: `../qalam_admin`.

## Ishga tushirish

```bash
# Backend ishlab turgan bo'lsin: http://127.0.0.1:8000
npm install
npm run dev        # http://127.0.0.1:5173
```

> Sayt `127.0.0.1:5173` da, admin esa `localhost:5174` da ochiladi. Brauzer cookie'larni portga qarab
> ajratmaydi, shuning uchun host nomlari har xil: sayt va admin sessiyalari bir-biriga aralashmaydi.

| Buyruq | Vazifasi |
|---|---|
| `npm run dev` | Dev server (`/api` va `/media` Django'ga proxy qilinadi) |
| `npm run build` | Tip tekshiruvi + production build |
| `npm run lint` | oxlint |

## Sahifalar

| Manzil | Sahifa |
|---|---|
| `/` | Bosh sahifa: qidiruv, kategoriyalar, yangi va ommabop nashrlar, "Qanday ishlaydi" |
| `/catalog` | Katalog: qidiruv, filtrlar (tur, kategoriya, til), tartiblash, sahifalash. Filtrlar URL'da saqlanadi |
| `/publications/:id` | Nashr sahifasi va yuklab olish paneli (holatga qarab o'zgaradi) |
| `/authors`, `/authors/:id` | Mualliflar va muallif nashrlari |
| `/login`, `/register` | Kirish va ro'yxatdan o'tish |
| `/me/requests` | Mening so'rovlarim: holat, rad etish sababi, yuklab olish, bekor qilish |
| `/me/profile` | Profil va parolni o'zgartirish |

## Yuklab olish jarayoni

`download_status` (backend'dan keladi) bo'yicha:
`login_required` → kirishga taklif · `none` → so'rov yuborish · `pending` → kutish va bekor qilish ·
`rejected` → sabab va qayta so'rash · `approved` / `staff` → yuklab olish.

## Xavfsizlik

Admin panel bilan bir xil yondashuv:
- **access_token** faqat xotirada turadi.
- **refresh_token** httpOnly + SameSite cookie'da.
- Avtomatik refresh bitta so'rov bilan, tablar orasida navbatda bajariladi.
- Bir tabda logout qilinsa, boshqa tablar ham chiqadi.
- Kesh userga qarab tozalanadi.
- Qaytish manzili faqat ichki yo'l bo'ladi (open redirect himoyasi).
- Rasm va linklar faqat `http(s)` bo'lsa ko'rsatiladi. Matnlar HTML sifatida chiqarilmaydi.
- Formalar `zod` bilan tekshiriladi.
- Production'da CSP yoqiladi, sourcemap o'chirilgan.

Saytda faqat nashr qilingan (`is_published=true`) kontent ko'rsatiladi.
