# Uchar ketmon: umumiy reyting serveri

O'yin serverga ball yubormaydi. U har bosish nechanchi qadamda bo'lganini yuboradi, server esa parvozni `parvoz.js` bilan qayta o'ynab, ballni o'zi hisoblaydi.

| Fayl | Vazifasi |
| --- | --- |
| `baza.sql` | jadvallar va funksiyalar |
| `ishlovchi.js` | server mantig'i |
| `yig.js` | `parvoz.js` + `ishlovchi.js` dan `reyting.ts` ni yig'adi |
| `reyting.ts` | Supabase'ga qo'yiladigan tayyor fayl (qo'lda o'zgartirilmaydi) |

## O'rnatish

1. Supabase'da yangi loyiha oching.
2. SQL Editor: `baza.sql` ni to'liq qo'yib, Run bosing.
3. Edge Functions: `reyting` nomli funksiya yarating, ichiga `reyting.ts` ni to'liq qo'ying va joylang.
4. Shu funksiya sozlamasida JWT tekshiruvini (Verify JWT) o'chiring: o'yinchilar akkauntsiz kiradi, ularni funksiyaning o'zi tekshiradi.
5. Funksiya manzilini (`https://....supabase.co/functions/v1/reyting`) `ketmon.html` dagi `REYT_URL` ga yozing. Bu manzil maxfiy emas.

Maxfiy kalitlarni (secret, service_role) hech qayerga ko'chirmang: Supabase ularni funksiyaga o'zi beradi.

## Keyin

- `parvoz.js` dagi biror son o'zgarsa: `VERSION` ni oshiring, `node server/yig.js` ni ishga tushiring, `reyting.ts` ni qayta joylang va shundan keyin saytni yangilang.
- Yomon ismni yashirish: Table Editor > `ketmon_oyinchi` > `yashirin` ustunini `true` qiling.
- Bepul loyiha bir hafta deyarli ishlatilmasa, Supabase uni to'xtatadi. Uni boshqaruv panelidan qayta yoqasiz; bu orada o'yin ishlayveradi, faqat reyting ochilmaydi.
