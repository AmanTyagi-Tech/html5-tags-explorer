(() => {
  "use strict";

  const HTML_TAGS = window.HTML_TAGS || [];
  const CATEGORIES = [...new Set(HTML_TAGS.map((item) => item.category))];
  const TAG_MAP = new Map(HTML_TAGS.map((item) => [item.tag, item]));
  const DEFAULT_TAG = TAG_MAP.has("details") ? "details" : (HTML_TAGS[0]?.tag || "");
  const THEME_STORAGE_KEY = "html5-explorer-theme";

  const state = {
    activeView: "explorer",
    selectedTagName: DEFAULT_TAG,
    sidebarFilterCat: "All",
    sidebarFilterType: "All",
    dirFilterCat: "All",
    dirFilterType: "All",
    previewDark: false
  };

  // DOM References
  const brandSub = document.getElementById("brandSub");
  const modeExplorerBtn = document.getElementById("modeExplorerBtn");
  const modeDirectoryBtn = document.getElementById("modeDirectoryBtn");
  const explorerView = document.getElementById("explorerView");
  const directoryView = document.getElementById("directoryView");
  const themeToggleBtn = document.getElementById("themeToggleBtn");

  const sidebarSearch = document.getElementById("sidebarSearch");
  const sidebarCategory = document.getElementById("sidebarCategory");
  const sidebarTypeFilter = document.getElementById("sidebarTypeFilter");
  const sidebarCount = document.getElementById("sidebarCount");
  const sidebarList = document.getElementById("sidebarList");

  const detailTag = document.getElementById("detailTag");
  const detailCategory = document.getElementById("detailCategory");
  const detailType = document.getElementById("detailType");
  const detailDesc = document.getElementById("detailDesc");
  const detailAttrs = document.getElementById("detailAttrs");
  const detailNote = document.getElementById("detailNote");
  const detailMdnLink = document.getElementById("detailMdnLink");

  const prevTagBtn = document.getElementById("prevTagBtn");
  const nextTagBtn = document.getElementById("nextTagBtn");
  const copyTagBtn = document.getElementById("copyTagBtn");
  const resetCodeBtn = document.getElementById("resetCodeBtn");
  const copyCodeBtn = document.getElementById("copyCodeBtn");
  const runCodeBtn = document.getElementById("runCodeBtn");
  const previewSurfaceBtn = document.getElementById("previewSurfaceBtn");

  const codeEditor = document.getElementById("codeEditor");
  const previewFrame = document.getElementById("previewFrame");

  const dirSearch = document.getElementById("dirSearch");
  const dirTypeFilter = document.getElementById("dirTypeFilter");
  const dirCount = document.getElementById("dirCount");
  const dirPills = document.getElementById("dirPills");
  const dirGrid = document.getElementById("dirGrid");

  const copyTimers = new WeakMap();

  function debounce(fn, delay) {
    let timer = null;
    function debounced(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        fn(...args);
      }, delay);
    }
    debounced.cancel = () => {
      clearTimeout(timer);
      timer = null;
    };
    return debounced;
  }

  function getMdnUrl(item) {
    if (item.mdnUrl) return item.mdnUrl;
    return `https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/${item.mdnSlug || item.tag}`;
  }

  function getTagByName(name) {
    return TAG_MAP.get(name) || TAG_MAP.get(DEFAULT_TAG) || HTML_TAGS[0];
  }

  function copyText(text, btn) {
    const done = () => {
      if (!btn) return;
      if (!btn.dataset.label) {
        btn.dataset.label = btn.textContent;
      }
      clearTimeout(copyTimers.get(btn));
      btn.textContent = "Copied";
      btn.classList.add("copied");
      const timer = setTimeout(() => {
        btn.textContent = btn.dataset.label;
        btn.classList.remove("copied");
      }, 1300);
      copyTimers.set(btn, timer);
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, onDone) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      onDone();
    } finally {
      document.body.removeChild(ta);
    }
  }

  function filterTags({ query, category, type, includeCode = false }) {
    const q = query.trim().toLowerCase();
    return HTML_TAGS.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (type !== "All" && item.type !== type) return false;
      if (!q) return true;
      return (
        item.tag.toLowerCase().includes(q) ||
        `<${item.tag}>`.includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.attrs.some((attr) => attr.toLowerCase().includes(q)) ||
        (includeCode && item.code.toLowerCase().includes(q))
      );
    });
  }

  function getFilteredSidebarTags() {
    return filterTags({
      query: sidebarSearch.value,
      category: state.sidebarFilterCat,
      type: state.sidebarFilterType,
      includeCode: false
    });
  }

  function setTypeFilterActive(container, selectedType) {
    container.querySelectorAll(".type-filter-btn").forEach((btn) => {
      const isActive = btn.dataset.type === selectedType;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  function populateCategoryControls() {
    const optionsFrag = document.createDocumentFragment();
    const pillsFrag = document.createDocumentFragment();

    ["All", ...CATEGORIES].forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat === "All" ? `All Categories (${HTML_TAGS.length})` : cat;
      optionsFrag.appendChild(opt);

      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "pill-filter" + (cat === "All" ? " active" : "");
      pill.dataset.category = cat;
      pill.setAttribute("aria-pressed", String(cat === "All"));
      pill.textContent = cat;
      pillsFrag.appendChild(pill);
    });

    sidebarCategory.appendChild(optionsFrag);
    dirPills.appendChild(pillsFrag);
  }

  function renderSidebar() {
    const filtered = getFilteredSidebarTags();
    sidebarCount.textContent = `${filtered.length} of ${HTML_TAGS.length} tags`;
    sidebarList.textContent = "";

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "sidebar-empty";
      empty.textContent = "No matching tags found.";
      sidebarList.appendChild(empty);
      return;
    }

    const grouped = new Map();
    filtered.forEach((item) => {
      if (!grouped.has(item.category)) grouped.set(item.category, []);
      grouped.get(item.category).push(item);
    });

    const frag = document.createDocumentFragment();
    grouped.forEach((items, category) => {
      const head = document.createElement("div");
      head.className = "sidebar-group-title";
      head.textContent = category;
      frag.appendChild(head);

      items.forEach((item) => {
        const isActive = item.tag === state.selectedTagName;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tag-item" + (isActive ? " active" : "");
        btn.dataset.tag = item.tag;
        if (isActive) {
          btn.setAttribute("aria-current", "true");
        }

        const code = document.createElement("code");
        code.textContent = `<${item.tag}>`;
        btn.appendChild(code);

        if (item.type !== "Container") {
          const typeHint = document.createElement("span");
          typeHint.className = "mini-type";
          typeHint.textContent = item.type.toLowerCase();
          btn.appendChild(typeHint);
        }

        frag.appendChild(btn);
      });
    });

    sidebarList.appendChild(frag);
  }

  function buildPreviewDoc(snippet) {
    const bg = state.previewDark ? "#141417" : "#ffffff";
    const fg = state.previewDark ? "#f4f4f5" : "#09090b";
    const border = state.previewDark ? "#27272a" : "#e4e4e7";
    const mutedBg = state.previewDark ? "#1e1e22" : "#f4f4f5";
    const linkColor = state.previewDark ? "#60a5fa" : "#2563eb";
    const scheme = state.previewDark ? "dark" : "light";

    return (
      `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><style>` +
      `:root{color-scheme:${scheme};}` +
      `body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;margin:0;padding:16px;background:${bg};color:${fg};line-height:1.55;font-size:14px;}` +
      `a{color:${linkColor};}` +
      `table{border-collapse:collapse;width:100%;}` +
      `th,td{border:1px solid ${border};padding:6px 10px;text-align:left;}` +
      `thead,tfoot{background:${mutedBg};}` +
      `fieldset{border:1px solid ${border};border-radius:6px;padding:12px;}` +
      `code,pre{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:0.88em;}` +
      `pre{background:${mutedBg};padding:10px;border-radius:6px;overflow-x:auto;border:1px solid ${border};}` +
      `input,select,textarea,button{font:inherit;padding:5px 9px;border:1px solid ${border};border-radius:6px;background:${mutedBg};color:${fg};}` +
      `button{cursor:pointer;}` +
      `hr{border:none;border-top:1px solid ${border};margin:14px 0;}` +
      `.sandbox-toast{margin-top:12px;padding:8px 10px;border-radius:6px;border:1px solid ${linkColor};background:rgba(37,99,235,0.1);font-size:0.85rem;}` +
      `</style></head><body>` +
      snippet +
      `<script>` +
      `document.addEventListener("submit",function(e){` +
      `e.preventDefault();` +
      `const data=Array.from(new FormData(e.target).entries()).map(([k,v])=>k+"="+v).join(", ");` +
      `let toast=document.querySelector(".sandbox-toast");` +
      `if(!toast){toast=document.createElement("div");toast.className="sandbox-toast";document.body.appendChild(toast);}` +
      `toast.textContent="Form submit intercepted in sandbox" + (data ? " (" + data + ")" : "");` +
      `});` +
      `</script></body></html>`
    );
  }

  function renderPreview() {
    previewFrame.classList.toggle("dark-surface", state.previewDark);
    previewSurfaceBtn.textContent = state.previewDark ? "Light Preview" : "Dark Preview";
    previewFrame.srcdoc = buildPreviewDoc(codeEditor.value);
  }

  const schedulePreview = debounce(renderPreview, 180);

  function buildTargetHash() {
    if (state.activeView === "directory") {
      return "#view=directory";
    }
    return `#tag=${encodeURIComponent(state.selectedTagName)}`;
  }

  function syncHash() {
    const targetHash = buildTargetHash();
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }

  function parseHash() {
    const raw = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : "";
    const params = new URLSearchParams(raw);
    const viewParam = params.get("view");
    const tagParam = params.get("tag");

    return {
      view: viewParam === "directory" ? "directory" : "explorer",
      tag: tagParam && TAG_MAP.has(tagParam) ? tagParam : null
    };
  }

  function selectTag(tagName, { scrollSidebar = false, updateHash = true } = {}) {
    const item = getTagByName(tagName);
    if (!item) return;

    state.selectedTagName = item.tag;

    detailTag.textContent = `<${item.tag}>`;
    detailCategory.textContent = item.category;
    detailType.textContent = item.type;
    detailType.className = `type-label type-${item.type}`;
    detailDesc.textContent = item.desc;
    detailMdnLink.href = getMdnUrl(item);

    detailAttrs.textContent = "";
    const attrLabel = document.createElement("span");
    attrLabel.className = "attrs-label";
    attrLabel.textContent = "Attributes:";
    detailAttrs.appendChild(attrLabel);

    item.attrs.forEach((attr) => {
      const chip = document.createElement("span");
      chip.className = "attr-chip";
      chip.textContent = attr;
      detailAttrs.appendChild(chip);
    });

    if (item.note) {
      detailNote.textContent = item.note;
      detailNote.classList.remove("hidden");
    } else {
      detailNote.classList.add("hidden");
    }

    schedulePreview.cancel();
    codeEditor.value = item.code;
    renderPreview();

    sidebarList.querySelectorAll(".tag-item").forEach((btn) => {
      const active = btn.dataset.tag === item.tag;
      btn.classList.toggle("active", active);
      if (active) {
        btn.setAttribute("aria-current", "true");
        if (scrollSidebar) {
          btn.scrollIntoView({ block: "nearest" });
        }
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    if (updateHash) {
      syncHash();
    }
  }

  function stepTag(delta) {
    const list = getFilteredSidebarTags();
    if (!list.length) return;
    const idx = list.findIndex((item) => item.tag === state.selectedTagName);
    const nextIdx = idx === -1 ? 0 : (idx + delta + list.length) % list.length;
    selectTag(list[nextIdx].tag, { scrollSidebar: true, updateHash: true });
  }

  function renderDirectory() {
    const filtered = filterTags({
      query: dirSearch.value,
      category: state.dirFilterCat,
      type: state.dirFilterType,
      includeCode: true
    });

    dirCount.textContent = `${filtered.length} of ${HTML_TAGS.length}`;
    dirGrid.textContent = "";

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No HTML elements match the active filters.";
      dirGrid.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.forEach((item) => {
      const card = document.createElement("article");
      card.className = "dir-card";
      card.dataset.tag = item.tag;

      const head = document.createElement("div");
      head.className = "dir-card-head";

      const tagEl = document.createElement("span");
      tagEl.className = "dir-card-tag";
      tagEl.textContent = `<${item.tag}>`;

      const meta = document.createElement("span");
      meta.className = "dir-card-meta";
      meta.textContent = `${item.category} · ${item.type}`;

      head.append(tagEl, meta);

      const desc = document.createElement("p");
      desc.className = "dir-card-desc";
      desc.textContent = item.desc;

      const code = document.createElement("pre");
      code.className = "dir-card-code";
      code.textContent = item.code;

      const actions = document.createElement("div");
      actions.className = "dir-card-actions";

      const leftBtns = document.createElement("div");
      leftBtns.className = "dir-card-btn-group";

      const sandboxBtn = document.createElement("button");
      sandboxBtn.type = "button";
      sandboxBtn.className = "btn btn-soft btn-sm";
      sandboxBtn.dataset.action = "sandbox";
      sandboxBtn.textContent = "Open in Sandbox";

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn-sm";
      copyBtn.dataset.action = "copy";
      copyBtn.textContent = "Copy";

      leftBtns.append(sandboxBtn, copyBtn);

      const mdnLink = document.createElement("a");
      mdnLink.className = "btn btn-sm";
      mdnLink.href = getMdnUrl(item);
      mdnLink.target = "_blank";
      mdnLink.rel = "noopener noreferrer";
      mdnLink.textContent = "MDN ↗";

      actions.append(leftBtns, mdnLink);
      card.append(head, desc, code, actions);
      frag.appendChild(card);
    });

    dirGrid.appendChild(frag);
  }

  function setView(mode, { updateHash = true } = {}) {
    state.activeView = mode === "directory" ? "directory" : "explorer";
    const isExplorer = state.activeView === "explorer";

    explorerView.classList.toggle("hidden", !isExplorer);
    directoryView.classList.toggle("hidden", isExplorer);
    modeExplorerBtn.classList.toggle("active", isExplorer);
    modeDirectoryBtn.classList.toggle("active", !isExplorer);
    modeExplorerBtn.setAttribute("aria-selected", String(isExplorer));
    modeDirectoryBtn.setAttribute("aria-selected", String(!isExplorer));

    if (!isExplorer) {
      renderDirectory();
    }
    if (updateHash) {
      syncHash();
    }
  }

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch {}
    return null;
  }

  function getSystemTheme() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  }

  function applyTheme(theme, { persist = true } = {}) {
    document.documentElement.setAttribute("data-theme", theme);
    themeToggleBtn.textContent = theme === "dark" ? "Theme: Dark" : "Theme: Light";
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch {}
    }
  }

  // Event Listeners (including delegation for list, grid, and filter controls)
  modeExplorerBtn.addEventListener("click", () => setView("explorer"));
  modeDirectoryBtn.addEventListener("click", () => setView("directory"));

  const debouncedSidebarSearch = debounce(renderSidebar, 120);
  const debouncedDirSearch = debounce(renderDirectory, 120);

  sidebarSearch.addEventListener("input", debouncedSidebarSearch);
  dirSearch.addEventListener("input", debouncedDirSearch);

  sidebarCategory.addEventListener("change", () => {
    state.sidebarFilterCat = sidebarCategory.value;
    renderSidebar();
  });

  sidebarTypeFilter.addEventListener("click", (e) => {
    const btn = e.target.closest(".type-filter-btn[data-type]");
    if (!btn) return;
    state.sidebarFilterType = btn.dataset.type;
    setTypeFilterActive(sidebarTypeFilter, state.sidebarFilterType);
    renderSidebar();
  });

  dirTypeFilter.addEventListener("click", (e) => {
    const btn = e.target.closest(".type-filter-btn[data-type]");
    if (!btn) return;
    state.dirFilterType = btn.dataset.type;
    setTypeFilterActive(dirTypeFilter, state.dirFilterType);
    renderDirectory();
  });

  dirPills.addEventListener("click", (e) => {
    const pill = e.target.closest(".pill-filter[data-category]");
    if (!pill) return;
    state.dirFilterCat = pill.dataset.category;
    dirPills.querySelectorAll(".pill-filter").forEach((el) => {
      const active = el === pill;
      el.classList.toggle("active", active);
      el.setAttribute("aria-pressed", String(active));
    });
    renderDirectory();
  });

  sidebarList.addEventListener("click", (e) => {
    const btn = e.target.closest(".tag-item[data-tag]");
    if (!btn) return;
    selectTag(btn.dataset.tag, { scrollSidebar: false, updateHash: true });
  });

  dirGrid.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;
    const card = actionBtn.closest(".dir-card[data-tag]");
    if (!card) return;

    const tagName = card.dataset.tag;
    const action = actionBtn.dataset.action;

    if (action === "sandbox") {
      setView("explorer", { updateHash: false });
      selectTag(tagName, { scrollSidebar: true, updateHash: true });
    } else if (action === "copy") {
      const item = getTagByName(tagName);
      if (item) copyText(item.code, actionBtn);
    }
  });

  prevTagBtn.addEventListener("click", () => stepTag(-1));
  nextTagBtn.addEventListener("click", () => stepTag(1));

  copyTagBtn.addEventListener("click", () => copyText(`<${state.selectedTagName}>`, copyTagBtn));
  copyCodeBtn.addEventListener("click", () => copyText(codeEditor.value, copyCodeBtn));
  resetCodeBtn.addEventListener("click", () => {
    schedulePreview.cancel();
    codeEditor.value = getTagByName(state.selectedTagName).code;
    renderPreview();
  });
  runCodeBtn.addEventListener("click", () => {
    schedulePreview.cancel();
    renderPreview();
  });

  codeEditor.addEventListener("input", schedulePreview);
  codeEditor.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = codeEditor.selectionStart;
      const end = codeEditor.selectionEnd;
      codeEditor.value = codeEditor.value.slice(0, start) + "  " + codeEditor.value.slice(end);
      codeEditor.selectionStart = codeEditor.selectionEnd = start + 2;
      schedulePreview();
    }
  });

  previewSurfaceBtn.addEventListener("click", () => {
    state.previewDark = !state.previewDark;
    renderPreview();
  });

  themeToggleBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(current === "dark" ? "light" : "dark", { persist: true });
  });

  if (window.matchMedia) {
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onSchemeChange = (e) => {
      if (!getSavedTheme()) {
        applyTheme(e.matches ? "light" : "dark", { persist: false });
      }
    };
    if (media.addEventListener) {
      media.addEventListener("change", onSchemeChange);
    }
  }

  window.addEventListener("hashchange", () => {
    const parsed = parseHash();
    if (parsed.tag && parsed.tag !== state.selectedTagName) {
      selectTag(parsed.tag, { scrollSidebar: true, updateHash: false });
    }
    if (parsed.view !== state.activeView) {
      setView(parsed.view, { updateHash: false });
    }
  });

  // Global Keyboard Shortcuts
  document.addEventListener("keydown", (e) => {
    const activeEl = document.activeElement;
    const tag = activeEl?.tagName;
    const inField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

    if (e.key === "/" && !inField) {
      e.preventDefault();
      const target = state.activeView === "explorer" ? sidebarSearch : dirSearch;
      target.focus();
      target.select();
      return;
    }

    if (e.key === "Escape") {
      if (activeEl === sidebarSearch && sidebarSearch.value) {
        debouncedSidebarSearch.cancel();
        sidebarSearch.value = "";
        renderSidebar();
      } else if (activeEl === dirSearch && dirSearch.value) {
        debouncedDirSearch.cancel();
        dirSearch.value = "";
        renderDirectory();
      } else if (inField && tag !== "TEXTAREA") {
        activeEl.blur();
      }
      return;
    }

    if (state.activeView === "explorer" && tag !== "TEXTAREA" && tag !== "SELECT") {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        stepTag(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        stepTag(-1);
      }
    }
  });

  // Initialize
  brandSub.textContent = `${HTML_TAGS.length} elements \u00b7 ${CATEGORIES.length} categories`;
  populateCategoryControls();

  const initialTheme = getSavedTheme() || getSystemTheme();
  applyTheme(initialTheme, { persist: false });
  state.previewDark = initialTheme === "dark";

  const initialRoute = parseHash();
  state.selectedTagName = initialRoute.tag || DEFAULT_TAG;
  state.activeView = initialRoute.view;

  renderSidebar();
  selectTag(state.selectedTagName, {
    scrollSidebar: true,
    updateHash: Boolean(window.location.hash)
  });
  setView(state.activeView, { updateHash: false });
})();
