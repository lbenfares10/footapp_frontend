// myMatches.ar.ts - الترجمات العربية لميزة مبارياتي

import type { MyMatchesTranslations } from "./myMatches.types";

export const myMatchesAr: MyMatchesTranslations = {
    title: "المباريات",
    filters: {
        created: "المنظَّمة",
        participating: "المشَارك فيها",
        requested: "في انتظار",
    },
    emptyState: {
        noMatches: "لا توجد مباريات لهذا الفلتر.",
    },
    errors: {
        loadingFailed: "فشل في التحميل",
    },
    matchCard: {
        terrain: "الملعب",
        unknownTerrain: "ملعب غير معروف",
        unknownCity: "مدينة غير معروفة",
        price: "السعر",
        free: "مجاني",
        ball: "الكرة",
        provided: "متوفرة",
        required: "مطلوبة",
        organizer: "المنظم",
        registeredPlayers: "لاعب مسجل",
        full: "مكتمل",
        remainingPlaces_one: "مكان متبقي",
        remainingPlaces_other: "أماكن متبقية",
        availablePlaces: "أماكن متاحة",
        past: "انتهت",
        moreDetails: "تفاصيل أكثر",
        winners: "الفائزون",
        noWinner: "لا يوجد فائز",
        voteDone: "تم التصويت : نتيجة في 24 ساعة",
        voteInProgress: "التصويت في انتظار",
    },
};
