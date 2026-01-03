export type SupportedCurrency = {
    code: string;
    labelFr: string;
    symbol: string;
  };
  

export const SUPPORTED_CURRENCIES: SupportedCurrency[] = [
    { code: "EUR", labelFr: "Euro", symbol: "€" },
    { code: "USD", labelFr: "Dollar américain", symbol: "$" },
    { code: "GBP", labelFr: "Livre sterling", symbol: "£" },
    { code: "CHF", labelFr: "Franc suisse", symbol: "CHF" },
    { code: "CAD", labelFr: "Dollar canadien", symbol: "CA$" },
    { code: "AUD", labelFr: "Dollar australien", symbol: "A$" },
    { code: "NZD", labelFr: "Dollar néo-zélandais", symbol: "NZ$" },
  
    { code: "JPY", labelFr: "Yen japonais", symbol: "¥" },
    { code: "CNY", labelFr: "Yuan chinois (Renminbi)", symbol: "¥" },
    { code: "INR", labelFr: "Roupie indienne", symbol: "₹" },
    { code: "KRW", labelFr: "Won sud-coréen", symbol: "₩" },
    { code: "SGD", labelFr: "Dollar de Singapour", symbol: "S$" },
    { code: "HKD", labelFr: "Dollar de Hong Kong", symbol: "HK$" },
    { code: "THB", labelFr: "Baht thaïlandais", symbol: "฿" },
    { code: "VND", labelFr: "Dong vietnamien", symbol: "₫" },
    { code: "IDR", labelFr: "Roupie indonésienne", symbol: "Rp" },
    { code: "MYR", labelFr: "Ringgit malaisien", symbol: "RM" },
  
    { code: "SEK", labelFr: "Couronne suédoise", symbol: "kr" },
    { code: "NOK", labelFr: "Couronne norvégienne", symbol: "kr" },
    { code: "DKK", labelFr: "Couronne danoise", symbol: "kr" },
    { code: "PLN", labelFr: "Złoty polonais", symbol: "zł" },
    { code: "CZK", labelFr: "Couronne tchèque", symbol: "Kč" },
    { code: "HUF", labelFr: "Forint hongrois", symbol: "Ft" },
    { code: "RON", labelFr: "Leu roumain", symbol: "lei" },
    { code: "BGN", labelFr: "Lev bulgare", symbol: "лв" },
    { code: "TRY", labelFr: "Livre turque", symbol: "₺" },
  
    { code: "DH", labelFr: "Dirham marocain", symbol: "DH" },
    { code: "DZD", labelFr: "Dinar algérien", symbol: "DZD" },
    { code: "TND", labelFr: "Dinar tunisien", symbol: "TND" },
    { code: "EGP", labelFr: "Livre égyptienne", symbol: "E£" },
  
    { code: "XOF", labelFr: "Franc CFA (BCEAO)", symbol: "CFA" },
    { code: "XAF", labelFr: "Franc CFA (BEAC)", symbol: "FCFA" },
  
    { code: "NGN", labelFr: "Naira nigérian", symbol: "₦" },
    { code: "KES", labelFr: "Shilling kényan", symbol: "KSh" },
    { code: "GHS", labelFr: "Cedi ghanéen", symbol: "GH₵" },
    { code: "ZAR", labelFr: "Rand sud-africain", symbol: "R" },
    { code: "UGX", labelFr: "Shilling ougandais", symbol: "USh" },
  
    { code: "AED", labelFr: "Dirham des Émirats arabes unis", symbol: "AED" },
    { code: "SAR", labelFr: "Riyal saoudien", symbol: "SAR" },
    { code: "QAR", labelFr: "Riyal qatari", symbol: "QAR" }
  ];
  
// Helper pour trouver une devise par son code
export const getCurrencyByCode = (code: string): SupportedCurrency | undefined => {
    return SUPPORTED_CURRENCIES.find((c) => c.code === code);
  };
  
// Helper pour formater un prix (ex: 5, "EUR" -> "5 €")
  export const formatPrice = (amount: number, currencyCode: string): string => {
    if (amount === 0) return "Gratuit";
    const currency = getCurrencyByCode(currencyCode);
    const symbol = currency ? currency.symbol : currencyCode;
    return `${amount} ${symbol}`;
  };