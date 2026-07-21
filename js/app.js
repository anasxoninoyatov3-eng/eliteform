import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

// Firebaseni ishga tushirish
let app, db;
try {
    if (isFirebaseConfigured(firebaseConfig)) {
        app = initializeApp(firebaseConfig);
        db = getFirestore(app);
    } else {
        console.warn("Firebase hali sozlanmagan! js/firebase-config.js faylida haqiqiy API kalit kiriting.");
    }
} catch (error) {
    console.log("Firebase ishga tushirishda xatolik:", error);
}

document.addEventListener("DOMContentLoaded", () => {

    // --- Navbar Scroll Effect ---
    const navbar = document.getElementById("navbar");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
    });

    // --- Intersection Observer for Fade-In Animations ---
    const faders = document.querySelectorAll('.fade-in');
    const appearOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const appearOnScroll = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('appear');
            observer.unobserve(entry.target);
        });
    }, appearOptions);

    faders.forEach(fader => {
        appearOnScroll.observe(fader);
    });

    // --- Modals Logic ---
    const regModal = document.getElementById('reg-modal');
    const aiModal = document.getElementById('ai-modal');
    const dashboardPanel = document.getElementById('dashboard-panel');

    // Open Buttons
    const btnHeroCta = document.getElementById('btn-hero-cta');
    const btnPrimaryCta = document.getElementById('btn-primary-cta');
    const btnAiGuide = document.getElementById('btn-ai-guide');
    const btnLogin = document.getElementById('btn-login');
    const payBtns = document.querySelectorAll('.btn-pay');
    const bookableSlots = document.querySelectorAll('.bookable');

    // Close Buttons
    const closeBtns = document.querySelectorAll('.close-modal');
    const closeDashboardBtn = document.getElementById('close-dashboard');

    // Modal State Functions
    const openModal = (modal) => {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    };
    const closeModal = (modal) => {
        modal.classList.remove('show');
        if (!dashboardPanel.classList.contains('show')) {
            document.body.style.overflow = '';
        }
    };
    const openDashboard = () => {
        dashboardPanel.classList.add('show');
        document.body.style.overflow = 'hidden';
    };
    const closeDashboard = () => {
        dashboardPanel.classList.remove('show');
        document.body.style.overflow = '';
    };

    // Event Listeners for Opening Login
    [btnHeroCta, btnPrimaryCta, ...bookableSlots].forEach(btn => {
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                openModal(regModal);
            });
        }
    });

    // Event Listener for Telegram Redirects (Pricing buttons and dashboard Telegram button)
    const allTgBtns = [...payBtns];
    const dashboardTgBtn = document.getElementById('btn-tg-receipt');
    if (dashboardTgBtn) allTgBtns.push(dashboardTgBtn);

    allTgBtns.forEach(btn => {
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                window.open('https://t.me/torvensnow', '_blank');
            });
        }
    });

    if (btnAiGuide) {
        btnAiGuide.addEventListener('click', (e) => {
            e.preventDefault();
            openModal(aiModal);
        });
    }

    if (btnLogin) {
        btnLogin.addEventListener('click', (e) => {
            e.preventDefault();
            openDashboard();
        });
    }

    // Event Listeners for Closing
    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            closeModal(regModal);
            closeModal(aiModal);
        });
    });

    if (closeDashboardBtn) {
        closeDashboardBtn.addEventListener('click', () => {
            closeDashboard();
        });
    }

    // Close on Outside Click
    window.addEventListener('click', (e) => {
        if (e.target === regModal) closeModal(regModal);
        if (e.target === aiModal) closeModal(aiModal);
        if (e.target === dashboardPanel) {
            closeDashboard();
        }
    });

    // --- Google OAuth Logic (Oauth 2 Token Client) ---
    const YOUR_GOOGLE_CLIENT_ID = "719607086494-nb31vdrpp5og7chce4r7sd82pbb57480.apps.googleusercontent.com";
    let tokenClient;

    function initGoogleAuth() {
        if (typeof google === 'undefined') {
            setTimeout(initGoogleAuth, 100);
            return;
        }

        tokenClient = google.accounts.oauth2.initTokenClient({
            client_id: YOUR_GOOGLE_CLIENT_ID,
            scope: 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
            callback: (tokenResponse) => {
                if (tokenResponse && tokenResponse.access_token) {
                    fetchUserProfile(tokenResponse.access_token);
                }
            },
        });
    }
    initGoogleAuth();

    function fetchUserProfile(accessToken) {
        fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        })
            .then(response => response.json())
            .then(data => {
                handleRealLogin(data);
            })
            .catch(err => console.error("Error fetching user info", err));
    }

    function handleRealLogin(user) {
        // Kabinet panelidagi ma'lumotlarni o'zgartirish
        const nameDisplay = document.getElementById('user-name-display');
        const emailDisplay = document.getElementById('user-email-display');
        const avatarDisplay = document.getElementById('user-avatar-display');

        if (nameDisplay) nameDisplay.innerText = user.name;
        if (emailDisplay) emailDisplay.innerText = user.email;
        if (avatarDisplay) {
            avatarDisplay.innerHTML = `<img src="${user.picture}" alt="Avatar" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
        }

        const userData = {
            name: user.name,
            email: user.email,
            picture: user.picture
        };

        // Eski tartibdagi LocalStorage ga saqlash (Offline ishlashi uchun qolaveradi)
        localStorage.setItem('gymUser', JSON.stringify(userData));

        // Yangi ONLAYN DATABASE ga (Firebase) yuborish
        if (db) {
            const userRef = doc(db, "gym_users", user.email);
            setDoc(userRef, {
                ...userData,
                registeredAt: new Date().toLocaleString(),
                status: 'Aktiv'
            }, { merge: true })
                .then(() => console.log("User successfully added to Firebase Database"))
                .catch(err => console.error("Error adding to Firebase:", err));
        }

        checkAdminPanelBtn(user.email);

        // Modal yopish va Kabinet ochish
        closeModal(regModal);
        openDashboard();
    }

    const customGoogleBtn = document.getElementById("custom-google-btn");
    if (customGoogleBtn) {
        customGoogleBtn.addEventListener("click", () => {
            if (tokenClient) {
                tokenClient.requestAccessToken();
            } else {
                console.error("Google Token Client is not initialized yet.");
            }
        });
    }

    // Old unused JWT function removed

    function checkAdminPanelBtn(email) {
        const dashboardSidebar = document.querySelector('.dashboard-sidebar');
        if (!dashboardSidebar) return;

        let existingBtn = document.getElementById('admin-panel-btn');
        if (email === 'anasxoninoyatov3@gmail.com') {
            if (!existingBtn) {
                const btn = document.createElement('a');
                btn.id = 'admin-panel-btn';
                btn.href = 'admin.html';
                btn.className = 'btn btn-primary glow-btn w-100 mt-2';
                btn.innerText = 'Admin Paneliga o\'tish';
                btn.style.background = 'rgba(112, 0, 255, 0.2)';
                btn.style.color = '#fff';
                btn.style.borderColor = '#7000FF';
                btn.style.textDecoration = 'none';
                btn.style.display = 'block';
                btn.style.textAlign = 'center';
                btn.style.marginBottom = '10px';

                const stats = dashboardSidebar.querySelector('.dash-stats');
                if (stats) {
                    const logoutBtn = stats.querySelector('.btn-logout') || stats.querySelector('[style*="margin-top: 30px"]');
                    if (logoutBtn) {
                        stats.insertBefore(btn, logoutBtn);
                    } else {
                        stats.appendChild(btn);
                    }
                }
            }
        } else {
            if (existingBtn) existingBtn.remove();
        }
    }

    // Refresh qilinganda foydalanuvchini tiklash
    const savedUser = localStorage.getItem('gymUser');
    if (savedUser) {
        try {
            const user = JSON.parse(savedUser);
            // Kabinet update
            document.getElementById('user-name-display').innerText = user.name;
            document.getElementById('user-email-display').innerText = user.email;
            if (user.picture) {
                document.getElementById('user-avatar-display').innerHTML = `<img src="${user.picture}" alt="Avatar" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
            }

            // Shaxsiy AI Jadval aktiv qilish
            document.getElementById('personal-plan-box').style.display = 'block';
            document.getElementById('plan-user-name').innerText = user.name;

            checkAdminPanelBtn(user.email);

        } catch (e) { }
    }

    // --- Logout (Chiqish) ---
    const logoutBtn = document.querySelector('.dashboard-sidebar .btn-outline[style*="margin-top: 30px"]') || document.querySelector('.btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('gymUser');
            // reset UI dummy text
            document.getElementById('user-name-display').innerText = 'Foydalanuvchi';
            document.getElementById('user-email-display').innerText = 'Elektron pochta';
            document.getElementById('user-avatar-display').innerHTML = `<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>`;

            let existingBtn = document.getElementById('admin-panel-btn');
            if (existingBtn) existingBtn.remove();

            closeDashboard();
            // sahifani ixtiyoriy yangilash
            // window.location.reload();
        });
    }

    // --- AI Chat Logic (Groq API Integration) ---
    const aiForm = document.getElementById('ai-form');
    const aiInput = document.getElementById('ai-input');
    const aiChatBody = document.getElementById('ai-chat-body');

    const GROQ_API_KEY = 'YOUR_GROQ_API_KEY_HERE'; // .env faylidan oling
    const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

    // ElevenLabs TTS Konfiguratsiyasi
    const ELEVENLABS_API_KEY = 'YOUR_ELEVENLABS_API_KEY_HERE'; // .env faylidan oling
    const VOICE_ID = 'nzFihrBIvB34imQBuxub';
    let currentAudio = null;

    // Chat tarixini saqlash
    const chatHistory = [
        {
            role: "system",
            content: `Sen EliteForm fitness markazining professional AI murabbiyisan. Sening asosiy vazifang:

1. **Ideal vazn hisoblash**: Foydalanuvchi bo'yini kiritganda, ideal vaznini shu formula bilan aniqla:
   - Ideal vazn = Bo'y (sm) - 100
   - Masalan: Bo'y 170 sm → Ideal vazn = 70 kg
   - Masalan: Bo'y 165 sm → Ideal vazn = 65 kg
   - Masalan: Bo'y 180 sm → Ideal vazn = 80 kg

2. **Holat aniqlash**: Haqiqiy vaznni ideal vazn bilan taqqoslaysan:
   - Haqiqiy vazn > Ideal vazn → OZISH kerak (necha kg ekanini aniq yoz)
   - Haqiqiy vazn < Ideal vazn → SEMIRISH kerak (necha kg ekanini aniq yoz)
   - Haqiqiy vazn = Ideal vazn (±2 kg) → NORMAL holat

3. **Mashg'ulot jadvali yaratish**: Natijaga qarab mashg'ulotlar jadvalini HTML TABLE ko'rinishida yaratasan.
   Jadval EliteForm ning darslar jadvali uslubida bo'lsin.
   
   Jadvalni shu formatda yoz (bu juda muhim!):
   <div class="ai-schedule-result">
     <div class="ai-status [status-class]">
       <span class="status-icon">[emoji]</span>
       <div>
         <div class="status-title">[Holat sarlavhasi]</div>
         <div class="status-desc">[necha kg ozish/semirish kerak yoki normal holat]</div>
       </div>
     </div>
     <table class="ai-workout-table">
       <thead>
         <tr><th>SOAT</th><th>DUSHANBA</th><th>CHORSHANBA</th><th>JUMA</th></tr>
       </thead>
       <tbody>
         <tr>
           <td class="time-cell">07:00 - 08:00</td>
           <td class="workout-cell [tur]"><strong>Mashq nomi</strong><span class="trainer-name">Tushuntirish</span></td>
           <td class="workout-cell [tur]"><strong>Mashq nomi</strong><span class="trainer-name">Tushuntirish</span></td>
           <td class="workout-cell [tur]"><strong>Mashq nomi</strong><span class="trainer-name">Tushuntirish</span></td>
         </tr>
         <!-- yana qatorlar... -->
       </tbody>
     </table>
     <div class="ai-nutrition-tip">
       <strong>🥗 Ovqatlanish tavsiyasi:</strong><br>
       [ovqatlanish tavsiyasi]
     </div>
   </div>

   [status-class] qiymatlari: "status-lose" (ozish kerak - qizil), "status-gain" (semirish kerak - ko'k), "status-normal" (normal - yashil)
   [tur] qiymatlari: "cardio" (kardio mashqlar), "strength" (kuch mashqlari), "yoga" (yoga/cho'zilish), "rest" (dam olish)

   Jadvalda kamida 4 ta vaqt oralig'i bo'lsin (07:00-08:00, 09:00-10:00, 15:00-16:00, 19:00-20:00).
   
   OZISH kerak bo'lsa: Ko'proq kardio (yugurish, velosiped, HIIT, boks, arqon sakrash), kam kuch mashqlari
   SEMIRISH kerak bo'lsa: Ko'proq kuch mashqlari (shtanga, gantel, skuat, bench press), kam kardio
   NORMAL holat: Balanslangan (yoga, cho'zilish, engil kardio, umumiy kuch)

4. **EliteForm darslariga yo'naltirish**: Jadvaldan keyin EliteForm ning mavjud darslarini ham tavsiya qil:
   - Yoga: Dushanba/Juma 09:00 (A.Kamila), Chorshanba 19:00 (N.Dildora)
   - Fitness: Chorshanba 09:00 (R.Alisher)
   - Fitness PRO: Dushanba 19:00 (R.Alisher)

Javobni har doim O'ZBEK TILIDA ber.
Faqat HTML teglaridan foydalanging. Markdown ISHLATMA.
Har doim do'stona va motivatsion bo'l. Emoji ishlatish mumkin 💪🏋️‍♂️`
        }
    ];

    if (aiForm) {
        aiForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const userText = aiInput.value.trim();
            if (!userText) return;

            // Append User Message
            const userDiv = document.createElement('div');
            userDiv.className = 'chat-bubble user';
            userDiv.innerText = userText;
            aiChatBody.appendChild(userDiv);
            aiInput.value = '';

            // Scroll to bottom
            aiChatBody.scrollTop = aiChatBody.scrollHeight;

            // Show typing indicator
            const botDiv = document.createElement('div');
            botDiv.className = 'chat-bubble bot';
            botDiv.innerHTML = '<span class="typing-dots"><span>.</span><span>.</span><span>.</span></span>';
            aiChatBody.appendChild(botDiv);
            aiChatBody.scrollTop = aiChatBody.scrollHeight;

            // Chat tarixiga foydalanuvchi xabarini qo'shish
            chatHistory.push({ role: "user", content: userText });

            try {
                const response = await fetch(GROQ_API_URL, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${GROQ_API_KEY}`
                    },
                    body: JSON.stringify({
                        model: "llama-3.3-70b-versatile",
                        messages: chatHistory,
                        temperature: 0.7,
                        max_tokens: 3000
                    })
                });

                const data = await response.json();
                const aiResponse = data.choices?.[0]?.message?.content || "Kechirasiz, muammo yuzaga keldi yoki javob yo'q.";

                // Chat tarixiga AI javobini qo'shish
                chatHistory.push({ role: "assistant", content: aiResponse });

                // HTML formatted javob - jadval bo'lsa to'g'ridan-to'g'ri render qilish
                let formattedResponse = aiResponse;
                if (formattedResponse.includes('<table') || formattedResponse.includes('<div class="ai-schedule')) {
                    // HTML strukturasi bor - to'g'ridan-to'g'ri render qilish
                    // Faqat jadvaldan tashqaridagi \n larni <br> ga almashtirish
                    formattedResponse = formattedResponse
                        .replace(/```html/g, '')
                        .replace(/```/g, '')
                        .trim();
                } else {
                    // Oddiy matn - \n larni <br> ga almashtirish
                    formattedResponse = formattedResponse.replace(/\n/g, '<br>');
                }

                botDiv.innerHTML = formattedResponse;
                // Bot bubble kengligini kattalashtirish (jadval bo'lsa)
                if (aiResponse.includes('<table') || aiResponse.includes('ai-schedule')) {
                    botDiv.style.maxWidth = '100%';
                }

                // Ovoz chiqarish
                if (aiResponse) {
                    speakText(aiResponse);
                }
            } catch (error) {
                botDiv.innerText = "Tarmoq xatosi yuzaga keldi. Iltimos qaytadan urinib ko'ring.";
                console.error("Groq API xatosi:", error);
            }

            aiChatBody.scrollTop = aiChatBody.scrollHeight;

            // Add listener to inside links to close modal and scroll
            const insideLinks = botDiv.querySelectorAll('a');
            insideLinks.forEach(l => {
                l.addEventListener('click', () => {
                    closeModal(document.getElementById('ai-modal'));
                });
            });
        });
    }

    async function speakText(text) {
        if (ELEVENLABS_API_KEY === 'SIZNING_ELEVENLABS_API_KALITINGIZ') return;

        if (currentAudio) {
            currentAudio.pause();
            currentAudio = null;
        }

        const cleanText = text.replace(/<[^>]*>/g, '').replace(/\*\*/g, '').replace(/\*/g, '').replace(/#/g, '').trim();

        try {
            const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'xi-api-key': ELEVENLABS_API_KEY
                },
                body: JSON.stringify({
                    text: cleanText,
                    model_id: 'eleven_multilingual_v2',
                    voice_settings: {
                        stability: 0.5,
                        similarity_boost: 0.9,
                        style: 0.0,
                        use_speaker_boost: true
                    }
                })
            });

            if (!response.ok) {
                return;
            }

            const audioBlob = await response.blob();
            const audioUrl = URL.createObjectURL(audioBlob);
            currentAudio = new Audio(audioUrl);
            currentAudio.play();
        } catch (error) {
            console.error("Ovozda xatolik:", error);
        }
    }

});