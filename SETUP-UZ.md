# EliteForm — Nima o'zgardi va nima qilishingiz kerak

## 1. Faqat BITTA joyda sozlash kerak: `js/firebase-config.js`
Barcha fayllar (app.js, schedule.js, admin.html) endi shu bitta fayldan
Firebase konfiguratsiyasini oladi. Firebase Console'dan (Project settings →
Your apps → Web) haqiqiy `firebaseConfig` obyektini olib, shu faylga qo'ying.
Boshqa hech qayerda o'zgartirish shart emas.

Shu faylda `ADMIN_EMAIL` ham bor — admin panelga faqat shu email kirishi
mumkin (hozir: `anasxoninoyatov3@gmail.com`).

## 2. Bo'y/vazn → mashg'ulot va ovqatlanish (asosiy so'rovingiz)
- Saytdagi "AI Dars Tanlash" oynasiga (bosh sahifa) bo'y va vazn kiritilganda
  (masalan: *"Bo'yim 170, vaznim 85"*), tizim **hech qanday tashqi AI
  kalitiga muhtoj bo'lmagan holda**, to'g'ridan-to'g'ri hisoblab beradi:
  - Ideal vazn = bo'y (sm) − 100
  - Holat: ozish / semirish / norma
  - 4 vaqt oralig'ida mos mashg'ulotlar jadvali (kardio/kuch/yoga aralashmasi
    holatga qarab)
  - Ovqatlanish tavsiyasi
- Foydalanuvchi Google orqali tizimga kirgan bo'lsa, bu ma'lumot Firestore'ga
  (`gym_users` collection) yoziladi va **Kabinet** panelida ham doimiy
  ko'rinadi ("Mening shaxsiy jadvalim" bloki).
- Bu ma'lumot admin panelda ham har bir foydalanuvchi qatorida ko'rinadi
  (bo'y/vazn + "Ozish kerak / Semirish kerak / Norma" belgisi bilan).

## 3. Admin panel (`admin.html`)
Endi ko'rsatadi:
- Rasm, ism, email, ro'yxatdan o'tgan sana (avvalgidek)
- **Bo'y/vazn va holati**
- Har bir foydalanuvchining **band qilgan darslari** ("N ta ko'rish" tugmasi)
- Har bir darsning **davomat holati**: ⏳ kutilmoqda / ✅ bordi / ❌ bormadi
- Yuqorida umumiy statistika (jami foydalanuvchi, jami bandlov, borgan/bormagan)

## 4. Mashg'ulot vaqti va davomat nazorati
- Dars band qilinganda: 30 daqiqa oldin va boshlanish vaqtida push
  bildirishnoma keladi (`js/schedule.js`, mavjud tizim saqlandi).
- Dars boshlangandan 10 daqiqa o'tgach, foydalanuvchidan ekranda
  "Bordingizmi? ✅/❌" deb so'raladi — javob Firebase'ga yoziladi va admin
  panelda ko'rinadi.
- Bildirishnomalar ishlashi uchun foydalanuvchi "🔔 Mashg'ulot eslatmalarini
  yoqish" tugmasini bosib brauzer ruxsatini berishi kerak.

## 5. Cookie
- Google orqali tizimga kirilganda, sessiya endi **localStorage bilan birga
  cookie**da ham saqlanadi (`gymUser`, 30 kun) — shunda localStorage
  tozalansa ham foydalanuvchi tizimda qolaveradi.
- Sahifa tepasida oddiy **cookie xabarnomasi** qo'shildi ("Roziman" tugmasi
  bosilgach `cookieConsent` cookie'si 1 yilga saqlanadi).

## 6. ⚠️ Xavfsizlik — albatta bajaring
1. **Groq API kalitini bekor qiling** (https://console.groq.com) — bu kalit
   suhbatda oshkor bo'lgan edi. Yangisini olsangiz ham, sayt endi unga
   muhtoj emas (band qiling, kerak bo'lmasa umuman o'chiring).
2. **Google AI Studio (Gemini) kalitini bekor qiling**
   (https://aistudio.google.com/apikey) — bu ham oshkor bo'lgan edi.
3. `ai-coach.html`/`ai-coach.js` — bu bosh sahifadan bog'lanmagan alohida
   sinov sahifasi edi, ichidagi eski (oshkor bo'lgan) Gemini va ElevenLabs
   kalitlari olib tashlandi. Agar shu sahifani kelajakda ishlatmoqchi
   bo'lsangiz, AI so'rovini albatta kichik backend/serverless funksiya
   orqali yuboring — aks holda kalit yana brauzerda ochiq qoladi.
4. `.env` — faqat lokal `groq_test.js` skripti uchun, saytning o'ziga
   bog'liq emas endi.

## Fayllar tuzilishi (loyihangizga qayerga qo'yish kerak)
```
index.html
admin.html
ai-coach.html   (ixtiyoriy, hozircha ishlatilmaydi)
css/style.css
js/app.js
js/schedule.js
js/firebase-config.js   ← YANGI FAYL, shu ham kerak
js/script.js
ai-coach.css, ai-coach.js  (ixtiyoriy)
.env, .gitignore
```
