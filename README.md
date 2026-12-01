# Hayerov TV — Կայքի կառավարման և տեղադրման ուղեցույց (InfinityFree)

## 1. Տեղադրում InfinityFree-ում
1. Բացեք ձեր InfinityFree հաշվի **File Manager**-ը կամ միացեք **FTP**-ով։
2. Մտեք `htdocs` պանակի մեջ (կամ ձեր դոմենի `htdocs` պանակը)։
3. Վերբեռնեք ZIP արխիվի ամբողջ պարունակությունը `htdocs` պանակի արմատային մասում (`index.html`, `.htaccess`, `favicon.ico`, `assets/`, `data/`, `pages/`, `config/` և մյուս ֆայլերը)։

## 2. Պանակների և ֆայլերի նշանակությունը
- `index.html` — Գլխավոր էջ (սերիալներ, հայկական հեռուստաալիքներ, օրացույց և ժամանակացույց)։
- `config/settings.js` — Կայքի ընդհանուր կարգավորումները, Base64 կոդավորիչ/ապակոդավորիչը (`HayerovCodec`) և Telegram/կոնտակտ հղումները։
- `data/series.js` — Սերիալների ցանկը և Base64 կոդավորված Telegram հղումները։
- `data/channels.js` — Հայկական հեռուստաալիքների ցանկը և Base64 կոդավորված հեռարձակման հղումները (`streamB64`)։
- `data/schedule.js` — Օրացույցի և հեռարձակման ժամանակացույցի տվյալները։
- `data/donation/donation-config.js` — Թեյավճարի (Donate) առանձին կարգավորումները (կրիպտո հասցեներ, վերնագրեր)։
- `data/templates/` — Դատարկ օրինակային ֆայլեր նոր սերիալ, ալիք, ժամանակացույց կամ էջ ավելացնելու համար։
- `assets/js/player.js` — Անկախ JS Video Player (HLS.js + Native HTML5 + վերամիացման մեխանիզմ)։
- `assets/js/landing.js` — Սերիալների Landing Page-ի բեռնման և Telegram վերահղման սկրիպտը։
- `sitemap.xml` և `sitemap.php` — Որոնողական համակարգերի քարտեզը (`.htaccess`-ը ավտոմատ ուղղորդում է `sitemap.xml`-ը դեպի `sitemap.php` InfinityFree-ում)։

## 3. Ինչպես ավելացնել նոր սերիալ
1. Բացեք `data/templates/series-template.js` ֆայլը և պատճենեք օբյեկտը։
2. Ավելացրեք այն `data/series.js` ֆայլի `HAYEROV_SERIES` զանգվածի մեջ։
3. Սերիալի շապիկը (`.webp`) տեղադրեք `assets/images/series/` պանակում։
4. Telegram հղումը կոդավորեք Base64 ձևաչափով (օրինակ՝ բրաուզերի կոնսոլում `btoa("https://t.me/...")`) և տեղադրեք `telegramB64` դաշտում։

## 4. Ինչպես ավելացնել կամ փոխել հեռուստաալիքի հղումը
1. Բացեք `data/channels.js` ֆայլը։
2. Ալիքի `.m3u8` կամ `.mp4` հղումը կոդավորեք Base64-ով և տեղադրեք համապատասխան ալիքի `streamB64` դաշտում։
3. Նոր ալիք ավելացնելու համար օգտագործեք `data/templates/channel-template.js` շաբլոնը։

## 5. Թեյավճարի և ժամանակացույցի խմբագրում
- **Թեյավճար․** Բացեք `data/donation/donation-config.js` ֆայլը և փոխեք դրամապանակների հասցեները կամ տեքստերը։
- **Ժամանակացույց․** Բացեք `data/schedule.js` ֆայլը և ավելացրեք գրառումներ՝ ըստ `data/templates/schedule-template.js` օրինակի։
