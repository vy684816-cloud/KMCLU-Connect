// KMCLU Hub — Universal Live Engine (Firebase + Super Admin + Professor + App Ready)
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore, doc, onSnapshot } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

if (!window.__KMCLU_LIVE_LOADED__) {
  window.__KMCLU_LIVE_LOADED__ = true;

  const firebaseConfig = {
    apiKey: "AIzaSyAF_siGwkyvZw5ki4cgGq91r-lITbKl8Yg",
    authDomain: "kmclu-hub.firebaseapp.com",
    projectId: "kmclu-hub",
    storageBucket: "kmclu-hub.firebasestorage.app",
    messagingSenderId: "525429515647",
    appId: "1:525429515647:web:6e1e6d0860d57bfdcf264a",
    measurementId: "G-DC9VYS1BXG"
  };

  const SUPER_ADMIN_UID = "WCqNFExRf3aKiNb8YW4Y13FanMs1";
  const pageName = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();

  // Purane Firebase app se clash rokne ke liye safe init
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

  // PWA / App meta tags auto-add (agar page mein na hon)
  if (!document.querySelector('meta[name="theme-color"]')) {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = "#0b1633";
    document.head.appendChild(meta);
  }
  if (!document.querySelector('link[rel="manifest"]')) {
    const link = document.createElement("link");
    link.rel = "manifest";
    link.href = "./manifest.json";
    document.head.appendChild(link);
  }

  // Isolated CSS (aapke existing CSS ko bilkul touch nahi karega)
  const style = document.createElement("style");
  style.textContent = `
    #kmclu-live-banner {
      display: none;
      width: 100%;
      padding: 9px 14px;
      text-align: center;
      font-family: 'Segoe UI', system-ui, Arial, sans-serif;
      font-size: 13px;
      font-weight: 600;
      box-sizing: border-box;
      position: relative;
      z-index: 9990;
    }
    #kmclu-live-banner.info { background: #1d4ed8; color: #eff6ff; }
    #kmclu-live-banner.urgent { background: #dc2626; color: #fef2f2; }

    #kmclu-role-dock {
      display: none;
      position: fixed;
      right: 12px;
      bottom: 14px;
      z-index: 9995;
      gap: 8px;
      align-items: center;
      font-family: 'Segoe UI', system-ui, Arial, sans-serif;
    }
    .kmclu-dock-btn {
      text-decoration: none;
      padding: 8px 13px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      color: #ffffff;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.42);
      border: 1px solid rgba(255, 255, 255, 0.25);
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .kmclu-dock-admin { background: linear-gradient(90deg, #8b5cf6, #6366f1); }
    .kmclu-dock-prof { background: linear-gradient(90deg, #059669, #10b981); }

    #kmclu-maint-lock {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: rgba(4, 11, 26, 0.96);
      color: #ffffff;
      font-family: 'Segoe UI', system-ui, Arial, sans-serif;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 20px;
    }
    #kmclu-maint-lock.show { display: flex; }
    #kmclu-maint-card {
      max-width: 340px;
      background: #0d2149;
      border: 1px solid #ffca28;
      border-radius: 16px;
      padding: 22px;
    }
    #kmclu-maint-card h2 { color: #ffca28; font-size: 19px; margin: 8px 0; }
    #kmclu-maint-card p { color: #cbd5e1; font-size: 13.5px; line-height: 1.5; margin: 0; }
  `;
  document.head.appendChild(style);

  // Live UI Elements inject (tabhi dikhenge jab zaroorat ho)
  const bannerEl = document.createElement("div");
  bannerEl.id = "kmclu-live-banner";
  if (document.body.firstChild) {
    document.body.insertBefore(bannerEl, document.body.firstChild);
  } else {
    document.body.appendChild(bannerEl);
  }

  const dockEl = document.createElement("div");
  dockEl.id = "kmclu-role-dock";
  document.body.appendChild(dockEl);

  const maintEl = document.createElement("div");
  maintEl.id = "kmclu-maint-lock";
  maintEl.innerHTML = `
    <div id="kmclu-maint-card">
      <div style="font-size:36px;">🛠️</div>
      <h2>Portal Under Maintenance</h2>
      <p id="kmclu-maint-msg">Portal update ho raha hai. Kripya thodi der baad try karein.</p>
    </div>
  `;
  document.body.appendChild(maintEl);

  // Global state (kisi bhi page ka script ise padh sakta hai)
  const state = {
    ready: false,
    user: null,
    profile: null,
    role: "guest",
    isSuperAdmin: false,
    isProfessor: false,
    settings: {
      professorPostingEnabled: true,
      signupsEnabled: true,
      maintenanceMode: false,
      maintenanceMessage: "Portal update ho raha hai. Kripya thodi der baad try karein.",
      bannerEnabled: false,
      bannerText: "",
      bannerType: "info"
    },
    auth,
    db
  };
  window.KMCLU_LIVE = state;

  function emitState() {
    window.dispatchEvent(new CustomEvent("kmclu:live-update", { detail: state }));
  }

  function renderLiveUI() {
    // 1. Live Banner (admin.html chhod kar har page par)
    if (pageName !== "admin.html" && state.settings.bannerEnabled && state.settings.bannerText) {
      bannerEl.textContent = (state.settings.bannerType === "urgent" ? "🚨 " : "📣 ") + state.settings.bannerText;
      bannerEl.className = state.settings.bannerType === "urgent" ? "urgent" : "info";
      bannerEl.style.display = "block";
    } else {
      bannerEl.style.display = "none";
    }

    // 2. Maintenance Lock (Super Admin, admin.html aur login.html hamesha khule rahenge)
    const bypassMaint = state.isSuperAdmin || pageName === "admin.html" || pageName === "login.html";
    if (state.settings.maintenanceMode === true && !bypassMaint) {
      const msgEl = document.getElementById("kmclu-maint-msg");
      if (msgEl) msgEl.textContent = state.settings.maintenanceMessage || "Portal update ho raha hai.";
      maintEl.classList.add("show");
    } else {
      maintEl.classList.remove("show");
    }

    // 3. Super Admin & Professor Floating Access Buttons (Students ko kuch extra nahi dikhega)
    let btns = "";
    if (state.isSuperAdmin && pageName !== "admin.html") {
      btns += `<a href="admin.html" class="kmclu-dock-btn kmclu-dock-admin">👑 Admin</a>`;
    }
    const canPostNotice = state.isSuperAdmin || (state.isProfessor && state.settings.professorPostingEnabled !== false);
    if (canPostNotice && pageName !== "notices.html" && pageName !== "admin.html") {
      btns += `<a href="notices.html" class="kmclu-dock-btn kmclu-dock-prof">📢 Post Notice</a>`;
    }
    if (btns) {
      dockEl.innerHTML = btns;
      dockEl.style.display = "flex";
    } else {
      dockEl.style.display = "none";
    }

    // 4. Signups Lock (agar page par signupBtn ho)
    const signupBtn = document.getElementById("signupBtn");
    if (signupBtn && !state.isSuperAdmin && state.settings.signupsEnabled === false) {
      signupBtn.style.opacity = "0.6";
    }
  }

  function saveLocalSession(profile) {
    try {
      const data = JSON.stringify(profile);
      localStorage.setItem("kmclu_current_user", data);
      localStorage.setItem("currentUser", data);
      localStorage.setItem("kmcluUser", data);
      localStorage.setItem("profileCompleted", "true");
      localStorage.removeItem("guestMode");
    } catch (e) {}
  }

  function clearLocalSession() {
    try {
      localStorage.removeItem("kmclu_current_user");
      localStorage.removeItem("currentUser");
      localStorage.removeItem("kmcluUser");
      localStorage.removeItem("profileCompleted");
    } catch (e) {}
  }

  // Live Portal Settings Sync
  onSnapshot(doc(db, "settings", "portal"), (snap) => {
    if (snap.exists()) {
      state.settings = { ...state.settings, ...snap.data() };
    }
    renderLiveUI();
    emitState();
  }, () => {});

  // Live Auth, Role & Block Check
  let unsubUser = null;
  onAuthStateChanged(auth, (user) => {
    if (unsubUser) { unsubUser(); unsubUser = null; }
    state.user = user;
    state.ready = true;

    if (!user) {
      state.profile = null;
      state.role = "guest";
      state.isSuperAdmin = false;
      state.isProfessor = false;
      renderLiveUI();
      emitState();
      return;
    }

    if (user.uid === SUPER_ADMIN_UID) {
      state.isSuperAdmin = true;
      state.isProfessor = false;
      state.role = "super_admin";
      state.profile = { uid: user.uid, email: user.email, name: user.displayName || "Super Admin", role: "super_admin", status: "active" };
      saveLocalSession(state.profile);
      renderLiveUI();
      emitState();
      return;
    }

    unsubUser = onSnapshot(doc(db, "users", user.uid), async (snap) => {
      const data = snap.exists() ? snap.data() : {};
      if (data.status === "blocked") {
        await signOut(auth);
        clearLocalSession();
        alert("🚫 Aapka account Super Admin dwara block kar diya gaya hai.");
        if (pageName !== "login.html") window.location.href = "login.html";
        return;
      }

      const role = data.role || "student";
      state.isSuperAdmin = false;
      state.isProfessor = role === "professor";
      state.role = role;
      state.profile = { uid: user.uid, email: user.email, name: data.name || user.displayName || "Student", ...data, role, status: data.status || "active" };
      saveLocalSession(state.profile);
      renderLiveUI();
      emitState();
    }, () => {
      state.isSuperAdmin = false;
      state.isProfessor = false;
      state.role = "student";
      renderLiveUI();
      emitState();
    });
  });

  // Service Worker auto-register (jab app ke liye sw.js add hoga tab apne aap chal jayega)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
}
