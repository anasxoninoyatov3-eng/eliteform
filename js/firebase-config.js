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
 * Demo / Fallback ma'lumotlar
 */
export const DEMO_USERS = [];
export const DEMO_BOOKINGS = [];

