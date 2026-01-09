export type SupportedCurrency = {
    code: string;
    labelFr: string;
    labelEn: string;
    labelAr: string;
    symbol: string;
  };
  

export const SUPPORTED_CURRENCIES: SupportedCurrency[] = [
    { code: "EUR", labelFr: "Euro", labelEn: "Euro", labelAr: "يورو", symbol: "€" },
    { code: "USD", labelFr: "Dollar américain", labelEn: "US Dollar", labelAr: "دولار أمريكي", symbol: "$" },
    { code: "GBP", labelFr: "Livre sterling", labelEn: "British Pound", labelAr: "جنيه إسترليني", symbol: "£" },
    { code: "CHF", labelFr: "Franc suisse", labelEn: "Swiss Franc", labelAr: "فرنك سويسري", symbol: "CHF" },
    { code: "CAD", labelFr: "Dollar canadien", labelEn: "Canadian Dollar", labelAr: "دولار كندي", symbol: "CA$" },
    { code: "AUD", labelFr: "Dollar australien", labelEn: "Australian Dollar", labelAr: "دولار أسترالي", symbol: "A$" },
    { code: "NZD", labelFr: "Dollar néo-zélandais", labelEn: "New Zealand Dollar", labelAr: "دولار نيوزيلندي", symbol: "NZ$" },
  
    { code: "JPY", labelFr: "Yen japonais", labelEn: "Japanese Yen", labelAr: "ين ياباني", symbol: "¥" },
    { code: "CNY", labelFr: "Yuan chinois (Renminbi)", labelEn: "Chinese Yuan (Renminbi)", labelAr: "يوان صيني (رنمينبي)", symbol: "¥" },
    { code: "INR", labelFr: "Roupie indienne", labelEn: "Indian Rupee", labelAr: "روبية هندية", symbol: "₹" },
    { code: "KRW", labelFr: "Won sud-coréen", labelEn: "South Korean Won", labelAr: "وون كوري جنوبي", symbol: "₩" },
    { code: "SGD", labelFr: "Dollar de Singapour", labelEn: "Singapore Dollar", labelAr: "دولار سنغافوري", symbol: "S$" },
    { code: "HKD", labelFr: "Dollar de Hong Kong", labelEn: "Hong Kong Dollar", labelAr: "دولار هونغ كونغ", symbol: "HK$" },
    { code: "THB", labelFr: "Baht thaïlandais", labelEn: "Thai Baht", labelAr: "بات تايلاندي", symbol: "฿" },
    { code: "VND", labelFr: "Dong vietnamien", labelEn: "Vietnamese Dong", labelAr: "دونغ فيتنامي", symbol: "₫" },
    { code: "IDR", labelFr: "Roupie indonésienne", labelEn: "Indonesian Rupiah", labelAr: "روبية إندونيسية", symbol: "Rp" },
    { code: "MYR", labelFr: "Ringgit malaisien", labelEn: "Malaysian Ringgit", labelAr: "رينغيت ماليزي", symbol: "RM" },
  
    { code: "SEK", labelFr: "Couronne suédoise", labelEn: "Swedish Krona", labelAr: "كرونة سويدية", symbol: "kr" },
    { code: "NOK", labelFr: "Couronne norvégienne", labelEn: "Norwegian Krone", labelAr: "كرونة نرويجية", symbol: "kr" },
    { code: "DKK", labelFr: "Couronne danoise", labelEn: "Danish Krone", labelAr: "كرونة دانماركية", symbol: "kr" },
    { code: "PLN", labelFr: "Złoty polonais", labelEn: "Polish Złoty", labelAr: "زلوتي بولندي", symbol: "zł" },
    { code: "CZK", labelFr: "Couronne tchèque", labelEn: "Czech Koruna", labelAr: "كورونا تشيكية", symbol: "Kč" },
    { code: "HUF", labelFr: "Forint hongrois", labelEn: "Hungarian Forint", labelAr: "فورنت مجري", symbol: "Ft" },
    { code: "RON", labelFr: "Leu roumain", labelEn: "Romanian Leu", labelAr: "ليو روماني", symbol: "lei" },
    { code: "BGN", labelFr: "Lev bulgare", labelEn: "Bulgarian Lev", labelAr: "ليف بلغاري", symbol: "лв" },
    { code: "TRY", labelFr: "Livre turque", labelEn: "Turkish Lira", labelAr: "ليرة تركية", symbol: "₺" },
  
    { code: "DH", labelFr: "Dirham marocain", labelEn: "Moroccan Dirham", labelAr: "درهم مغربي", symbol: "DH" },
    { code: "DZD", labelFr: "Dinar algérien", labelEn: "Algerian Dinar", labelAr: "دينار جزائري", symbol: "DZD" },
    { code: "TND", labelFr: "Dinar tunisien", labelEn: "Tunisian Dinar", labelAr: "دينار تونسي", symbol: "TND" },
    { code: "EGP", labelFr: "Livre égyptienne", labelEn: "Egyptian Pound", labelAr: "جنيه مصري", symbol: "E£" },

    { code: "XOF", labelFr: "Franc CFA (BCEAO)", labelEn: "CFA Franc (BCEAO)", labelAr: "فرنك CFA (BCEAO)", symbol: "CFA" },
    { code: "XAF", labelFr: "Franc CFA (BEAC)", labelEn: "CFA Franc (BEAC)", labelAr: "فرنك CFA (BEAC)", symbol: "FCFA" },

    { code: "NGN", labelFr: "Naira nigérian", labelEn: "Nigerian Naira", labelAr: "نايرا نيجيري", symbol: "₦" },
    { code: "KES", labelFr: "Shilling kényan", labelEn: "Kenyan Shilling", labelAr: "شلن كيني", symbol: "KSh" },
    { code: "GHS", labelFr: "Cedi ghanéen", labelEn: "Ghanaian Cedi", labelAr: "سيدي غاني", symbol: "GH₵" },
    { code: "ZAR", labelFr: "Rand sud-africain", labelEn: "South African Rand", labelAr: "راند جنوب أفريقي", symbol: "R" },
    { code: "UGX", labelFr: "Shilling ougandais", labelEn: "Ugandan Shilling", labelAr: "شلن أوغندي", symbol: "USh" },

    { code: "AED", labelFr: "Dirham des Émirats arabes unis", labelEn: "UAE Dirham", labelAr: "درهم إماراتي", symbol: "AED" },
    { code: "SAR", labelFr: "Riyal saoudien", labelEn: "Saudi Riyal", labelAr: "ريال سعودي", symbol: "SAR" },
    { code: "QAR", labelFr: "Riyal qatari", labelEn: "Qatari Riyal", labelAr: "ريال قطري", symbol: "QAR" }
  ];
  
// Helper pour trouver une devise par son code
export const getCurrencyByCode = (code: string): SupportedCurrency | undefined => {
    return SUPPORTED_CURRENCIES.find((c) => c.code === code);
  };
  
// Helper pour formater un prix (ex: 5, "EUR" -> "5 €")
  export const formatPrice = (amount: number, currencyCode: string, language: string = 'fr'): string => {
    if (amount === 0) {
      switch (language) {
        case 'en':
          return "Free";
        case 'ar':
          return "مجاني";
        case 'fr':
        default:
          return "Gratuit";
      }
    }
    const currency = getCurrencyByCode(currencyCode);
    const symbol = currency ? currency.symbol : currencyCode;
    return `${amount} ${symbol}`;
  };
