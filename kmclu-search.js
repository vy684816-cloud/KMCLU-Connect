(function () {
  function initKmcluSearch() {
    if (document.getElementById("kmcluSearchRoot") || !document.body) return;

    if (!document.getElementById("kmcluSearchStyle")) {
      const style = document.createElement("style");
      style.id = "kmcluSearchStyle";
      style.textContent = `
        #kmcluSearchRoot {
          width: 100%;
          max-width: 560px;
          margin: 8px auto 12px;
          padding: 0 4px;
          box-sizing: border-box;
          font-family: inherit;
        }
        #kmcluSearchRoot * {
          box-sizing: border-box;
        }
        #kmcluSearchRoot .ks-shell {
          position: relative;
          display: flex;
          align-items: center;
          gap: 8px;
          height: 40px;
          padding: 0 10px 0 13px;
          border-radius: 999px;
          background: linear-gradient(135deg, rgba(15, 23, 42, 0.88), rgba(10, 17, 36, 0.76));
          border: 1px solid rgba(251, 191, 36, 0.34);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.08);
          transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.18s ease;
        }
        #kmcluSearchRoot .ks-shell:focus-within {
          border-color: #fbbf24;
          box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.16), 0 6px 20px rgba(251, 191, 36, 0.18);
          transform: translateY(-1px);
        }
        #kmcluSearchRoot .ks-svg-icon {
          width: 15px;
          height: 15px;
          color: #94a3b8;
          flex-shrink: 0;
          transition: color 0.2s ease;
        }
        #kmcluSearchRoot .ks-shell:focus-within .ks-svg-icon {
          color: #fbbf24;
        }
        #kmcluSearchRoot .ks-input {
          flex: 1;
          min-width: 0;
          width: 100%;
          height: 100%;
          margin: 0;
          padding: 0;
          background: transparent;
          border: none;
          outline: none;
          box-shadow: none;
          color: #f8fafc;
          font-size: 13px;
          letter-spacing: 0.1px;
        }
        #kmcluSearchRoot .ks-input::placeholder {
          color: #7c8ea6;
          font-size: 12.5px;
        }
        #kmcluSearchRoot .ks-count {
          display: none;
          font-size: 10.5px;
          font-weight: 600;
          color: #fde68a;
          background: rgba(251, 191, 36, 0.14);
          border: 1px solid rgba(251, 191, 36, 0.28);
          padding: 2px 7px;
          border-radius: 999px;
          white-space: nowrap;
          flex-shrink: 0;
        }
        #kmcluSearchRoot .ks-clear {
          display: none;
          align-items: center;
          justify-content: center;
          width: 22px;
          height: 22px;
          margin: 0;
          padding: 0;
          border-radius: 50%;
          border: none;
          background: rgba(255, 255, 255, 0.1);
          color: #cbd5e1;
          cursor: pointer;
          flex-shrink: 0;
          transition: background 0.18s ease, color 0.18s ease;
        }
        #kmcluSearchRoot .ks-clear:hover {
          background: rgba(239, 68, 68, 0.25);
          color: #ffffff;
        }
        #kmcluSearchRoot .ks-chips {
          display: flex;
          align-items: center;
          gap: 6px;
          overflow-x: auto;
          padding: 8px 2px 2px;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        #kmcluSearchRoot .ks-chips::-webkit-scrollbar {
          display: none;
        }
        #kmcluSearchRoot .ks-chip {
          flex-shrink: 0;
          margin: 0;
          padding: 4px 10px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.05);
          color: #cbd5e1;
          font-size: 11.5px;
          font-weight: 500;
          line-height: 1.3;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        #kmcluSearchRoot .ks-chip:active {
          transform: scale(0.96);
        }
        #kmcluSearchRoot .ks-chip.active {
          background: linear-gradient(135deg, rgba(251, 191, 36, 0.22), rgba(245, 158, 11, 0.12));
          border-color: rgba(251, 191, 36, 0.75);
          color: #fef08a;
          box-shadow: 0 2px 10px rgba(251, 191, 36, 0.18);
        }
        #kmcluSearchRoot .ks-empty {
          display: none;
          margin-top: 8px;
          padding: 10px 12px;
          text-align: center;
          font-size: 12.5px;
          color: #94a3b8;
          background: rgba(15, 23, 42, 0.55);
          border: 1px dashed rgba(255, 255, 255, 0.14);
          border-radius: 12px;
        }
      `;
      (document.head || document.documentElement).appendChild(style);
    }

    const root = document.createElement("div");
    root.id = "kmcluSearchRoot";
    root.innerHTML = `
      <div class="ks-shell">
        <svg class="ks-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7.5"></circle>
          <path d="m20 20-3.8-3.8"></path>
        </svg>
        <input
          type="text"
          id="ksInput"
          class="ks-input"
          placeholder="Search books, notes, timetable, PG, market..."
          autocomplete="off"
        />
        <span id="ksCount" class="ks-count"></span>
        <button type="button" id="ksClear" class="ks-clear" aria-label="Clear search">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
            <path d="M18 6 6 18M6 6l12 12"></path>
          </svg>
        </button>
      </div>
      <div class="ks-chips" id="ksChips">
        <button type="button" class="ks-chip active" data-filter="all">All</button>
        <button type="button" class="ks-chip" data-filter="timetable,schedule,routine,class">Timetable</button>
        <button type="button" class="ks-chip" data-filter="book,note,study,assignment,pyq,material,syllabus,pdf,group,service">Books &amp; Notes</button>
        <button type="button" class="ks-chip" data-filter="notice,announcement,official,circular,community">Notices</button>
        <button type="button" class="ks-chip" data-filter="pg,hostel,room,buy,sell,market,delivery">PG &amp; Market</button>
        <button type="button" class="ks-chip" data-filter="exam,datesheet,result,calculator,calculattor,cgpa,attendance,test,mock,ai,laxey">Exams &amp; Tools</button>
      </div>
      <div id="ksEmpty" class="ks-empty">Koi matching card nahi mila.</div>
    `;

    const header = document.querySelector("header, .header, .top-header, .topbar, .app-header, .page-top");
    if (header && header.parentNode) {
      header.insertAdjacentElement("afterend", root);
    } else {
      const container = document.querySelector(".app-shell, main, .container") || document.body;
      container.prepend(root);
    }

    const input = document.getElementById("ksInput");
    const clearBtn = document.getElementById("ksClear");
    const countBadge = document.getElementById("ksCount");
    const emptyMsg = document.getElementById("ksEmpty");
    const chips = Array.from(root.querySelectorAll(".ks-chip"));
    let activeFilter = "all";

    const EXCLUDE_SELECTOR = [
      "#kmcluSearchRoot",
      "header",
      ".header",
      ".page-top",
      "footer",
      ".footer",
      "nav",
      ".bottom-nav",
      ".nav-bar",
      ".modal",
      ".modal-backdrop",
      ".sheet-backdrop",
      ".pin-backdrop",
      ".viewer-modal",
      "[role='dialog']"
    ].join(", ");

    function escapeRegex(str) {
      return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    function matchesChipTerm(text, term) {
      if (term.length <= 2) {
        return new RegExp("\\b" + escapeRegex(term) + "s?\\b", "i").test(text);
      }
      return text.includes(term);
    }

    function getCards() {
      let nodes = Array.from(document.querySelectorAll("[data-searchable], .searchable"));

      if (!nodes.length) {
        const cardSelector = [
          ".dash-card",
          ".feature-card",
          ".menu-card",
          ".quick-card",
          ".grid-card",
          ".tool-card",
          ".module-card",
          ".hub-card",
          ".action-card",
          ".notice-card",
          ".tile",
          ".card"
        ].join(", ");
        nodes = Array.from(document.querySelectorAll(cardSelector));
      }

      if (!nodes.length) {
        nodes = Array.from(
          document.querySelectorAll(
            "main a[href], section a[href], .app-shell a[href], main [onclick], section [onclick], .app-shell [onclick]"
          )
        );
      }

      nodes = nodes.filter((el) => !el.closest(EXCLUDE_SELECTOR));

      return nodes.filter((el) => !nodes.some((other) => other !== el && el.contains(other)));
    }

    function applySearch() {
      const q = input.value.trim().toLowerCase();
      const words = q ? q.split(/\s+/).filter(Boolean) : [];
      const chipTerms =
        activeFilter === "all" ? [] : activeFilter.split(",").map((t) => t.trim().toLowerCase());
      const isFiltering = Boolean(words.length || chipTerms.length);

      clearBtn.style.display = isFiltering ? "flex" : "none";

      const cards = getCards();
      let visibleCount = 0;

      cards.forEach((card) => {
        if (!card.dataset.ksHidden && getComputedStyle(card).display === "none") {
          return;
        }

        const text = (
          (card.dataset.keywords || "") +
          " " +
          (card.getAttribute("aria-label") || "") +
          " " +
          (card.getAttribute("title") || "") +
          " " +
          (card.getAttribute("href") || "") +
          " " +
          (card.getAttribute("onclick") || "") +
          " " +
          (card.innerText || card.textContent || "")
        ).toLowerCase();

        const matchesText = !words.length || words.every((w) => text.includes(w));
        const matchesChip = !chipTerms.length || chipTerms.some((term) => matchesChipTerm(text, term));

        if (matchesText && matchesChip) {
          if (card.dataset.ksHidden === "1") {
            card.style.display = card.dataset.ksPrevDisplay || "";
            delete card.dataset.ksHidden;
            delete card.dataset.ksPrevDisplay;
          }
          visibleCount++;
        } else {
          if (!card.dataset.ksHidden) {
            card.dataset.ksPrevDisplay = card.style.display || "";
            card.dataset.ksHidden = "1";
          }
          card.style.display = "none";
        }
      });

      if (isFiltering && cards.length > 0) {
        countBadge.textContent = String(visibleCount);
        countBadge.style.display = "inline-block";
      } else {
        countBadge.style.display = "none";
      }

      emptyMsg.style.display =
        isFiltering && cards.length > 0 && visibleCount === 0 ? "block" : "none";
    }

    function resetSearch() {
      input.value = "";
      activeFilter = "all";
      chips.forEach((c) => c.classList.toggle("active", c.dataset.filter === "all"));
      applySearch();
    }

    input.addEventListener("input", () => {
      if (input.value.trim() && activeFilter !== "all") {
        activeFilter = "all";
        chips.forEach((c) => c.classList.toggle("active", c.dataset.filter === "all"));
      }
      applySearch();
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        resetSearch();
        input.blur();
        return;
      }
      if (e.key !== "Enter") return;
      if (!input.value.trim() && activeFilter === "all") return;

      const first = getCards().find(
        (el) => el.dataset.ksHidden !== "1" && getComputedStyle(el).display !== "none"
      );
      if (first) {
        const clickable = first.matches("a, button") ? first : first.querySelector("a, button");
        (clickable || first).click();
      }
    });

    clearBtn.addEventListener("click", () => {
      resetSearch();
      input.focus();
    });

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        if (input.value.trim()) input.value = "";
        activeFilter = chip.dataset.filter;
        chips.forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        applySearch();
      });
    });

    window.addEventListener("kmclu:live-update", () => {
      if (input.value.trim() || activeFilter !== "all") {
        applySearch();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initKmcluSearch);
  } else {
    initKmcluSearch();
  }
})();
