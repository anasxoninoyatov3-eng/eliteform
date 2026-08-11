import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

// Firebaseni ishga tushirish
let app, db;
try {
  if (isFirebaseConfigured(firebaseConfig)) {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  } else {
    console.warn(
      "Firebase hali sozlanmagan! js/firebase-config.js faylida haqiqiy API kalit kiriting.",
    );
  }
} catch (error) {
  console.log("Firebase ishga tushirishda xatolik:", error);
}

document.addEventListener("DOMContentLoaded", () => {
  // --- Dark / Light Theme Toggle ---
  const themeToggleBtn = document.getElementById("theme-toggle");
  const iconMoon = themeToggleBtn?.querySelector(".icon-moon");
  const iconSun = themeToggleBtn?.querySelector(".icon-sun");

  const savedTheme = localStorage.getItem("theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeIcons(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const currentTheme = document.documentElement.getAttribute("data-theme");
      const nextTheme = currentTheme === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", nextTheme);
      localStorage.setItem("theme", nextTheme);
      updateThemeIcons(nextTheme);
    });
  }

  function updateThemeIcons(theme) {
    if (!iconMoon || !iconSun) return;
    if (theme === "light") {
      iconMoon.style.display = "none";
      iconSun.style.display = "block";
    } else {
      iconMoon.style.display = "block";
      iconSun.style.display = "none";
    }
  }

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
  const faders = document.querySelectorAll(".fade-in");
  const appearOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px",
  };

  const appearOnScroll = new IntersectionObserver(function (entries, observer) {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("appear");
      observer.unobserve(entry.target);
    });
  }, appearOptions);

  faders.forEach((fader) => {
    appearOnScroll.observe(fader);
  });

  // --- Modals Logic ---
  const regModal = document.getElementById("reg-modal");
  const aiModal = document.getElementById("ai-modal");
  const dashboardPanel = document.getElementById("dashboard-panel");

  // Open Buttons
  const btnHeroCta = document.getElementById("btn-hero-cta");
  const btnPrimaryCta = document.getElementById("btn-primary-cta");
  const btnAiGuide = document.getElementById("btn-ai-guide");
  const btnLogin = document.getElementById("btn-login");
  const payBtns = document.querySelectorAll(".btn-pay");
  const bookableSlots = document.querySelectorAll(".bookable");

  // Close Buttons
  const closeBtns = document.querySelectorAll(".close-modal");
  const closeDashboardBtn = document.getElementById("close-dashboard");

  // Modal State Functions
  const openModal = (modal) => {
    modal.classList.add("show");
    document.body.style.overflow = "hidden";
  };
  const closeModal = (modal) => {
    modal.classList.remove("show");
    if (!dashboardPanel.classList.contains("show")) {
      document.body.style.overflow = "";
    }
  };
  const openDashboard = () => {
    dashboardPanel.classList.add("show");
    document.body.style.overflow = "hidden";
  };
  const closeDashboard = () => {
    dashboardPanel.classList.remove("show");
    document.body.style.overflow = "";
  };

  // Event Listeners for Opening Login
  [btnHeroCta, btnPrimaryCta, ...bookableSlots].forEach((btn) => {
    if (btn) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        openModal(regModal);
      });
    }
  });

  // Event Listener for Telegram Redirects (Pricing buttons and dashboard Telegram button)
  const allTgBtns = [...payBtns];
  const dashboardTgBtn = document.getElementById("btn-tg-receipt");
  if (dashboardTgBtn) allTgBtns.push(dashboardTgBtn);

  allTgBtns.forEach((btn) => {
    if (btn) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        window.open("https://t.me/eliteform_uz", "_blank");
      });
    }
  });

  if (btnAiGuide) {
    btnAiGuide.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(aiModal);
    });
  }

  if (btnLogin) {
    btnLogin.addEventListener("click", (e) => {
      e.preventDefault();
      let savedUser = null;
      try {
        savedUser = JSON.parse(localStorage.getItem("gymUser") || "null");
      } catch (err) {}

      if (savedUser && savedUser.email) {
        // Foydalanuvchi allaqachon tizimga kirgan — email, ism va Google rasmi bilan Kabinetni ochamiz
        openDashboard();
      } else {
        // Hali login qilinmagan — avval Google/email orqali kirish modalini ochamiz
        openModal(regModal);
      }
    });
  }

  // Event Listeners for Closing
  closeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      closeModal(regModal);
      closeModal(aiModal);
    });
  });

  if (closeDashboardBtn) {
    closeDashboardBtn.addEventListener("click", () => {
      closeDashboard();
    });
  }

  // Close on Outside Click
  window.addEventListener("click", (e) => {
    if (e.target === regModal) closeModal(regModal);
    if (e.target === aiModal) closeModal(aiModal);
    if (e.target === dashboardPanel) {
      closeDashboard();
    }
  });

  // --- Google OAuth Logic (Oauth 2 Token Client) ---
  const YOUR_GOOGLE_CLIENT_ID =
    "719607086494-nb31vdrpp5og7chce4r7sd82pbb57480.apps.googleusercontent.com";
  let tokenClient;

  function initGoogleAuth() {
    if (typeof google === "undefined") {
      setTimeout(initGoogleAuth, 100);
      return;
    }

    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: YOUR_GOOGLE_CLIENT_ID,
      scope:
        "https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email",
      callback: (tokenResponse) => {
        if (tokenResponse && tokenResponse.access_token) {
          fetchUserProfile(tokenResponse.access_token);
        }
      },
    });
  }
  initGoogleAuth();

  function fetchUserProfile(accessToken) {
    fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
      .then((response) => response.json())
      .then((data) => {
        handleRealLogin(data);
      })
      .catch((err) => console.error("Error fetching user info", err));
  }

  // --- Universal User Login / Save Handler ---
  // `openUI` = true  -> login modalini yopadi va Kabinet panelini ochadi (haqiqiy login/registratsiya paytida)
  // `openUI` = false -> faqat ma'lumotlarni ekranga chiqaradi, hech qanday modal/panelni ochmaydi (sahifa yuklanganda sessiyani sukut bilan tiklash uchun)
  function handleRealLogin(user, openUI = true) {
    if (!user || !user.email) return;

    // Check if user is blocked by admin
    try {
      let reg = JSON.parse(localStorage.getItem("gym_users_registry") || "[]");
      const matched = reg.find(
        (u) => u.email && u.email.toLowerCase() === user.email.toLowerCase(),
      );
      if (
        matched &&
        (matched.isBlocked === true || matched.accountStatus === "Bloklangan")
      ) {
        alert("⛔ Sizning hisobingiz admin tomonidan bloklangan!");
        localStorage.removeItem("gymUser");
        closeDashboard();
        return;
      }
    } catch (e) {}

    if (user.isBlocked === true || user.accountStatus === "Bloklangan") {
      alert("⛔ Sizning hisobingiz admin tomonidan bloklangan!");
      localStorage.removeItem("gymUser");
      closeDashboard();
      return;
    }

    const nameDisplay = document.getElementById("user-name-display");
    const emailDisplay = document.getElementById("user-email-display");
    const avatarDisplay = document.getElementById("user-avatar-display");
    const goalBadge = document.getElementById("user-goal-badge");
    const heightInput = document.getElementById("cab-height");
    const weightInput = document.getElementById("cab-weight");

    if (nameDisplay) nameDisplay.innerText = user.name || "Foydalanuvchi";
    if (emailDisplay) emailDisplay.innerText = user.email || "";
    if (avatarDisplay && user.picture) {
      avatarDisplay.innerHTML = `<img src="${user.picture}" alt="Avatar" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
    }

    if (heightInput && user.height) heightInput.value = user.height;
    if (weightInput && user.weight) weightInput.value = user.weight;

    const userData = {
      name: user.name || "Foydalanuvchi",
      email: user.email,
      picture:
        user.picture ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.name || "User")}`,
      height: user.height || "",
      weight: user.weight || "",
      goal: user.goal || "Ozish / Semirish",
      registeredAt: user.registeredAt || new Date().toLocaleString(),
      status: "Aktiv",
      planHtml: user.planHtml || "",
    };

    // Save Active User to localStorage
    localStorage.setItem("gymUser", JSON.stringify(userData));

    // Save to Local Registry array (so ALL users exist for admin panel even offline)
    try {
      let reg = JSON.parse(localStorage.getItem("gym_users_registry") || "[]");
      const idx = reg.findIndex((u) => u.email === userData.email);
      if (idx >= 0) {
        reg[idx] = { ...reg[idx], ...userData };
      } else {
        reg.push(userData);
      }
      localStorage.setItem("gym_users_registry", JSON.stringify(reg));
    } catch (e) {
      console.error("Registry save error:", e);
    }

    // Save to Firestore Online Database
    if (db) {
      const userRef = doc(db, "gym_users", user.email);
      setDoc(userRef, userData, { merge: true })
        .then(() => console.log("User successfully saved to Firebase"))
        .catch((err) => console.error("Error adding to Firebase:", err));
    }

    // Render personal plan box if present
    const planBox = document.getElementById("personal-plan-box");
    const planName = document.getElementById("plan-user-name");
    const planContent = document.getElementById("personal-plan-content");
    if (planBox && planContent) {
      planBox.style.display = "block";
      if (planName) planName.innerText = userData.name;
      if (userData.planHtml) {
        planContent.innerHTML = userData.planHtml;
      } else {
        planContent.innerHTML = `<p style="font-size:0.85rem; color:#8E92A3;">Jismoniy ko'rsatkichlaringizni kiriting va AI Murabbiy siz uchun shaxsiy mashqlar hamda taomnoma jadvalini shakllantiradi!</p>`;
      }
    }

    checkAdminPanelBtn(user.email);

    if (openUI) {
      // Close auth modal and open cabinet (faqat haqiqiy login/registratsiya harakatida)
      if (regModal) closeModal(regModal);
      openDashboard();
    }
  }

  // --- Sahifa ochilganda mavjud sessiyani (agar bo'lsa) sukut bilan tiklash ---
  // Shunday qilib Kabinet tugmasi bosilganda foydalanuvchi avval kiritgan
  // ism-familiya, email va Google rasmi to'g'ridan-to'g'ri ko'rinadi.
  function restoreSession() {
    try {
      const savedUser = JSON.parse(localStorage.getItem("gymUser") || "null");
      if (savedUser && savedUser.email) {
        handleRealLogin(savedUser, false);
      }
    } catch (e) {
      console.warn("Sessiyani tiklashda xatolik:", e);
    }
  }
  restoreSession();

  // --- Email Registration Form Submit ---
  const emailRegForm = document.getElementById("email-reg-form");
  if (emailRegForm) {
    emailRegForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("reg-input-name").value.trim();
      const email = document
        .getElementById("reg-input-email")
        .value.trim()
        .toLowerCase();
      if (!name || !email) return;

      handleRealLogin({
        name: name,
        email: email,
        picture: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      });
    });
  }

  // --- Google Login Button ---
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

  // --- Cabinet Metrics Form Submit (Height & Weight) ---
  const cabinetMetricsForm = document.getElementById("cabinet-metrics-form");
  if (cabinetMetricsForm) {
    cabinetMetricsForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const height = parseFloat(document.getElementById("cab-height").value);
      const weight = parseFloat(document.getElementById("cab-weight").value);
      if (!height || !weight) {
        if (window.showToast)
          window.showToast("Iltimos bo'y va vazningizni kiriting!", "error");
        return;
      }

      const activeUser = JSON.parse(localStorage.getItem("gymUser") || "{}");
      if (!activeUser.email) return;

      const idealWeight = height - 100;
      let statusClass = "status-normal";
      let statusTitle = "Optimal Vaziynat (Norma)";
      let statusDesc = `Bo'yingiz ${height} sm uchun ideal vazn: ${idealWeight} kg. Vazingiz a'lo darajada!`;
      let goalText = "Norma";

      if (weight > idealWeight + 2) {
        const diff = (weight - idealWeight).toFixed(1);
        statusClass = "status-lose";
        statusTitle = "Vazn Yo'qotish (Ozish) Rejasi 🔥";
        statusDesc = `Sizga ideal vaznga erishish uchun ${diff} kg OZISH tavsiya etiladi.`;
        goalText = `Ozish (-${diff} kg)`;
      } else if (weight < idealWeight - 2) {
        const diff = (idealWeight - weight).toFixed(1);
        statusClass = "status-gain";
        statusTitle = "Vazn Olish (Semirish) Rejasi 💪";
        statusDesc = `Sizga ideal vaznga erishish uchun ${diff} kg SEMIRISH (mushak massasi yig'ish) tavsiya etiladi.`;
        goalText = `Semirish (+${diff} kg)`;
      }

      const planHtml = `
        <div class="ai-schedule-result" style="margin-top: 10px;">
          <div class="ai-status ${statusClass}" style="padding: 12px; border-radius: 12px; margin-bottom: 12px; background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.1);">
            <div class="status-title" style="font-weight: bold; color: #00F0FF; font-size: 0.95rem;">${statusTitle}</div>
            <div class="status-desc" style="font-size: 0.8rem; color: #E2E8F0; margin-top:4px;">${statusDesc}</div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 10px;">
            <div style="background: rgba(255,255,255,0.04); border: 1px solid var(--border-color); border-radius: 12px; padding: 12px;">
              <div style="font-weight: 700; color: #00F0FF; font-size: 0.85rem; margin-bottom: 4px;">📅 Dushanba - Chorshanba - Juma</div>
              <div style="font-size: 0.82rem; margin-bottom: 4px;">🏋️ <strong>Mashq:</strong> ${weight > idealWeight ? "Kardio (Yugurish, Sakrash, HIIT) - 45 daq" : "Kuch mashqlari (Shtanga, Skuat, Turnik) - 50 daq"}</div>
              <div style="font-size: 0.82rem; color: #8E92A3;">🥗 <strong>Taomnoma:</strong> ${weight > idealWeight ? "Oqsil va Sabzavotlar (Tovuq fileni, Tuxum, Salat)" : "Yuqori kaloriyali (Guruch, Grechka, Tovuq, Yong'oq)"}</div>
            </div>
            <div style="background: rgba(255,255,255,0.04); border: 1px solid var(--border-color); border-radius: 12px; padding: 12px;">
              <div style="font-weight: 700; color: #00F0FF; font-size: 0.85rem; margin-bottom: 4px;">📅 Seshanba - Payshanba - Shanba</div>
              <div style="font-size: 0.82rem; margin-bottom: 4px;">🏋️ <strong>Mashq:</strong> ${weight > idealWeight ? "Pres va Cho'zilish - 35 daq" : "Yelka va Qo'l mashqlari - 40 daq"}</div>
              <div style="font-size: 0.82rem; color: #8E92A3;">🥗 <strong>Taomnoma:</strong> ${weight > idealWeight ? "Kam uglevod, Ko'p suv (2.5L)" : "Tvorog, Sut, Tuxum, Suli botqasi"}</div>
            </div>
            <div style="background: rgba(255,255,255,0.04); border: 1px solid var(--border-color); border-radius: 12px; padding: 12px;">
              <div style="font-weight: 700; color: #39FF14; font-size: 0.85rem; margin-bottom: 4px;">📅 Yakshanba</div>
              <div style="font-size: 0.82rem; margin-bottom: 4px;">💤 <strong>Mashq:</strong> To'liq dam olish va Tiklanish</div>
              <div style="font-size: 0.82rem; color: #8E92A3;">🥗 <strong>Taomnoma:</strong> Mevalar, ko'k choy va toza suv</div>
            </div>
          </div>
        </div>
      `;

      activeUser.height = height;
      activeUser.weight = weight;
      activeUser.goal = goalText;
      activeUser.planHtml = planHtml;

      handleRealLogin(activeUser);
      if (window.showToast)
        window.showToast(
          "Ko'rsatkichlar saqlandi va Shaxsiy Reja yangilandi!",
          "success",
        );
    });
  }

  function checkAdminPanelBtn(email) {
    const dashboardSidebar = document.querySelector(".dashboard-sidebar");
    if (!dashboardSidebar) return;

    let existingBtn = document.getElementById("admin-panel-btn");
    if (email === "anasxoninoyatov3@gmail.com") {
      if (!existingBtn) {
        const btn = document.createElement("a");
        btn.id = "admin-panel-btn";
        btn.href = "admin.html";
        btn.className = "btn btn-primary glow-btn w-100 mt-2";
        btn.innerText = "Admin Paneliga o'tish";
        btn.style.background = "rgba(112, 0, 255, 0.2)";
        btn.style.color = "#fff";
        btn.style.borderColor = "#7000FF";
        btn.style.textDecoration = "none";
        btn.style.display = "block";
        btn.style.textAlign = "center";
        btn.style.marginBottom = "10px";

        const stats = dashboardSidebar.querySelector(".dash-stats");
        if (stats) {
          const logoutBtn =
            stats.querySelector(".btn-logout") ||
            stats.querySelector('[style*="margin-top: 30px"]');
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
  const savedUser = localStorage.getItem("gymUser");
  if (savedUser) {
    try {
      const user = JSON.parse(savedUser);
      handleRealLogin(user);
    } catch (e) {}
  }

  // --- Logout (Chiqish) ---
  const logoutBtn =
    document.querySelector(
      '.dashboard-sidebar .btn-outline[style*="margin-top: 30px"]',
    ) || document.querySelector(".btn-logout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("gymUser");
      document.getElementById("user-name-display").innerText = "Foydalanuvchi";
      document.getElementById("user-email-display").innerText =
        "Elektron pochta";
      document.getElementById("user-avatar-display").innerHTML =
        `<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>`;

      const planBox = document.getElementById("personal-plan-box");
      if (planBox) planBox.style.display = "none";

      let existingBtn = document.getElementById("admin-panel-btn");
      if (existingBtn) existingBtn.remove();

      closeDashboard();
    });
  }

  // --- AI Chat Logic & Dynamic Exercise / Nutrition Plan Tables ---
  const aiForm = document.getElementById("ai-form");
  const aiInput = document.getElementById("ai-input");
  const aiChatBody = document.getElementById("ai-chat-body");
  const voiceToggle = document.getElementById("ai-voice-toggle");
  const voiceStatus = document.getElementById("ai-voice-status");
  let voiceEnabled = true;
  let currentAudio = null;

  if (voiceToggle) {
    voiceToggle.addEventListener("click", () => {
      voiceEnabled = !voiceEnabled;
      voiceToggle.setAttribute("aria-pressed", String(voiceEnabled));
      voiceToggle.textContent = voiceEnabled
        ? "🔊 Ovozli rejim: yoqilgan"
        : "🔇 Ovozli rejim: o'chirilgan";
      if (!voiceEnabled) {
        if (currentAudio) {
          currentAudio.pause();
          currentAudio = null;
        }
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      }
    });
  }

  // Smart Plan Generator fallback (creates high-quality HTML table for workouts & nutrition)
  function generateSmartPlan(prompt) {
    const text = prompt.toLowerCase();
    const numbers = prompt.match(/\d+/g);

    let height = null;
    let weight = null;

    if (numbers && numbers.length >= 2) {
      const parsed = numbers.map(Number);
      height = parsed.find((n) => n >= 120 && n <= 230) || null;
      weight = parsed.find((n) => n >= 30 && n <= 200 && n !== height) || null;
    } else if (numbers && numbers.length === 1) {
      const val = parseInt(numbers[0]);
      if (val >= 120 && val <= 230) height = val;
      else if (val >= 30 && val <= 200) weight = val;
    }

    let isGain =
      text.includes("semir") || text.includes("mass") || text.includes("oshir");
    let isLose =
      text.includes("ozish") ||
      text.includes("yo'qot") ||
      text.includes("kilo");

    let statusTitle = "Optimal Vaziynat (Norma)";
    let statusClass = "status-normal";
    let statusDesc = "Sizning jismoniy ko'rsatkichlaringiz norma va balansda!";

    if (height && weight) {
      const ideal = height - 100;
      if (weight > ideal + 2) {
        isLose = true;
        isGain = false;
        const diff = (weight - ideal).toFixed(1);
        statusClass = "status-lose";
        statusTitle = "Vazn Yo'qotish (Ozish) Rejasi 🔥";
        statusDesc = `Bo'yingiz ${height} sm, vazningiz ${weight} kg. Ideal vazn: ${ideal} kg. Sizga ${diff} kg OZISH tavsiya etiladi.`;
      } else if (weight < ideal - 2) {
        isGain = true;
        isLose = false;
        const diff = (ideal - weight).toFixed(1);
        statusClass = "status-gain";
        statusTitle = "Vazn Olish (Semirish) Rejasi 💪";
        statusDesc = `Bo'yingiz ${height} sm, vazningiz ${weight} kg. Ideal vazn: ${ideal} kg. Sizga ${diff} kg SEMIRISH (mushak yig'ish) tavsiya etiladi.`;
      } else {
        statusClass = "status-normal";
        statusTitle = "Norma & Mushak Tonusi Rejasi ⚡";
        statusDesc = `Bo'yingiz ${height} sm, vazningiz ${weight} kg. Vazingiz norma holatida.`;
      }
    } else if (isGain) {
      statusClass = "status-gain";
      statusTitle = "Vazn Olish & Mushak Massasi Yig'ish Rejasi 💪";
      statusDesc =
        "Mushak massasini oshirish va yuqori kaloriyali sog'lom taomnoma dasturi.";
    } else {
      statusClass = "status-lose";
      statusTitle = "Vazn Yo'qotish va Yog' Yondirish Rejasi 🔥";
      statusDesc =
        "Kardio va kaloriya taqchilligi bilan tez hamda xavfsiz ozish dasturi.";
    }

    const ex1 = isGain
      ? "Shtanga va Gantellar (Skameyka pres, Skuat) — 4 set x 10 qaytarish"
      : "Kardio & HIIT (Yugurish yo'lakchasi, Arqon sakrash, Burpee) — 45 daq";

    const ex2 = isGain
      ? "Yelka va Qol mashqlari (Turnik, Biceps, Triceps) — 4 set x 12 qaytarish"
      : "Pres va Cho'zilish (Planka, Leg raise, Hamakda yoga) — 40 daq";

    const nut1 = isGain
      ? "Yuqori oqsil va uglevod (Sutli suli botqasi, 200g Tovuq fileni, Guruch, Yong'oq)"
      : "Kam uglevod, yuqori oqsil (3 ta Tuxum oqi, Tovuq fileni, Bodring/Pomidor salati)";

    const nut2 = isGain
      ? "Tvorog 9%, Banan, Grechka, Mol go'shti, 3L toza suv"
      : "Grechka 150g, Oq baliq/Tovuq, Ko'k choy, Salatlar (yog'siz)";

    const tip = isGain
      ? "Kuniga 4-5 mahal ovqatlaning va har kuni 2.5-3 litr suv iching. Mushaklar o'sishi uchun uyqu 8 soatdan kam bo'lmasligi kerak."
      : "Shakar va un mahsulotlarini cheklang. Kechki 19:00 dan keyin faqat yengil oqsilli taomlar (tvorog, kefir) iste'mol qiling.";

    return `
      <div class="ai-schedule-result" style="margin-top: 10px;">
        <div class="ai-status ${statusClass}" style="padding: 12px; border-radius: 12px; margin-bottom: 12px; background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.1);">
          <div class="status-title" style="font-weight: bold; color: #00F0FF; font-size: 0.95rem;">${statusTitle}</div>
          <div class="status-desc" style="font-size: 0.85rem; color: #E2E8F0; margin-top: 4px;">${statusDesc}</div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          <div style="background: rgba(255,255,255,0.04); border: 1px solid var(--border-color); border-radius: 12px; padding: 12px;">
            <div style="font-weight: 700; color: #00F0FF; font-size: 0.85rem; margin-bottom: 4px;">📅 Dushanba / Chorshanba / Juma</div>
            <div style="font-size: 0.82rem; margin-bottom: 4px;">🏋️ <strong>Mashq:</strong> ${ex1}</div>
            <div style="font-size: 0.82rem; color: #8E92A3;">🥗 <strong>Taomnoma:</strong> ${nut1}</div>
          </div>
          <div style="background: rgba(255,255,255,0.04); border: 1px solid var(--border-color); border-radius: 12px; padding: 12px;">
            <div style="font-weight: 700; color: #00F0FF; font-size: 0.85rem; margin-bottom: 4px;">📅 Seshanba / Payshanba / Shanba</div>
            <div style="font-size: 0.82rem; margin-bottom: 4px;">🏋️ <strong>Mashq:</strong> ${ex2}</div>
            <div style="font-size: 0.82rem; color: #8E92A3;">🥗 <strong>Taomnoma:</strong> ${nut2}</div>
          </div>
          <div style="background: rgba(255,255,255,0.04); border: 1px solid var(--border-color); border-radius: 12px; padding: 12px;">
            <div style="font-weight: 700; color: #39FF14; font-size: 0.85rem; margin-bottom: 4px;">📅 Yakshanba</div>
            <div style="font-size: 0.82rem; margin-bottom: 4px;">💤 <strong>Mashq:</strong> To'liq dam olish va Mushaklarni tiklash</div>
            <div style="font-size: 0.82rem; color: #8E92A3;">🥗 <strong>Taomnoma:</strong> Yengil sabzavotlar, Mevalar va Ko'k choy</div>
          </div>
        </div>
        <div class="ai-nutrition-tip" style="margin-top: 12px; padding: 12px; background: rgba(57,255,20,0.1); border-left: 3px solid #39FF14; border-radius: 8px; font-size: 0.85rem; color: #E2E8F0;">
          <strong>🥗 Taomnoma va Kaloriya Maslahati:</strong><br>
          ${tip}
        </div>
      </div>
    `;
  }

  const systemInstructionText = `Sen EliteForm fitnes va taomnoma murabbiyisan. Sening vazifang foydalanuvchining so'rovidan kelib chiqib Mashg'ulotlar (Упражнения) va Taomnoma (Питание) jadvalini HTML ko'rinishida tuzib berish.

MUHIM TALABLAR:
1. DARSLAR (Уроки) VA MURABBIY ISMLARINI ASLO YOZMA! (Masalan: "A.Kamila Yoga", "Fitness PRO" kabi iboralar butunlay taqiqlanadi).
2. Faqat aniq Mashg'ulotlar (Упражнения: Kardio, Kuch mashqlari, Pres, Skuat, Turnik) va Taomnoma (Питание: Tuxum, Tovuq fileni, Guruch, Grechka, Sabzavotlar) jadvalini ber.
3. Ideal vazn = Bo'y (sm) - 100.
   - Haqiqiy vazn > Ideal vazn → OZISH (status-lose)
   - Haqiqiy vazn < Ideal vazn → SEMIRISH (status-gain)
   - Ideal vazn bilan bir xil → NORMAL (status-normal)

HTML TABLE strukturasi bilan o'zbek tilida ber. Markdown taglaridan foydalanma.`;

  const chatHistory = [{ role: "system", content: systemInstructionText }];

  async function callAI(userPrompt) {
    // 1. Try Backend /api/ai/chat (Google Gemini API via backend)
    try {
      const serverRes = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            { role: "system", content: systemInstructionText },
            ...chatHistory.filter((m) => m.role !== "system"),
            { role: "user", content: userPrompt },
          ],
        }),
      });
      if (serverRes.ok) {
        const data = await serverRes.json();
        const text = data.choices?.[0]?.message?.content;
        if (text && text.trim().length > 10 && !text.includes("Kechirasiz")) {
          return text;
        }
      }
    } catch (e) {
      console.warn("Backend Gemini endpoint unavailable:", e);
    }

    // 2. Direct Google Gemini REST API fallback (if window.GEMINI_API_KEY or env provided)
    const GEMINI_API_KEY = window.GEMINI_API_KEY || "";
    if (GEMINI_API_KEY) {
      const models = ["gemini-1.5-flash", "gemini-2.0-flash", "gemini-1.5-pro"];
      const body = {
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `${systemInstructionText}\n\nFoydalanuvchi so'rovi: ${userPrompt}`,
              },
            ],
          },
        ],
        generationConfig: { temperature: 0.7, maxOutputTokens: 3000 },
      };

      for (const model of models) {
        try {
          const directRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            },
          );
          if (directRes.ok) {
            const dData = await directRes.json();
            const dText =
              dData.candidates?.[0]?.content?.parts
                ?.map((p) => p.text || "")
                .join("") || "";
            if (dText && dText.trim().length > 10) {
              return dText;
            }
          }
        } catch (err) {
          console.warn(`Direct Gemini API model ${model} error:`, err);
        }
      }
    }

    // 3. Guarantee smart fallback HTML plan table generator
    return generateSmartPlan(userPrompt);
  }

  if (aiForm) {
    aiForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const userText = aiInput.value.trim();
      if (!userText) return;

      const userDiv = document.createElement("div");
      userDiv.className = "chat-bubble user";
      userDiv.innerText = userText;
      aiChatBody.appendChild(userDiv);
      aiInput.value = "";
      aiChatBody.scrollTop = aiChatBody.scrollHeight;

      const botDiv = document.createElement("div");
      botDiv.className = "chat-bubble bot";
      botDiv.innerHTML =
        '<span class="typing-dots"><span>.</span><span>.</span><span>.</span></span>';
      aiChatBody.appendChild(botDiv);
      aiChatBody.scrollTop = aiChatBody.scrollHeight;

      try {
        const aiResponse = await callAI(userText);
        chatHistory.push({ role: "user", content: userText });
        chatHistory.push({ role: "assistant", content: aiResponse });

        let formattedResponse = aiResponse
          .replace(/```html/g, "")
          .replace(/```/g, "")
          .trim();

        botDiv.innerHTML = formattedResponse;
        if (
          formattedResponse.includes("<table") ||
          formattedResponse.includes("ai-schedule")
        ) {
          botDiv.style.maxWidth = "100%";
        }

        // Save generated plan to user's active profile & local storage
        const savedUser = localStorage.getItem("gymUser");
        if (savedUser) {
          try {
            const uObj = JSON.parse(savedUser);
            uObj.planHtml = formattedResponse;
            handleRealLogin(uObj);
          } catch (e) {}
        }

        speakText(formattedResponse);
      } catch (error) {
        const fallbackPlan = generateSmartPlan(userText);
        botDiv.innerHTML = fallbackPlan;
        botDiv.style.maxWidth = "100%";
        console.error("AI Error, used smart plan generator fallback:", error);
      }

      aiChatBody.scrollTop = aiChatBody.scrollHeight;
    });
  }

  // --- Hybrid Reliable Text-To-Speech (ElevenLabs + Web Speech API Fallback) ---
  async function speakText(text) {
    if (!voiceEnabled) return;

    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    const cleanText = text
      .replace(/<[^>]*>/g, "")
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/#/g, "")
      .trim();

    if (!cleanText) return;

    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: cleanText.substring(0, 400),
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.9,
          },
        }),
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        currentAudio = new Audio(audioUrl);
        if (voiceStatus) voiceStatus.textContent = "🔊 Ovoz ijro etilmoqda...";
        currentAudio.onended = () => {
          URL.revokeObjectURL(audioUrl);
          currentAudio = null;
          if (voiceStatus) voiceStatus.textContent = "";
        };
        await currentAudio.play();
        return;
      }
    } catch (error) {
      console.warn(
        "ElevenLabs backend error, switching to browser Web Speech API:",
        error,
      );
    }

    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(
        cleanText.substring(0, 350),
      );
      utterance.lang = "uz-UZ";
      utterance.rate = 0.95;
      if (voiceStatus) voiceStatus.textContent = "🔊 Ovoz ijro etilmoqda...";
      utterance.onend = () => {
        if (voiceStatus) voiceStatus.textContent = "";
      };
      utterance.onerror = () => {
        if (voiceStatus) voiceStatus.textContent = "";
      };
      window.speechSynthesis.speak(utterance);
    }
  }
});
