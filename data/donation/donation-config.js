/**
 * ============================================================================
 * ԹԵՅԱՎՃԱՐԻ / ՆՎԻՐԱՏՎՈՒԹՅԱՆ ԿԱՐԳԱՎՈՐՈՒՄՆԵՐ
 * Այստեղ կարող եք հեշտությամբ փոխել դրամապանակների հասցեները և տեքստերը։
 * ============================================================================
 */
window.HAYEROV_DONATION = {
  // Եթե ուզում եք անջատել կոճակը, դրեք false
  enabled: true,

  // Լողացող կոճակի հուշող անունը
  buttonLabel: "Աջակցել Hayerov TV-ին",

  // Պատուհանի վերնագիրը և տեքստերը
  modalTitle: "Աջակցել Hayerov TV-ին",
  description: "Ձեր աջակցությունն օգնում է հարթակը պահել արագ, անվճար և անխափան։ Ընտրեք ցանցը և պատճենեք հասցեն մեկ սեղմումով։",
  footerNote: "Փոխանցելուց առաջ համոզվեք, որ ընտրել եք ճիշտ ցանցը։",

  // Կրիպտո դրամապանակների ցանկը (icon: "usdt" | "dash" | "ltc" | "sol")
  methods: [
    {
      icon: "usdt",
      badge: "TRC20",
      color: "#26a17b",
      name: "USDT — TRC20",
      address: "TPoGMXGTXLrkxjP5KK2PxwNqXWsrr6Rq3b"
    },
    {
      icon: "dash",
      badge: "DASH",
      color: "#008ce7",
      name: "Dash — DASH",
      address: "XhfpYgNuivsUgyTbe3xbzXx5ZrmSQt4YZb"
    },
    {
      icon: "ltc",
      badge: "LTC",
      color: "#345d9d",
      name: "Litecoin — LTC",
      address: "ltc1qqysdv2pqf355646lzd02ht09pkf397ckccmmf5"
    },
    {
      icon: "sol",
      badge: "SOL",
      color: "#9945ff",
      name: "Solana — SOL",
      address: "2V1SjSSK9aDzY3Dcp4pVSGAbVEqRn7qM5p9hpTvKi59i"
    }
  ]
};
