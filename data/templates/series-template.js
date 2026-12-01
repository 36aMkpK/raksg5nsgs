/**
 * ԴԱՏԱՐԿ ՕՐԻՆԱԿԱՅԻՆ ՖԱՅԼ — Նոր սերիալ ավելացնելու համար
 * Պատճենեք այս օբյեկտը և տեղադրեք data/series.js ֆայլի HAYEROV_SERIES զանգվածում։
 */
const SERIES_TEMPLATE = {
  id: 0, // Եզակի թվային ID (օր.՝ 106)
  slug: "", // Լատինատառ URL անուն (օր.՝ "nor-serial")
  title: "", // Սերիալի հայերեն անվանումը
  originalTitle: "", // Այլ անվանում (ըստ ցանկության)
  year: "2026", // Թողարկման տարին
  episodes: "", // Սերիաների քանակը (օր.՝ "12 սերիա")
  poster: "assets/images/series/your-poster.webp", // Տեղային շապիկի հասցեն
  remotePoster: "", // Արտաքին շապիկի հղումը (ըստ ցանկության)
  description: "", // Կարճ նկարագրություն հայերենով
  landingUrl: "pages/landing/watch.html?s=nor-serial", // Կամ առանձին էջի հղում
  telegramB64: "aHR0cHM6Ly90Lm1lL2hkYWxpcW5lcg==" // Base64 կոդավորված Telegram հղում (https://t.me/hdaliqner)
};
