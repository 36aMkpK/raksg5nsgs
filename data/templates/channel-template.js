/**
 * ԴԱՏԱՐԿ ՕՐԻՆԱԿԱՅԻՆ ՖԱՅԼ — Նոր հեռուստաալիք ավելացնելու համար
 * Պատճենեք այս օբյեկտը և տեղադրեք data/channels.js ֆայլի HAYEROV_CHANNELS զանգվածում։
 */
const CHANNEL_TEMPLATE = {
  id: 0, // Եզակի թվային ID (օր.՝ 207)
  slug: "", // Լատինատառ URL անուն (օր.՝ "nor-aliq")
  title: "", // Ալիքի անվանումը
  category: "general", // Կատեգորիա՝ "general", "sports", "entertainment"
  categoryName: "", // Ցուցադրվող կատեգորիա (օր.՝ "Լրատվական")
  quality: "HD", // Որակի պիտակ՝ "HD" կամ "FHD"
  format: "hls", // Հոսքի ձևաչափ՝ "hls" (.m3u8) կամ "mp4"
  logo: "assets/images/channels/your-channel.webp", // Տեղային լոգոյի հասցեն
  playerUrl: "/pages/channels/player.html?ch=nor-aliq", // Կամ առանձին էջի հասցե
  streamB64: "" // Հեռարձակման հղումը Base64 կոդավորմամբ (օգտագործեք btoa("https://.../stream.m3u8"))
};
