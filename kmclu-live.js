// KMCLU Hub — Universal Live Engine (Firebase + Roles + Help/Report Modal + App Ready)
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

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

  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

  // PWA / App meta tags auto-add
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

  // Isolated CSS (aapke existing CSS ko bilkul nahi chhedta)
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
      bottom: 72px;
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
      cursor: pointer;
    }
    .kmclu-dock-admin { background: linear-gradient(90deg, #8b5cf6, #6366f1); }
    .kmclu-dock-prof { background: linear-gradient(90deg, #059669, #10b981); }

    /* Help & Report Popup Modal (Sirf Dashboard button dabane par khulega) */
    #kmclu-report-modal {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 99998;
      background: rgba(4, 11, 26, 0.86);
      align-items: center;
      justify-content: center;
      padding: 16px;
      font-family: 'Segoe UI', system-ui, Arial, sans-serif;
    }
    #kmclu-report-modal.open { display: flex; }
    #kmclu-report-card {
      width: 100%;
      max-width: 400px;
      max-height: 88vh;
      overflow-y: auto;
      background: #0d1f44;
      border: 1px solid rgba(96, 165, 250, 0.45);
      border-radius: 18px;
      padding: 18px;
      color: #f8fafc;
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.6);
    }
    .kmclu-rep-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .kmclu-rep-head h3 { font-size: 16px; color: #ffca28; margin: 0; }
    .kmclu-rep-close {
      background: rgba(255,255,255,0.12);
      border: none;
      color: #ffffff;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      font-size: 18px;
      cursor: pointer;
    }
    #kmclu-report-card label {
      display: block;
      font-size: 12px;
      color: #cbd5e1;
      margin-bottom: 4px;
      font-weight: 600;
    }
    #kmclu-report-card select,
    #kmclu-report-card input,
    #kmclu-report-card textarea {
      width: 100%;
      box-sizing: border-box;
      padding: 9px 11px;
      border-radius: 10px;
      border: 1px solid #334155;
      background: rgba(0,0,0,0.38);
      color: #ffffff;
      font-size: 13px;
      margin-bottom: 10px;
      outline: none;
      font-family: inherit;
    }
    #kmclu-rep-submit {
      width: 100%;
      padding: 11px;
      border: none;
      border-radius: 11px;
      background: linear-gradient(90deg, #ffca28, #f97316);
      color: #071330;
      font-size: 14px;
      font-weight: 800;
      cursor: pointer;
    }
    #kmclu-rep-msg {
      font-size: 12px;
      margin-top: 8px;
      min-height: 16px;
      text-align: center;
    }
    .kmclu-my-reps {
      margin-top: 14px;
      border-top: 1px solid rgba(255,255,255,0.14);
      padding-top: 10px;
    }
    .kmclu-my-rep-item {
      background: rgba(255,255,255,0.06);
      border-radius: 10px;
      padding: 8px 10px;
      margin-bottom: 7px;
      font-size: 12px;
    }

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

  // Inject Live Elements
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

  const reportModal = document.createElement("div");
  reportModal.id = "kmclu-report-modal";
  reportModal.innerHTML = `
    <div id="kmclu-report-card">
      <div class="kmclu-rep-head">
        <h3>🚩 Help, Feedback &amp; Report</h3>
        <button type="button" class="kmclu-rep-close" id="kmclu-rep-close">&times;</button>
      </div>
      <div id="kmclu-rep-login-note" style="display:none; text-align:center; padding:12px 6px;">
        <p style="font-size:13px; color:#cbd5e1; margin-bottom:12px; line-height:1.5;">
          Report bhejne aur Admin ka reply dekhne ke liye pehle apne KMCLU account se Login karein.
        </p>
        <a href="login.html" style="display:inline-block; padding:10px 18px; border-radius:10px; background:#ffca28; color:#040b1a; font-weight:800; text-decoration:none; font-size:13px;">👤 Login / Sign Up</a>
      </div>
      <form id="kmclu-rep-form">
        <label for="kmclu-rep-cat">Category</label>
        <select id="kmclu-rep-cat">
          <option value="App Bug / Error">🐞 App Bug / Technical Error</option>
          <option value="Wrong Notice / Update">📢 Galat Notice / Schedule</option>
          <option value="Fake Book / PG Listing">📚 Fake Book ya PG Listing</option>
          <option value="Spam / Misbehavior">🚫 Spam ya Misbehavior</option>
          <option value="Suggestion / Help">💡 Suggestion / Help</option>
        </select>
        <label for="kmclu-rep-title">Short Title</label>
        <input type="text" id="kmclu-rep-title" maxlength="100" placeholder="Jaise: Notice PDF open nahi ho raha" required>
        <label for="kmclu-rep-text">Poori Details</label>
        <textarea id="kmclu-rep-text" rows="4" maxlength="900" placeholder="Problem ya sujhav detail mein likhein..." required></textarea>
        <button type="submit" id="kmclu-rep-submit">Send to Admin &rarr;</button>
        <div id="kmclu-rep-msg"></div>
      </form>
      <div id="kmclu-my-reps-wrap" class="kmclu-my-reps" style="display:none;">
        <div style="font-size:12px; font-weight:700; color:#93c5fd; margin-bottom:7px;">📋 Meri Pichhli Reports</div>
        <div id="kmclu-my-reps-list"></div>
      </div>
    </div>
  `;
  document.body.appendChild(reportModal);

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

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function emitState() {
    window.dispatchEvent(new CustomEvent("kmclu:live-update", { detail: state }));
  }

  // Dashboard button se yahi function call hoga
  function openStudentReport() {
    const loggedIn = Boolean(state.user);
    document.getElementById("kmclu-rep-login-note").style.display = loggedIn ? "none" : "block";
    document.getElementById("kmclu-rep-form").style.display = loggedIn ? "block" : "none";
    document.getElementById("kmclu-rep-msg").textContent = "";
    reportModal.classList.add("open");
  }
  window.openStudentReport = openStudentReport;

  document.getElementById("kmclu-rep-close").addEventListener("click", () => reportModal.classList.remove("open"));
  reportModal.addEventListener("click", (e) => {
    if (e.target === reportModal) reportModal.classList.remove("open");
  });

  // Report submit to Firestore
  document.getElementById("kmclu-rep-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!state.user) return;

    const btn = document.getElementById("kmclu-rep-submit");
    const msgEl = document.getElementById("kmclu-rep-msg");
    const category = document.getElementById("kmclu-rep-cat").value;
    const title = document.getElementById("kmclu-rep-title").value.trim();
    const message = document.getElementById("kmclu-rep-text").value.trim();

    if (message.length < 4) {
      msgEl.style.color = "#fca5a5";
      msgEl.textContent = "Thoda aur detail likhein.";
      return;
    }

    btn.disabled = true;
    btn.textContent = "Sending...";
    msgEl.textContent = "";

    try {
      await addDoc(collection(db, "reports"), {
        uid: state.user.uid,
        userName: (state.profile && state.profile.name) || state.user.displayName || "Student",
        userEmail: state.user.email || "",
        category,
        title,
        message,
        page: pageName,
        status: "pending",
        adminReply: "",
        createdAt: serverTimestamp()
      });
      document.getElementById("kmclu-rep-title").value = "";
      document.getElementById("kmclu-rep-text").value = "";
      msgEl.style.color = "#86efac";
      msgEl.textContent = "✅ Report Admin ko bhej di gayi hai!";
    } catch (err) {
      msgEl.style.color = "#fca5a5";
      msgEl.textContent = "Send nahi ho payi: " + err.message;
    } finally {
      btn.disabled = false;
      btn.textContent = "Send to Admin →";
    }
  });

  function renderLiveUI() {
    if (pageName !== "admin.html" && state.settings.bannerEnabled && state.settings.bannerText) {
      bannerEl.textContent = (state.settings.bannerType === "urgent" ? "🚨 " : "📣 ") + state.settings.bannerText;
      bannerEl.className = state.settings.bannerType === "urgent" ? "urgent" : "info";
      bannerEl.style.display = "block";
    } else {
      bannerEl.style.display = "none";
    }

    const bypassMaint = state.isSuperAdmin || pageName === "admin.html" || pageName === "login.html";
    if (state.settings.maintenanceMode === true && !bypassMaint) {
      const msgEl = document.getElementById("kmclu-maint-msg");
      if (msgEl) msgEl.textContent = state.settings.maintenanceMessage || "Portal update ho raha hai.";
      maintEl.classList.add("show");
    } else {
      maintEl.classList.remove("show");
    }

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

  onSnapshot(doc(db, "settings", "portal"), (snap) => {
    if (snap.exists()) state.settings = { ...state.settings, ...snap.data() };
    renderLiveUI();
    emitState();
  }, () => {});

  let unsubUser = null;
  let unsubMyReports = null;

  onAuthStateChanged(auth, (user) => {
    if (unsubUser) { unsubUser(); unsubUser = null; }
    if (unsubMyReports) { unsubMyReports(); unsubMyReports = null; }

    state.user = user;
    state.ready = true;

    if (!user) {
      state.profile = null;
      state.role = "guest";
      state.isSuperAdmin = false;
      state.isProfessor = false;
      document.getElementById("kmclu-my-reps-wrap").style.display = "none";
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

    // Student ki khud ki reports aur admin reply live dikhana
    const qMyReps = query(collection(db, "reports"), where("uid", "==", user.uid));
    unsubMyReports = onSnapshot(qMyReps, (snap) => {
      const wrap = document.getElementById("kmclu-my-reps-wrap");
      const list = document.getElementById("kmclu-my-reps-list");
      const items = snap.docs
        .map((d) => d.data())
        .sort((a, b) => ((b.createdAt && b.createdAt.toMillis) ? b.createdAt.toMillis() : 0) - ((a.createdAt && a.createdAt.toMillis) ? a.createdAt.toMillis() : 0))
        .slice(0, 5);

      if (items.length === 0) {
        wrap.style.display = "none";
        return;
      }
      wrap.style.display = "block";
      list.innerHTML = items.map((r) => {
        const res = r.status === "resolved";
        const badge = res
          ? `<span style="color:#86efac; font-weight:700;">✅ Resolved</span>`
          : `<span style="color:#fdba74; font-weight:700;">⏳ Pending</span>`;
        const replyHtml = r.adminReply
          ? `<div style="margin-top:4px; color:#93c5fd;">👑 Admin: ${esc(r.adminReply)}</div>`
          : "";
        return `
          <div class="kmclu-my-rep-item">
            <div style="display:flex; justify-content:space-between; gap:6px;">
              <strong>${esc(r.title)}</strong>
              ${badge}
            </div>
            ${replyHtml}
          </div>
        `;
      }).join("");
    }, () => {});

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

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
}
