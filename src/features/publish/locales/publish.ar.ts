// publish.ar.ts - الترجمات العربية لميزة النشر
import type { PublishTranslations } from "./publish.types";

export const publishAr: PublishTranslations = {
    modal: {
        title: "نشر مباراة",
        editTitle: "تعديل مباراة",
    },
    form: {
        sections: {
            terrain: "الملعب",
            dateTime: "متى؟",
            format: "التنسيق",
            players: "اللاعبون",
            pricing: "التسعير",
            equipment: "المعدات",
            details: "التفاصيل",
            preferences: "التفضيلات",
        },
        labels: {
            city: "المدينة",
            terrainName: "اسم الملعب",
            address: "العنوان",
            free: "مجاني",
            haveBall: "لدي كرة",
            askPlayers: "اطلب من المشاركين",
            autoAccept: "قبول تلقائي",
            participate: "أشارك",
            currency: "العملة",
            selectCurrency: "اختر عملة",
        },
        placeholders: {
            city: "أدخل المدينة",
            country: "أدخل البلد",
            terrainName: "أدخل اسم الملعب",
            address: "أدخل العنوان الكامل",
            pricePerPerson: "السعر لكل شخص",
            details: "أضف معلومات مفيدة أخرى للمشاركين (المعالم، موقف السيارات، غرف تغيير الملابس، إلخ.)",
            players: "عدد اللاعبين",
        },
        buttons: {
            publish: "نشر",
            update: "حفظ",
            reset: "إعادة تعيين",
        },
        validation: {
            cityRequired: "يرجى إدخال المدينة!",
            addressRequired: "يرجى إدخال العنوان!",
            formatRequired: "يرجى إدخال التنسيق!",
            playersRequired: "يرجى إدخال الحد الأقصى لعدد اللاعبين!",
            priceRequired: "يرجى إدخال السعر لكل شخص.",
            ballRequired: "يرجى الإشارة إلى ما إذا كان لديك كرة أو تطلب من المشاركين الحصول عليها.",
            terrainNameRequired: "يرجى إدخال اسم الملعب.",
            currencyRequired: "يرجى اختيار عملة.",
        },
        success: {
            matchCreated: "تم إنشاء المباراة بنجاح",
            matchUpdated: "تم تحديث المباراة بنجاح",
        },
        errors: {
            generic: "خطأ: ",
        },
        formats: {
            "5v5": "5×5",
            "6v6": "6×6",
            "7v7": "7×7",
            "11v11": "11×11",
        },
    },
    map: {
        instructions: {
            touchToPlace: "لمس الخريطة لوضع الملعب",
            searching: "البحث عن الملاعب...",
        },
        buttons: {
            searchHere: "البحث عن ملاعب حول هذه المنطقة",
            searchHereHint: "اضغط للبحث عن ملاعب كرة قدم قرب موقع الخريطة الحالي",
            myLocation: "توسيط الخريطة على موقع GPS الخاص بي",
            myLocationHint: "اضغط لنقل الخريطة إلى موقعك الحالي",
            addTerrain: "إضافة ملعب مخصص",
            addTerrainHint: "اضغط لوضع ملعب مخصص على الخريطة",
            validateTerrain: "تأكيد الملعب المحدد",
            validateTerrainHint: "اضغط لتأكيد وضع الملعب",
            searching: "جارٍ البحث",
        },
        alerts: {
            locationDenied: {
                title: "تم رفض الإذن",
                message: "فعل الموقع لاستخدام هذه الميزة.",
            },
            locationUnavailable: {
                title: "معلومات",
                message: "الموقع غير متوفر",
            },
            countryCityRequired: {
                title: "خطأ",
                message: "البلد والمدينة مطلوبان",
            },
            cityNotFound: {
                title: "خطأ",
                message: "المدينة غير موجودة",
            },
            searchFailed: {
                title: "خطأ",
                message: "فشل البحث",
            },
        },
    },
    screen: {
        permissionDenied: {
            title: "تم رفض الإذن",
            message: "فعل الموقع لاستخدام هذه الميزة.",
        },
    },
    tutorial: {
        title: "دليل الأزرار",
        buttonText: "فهمت",
        steps: {
            searchHere: {
                title: "البحث هنا",
                description: "يبحث عن ملاعب كرة قدم حول موقع الخريطة الحالي",
            },
            myLocation: {
                title: "موقعي",
                description: "يوسّط الخريطة على موقع GPS الحالي الخاص بك",
            },
            addTerrain: {
                title: "إضافة ملعب",
                description: "يسمح بوضع ملعب مخصص على الخريطة",
            },
        },
    },
};
