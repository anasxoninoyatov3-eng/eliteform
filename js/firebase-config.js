// ============================================
// FIREBASE CONFIG & BACKEND CONSTANTS
// ============================================
// app.js, schedule.js va admin.html shu faylni ishlatadi.
// Firebase Console'dan haqiqiy credentials bilan almashtiring (Project Settings -> Web App)

export const firebaseConfig = {
    apiKey: "AIzaSyCdbgUuoH-I0Gk_P9_rDJEJc5g9TlUNusY",
    authDomain: "eliteform-uz.firebaseapp.com",
    projectId: "eliteform-uz",
    storageBucket: "eliteform-uz.firebasestorage.app",
    messagingSenderId: "137577819669",
    appId: "1:137577819669:web:0333ab829904f951fa281c",
    measurementId: "G-QTNL482ZQ5"
};

// Admin email va пароль
export const ADMIN_EMAIL = "anasxoninoyatov3@gmail.com";
export const ADMIN_PASSWORD = "admin123-{{|/xz!@#$";

/**
 * Firebase to'g'ri sozlanganganligini tekshirish
 */
export function isFirebaseConfigured(config = firebaseConfig) {
    return Boolean(
        config && 
        config.apiKey && 
        config.apiKey !== "Sizning_API_kalitingiz" && 
        !config.apiKey.includes("Sizning_")
    );
}

/**
 * Demo / Fallback ma'lumotlar (Firebase sozlanmagan holatda admin panelda ko'rinadi)
 */
export const DEMO_USERS = [
    {
        email: "anasxoninoyatov3@gmail.com",
        name: "Anasxon Inoyatov",
        picture: "https://api.dicebear.com/7.x/avataaars/svg?seed=Anasxon",
        height: 178,
        weight: 75,
        status: "normal",
        registeredAt: "2026-07-20 14:30"
    },
    {
        email: "alisher.fit@gmail.com",
        name: "Alisher Rustamov",
        picture: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alisher",
        height: 172,
        weight: 88,
        status: "lose",
        registeredAt: "2026-07-21 09:15"
    },
    {
        email: "kamila.yoga@gmail.com",
        name: "Kamila Ahmedova",
        picture: "https://api.dicebear.com/7.x/avataaars/svg?seed=Kamila",
        height: 165,
        weight: 50,
        status: "gain",
        registeredAt: "2026-07-21 11:45"
    }
];

export const DEMO_BOOKINGS = [
    {
        userEmail: "alisher.fit@gmail.com",
        name: "Fitness PRO",
        time: "19:00 - 20:00",
        trainer: "R.Alisher",
        date: "2026-07-21",
        attendance: "attended",
        status: "active"
    },
    {
        userEmail: "kamila.yoga@gmail.com",
        name: "Yoga",
        time: "09:00 - 10:00",
        trainer: "A.Kamila",
        date: "2026-07-21",
        attendance: "pending",
        status: "active"
    },
    {
        userEmail: "anasxoninoyatov3@gmail.com",
        name: "HIIT Yog' Yoqish",
        time: "07:00 - 08:00",
        trainer: "R.Alisher",
        date: "2026-07-21",
        attendance: "missed",
        status: "active"
    }
];
