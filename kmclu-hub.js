const ADMIN_PIN = "2026";
const ACTIVE_USER_KEY = "kmclu_current_user";
const WINDOW_SESSION_PREFIX = "KMCLU_SESSION:";

const KMCLU_ACADEMICS = {
  "Engineering & Technology": {
    "B.Tech": [
      "CSE (AI & DS)", "CSE (AI & ML)", "Computer Science & Engineering (Core)",
      "Civil Engineering", "Mechanical Engineering", "Biotechnology", "Automation & Robotics"
    ],
    "M.Tech": ["Computer Science & Engineering", "Mechanical Engineering", "Civil Engineering"],
    "BCA": ["Computer Applications (General)", "AI & Data Science"],
    "MCA": ["Master of Computer Applications"]
  },
  "Commerce & Management": {
    "BBA": ["General Management", "Finance", "Marketing", "Human Resource (HR)"],
    "MBA": ["Finance", "Marketing", "Human Resource (HR)", "International Business"],
    "B.Com (Hons)": ["Accounting & Finance", "General Commerce"],
    "M.Com": ["Commerce"]
  },
  "Science": {
    "B.Sc": ["PCM", "ZBC", "Computer Science", "Biotechnology", "Microbiology"],
    "M.Sc": ["Physics", "Chemistry", "Mathematics", "Biotechnology"]
  },
  "Arts, Humanities & Languages": {
    "B.A": ["English", "Hindi", "Urdu", "Arabic", "Persian", "History", "Political Science", "Economics", "Journalism & Mass Communication"],
    "M.A": ["English", "Hindi", "Urdu", "History", "Journalism & Mass Communication"]
  },
  "Legal Studies": {
    "BA LL.B (Integrated)": ["Law"],
    "LL.B": ["Law"],
    "LL.M": ["Law"]
  },
  "Pharmacy": {
    "B.Pharm": ["Pharmacy"],
    "D.Pharm": ["Pharmacy"]
  },
  "Education": {
    "B.Ed": ["Education"]
  }
};

const SEMESTERS_LIST = [
  "1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester",
  "6th Semester", "7th Semester", "8th Semester", "9th Semester", "10th Semester"
];

function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeJSON(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch (e) {
    return fallback;
  }
}

function normalizeSemester(sem) {
  const s = String(sem || "").trim();
  if (!s || s === "All" || s === "All Sem" || s === "All Semesters") return "All";
  if (s.endsWith(" Sem")) return s.replace(" Sem", " Semester");
  return s;
}

function getKmcluStudent() {
  let user = null;
  try {
    const raw = localStorage.getItem(ACTIVE_USER_KEY) || sessionStorage.getItem(ACTIVE_USER_KEY);
    if (raw) user = JSON.parse(raw);
  } catch (e) {}

  if (!user) {
    try {
      if (window.name && window.name.startsWith(WINDOW_SESSION_PREFIX)) {
        user = JSON.parse(window.name.slice(WINDOW_SESSION_PREFIX.length));
        try { localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(user)); } catch (err) {}
      }
    } catch (e) {}
  }

  const isLegacy = localStorage.getItem("profileCompleted") === "true";
  if (!user && !isLegacy) {
    window.location.replace("login.html");
    return null;
  }

  return {
    id: (user && (user.id || user.username)) || localStorage.getItem("studentMobile") || "local_student",
    username: (user && user.username) || "student",
    name: (user && user.name) || localStorage.getItem("studentName") || "KMCLU Student",
    mobile: (user && user.mobile) || localStorage.getItem("studentMobile") || "",
    dept: (user && user.department) || localStorage.getItem("studentDept") || "All",
    course: (user && user.course) || localStorage.getItem("studentCourse") || "All",
    branch: (user && user.branch) || localStorage.getItem("studentBranch") || "All",
    sem: normalizeSemester((user && user.semester) || localStorage.getItem("studentSem") || "All")
  };
}

