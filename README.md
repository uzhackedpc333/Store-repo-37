# Store COntrol

Implement exactly the screenshot and nothing else

This project was built with Claude+Freebuff.

**Live app**: https://store370.vercel.app

## Build with Claude

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Smart QR va tashqi hosting

Yangi QR yorliqlar `/p/<qr_id>` mahsulot sahifasini ochadi. Eski QR va barcode yorliqlar ichki skanerda ishlashda davom etadi. Oldingi oddiy QR stikerlar tashqi kamerada havola ochishi uchun qayta chop etilishi kerak.

### Vercel
- Build command: `bun run build`
- `DEPLOY_TARGET=vercel`; Nitro `.vercel/output` hosil qiladi (Vercel Build Output API). Framework preset: Other. SPA rewrite qo‘shmang.

### Netlify
- Build command: `bun run build`
- `DEPLOY_TARGET=netlify`; publish directory: `dist`; Nitro `.netlify/functions-internal` funksiyalarini hosil qiladi. SPA rewrite qo‘shmang.

### Muhit qiymatlari
Build muhitiga `VITE_SUPABASE_URL` va `VITE_SUPABASE_PUBLISHABLE_KEY`, server muhitiga `SUPABASE_URL` va `SUPABASE_PUBLISHABLE_KEY` qiymatlarini loyiha eksportidagi Lovable Cloud sozlamalaridan qo‘ying. Maxfiy service-role kaliti kerak emas.

Ixtiyoriy `VITE_PUBLIC_SITE_URL` ni tashqi saytning asosiy HTTPS manziliga sozlang: yangi QR yorliqlar shu manzilga yo‘naltiriladi. Bo‘sh qoldirilsa chop etilgan saytingiz manzili ishlatiladi; Lovable preview yoki localhost uchun `https://store37.lovable.app` ishlatiladi. Domen almashganda avvalgi chop etilgan QR havolalar avtomatik o‘zgarmaydi: eski domenni saqlang yoki stikerlarni qayta chiqaring.

Hostingda shu qiymatlar bilan alohida deploy va tekshiruv zarur; bu loyiha ichidagi tekshiruv Vercel yoki Netlify’da jonli deploy qilinganini bildirmaydi.
