// search.ar.ts - الترجمات العربية لميزة البحث
import type { SearchTranslations } from "./search.types";

export const searchAr: SearchTranslations = {
    home: {
        title: "العثور على مباراة",
    },
    searchCard: {
        city: "المدينة",
        cityPlaceholder: "أدخل المدينة",
        date: "التاريخ",
        format: "الشكل",
        searchButton: "البحث",
    },
    results: {
        noMatches: "لم يتم العثور على مباريات",
        filterButton: "الفلاتر",
        allFormats: "الكل",
        formats: {
            "5v5": "5v5",
            "6v6": "6v6",
            "7v7": "7v7",
            "11v11": "11v11",
        },
        errors: {
            generic: "خطأ",
            loadFailed: "فشل في التحميل",
        },
    },
    matchCard: {
        status: {
            full: "مكتمل",
            oneSpotLeft: "مكان واحد متبقي",
            spotsAvailable: "أماكن متاحة",
        },
        pricing: {
            free: "مجاني",
            perPerson: "€ / للشخص",
        },
        ball: {
            provided: "الكرة مقدمة من لاعب",
            notProvided: "لا توجد كرة مخططة بعد",
        },
        actions: {
            details: "التفاصيل",
            cancel: "إلغاء",
            cancelRequest: "إلغاء الطلب",
            participate: "المشاركة",
        },
    },
    details: {
        loading: "تحميل المباراة…",
        notFound: {
            title: "المباراة غير موجودة",
            message: "هذه المباراة لم تعد موجودة أو تم حذفها.",
        },
        sections: {
            matchDetails: "تفاصيل المباراة",
            participants: "المشاركون",
            players: "لاعبين",
            terrain: "الملعب",
            address: "العنوان",
            city: "المدينة",
            organizer: "المنظم",
            information: "المعلومات",
            description: "الوصف",
            pricing: "السعر",
            free: "مجاني",
            perPerson: "€ للشخص",
            ball: "الكرة",
            ballProvided: "الكرة مقدمة من المنظم",
            bringBall: "أحضر كرتك الخاصة",
            pendingRequests: "لاعب(ون) في الانتظار",
            pending: "الطلبات",
            navigation: "التنقل",
            openGoogleMaps: "فتح في خرائط جوجل",
            openWaze: "فتح في ويز",
        },
        mvp: {
            title: "التصويت لأفضل لاعب",
            subtitle: "انتهت المباراة. من كان أفضل لاعب؟",
            voteButton: "التصويت لأفضل لاعب",
            voteModalTitle: "التصويت لأفضل لاعب",
            cancel: "إلغاء",
            success: "تم تسجيل التصويت!",
            error: "فشل في التصويت",
            // نظام تصويت أفضل لاعب (فوري بعد انتهاء المباراة)
            voted: {
                title: "تم تسجيل التصويت",
                subtitle: "لقد صوتت. سيتم الإعلان عن النتائج تلقائياً بعد 24 ساعة من المباراة.",
            },
            closed: {
                title: "تم تحديد أفضل لاعب",
                winner: "🎉 {name} هو أفضل لاعب بـ {votes} صوت(أصوات)!",
                noWinner: "لم يتم تسجيل أي أصوات.",
            },
        },
        pendingRequests: {
            title: "الطلبات المعلقة",
            noRequests: "لا توجد طلبات.",
        },
        errors: {
            sessionRequired: "جلسة مطلوبة",
            actionFailed: "فشلت العملية",
            mapsError: "تعذر فتح الخريطة.",
            wazeError: "تعذر فتح ويز.",
        },
    },
    filters: {
        title: "الفلاتر المتقدمة",
        radius: "نطاق البحث",
        km: "كم",
        maxPrice: "السعر الأقصى للشخص",
        allPrices: "الكل",
        free: "مجاني",
        euro: "€",
        minSpots: "الحد الأدنى من الأماكن المتاحة",
        anySpots: "أي",
        atLeast: "≥",
        apply: "تطبيق",
    },
    editMatch: {
        buttonText: "تعديل هذا المباراة",
    },
    pendingRequests: {
        unknownUser: "غير معروف",
        offeredBall: "اقترح كرة",
        accept: "قبول",
        reject: "رفض",
    },
    userMatchAction: {
        cancelParticipation: "إلغاء المشاركة",
        cancelRequest: "إلغاء الطلب",
        full: "مكتمل",
        participate: "المشاركة",
    },
    navigation: {
        searchHome: "البحث",
        searchResults: "النتائج",
        matchDetails: "تفاصيل المباراة",
    },
};