// Shared IndexedDB (v4) across all pages on localhost:8080
function openCampusDB(cb) {
  const req = indexedDB.open("KMCLU_DOCS_DB", 4);
  req.onupgradeneeded = function (e) {
    const db = e.target.result;
    ["docs", "notes", "market", "rooms", "studyGroup"].forEach(name => {
      if (!db.objectStoreNames.contains(name)) {
        db.createObjectStore(name, { keyPath: "id" });
      }
    });
  };
  req.onsuccess = function (e) { cb(e.target.result); };
  req.onerror = function () { alert("Storage error aaya. Page refresh karke try karein."); };
}

function openBlobOrLink(blob, link, fileName) {
  if (blob) {
    const url = URL.createObjectURL(blob);
    const w = window.open(url, "_blank");
    if (!w) {
      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      if (fileName) a.download = fileName;
      a.click();
    }
  } else if (link) {
    window.open(link, "_blank", "noopener,noreferrer");
  }
}

// TrebEdit-Safe Image Compressor (accepts Android images even when file.type is empty)
function compressImageToDataURL(file, maxSize, quality) {
  return new Promise((resolve, reject) => {
    if (!file) { reject(new Error("No file selected")); return; }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Photo read error"));
    reader.onload = (ev) => {
      const rawDataUrl = ev.target.result;
      const img = new Image();
      img.onerror = () => reject(new Error("Valid JPG/PNG photo chunein."));
      img.onload = () => {
        try {
          let w = img.width;
          let h = img.height;
          if (w > h && w > maxSize) { h = Math.round((h * maxSize) / w); w = maxSize; }
          else if (h >= w && h > maxSize) { w = Math.round((w * maxSize) / h); h = maxSize; }
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, w);
          canvas.height = Math.max(1, h);
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality || 0.76));
        } catch (err) {
          resolve(rawDataUrl);
        }
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

// TrebEdit-Safe 5-Photo Slot Uploader (NO `multiple` bug — tap each slot to add 1 photo)
window.KMCLU_UPLOADERS = {};
function initFivePhotoUploader(key, containerId, countId, photosArr, labelTitle) {
  function render() {
    const box = document.getElementById(containerId);
    const cnt = document.getElementById(countId);
    if (cnt) cnt.innerText = `Uploaded Photos: ${photosArr.length} / 5 (Har box par tap karke photo jodein)`;
    if (!box) return;

    let html = "";
    for (let i = 0; i < 5; i++) {
      if (photosArr[i]) {
        html += `
          <div class="slot-box filled">
            <img src="${photosArr[i]}" onclick="KMCLU_UPLOADERS['${key}'].view(${i})" alt="Photo ${i + 1}">
            <button type="button" class="slot-del" onclick="KMCLU_UPLOADERS['${key}'].remove(${i})">✕</button>
          </div>`;
      } else {
        html += `
          <label class="slot-box">
            <input type="file" accept="image/*" onchange="KMCLU_UPLOADERS['${key}'].handleFile(event)">
            <span style="font-size:18px;">📷</span>
            <span>+${i + 1}</span>
          </label>`;
      }
    }
    box.innerHTML = html;
  }

  window.KMCLU_UPLOADERS[key] = {
    render,
    async handleFile(e) {
      const files = Array.from((e.target && e.target.files) ? e.target.files : []);
      if (!files.length) return;
      for (const f of files) {
        if (photosArr.length >= 5) break;
        try {
          const dataUrl = await compressImageToDataURL(f, 820, 0.76);
          photosArr.push(dataUrl);
        } catch (err) {
          alert(err.message || "Photo upload nahi ho payi.");
        }
      }
      e.target.value = "";
      render();
    },
    remove(idx) {
      photosArr.splice(idx, 1);
      render();
    },
    view(idx) {
      openPhotoViewer(photosArr, idx, labelTitle || "Selected Photos");
    }
  };

  render();
  return window.KMCLU_UPLOADERS[key];
}

// Academic Cascade Helpers
function initAcademicCascade(deptId, courseId, branchId, semId, onChangeCb) {
  const deptEl = document.getElementById(deptId);
  const courseEl = document.getElementById(courseId);
  const branchEl = document.getElementById(branchId);
  const semEl = document.getElementById(semId);
  if (!deptEl || !courseEl || !branchEl || !semEl) return;

  deptEl.innerHTML = '<option value="All">All Departments</option>';
  Object.keys(KMCLU_ACADEMICS).forEach(d => deptEl.add(new Option(d, d)));

  semEl.innerHTML = '<option value="All">All Semesters</option>';
  SEMESTERS_LIST.forEach(s => semEl.add(new Option(s, s)));

  function fillCourses() {
    const d = deptEl.value;
    courseEl.innerHTML = '<option value="All">All Courses</option>';
    if (d !== "All" && KMCLU_ACADEMICS[d]) {
      Object.keys(KMCLU_ACADEMICS[d]).forEach(c => courseEl.add(new Option(c, c)));
    }
    fillBranches();
  }
  function fillBranches() {
    const d = deptEl.value;
    const c = courseEl.value;
    branchEl.innerHTML = '<option value="All">All Specializations</option>';
    const list = (d !== "All" && c !== "All" && KMCLU_ACADEMICS[d]) ? KMCLU_ACADEMICS[d][c] : null;
    if (list) list.forEach(b => branchEl.add(new Option(b, b)));
  }

  deptEl.addEventListener("change", () => { fillCourses(); if (onChangeCb) onChangeCb(); });
  courseEl.addEventListener("change", () => { fillBranches(); if (onChangeCb) onChangeCb(); });
  branchEl.addEventListener("change", () => { if (onChangeCb) onChangeCb(); });
  semEl.addEventListener("change", () => { if (onChangeCb) onChangeCb(); });
  fillCourses();
}

function setCascadeValues(deptId, courseId, branchId, semId, dept, course, branch, sem) {
  const deptEl = document.getElementById(deptId);
  const courseEl = document.getElementById(courseId);
  const branchEl = document.getElementById(branchId);
  const semEl = document.getElementById(semId);
  if (!deptEl || !courseEl || !branchEl || !semEl) return;

  deptEl.value = (dept && KMCLU_ACADEMICS[dept]) ? dept : "All";
  deptEl.dispatchEvent(new Event("change"));
  if (course && KMCLU_ACADEMICS[deptEl.value] && KMCLU_ACADEMICS[deptEl.value][course]) {
    courseEl.value = course;
    courseEl.dispatchEvent(new Event("change"));
  }
  if (branch && KMCLU_ACADEMICS[deptEl.value] && KMCLU_ACADEMICS[deptEl.value][courseEl.value] &&
      KMCLU_ACADEMICS[deptEl.value][courseEl.value].includes(branch)) {
    branchEl.value = branch;
  }
  const normSem = normalizeSemester(sem);
  semEl.value = SEMESTERS_LIST.includes(normSem) ? normSem : "All";
}

function matchesAcademicFilter(item, deptF, courseF, branchF, semF) {
  const iDept = item.dept || "All";
  const iCourse = item.course || "All";
  const iBranch = item.branch || "All";
  const iSem = normalizeSemester(item.sem || "All");
  return (deptF === "All" || iDept === "All" || iDept === deptF) &&
         (courseF === "All" || iCourse === "All" || iCourse === courseF) &&
         (branchF === "All" || iBranch === "All" || iBranch === branchF) &&
         (semF === "All" || iSem === "All" || iSem === semF);
}

function renderMetaBadges(item) {
  const parts = [];
  if (item.dept && item.dept !== "All") parts.push(`<span class="meta-tag">🏛️ ${esc(item.dept)}</span>`);
  if (item.course && item.course !== "All") parts.push(`<span class="meta-tag">🎓 ${esc(item.course)}</span>`);
  if (item.branch && item.branch !== "All") parts.push(`<span class="meta-tag branch">⚡ ${esc(item.branch)}</span>`);
  if (parts.length === 0) parts.push('<span class="meta-tag">🌐 All Campus</span>');
  return `<div class="meta-badges">${parts.join("")}</div>`;
}

// Auto-injected Fullscreen Zoom Photo Viewer (5-Photo Gallery Support)
let pvImages = [];
let pvIndex = 0;

function ensurePhotoViewerModal() {
  if (document.getElementById("photoViewerModal")) return;
  const div = document.createElement("div");
  div.id = "photoViewerModal";
  div.className = "pv-modal";
  div.innerHTML = `
    <div class="pv-top">
      <div>
        <h4 id="pvTitle" style="color:#ffd54f; font-size:14px;">Photo Preview</h4>
        <small id="pvCounter" style="color:#94a3b8; font-size:11px;">1 / 1 • Tap photo to Zoom</small>
      </div>
      <div style="display:flex; gap:6px;">
        <button type="button" id="pvZoomBtn" class="admin-pill" onclick="togglePhotoZoom()">🔍 Zoom In</button>
        <button type="button" class="back-pill" onclick="closePhotoViewer()">✕ Close</button>
      </div>
    </div>
    <div class="pv-stage">
      <img id="pvImg" src="" alt="Preview" onclick="togglePhotoZoom()">
    </div>
    <div class="pv-controls">
      <button type="button" id="pvPrevBtn" class="back-pill" onclick="stepPhotoViewer(-1)">◀ Prev</button>
      <button type="button" id="pvNextBtn" class="back-pill" onclick="stepPhotoViewer(1)">Next ▶</button>
    </div>
    <div id="pvThumbs" class="pv-thumbs"></div>
  `;
  document.body.appendChild(div);
}

function openPhotoViewer(images, startIndex, title) {
  if (!Array.isArray(images) || images.length === 0) return;
  ensurePhotoViewerModal();
  pvImages = images;
  pvIndex = Math.max(0, Math.min(startIndex || 0, images.length - 1));
  document.getElementById("pvTitle").innerText = title || "Photo Preview";
  document.getElementById("photoViewerModal").style.display = "flex";
  renderPhotoViewer();
}

function renderPhotoViewer() {
  const img = document.getElementById("pvImg");
  img.classList.remove("zoomed");
  img.src = pvImages[pvIndex];
  document.getElementById("pvZoomBtn").innerText = "🔍 Zoom In";
  document.getElementById("pvCounter").innerText = `Photo ${pvIndex + 1} / ${pvImages.length} • Tap photo to Zoom`;

  const showNav = pvImages.length > 1;
  document.getElementById("pvPrevBtn").style.display = showNav ? "inline-block" : "none";
  document.getElementById("pvNextBtn").style.display = showNav ? "inline-block" : "none";
  document.getElementById("pvThumbs").innerHTML = showNav
    ? pvImages.map((src, i) => `<img src="${src}" class="pv-thumb ${i === pvIndex ? 'active' : ''}" onclick="jumpPhotoViewer(${i})" alt="Photo ${i + 1}">`).join("")
    : "";
}

function stepPhotoViewer(dir) {
  if (pvImages.length <= 1) return;
  pvIndex = (pvIndex + dir + pvImages.length) % pvImages.length;
  renderPhotoViewer();
}
function jumpPhotoViewer(i) { pvIndex = i; renderPhotoViewer(); }
function togglePhotoZoom() {
  const img = document.getElementById("pvImg");
  const z = img.classList.toggle("zoomed");
  document.getElementById("pvZoomBtn").innerText = z ? "🔎 Zoom Out" : "🔍 Zoom In";
}
function closePhotoViewer() {
  const m = document.getElementById("photoViewerModal");
  if (m) m.style.display = "none";
}
