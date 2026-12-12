/* Hushtype Toolbar Scripts Guide — Interactive Application */
(() => {
  const DATA = window.HT_SCRIPTS_DATA;
  if (!DATA) return;

  const ICONS = {
    copy: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    check: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
    download: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><polyline points="7 10 12 15 17 10"/><path d="M5 20h14"/></svg>`,
    sliders: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="10" cy="18" r="2"/></svg>`,
    chevronDown: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`,
    chevronUp: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="4.2" y1="4.2" x2="6.3" y2="6.3"/><line x1="17.7" y1="17.7" x2="19.8" y2="19.8"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><line x1="4.2" y1="19.8" x2="6.3" y2="17.7"/><line x1="17.7" y1="6.3" x2="19.8" y2="4.2"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>`,
    close: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3.4 8.6-7 10-3.6-1.4-7-5-7-10V6l7-3Z"/></svg>`,
    ext: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 5h5v5"/><line x1="10" y1="14" x2="19" y2="5"/><path d="M19 14v5H5V5h5"/></svg>`
  };

  const VALID_PROVIDERS = new Set([
    "openai", "gemini", "xai", "meta", "openrouter", "deepseek", "elevenlabs"
  ]);

  const FORBIDDEN_GLOBALS = new Set([
    "fetch", "XMLHttpRequest", "WebSocket", "EventSource",
    "Worker", "SharedWorker", "SharedArrayBuffer", "Atomics",
    "WebAssembly", "FileReader", "File", "Blob",
    "navigator", "window", "document",
    "localStorage", "sessionStorage", "indexedDB",
    "importScripts", "require", "process", "eval", "Function"
  ]);

  const TEXT_READ_TOKENS = new Set(DATA.PERMISSION_META.textRead.tokens);
  const TEXT_WRITE_TOKENS = new Set(DATA.PERMISSION_META.textWrite.tokens);
  const CLIPBOARD_TOKENS = new Set(DATA.PERMISSION_META.clipboard.tokens);
  const PHRASES_TOKENS = new Set(DATA.PERMISSION_META.phrases.tokens);
  const STORAGE_TOKENS = new Set(DATA.PERMISSION_META.storage.tokens);

  const ALL_SCRIPTS = [...DATA.PRESETS, ...DATA.RECIPES];

  const state = {
    lang: resolveInitialLang(),
    theme: document.documentElement.getAttribute("data-theme") || "light",
    recipeFilter: "all",
    expandedCards: new Set(),
    errorsExpanded: false,
    activeSection: "quickstart",
    lastVisitedSection: readStorage("ht_scripts_last_section") || null,
    inspector: {
      selectedKey: "script:markdown-link",
      name: "",
      summary: "",
      kind: "local",
      aiModel: "",
      aiPrompt: "",
      source: "",
      outputTab: "js"
    },
    searchSelectedIndex: 0,
    searchMatches: []
  };

  // Initialize inspector with first recipe (Markdown Link)
  loadScriptIntoInspectorState(DATA.RECIPES[0], state.lang);

  function readStorage(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function writeStorage(key, val) {
    try { localStorage.setItem(key, val); } catch (_) {}
  }

  function resolveInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("lang");
    if (q === "en" || q === "zh") return q;
    const saved = readStorage("ht_scripts_lang");
    if (saved === "en" || saved === "zh") return saved;
    const navLang = (navigator.language || "en").toLowerCase();
    return navLang.startsWith("zh") ? "zh" : "en";
  }

  function loadScriptIntoInspectorState(item, lang) {
    state.inspector.name = typeof item.name === "string" ? item.name : item.name[lang];
    state.inspector.summary = typeof item.summary === "string" ? item.summary : item.summary[lang];
    state.inspector.kind = item.kind;
    state.inspector.aiModel = item.aiModel || "";
    state.inspector.aiPrompt = item.aiPrompt || "";
    state.inspector.source = item.source;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function utf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(str).length;
    }
    return unescape(encodeURIComponent(str)).length;
  }

  // Faithful port of ToolbarScript.normalizeName & normalizeSummary
  function normalizeName(raw) {
    const first = String(raw || "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l.length > 0) || "";
    const chars = Array.from(first);
    return chars.length > 60 ? chars.slice(0, 60).join("").trim() : first;
  }

  function containsHan(str) {
    return /[\u3400-\u9FFF\uF900-\uFAFF]/.test(str);
  }

  function normalizeSummary(raw) {
    const first = String(raw || "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l.length > 0) || "";
    let cleaned = first.replace(/。/g, "");
    while (cleaned.endsWith(".")) {
      cleaned = cleaned.slice(0, -1).trimEnd();
    }
    if (!cleaned) return "";
    const limit = containsHan(cleaned) ? 24 : 58;
    const chars = Array.from(cleaned);
    if (chars.length > limit) {
      cleaned = chars.slice(0, limit).join("").trimEnd();
      while (cleaned.endsWith(".")) cleaned = cleaned.slice(0, -1);
    }
    return cleaned;
  }

  // Faithful JS port of ToolbarScriptPermissionsDetector.extractCodeTokens + detect
  function extractCodeTokens(source) {
    const chars = Array.from(source || "");
    const count = chars.length;
    let i = 0;
    const tokens = [];
    const templateDepths = [];

    const isStart = (c) => /^[A-Za-z_$]$/.test(c) || /[\u00C0-\u024F\u3400-\u9FFF]/.test(c);
    const isPart = (c) => isStart(c) || /^[0-9]$/.test(c);

    function scanTemplate() {
      while (i < count) {
        const c = chars[i];
        if (c === "\\") { i += 2; continue; }
        if (c === "`") { i += 1; return; }
        if (c === "$" && i + 1 < count && chars[i + 1] === "{") {
          i += 2;
          templateDepths.push(0);
          return;
        }
        i += 1;
      }
    }

    while (i < count) {
      const c = chars[i];
      if (c === "/" && i + 1 < count && chars[i + 1] === "/") {
        i += 2;
        while (i < count && chars[i] !== "\n" && chars[i] !== "\r") i += 1;
        continue;
      }
      if (c === "/" && i + 1 < count && chars[i + 1] === "*") {
        i += 2;
        while (i + 1 < count && !(chars[i] === "*" && chars[i + 1] === "/")) i += 1;
        i += 2;
        continue;
      }
      if (c === "\"" || c === "'") {
        const q = c;
        i += 1;
        while (i < count) {
          if (chars[i] === "\\") { i += 2; continue; }
          if (chars[i] === q) { i += 1; break; }
          i += 1;
        }
        continue;
      }
      if (c === "`") {
        i += 1;
        scanTemplate();
        continue;
      }
      if (c === "{" && templateDepths.length > 0) {
        templateDepths[templateDepths.length - 1] += 1;
        i += 1;
        continue;
      }
      if (c === "}" && templateDepths.length > 0) {
        const depth = templateDepths[templateDepths.length - 1];
        if (depth === 0) {
          templateDepths.pop();
          i += 1;
          scanTemplate();
          continue;
        }
        templateDepths[templateDepths.length - 1] = depth - 1;
        i += 1;
        continue;
      }
      if (c === ".") {
        tokens.push(".");
        i += 1;
        continue;
      }
      if (isStart(c)) {
        let start = i;
        i += 1;
        while (i < count && isPart(chars[i])) i += 1;
        tokens.push(chars.slice(start, i).join(""));
        continue;
      }
      i += 1;
    }
    return tokens;
  }

  function analyzeSource(source, declaredKind) {
    const tokens = extractCodeTokens(source);
    const perms = new Set();
    const forbidden = new Set();

    for (let idx = 0; idx < tokens.length; idx++) {
      const tok = tokens[idx];
      const prev = idx > 0 ? tokens[idx - 1] : null;
      if (prev !== ".") {
        if (TEXT_READ_TOKENS.has(tok)) perms.add("textRead");
        if (TEXT_WRITE_TOKENS.has(tok)) perms.add("textWrite");
        if (CLIPBOARD_TOKENS.has(tok)) perms.add("clipboard");
        if (PHRASES_TOKENS.has(tok)) perms.add("phrases");
        if (STORAGE_TOKENS.has(tok)) perms.add("storage");
        if (tok === "ai" && idx + 2 < tokens.length && tokens[idx + 1] === "." && tokens[idx + 2] === "run") {
          perms.add("ai");
        }
        if (FORBIDDEN_GLOBALS.has(tok)) {
          forbidden.add(tok);
        }
      }
    }
    if (declaredKind === "ai") perms.add("ai");
    const order = ["textRead", "textWrite", "clipboard", "phrases", "storage", "ai"];
    return {
      permissions: order.filter((k) => perms.has(k)),
      forbidden: Array.from(forbidden),
      effectiveKind: perms.has("ai") ? "ai" : "local"
    };
  }

  function buildJsWithHeaders({ name, summary, kind, aiModel, aiPrompt, source }) {
    const normName = normalizeName(name) || "Untitled Script";
    const normSummary = normalizeSummary(summary);
    const analysis = analyzeSource(source, kind);
    const lines = [`// @name ${normName}`];
    if (normSummary) lines.push(`// @summary ${normSummary}`);
    lines.push(`// @kind ${analysis.effectiveKind}`);
    if (analysis.effectiveKind === "ai" && aiModel && aiModel.trim()) {
      lines.push(`// @model ${aiModel.trim()}`);
    }
    if (analysis.effectiveKind === "ai" && aiPrompt && aiPrompt.trim()) {
      for (const pl of aiPrompt.trim().split(/\r?\n/)) {
        if (pl.trim()) lines.push(`// @prompt ${pl.trim()}`);
      }
    }
    const cleanSource = String(source || "").replace(/^(\s*\/\/\s*@(?:name|summary|description|kind|prompt|model)\b.*\r?\n)+/i, "").trim();
    return `${lines.join("\n")}\n\n${cleanSource}\n`;
  }

  // Matches ToolbarScriptPackage + OptimizationModel Codable schema verbatim
  function parseModelObject(raw) {
    const trimmed = String(raw || "").trim();
    if (!trimmed) return null;
    const slash = trimmed.indexOf("/");
    if (slash <= 0 || slash === trimmed.length - 1) return null;
    const provider = trimmed.slice(0, slash).toLowerCase();
    const id = trimmed.slice(slash + 1).trim();
    if (!id) return null;
    if (VALID_PROVIDERS.has(provider) || provider.startsWith("custom:")) {
      return { id, provider };
    }
    return null;
  }

  function buildPackageObject({ name, summary, kind, aiModel, aiPrompt, source }) {
    const analysis = analyzeSource(source, kind);
    const cleanSource = String(source || "").replace(/^(\s*\/\/\s*@(?:name|summary|description|kind|prompt|model)\b.*\r?\n)+/i, "").trim();
    const pkg = {};
    const parsedModel = analysis.effectiveKind === "ai" ? parseModelObject(aiModel) : null;
    if (parsedModel) {
      pkg.aiModel = parsedModel;
    }
    pkg.aiPrompt = analysis.effectiveKind === "ai" ? String(aiPrompt || "").slice(0, 4000) : "";
    pkg.kind = analysis.effectiveKind;
    pkg.name = normalizeName(name) || "Untitled Script";
    pkg.source = cleanSource;
    pkg.summary = normalizeSummary(summary);
    return pkg;
  }

  function buildPackageJson(meta) {
    return JSON.stringify(buildPackageObject(meta), null, 2) + "\n";
  }

  function slugify(name, fallback = "hushtype-script") {
    const s = String(name || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return s || fallback;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(DATA.UI[state.lang].toastDownloaded(filename));
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2200);
  }

  function renderCodeLines(source, spotlightLines = []) {
    const set = new Set(spotlightLines || []);
    const lines = String(source || "").split("\n");
    return lines
      .map((line, i) => {
        const num = i + 1;
        const hl = set.has(num);
        return `<div class="code-line${hl ? " is-spotlight" : ""}"><span class="code-gutter" aria-hidden="true">${num}</span><span class="code-text">${esc(line || " ")}</span></div>`;
      })
      .join("");
  }

  function renderScriptCard(item, idx, totalCount, isPrimaryFirst, allowSplitWide = true) {
    const t = DATA.UI[state.lang];
    const name = item.name[state.lang];
    const summary = item.summary[state.lang];
    const analysis = analyzeSource(item.source, item.kind);
    const isExpanded = state.expandedCards.has(item.id);
    const metaForExport = {
      name,
      summary,
      kind: item.kind,
      aiModel: item.aiModel || "",
      aiPrompt: item.aiPrompt || "",
      source: item.source
    };
    const pkgJson = buildPackageJson(metaForExport);
    const permHtml = analysis.permissions.length
      ? analysis.permissions
          .map((pid) => {
            const pm = DATA.PERMISSION_META[pid];
            return `<span class="perm-item"><span class="perm-dot${pm.tone === "ai" ? " perm-dot--ai" : ""}" aria-hidden="true"></span>${esc(pm[state.lang])}</span>`;
          })
          .join("")
      : `<span class="perm-item">${esc(t.noPermsShort)}</span>`;

    const isWide = allowSplitWide && totalCount % 2 === 1 && idx === totalCount - 1;
    const collapsedToggleLabel = item.isCondensedPreview
      ? t.expandFullSource(item.fullLineCount)
      : t.expandDetails;
    const displaySource = item.previewSource || item.source;
    const displaySpotlights = item.previewSpotlightLines || item.spotlightLines;
    const actionButtonsHtml = `
      <div class="btn-group">
        <button type="button" class="btn btn-primary${isPrimaryFirst ? " btn-copy-primary" : ""}" data-action="copy-script" data-id="${esc(item.id)}">${ICONS.copy}<span>${esc(t.copyBtn)}</span></button>
        <button type="button" class="btn" data-action="dl-js" data-id="${esc(item.id)}">${ICONS.download}<span>${esc(t.dlJsBtn)}</span></button>
        <button type="button" class="btn" data-action="dl-pkg" data-id="${esc(item.id)}">${ICONS.download}<span>${esc(t.dlPkgBtn)}</span></button>
        <button type="button" class="btn" data-action="inspect-script" data-id="${esc(item.id)}">${ICONS.sliders}<span>${esc(t.inspectBtn)}</span></button>
      </div>
    `;
    const toggleBtnHtml = `
      <button type="button" class="btn btn-ghost" data-action="toggle-details" data-id="${esc(item.id)}" aria-expanded="${isExpanded ? "true" : "false"}" aria-controls="details-${esc(item.id)}">
        <span>${esc(isExpanded ? t.collapseDetails : collapsedToggleLabel)}</span>
        ${isExpanded ? ICONS.chevronUp : ICONS.chevronDown}
      </button>
    `;
    const detailsDrawerHtml = `
      <div class="card-details${isExpanded ? " is-open" : ""}" id="details-${esc(item.id)}">
        ${item.isCondensedPreview ? `
        <div class="detail-block">
          <p class="detail-label">${esc(t.fullSourceLabel(item.fullLineCount))}</p>
          <pre class="detail-pre">${esc(item.source)}</pre>
        </div>` : ""}
        <div class="detail-block">
          <p class="detail-label">${esc(t.whenToUseLabel)}</p>
          <p class="detail-text">${esc(item.whenToUse[state.lang])}</p>
        </div>
        ${item.aiPrompt ? `
        <div class="detail-block">
          <p class="detail-label">${esc(t.defaultPromptLabel)}</p>
          <pre class="detail-pre">${esc(item.aiPrompt)}</pre>
        </div>` : ""}
        <div class="detail-block">
          <p class="detail-label">${esc(t.pkgPreviewLabel)}</p>
          <pre class="detail-pre">${esc(pkgJson.trim())}</pre>
        </div>
      </div>
    `;

    if (isWide) {
      return `
        <article class="index-card is-wide" id="script-${esc(item.id)}" data-script-id="${esc(item.id)}">
          <div class="card-head">
            <div>
              <div class="card-title-row">
                <h3>${esc(name)}</h3>
                <span class="kind-badge kind-badge--${item.kind}">${item.kind === "ai" ? "AI" : "Local"}</span>
                ${item.preset ? `<span class="kind-badge kind-badge--preset">${esc(t.presetBadge)}</span>` : ""}
              </div>
              <p class="card-summary">${esc(summary)}</p>
            </div>
          </div>
          <div class="card-body-split">
            <div class="code-block" role="region" aria-label="${esc(name)} source code">${renderCodeLines(displaySource, displaySpotlights)}</div>
            <div class="card-side-rail">
              <div class="card-side-meta">
                <div>
                  <p class="card-side-label">${esc(t.whenToUseLabel)}</p>
                  <p class="card-side-desc">${esc(item.whenToUse[state.lang])}</p>
                </div>
                <div>
                  <p class="card-side-label">${esc(t.inspPermsTitle)}</p>
                  <div class="card-side-perms">${permHtml}</div>
                </div>
              </div>
              <div class="card-side-actions">
                ${actionButtonsHtml}
                ${toggleBtnHtml}
              </div>
            </div>
          </div>
          ${detailsDrawerHtml}
        </article>
      `;
    }

    return `
      <article class="index-card" id="script-${esc(item.id)}" data-script-id="${esc(item.id)}">
        <div class="card-head">
          <div>
            <div class="card-title-row">
              <h3>${esc(name)}</h3>
              <span class="kind-badge kind-badge--${item.kind}">${item.kind === "ai" ? "AI" : "Local"}</span>
              ${item.preset ? `<span class="kind-badge kind-badge--preset">${esc(t.presetBadge)}</span>` : ""}
            </div>
            <p class="card-summary">${esc(summary)}</p>
          </div>
        </div>
        <div class="perm-strip" aria-label="Permissions">${permHtml}</div>
        <div class="code-block" role="region" aria-label="${esc(name)} source code">${renderCodeLines(displaySource, displaySpotlights)}</div>
        ${detailsDrawerHtml}
        <div class="card-foot">
          ${actionButtonsHtml}
          ${toggleBtnHtml}
        </div>
      </article>
    `;
  }

  function renderRail() {
    const t = DATA.UI[state.lang];
    const rail = document.getElementById("nav-rail");
    const plane1 = [
      { id: "quickstart", label: t.nav.quickstart },
      { id: "presets", label: t.nav.presets },
      { id: "recipes", label: t.nav.recipes },
      { id: "inspector", label: t.nav.inspector }
    ];
    const plane2 = [
      { id: "api-context", label: t.nav.apiContext },
      { id: "api-actions", label: t.nav.apiActions },
      { id: "api-storage-ai", label: t.nav.apiStorageAi },
      { id: "sandbox", label: t.nav.sandbox },
      { id: "import-sync", label: t.nav.importSync }
    ];
    const linkHtml = (item) => {
      const isAct = state.activeSection === item.id;
      const isLast = !isAct && state.lastVisitedSection === item.id;
      return `<a class="rail-link${isAct ? " is-active" : ""}" href="#${item.id}" data-nav-target="${item.id}"><span>${esc(item.label)}</span>${isLast ? `<span class="place-badge">${esc(t.lastPlace)}</span>` : ""}</a>`;
    };

    rail.innerHTML = `
      <div class="rail-close-row">
        <span>${esc(t.menuLabel)}</span>
        <button type="button" class="btn" id="drawer-close-btn" aria-label="${esc(t.closeLabel)}">${ICONS.close}</button>
      </div>
      <div class="rail-plane">
        <div class="rail-plane-head"><span>${esc(t.plane1Label)}</span><span class="rail-plane-tag">${esc(t.plane1Tag)}</span></div>
        ${plane1.map(linkHtml).join("")}
      </div>
      <div class="rail-plane rail-plane--ref">
        <div class="rail-plane-head"><span>${esc(t.plane2Label)}</span><span class="rail-plane-tag">${esc(t.plane2Tag)}</span></div>
        ${plane2.map(linkHtml).join("")}
      </div>
      <div class="rail-footer">
        <a href="../">${esc(t.footerSupport)} ${ICONS.ext}</a>
        <a href="../privacy/">${esc(t.footerPrivacy)} ${ICONS.ext}</a>
        <a href="../rime-frost/">${esc(t.footerRime)} ${ICONS.ext}</a>
      </div>
    `;

    const closeBtn = document.getElementById("drawer-close-btn");
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    rail.querySelectorAll("a[data-nav-target]").forEach((a) => {
      a.addEventListener("click", () => {
        const target = a.getAttribute("data-nav-target");
        setActiveSection(target, true);
        closeDrawer();
      });
    });
  }

  function renderMain() {
    const t = DATA.UI[state.lang];
    const main = document.getElementById("main-content");

    const filteredRecipes = DATA.RECIPES.filter((r) =>
      state.recipeFilter === "all" ? true : r.kind === state.recipeFilter
    );

    const aiExample = [
      "if (hasSelection) {",
      "  const result = await ai.run({",
      "    prompt: ai.prompt,",
      "    input: selectedText,",
      "    model: ai.model",
      "  });",
      "  if (result) replaceSelection(result);",
      "}"
    ].join("\n");

    const bundleExample = JSON.stringify({
      aiModel: { id: "gpt-6-luna", provider: "openai" },
      aiPrompt: "Tighten the text while preserving tone and language. Return only the edited text.",
      kind: "ai",
      name: "Concise Rewrite",
      source: "if (hasSelection) {\n  replaceSelection(await ai.run({ prompt: ai.prompt, input: selectedText, model: ai.model }));\n}",
      summary: "Tighten selected text without changing tone"
    }, null, 2);

    const loadOptionsHtml = [
      ...DATA.PRESETS.map((p) => {
        const key = `script:${p.id}`;
        return `<option value="${esc(key)}"${state.inspector.selectedKey === key ? " selected" : ""}>${esc(t.presetBadge)} · ${esc(p.name[state.lang])}</option>`;
      }),
      ...DATA.RECIPES.map((r) => {
        const key = `script:${r.id}`;
        return `<option value="${esc(key)}"${state.inspector.selectedKey === key ? " selected" : ""}>${esc(r.name[state.lang])}</option>`;
      }),
      `<option value="tpl:local"${state.inspector.selectedKey === "tpl:local" ? " selected" : ""}>${esc(t.inspBlankLocal)}</option>`,
      `<option value="tpl:ai"${state.inspector.selectedKey === "tpl:ai" ? " selected" : ""}>${esc(t.inspBlankAi)}</option>`
    ].join("");

    main.innerHTML = `
      <div class="plane-foreground">
        <div class="plane-inner">
          <section id="quickstart" class="doc-hero">
            <div class="doc-hero-top">
              <div>
                <h1>${esc(t.heroTitle)}</h1>
                <p class="doc-lead">${esc(t.heroLead)}</p>
              </div>
              <div class="hero-actions">
                <a class="btn btn-primary hero-btn hero-action-primary" href="#presets">${esc(t.heroActionRecipes)}</a>
                <a class="btn hero-btn" href="#inspector">${ICONS.sliders}<span>${esc(t.heroActionInspector)}</span></a>
              </div>
            </div>
            <div class="spec-pills">
              ${t.heroSpecs.map((s) => `<span class="spec-pill">${ICONS.shield}<span>${esc(s)}</span></span>`).join("")}
            </div>
          </section>

          <section class="onboarding-ledger" aria-labelledby="steps-heading">
            <h2 id="steps-heading">${esc(t.stepsHeading)}</h2>
            <div class="step-ledger-grid">
              ${t.steps.map((st) => `
                <div class="step-col">
                  <div class="step-head">
                    <span class="step-num">${esc(st.num)}</span>
                    <h3>${esc(st.title)}</h3>
                  </div>
                  <p>${esc(st.body)}</p>
                </div>
              `).join("")}
            </div>
          </section>

          <section id="presets" class="doc-section">
            <div class="section-header">
              <div>
                <h2>${esc(t.presetsHeading)}</h2>
                <p class="section-sub">${esc(t.presetsSub)}</p>
              </div>
            </div>
            <div class="card-grid card-grid--presets">
              ${DATA.PRESETS.map((p, idx) => renderScriptCard(p, idx, DATA.PRESETS.length, idx === 0, false)).join("")}
            </div>
          </section>

          <section id="recipes" class="doc-section">
            <div class="section-header">
              <div>
                <h2>${esc(t.recipesHeading)}</h2>
                <p class="section-sub">${esc(t.recipesSub)}</p>
              </div>
              <div class="filter-bar" role="group" aria-label="Filter recipes">
                <button type="button" class="filter-btn" data-filter="all" aria-pressed="${state.recipeFilter === "all"}">${esc(t.filterAll)} <span class="tabular">(${DATA.RECIPES.length})</span></button>
                <button type="button" class="filter-btn" data-filter="local" aria-pressed="${state.recipeFilter === "local"}">${esc(t.filterLocal)} <span class="tabular">(${DATA.RECIPES.filter((r) => r.kind === "local").length})</span></button>
                <button type="button" class="filter-btn" data-filter="ai" aria-pressed="${state.recipeFilter === "ai"}">${esc(t.filterAi)} <span class="tabular">(${DATA.RECIPES.filter((r) => r.kind === "ai").length})</span></button>
              </div>
            </div>
            <div class="card-grid">
              ${filteredRecipes.map((r, idx) => renderScriptCard(r, idx, filteredRecipes.length, false)).join("")}
            </div>
          </section>

          <section id="inspector" class="doc-section">
            <div class="section-header">
              <div>
                <h2>${esc(t.inspectorHeading)}</h2>
                <p class="section-sub">${esc(t.inspectorSub)}</p>
              </div>
            </div>
            <div class="inspector-shell">
              <div class="inspector-toolbar">
                <div class="inspector-load-group">
                  <label class="inspector-load-label" for="insp-loader">${esc(t.inspLoadLabel)}</label>
                  <select class="select-input" id="insp-loader">${loadOptionsHtml}</select>
                </div>
                <span class="byte-meter" id="insp-byte-meter">0 / 65,536 B</span>
              </div>
              <div class="inspector-grid">
                <div class="inspector-pane">
                  <div class="field-row">
                    <div class="field">
                      <label for="insp-name"><span>${esc(t.inspName)}</span><span class="field-count" id="insp-name-count"></span></label>
                      <input type="text" class="text-input" id="insp-name" value="${esc(state.inspector.name)}">
                    </div>
                    <div class="field">
                      <label for="insp-kind">${esc(t.inspKind)}</label>
                      <select class="select-input" id="insp-kind">
                        <option value="local"${state.inspector.kind === "local" ? " selected" : ""}>Local</option>
                        <option value="ai"${state.inspector.kind === "ai" ? " selected" : ""}>AI</option>
                      </select>
                    </div>
                  </div>
                  <div class="field">
                    <label for="insp-summary"><span>${esc(t.inspSummary)}</span><span class="field-count" id="insp-summary-count"></span></label>
                    <input type="text" class="text-input" id="insp-summary" value="${esc(state.inspector.summary)}">
                  </div>
                  <div class="field" id="insp-ai-model-wrap">
                    <label for="insp-model">${esc(t.inspModel)}</label>
                    <input type="text" class="text-input mono" id="insp-model" placeholder="openai/gpt-6-luna" value="${esc(state.inspector.aiModel)}">
                  </div>
                  <div class="field" id="insp-ai-prompt-wrap">
                    <label for="insp-prompt">${esc(t.inspPrompt)}</label>
                    <textarea class="text-input" id="insp-prompt" rows="2">${esc(state.inspector.aiPrompt)}</textarea>
                  </div>
                  <div class="field">
                    <label for="insp-source">${esc(t.inspSource)}</label>
                    <textarea class="code-textarea" id="insp-source" spellcheck="false">${esc(state.inspector.source)}</textarea>
                  </div>
                  <div class="snippet-bar">
                    <span>${esc(t.inspQuickTokens)}</span>
                    <button type="button" class="chip-btn" data-insert-snip="if (hasSelection) replaceSelection(autoSpace(selectedText));">autoSpace</button>
                    <button type="button" class="chip-btn" data-insert-snip="if (hasSelection) replaceSelection(opencc(selectedText, &quot;s2t&quot;));">opencc</button>
                    <button type="button" class="chip-btn" data-insert-snip="const clip = (clipboard || &quot;&quot;).trim();">clipboard</button>
                    <button type="button" class="chip-btn" data-insert-snip="storage.set(&quot;key&quot;, &quot;value&quot;);">storage</button>
                    <button type="button" class="chip-btn" data-insert-snip="const out = await ai.run({ prompt: ai.prompt, input: selectedText });">ai.run</button>
                  </div>
                </div>
                <div class="inspector-pane inspector-pane--output">
                  <div>
                    <p class="insp-section-title">${esc(t.inspPermsTitle)}</p>
                    <div class="perm-result-list" id="insp-perms-list"></div>
                  </div>
                  <div id="insp-forbidden-wrap" hidden></div>
                  <div class="norm-preview" id="insp-norm-preview"></div>
                  <div class="output-tabs" role="tablist">
                    <button type="button" class="tab-btn" role="tab" data-out-tab="js" aria-selected="${state.inspector.outputTab === "js"}">${esc(t.inspTabJs)}</button>
                    <button type="button" class="tab-btn" role="tab" data-out-tab="pkg" aria-selected="${state.inspector.outputTab === "pkg"}">${esc(t.inspTabPkg)}</button>
                  </div>
                  <pre class="inspector-output-pre" id="insp-output-pre"></pre>
                  <p class="inspector-note">${esc(t.inspModelNote)}</p>
                  <div class="btn-group">
                    <button type="button" class="btn btn-primary" id="insp-copy-btn">${ICONS.copy}<span>${esc(t.copyBtn)}</span></button>
                    <button type="button" class="btn" id="insp-dl-js-btn">${ICONS.download}<span>${esc(t.dlJsBtn)}</span></button>
                    <button type="button" class="btn" id="insp-dl-pkg-btn">${ICONS.download}<span>${esc(t.dlPkgBtn)}</span></button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <div class="plane-reference">
        <div class="plane-inner">
          <div class="ref-banner">
            <h2>${esc(t.refPlaneHeading)}</h2>
            <p>${esc(t.refPlaneSub)}</p>
          </div>

          <section id="api-context" class="doc-section">
            <div class="section-header">
              <div>
                <h2>${esc(t.apiContextHeading)}</h2>
                <p class="section-sub">${esc(t.apiContextSub)}</p>
              </div>
            </div>
            <div class="table-wrap">
              <table class="ref-table">
                <thead>
                  <tr>
                    <th>${esc(t.colVar)}</th>
                    <th>${esc(t.colType)}</th>
                    <th>${esc(t.colPerm)}</th>
                    <th>${esc(t.colDesc)}</th>
                  </tr>
                </thead>
                <tbody>
                  ${DATA.CONTEXT_VARS.map((v) => `
                    <tr id="var-${esc(v.name.replace(/\./g, "-"))}">
                      <td><code class="sym-code">${esc(v.name)}</code></td>
                      <td><code class="type-code">${esc(v.type)}</code></td>
                      <td class="col-perm-cell">${v.perm ? `<span class="perm-item"><span class="perm-dot" aria-hidden="true"></span>${esc(DATA.PERMISSION_META[v.perm][state.lang])}</span>` : `<span style="color:var(--ink-muted)">${esc(t.permNone)}</span>`}</td>
                      <td>${esc(v[state.lang])}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </section>

          <section id="api-actions" class="doc-section">
            <div class="section-header">
              <div>
                <h2>${esc(t.apiActionsHeading)}</h2>
              </div>
            </div>
            <div class="callout-strip">${esc(t.apiActionsNote)}</div>

            <h3 class="sub-heading">${esc(t.actionsSubHeading)}</h3>
            <div class="table-wrap">
              <table class="ref-table">
                <thead>
                  <tr><th>API</th><th>${esc(t.colPerm)}</th><th>${esc(t.colDesc)}</th></tr>
                </thead>
                <tbody>
                  ${DATA.HOST_ACTIONS.map((a) => `
                    <tr id="act-${esc(a.sig.split("(")[0])}">
                      <td><code class="sym-code">${esc(a.sig)}</code></td>
                      <td class="col-perm-cell"><span class="perm-item"><span class="perm-dot" aria-hidden="true"></span>${esc(DATA.PERMISSION_META[a.perm][state.lang])}</span></td>
                      <td>${esc(a[state.lang])}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>

            <h3 class="sub-heading">${esc(t.helpersSubHeading)}</h3>
            <div class="table-wrap">
              <table class="ref-table">
                <thead>
                  <tr><th>API</th><th>${esc(t.colDesc)}</th></tr>
                </thead>
                <tbody>
                  ${DATA.OFFLINE_HELPERS.map((h) => `
                    <tr id="helper-${esc(h.sig.split("(")[0])}">
                      <td><code class="sym-code">${esc(h.sig)}</code></td>
                      <td>${esc(h[state.lang])}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </section>

          <section id="api-storage-ai" class="doc-section">
            <div class="section-header">
              <div>
                <h2>${esc(t.apiStorageAiHeading)}</h2>
              </div>
            </div>

            <h3 class="sub-heading">${esc(t.storageSubHeading)}</h3>
            <div class="callout-strip">${esc(t.storageNote)}</div>
            <div class="table-wrap">
              <table class="ref-table">
                <thead><tr><th>API</th><th>${esc(t.colDesc)}</th></tr></thead>
                <tbody>
                  ${DATA.STORAGE_METHODS.map((m) => `
                    <tr id="storage-${esc(m.sig.split("(")[0].replace(/\./g, "-"))}">
                      <td><code class="sym-code">${esc(m.sig)}</code></td>
                      <td>${esc(m[state.lang])}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>

            <h3 class="sub-heading" id="ai-run-ref">${esc(t.aiSubHeading)}</h3>
            <ul class="ai-bullets">
              ${t.aiBullets.map((b) => `<li>${esc(b)}</li>`).join("")}
            </ul>
            <div class="index-card">
              <div class="code-block">${renderCodeLines(aiExample, [2, 3, 4, 5, 6])}</div>
            </div>
          </section>

          <section id="sandbox" class="doc-section">
            <div class="section-header">
              <div>
                <h2>${esc(t.sandboxHeading)}</h2>
              </div>
            </div>
            <div class="ruled-pair">
              ${t.sandboxPillars.map((p) => `
                <div class="ruled-cell">
                  <h3>${esc(p.title)}</h3>
                  <p>${esc(p.body)}</p>
                </div>
              `).join("")}
            </div>

            <h3 class="sub-heading">${esc(t.quotasSubHeading)}</h3>
            <div class="table-wrap">
              <table class="ref-table">
                <thead><tr><th>${esc(t.colMetric)}</th><th>${esc(t.colLimit)}</th><th>${esc(t.colDetail)}</th></tr></thead>
                <tbody>
                  ${DATA.QUOTAS.map((q, qi) => `
                    <tr id="quota-${qi}">
                      <td><strong>${esc(q.metric[state.lang])}</strong></td>
                      <td><span class="quota-val">${esc(q.value)}</span></td>
                      <td>${esc(q.detail[state.lang])}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>

            <h3 class="sub-heading" id="stripped-globals">${esc(t.strippedSubHeading)}</h3>
            <div class="token-cloud">
              ${DATA.STRIPPED_GLOBALS.map((g) => `<code class="token-tag">${esc(g)}</code>`).join("")}
            </div>

            <h3 class="sub-heading" id="permission-map">${esc(t.permMapSubHeading)}</h3>
            <div class="table-wrap">
              <table class="ref-table">
                <thead><tr><th>${esc(t.colPermName)}</th><th>${esc(t.colPermTokens)}</th><th>${esc(t.colDesc)}</th></tr></thead>
                <tbody>
                  ${Object.values(DATA.PERMISSION_META).map((pm) => `
                    <tr>
                      <td><span class="perm-item"><span class="perm-dot${pm.tone === "ai" ? " perm-dot--ai" : ""}" aria-hidden="true"></span><strong>${esc(pm[state.lang])}</strong></span></td>
                      <td>${pm.tokens.map((tk) => `<code class="inline-code">${esc(tk)}</code>`).join(" ")}</td>
                      <td>${esc(state.lang === "zh" ? pm.noteZh : pm.noteEn)}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>

            <div class="section-header" style="margin-top:26px;margin-bottom:10px;">
              <h3 class="sub-heading" style="margin:0;" id="error-codes">${esc(t.errorsSubHeading)}</h3>
              <button type="button" class="btn" id="toggle-errors-btn" aria-expanded="${state.errorsExpanded ? "true" : "false"}">
                <span>${esc(state.errorsExpanded ? t.errorsToggleHide : t.errorsToggleShow)}</span>
                ${state.errorsExpanded ? ICONS.chevronUp : ICONS.chevronDown}
              </button>
            </div>
            <div class="table-wrap" id="error-codes-wrap"${state.errorsExpanded ? "" : " hidden"}>
              <table class="ref-table">
                <thead><tr><th>logCode</th><th>${esc(t.colDesc)}</th></tr></thead>
                <tbody>
                  ${DATA.ERROR_CODES.map((ec) => `
                    <tr id="err-${esc(ec.code)}">
                      <td><code class="sym-code">${esc(ec.code)}</code></td>
                      <td>${esc(ec[state.lang])}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </section>

          <section id="import-sync" class="doc-section">
            <div class="section-header">
              <div>
                <h2>${esc(t.importSyncHeading)}</h2>
              </div>
            </div>

            <h3 class="sub-heading">${esc(t.headersSubHeading)}</h3>
            <div class="table-wrap">
              <table class="ref-table">
                <thead><tr><th>Tag</th><th>${esc(t.colDesc)}</th></tr></thead>
                <tbody>
                  ${DATA.HEADER_TAGS.map((ht) => `
                    <tr>
                      <td><code class="sym-code">${esc(ht.tag)}</code></td>
                      <td>${esc(ht[state.lang])}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>

            <h3 class="sub-heading">${esc(t.bundleSubHeading)}</h3>
            <div class="callout-strip">${esc(t.bundleNote)}</div>
            <div class="index-card">
              <div class="code-block">${renderCodeLines(bundleExample, [])}</div>
            </div>

            <div class="ruled-pair" style="margin-top:24px;">
              ${t.syncCards.map((sc) => `
                <div class="ruled-cell">
                  <h3>${esc(sc.title)}</h3>
                  <p>${esc(sc.body)}</p>
                </div>
              `).join("")}
            </div>
          </section>
        </div>
      </div>
    `;

    bindMainHandlers();
    updateInspectorOutput();
  }

  function renderFooter() {
    const t = DATA.UI[state.lang];
    const footer = document.getElementById("site-footer");
    footer.innerHTML = `
      <div class="site-footer-inner">
        <span>${esc(t.footerMeta)}</span>
        <nav class="footer-links" aria-label="Hushtype site links">
          <a href="../">${esc(t.footerSupport)}</a>
          <a href="../privacy/">${esc(t.footerPrivacy)}</a>
          <a href="../rime-frost/">${esc(t.footerRime)}</a>
        </nav>
      </div>
    `;
  }

  function renderChrome() {
    const t = DATA.UI[state.lang];
    document.documentElement.lang = state.lang === "zh" ? "zh-Hans" : "en";
    document.title = t.pageTitle;
    document.getElementById("skip-link").textContent = t.skipToContent;
    document.getElementById("brand-sub").textContent = t.brandSub;
    document.getElementById("search-trigger-text").textContent = t.searchPlaceholder;
    document.getElementById("menu-open-btn").setAttribute("aria-label", t.menuLabel);
    document.getElementById("lang-zh").setAttribute("aria-pressed", state.lang === "zh" ? "true" : "false");
    document.getElementById("lang-en").setAttribute("aria-pressed", state.lang === "en" ? "true" : "false");
    document.getElementById("search-dialog-title").textContent = t.searchDialogTitle;
    document.getElementById("search-input").setAttribute("placeholder", t.searchInputPlaceholder);
    document.getElementById("search-hint-keys").textContent = t.searchHintKeys;

    const isDark = state.theme === "dark";
    document.getElementById("theme-icon").innerHTML = isDark ? ICONS.moon : ICONS.sun;
    document.getElementById("theme-label").textContent = isDark ? t.themeDark : t.themeLight;
  }

  function bindMainHandlers() {
    const main = document.getElementById("main-content");

    main.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.recipeFilter = btn.getAttribute("data-filter");
        renderMain();
      });
    });

    main.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-action");
        const id = btn.getAttribute("data-id");
        const item = ALL_SCRIPTS.find((s) => s.id === id);
        if (!item) return;
        const meta = {
          name: item.name[state.lang],
          summary: item.summary[state.lang],
          kind: item.kind,
          aiModel: item.aiModel || "",
          aiPrompt: item.aiPrompt || "",
          source: item.source
        };

        if (action === "copy-script") {
          const text = buildJsWithHeaders(meta);
          copyText(text).then(() => {
            const t = DATA.UI[state.lang];
            btn.innerHTML = `${ICONS.check}<span>${esc(t.copiedBtn)}</span>`;
            showToast(t.toastCopied);
            setTimeout(() => {
              btn.innerHTML = `${ICONS.copy}<span>${esc(DATA.UI[state.lang].copyBtn)}</span>`;
            }, 1500);
          });
        } else if (action === "dl-js") {
          downloadFile(`${item.slug}.js`, buildJsWithHeaders(meta), "text/javascript;charset=utf-8");
        } else if (action === "dl-pkg") {
          downloadFile(`${item.slug}.hushtypescript`, buildPackageJson(meta), "application/json;charset=utf-8");
        } else if (action === "inspect-script") {
          state.inspector.selectedKey = `script:${item.id}`;
          loadScriptIntoInspectorState(item, state.lang);
          syncInspectorInputsFromState();
          updateInspectorOutput();
          document.getElementById("inspector").scrollIntoView({ behavior: "smooth", block: "start" });
          showToast(DATA.UI[state.lang].toastLoadedInspector(item.name[state.lang]));
        } else if (action === "toggle-details") {
          if (state.expandedCards.has(id)) state.expandedCards.delete(id);
          else state.expandedCards.add(id);
          const open = state.expandedCards.has(id);
          const panel = document.getElementById(`details-${id}`);
          if (panel) panel.classList.toggle("is-open", open);
          btn.setAttribute("aria-expanded", open ? "true" : "false");
          const t = DATA.UI[state.lang];
          const closedLabel = item.isCondensedPreview ? t.expandFullSource(item.fullLineCount) : t.expandDetails;
          btn.innerHTML = `<span>${esc(open ? t.collapseDetails : closedLabel)}</span>${open ? ICONS.chevronUp : ICONS.chevronDown}`;
        }
      });
    });

    const errBtn = document.getElementById("toggle-errors-btn");
    if (errBtn) {
      errBtn.addEventListener("click", () => {
        state.errorsExpanded = !state.errorsExpanded;
        const wrap = document.getElementById("error-codes-wrap");
        if (wrap) wrap.hidden = !state.errorsExpanded;
        errBtn.setAttribute("aria-expanded", state.errorsExpanded ? "true" : "false");
        const t = DATA.UI[state.lang];
        errBtn.innerHTML = `<span>${esc(state.errorsExpanded ? t.errorsToggleHide : t.errorsToggleShow)}</span>${state.errorsExpanded ? ICONS.chevronUp : ICONS.chevronDown}`;
      });
    }

    // Inspector bindings
    const loader = document.getElementById("insp-loader");
    if (loader) {
      loader.addEventListener("change", () => {
        const val = loader.value;
        state.inspector.selectedKey = val;
        if (val.startsWith("script:")) {
          const found = ALL_SCRIPTS.find((s) => s.id === val.slice(7));
          if (found) loadScriptIntoInspectorState(found, state.lang);
        } else if (val === "tpl:local") {
          loadScriptIntoInspectorState(DATA.STARTER_TEMPLATES.local, state.lang);
        } else if (val === "tpl:ai") {
          loadScriptIntoInspectorState(DATA.STARTER_TEMPLATES.ai, state.lang);
        }
        syncInspectorInputsFromState();
        updateInspectorOutput();
      });
    }

    const bindInput = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => {
        state.inspector[key] = el.value;
        updateInspectorOutput();
      });
      el.addEventListener("change", () => {
        state.inspector[key] = el.value;
        updateInspectorOutput();
      });
    };
    bindInput("insp-name", "name");
    bindInput("insp-summary", "summary");
    bindInput("insp-kind", "kind");
    bindInput("insp-model", "aiModel");
    bindInput("insp-prompt", "aiPrompt");
    bindInput("insp-source", "source");

    main.querySelectorAll("[data-insert-snip]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const snip = chip.getAttribute("data-insert-snip");
        const ta = document.getElementById("insp-source");
        if (!ta) return;
        const cur = ta.value;
        ta.value = cur.trim() ? `${cur.replace(/\s*$/, "")}\n${snip}` : snip;
        state.inspector.source = ta.value;
        updateInspectorOutput();
        ta.focus();
      });
    });

    main.querySelectorAll("[data-out-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.inspector.outputTab = tab.getAttribute("data-out-tab");
        main.querySelectorAll("[data-out-tab]").forEach((tb) => {
          tb.setAttribute("aria-selected", tb.getAttribute("data-out-tab") === state.inspector.outputTab ? "true" : "false");
        });
        updateInspectorOutput();
      });
    });

    const copyBtn = document.getElementById("insp-copy-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const content = state.inspector.outputTab === "pkg"
          ? buildPackageJson(state.inspector)
          : buildJsWithHeaders(state.inspector);
        copyText(content).then(() => showToast(DATA.UI[state.lang].toastCopied));
      });
    }
    const dlJsBtn = document.getElementById("insp-dl-js-btn");
    if (dlJsBtn) {
      dlJsBtn.addEventListener("click", () => {
        const slug = slugify(state.inspector.name);
        downloadFile(`${slug}.js`, buildJsWithHeaders(state.inspector), "text/javascript;charset=utf-8");
      });
    }
    const dlPkgBtn = document.getElementById("insp-dl-pkg-btn");
    if (dlPkgBtn) {
      dlPkgBtn.addEventListener("click", () => {
        const slug = slugify(state.inspector.name);
        downloadFile(`${slug}.hushtypescript`, buildPackageJson(state.inspector), "application/json;charset=utf-8");
      });
    }
  }

  function syncInspectorInputsFromState() {
    const map = {
      "insp-loader": state.inspector.selectedKey,
      "insp-name": state.inspector.name,
      "insp-summary": state.inspector.summary,
      "insp-kind": state.inspector.kind,
      "insp-model": state.inspector.aiModel,
      "insp-prompt": state.inspector.aiPrompt,
      "insp-source": state.inspector.source
    };
    Object.entries(map).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    });
  }

  function updateInspectorOutput() {
    const t = DATA.UI[state.lang];
    const insp = state.inspector;
    const analysis = analyzeSource(insp.source, insp.kind);
    const bytes = utf8Bytes(insp.source || "");

    const byteEl = document.getElementById("insp-byte-meter");
    if (byteEl) {
      byteEl.textContent = `${bytes.toLocaleString()} / 65,536 B`;
      byteEl.classList.toggle("is-over", bytes > 65536);
    }

    const nameCount = document.getElementById("insp-name-count");
    if (nameCount) nameCount.textContent = `${Array.from(insp.name || "").length} / 60`;

    const sumLimit = containsHan(insp.summary || "") ? 24 : 58;
    const sumCount = document.getElementById("insp-summary-count");
    if (sumCount) sumCount.textContent = `${Array.from(insp.summary || "").length} / ${sumLimit}`;

    const showAiFields = analysis.effectiveKind === "ai" || insp.kind === "ai";
    const modelWrap = document.getElementById("insp-ai-model-wrap");
    const promptWrap = document.getElementById("insp-ai-prompt-wrap");
    if (modelWrap) modelWrap.hidden = !showAiFields;
    if (promptWrap) promptWrap.hidden = !showAiFields;

    const permsEl = document.getElementById("insp-perms-list");
    if (permsEl) {
      if (analysis.permissions.length === 0) {
        permsEl.innerHTML = `<span class="perm-pill">${esc(t.inspNoPerms)}</span>`;
      } else {
        permsEl.innerHTML = analysis.permissions
          .map((pid) => {
            const pm = DATA.PERMISSION_META[pid];
            return `<span class="perm-pill"><span class="perm-dot${pm.tone === "ai" ? " perm-dot--ai" : ""}" aria-hidden="true"></span>${esc(pm[state.lang])}</span>`;
          })
          .join("");
      }
    }

    const forbEl = document.getElementById("insp-forbidden-wrap");
    if (forbEl) {
      if (analysis.forbidden.length > 0) {
        forbEl.hidden = false;
        forbEl.innerHTML = `
          <div class="warn-banner">
            <strong>${esc(t.inspForbiddenTitle)}: ${esc(analysis.forbidden.join(", "))}</strong>
            <span>${esc(t.inspForbiddenRecovery)}</span>
          </div>
        `;
      } else {
        forbEl.hidden = true;
        forbEl.innerHTML = "";
      }
    }

    const normEl = document.getElementById("insp-norm-preview");
    if (normEl) {
      const nName = normalizeName(insp.name) || (state.lang === "zh" ? "未命名脚本" : "Untitled Script");
      const nSum = normalizeSummary(insp.summary);
      normEl.innerHTML = `${esc(t.inspNormNote)} <strong>${esc(nName)}</strong>${nSum ? ` — ${esc(nSum)}` : ""} <span class="kind-badge kind-badge--${analysis.effectiveKind}" style="margin-left:6px">${analysis.effectiveKind === "ai" ? "AI" : "Local"}</span>`;
    }

    const outPre = document.getElementById("insp-output-pre");
    if (outPre) {
      outPre.textContent = insp.outputTab === "pkg"
        ? buildPackageJson(insp).trim()
        : buildJsWithHeaders(insp).trim();
    }
  }

  // Unified Bilingual Search Index
  function buildSearchIndex() {
    const items = [];
    ALL_SCRIPTS.forEach((s) => {
      items.push({
        target: `script-${s.id}`,
        cat: { en: s.preset ? "Preset" : "Recipe", zh: s.preset ? "预置" : "配方" },
        title: s.name,
        sub: s.summary,
        haystack: `${s.name.en} ${s.name.zh} ${s.summary.en} ${s.summary.zh} ${s.source} ${s.kind}`.toLowerCase()
      });
    });
    DATA.CONTEXT_VARS.forEach((v) => {
      items.push({
        target: `var-${v.name.replace(/\./g, "-")}`,
        cat: { en: "Context Var", zh: "上下文变量" },
        title: { en: v.name, zh: v.name },
        sub: { en: v.en, zh: v.zh },
        haystack: `${v.name} ${v.type} ${v.en} ${v.zh} ${(v.subfields || []).join(" ")}`.toLowerCase()
      });
    });
    DATA.HOST_ACTIONS.forEach((a) => {
      const base = a.sig.split("(")[0];
      items.push({
        target: `act-${base}`,
        cat: { en: "Host Action", zh: "宿主动作" },
        title: { en: a.sig, zh: a.sig },
        sub: { en: a.en, zh: a.zh },
        haystack: `${a.sig} ${a.en} ${a.zh}`.toLowerCase()
      });
    });
    DATA.OFFLINE_HELPERS.forEach((h) => {
      const base = h.sig.split("(")[0];
      items.push({
        target: `helper-${base}`,
        cat: { en: "Offline Helper", zh: "离线工具" },
        title: { en: h.sig, zh: h.sig },
        sub: { en: h.en, zh: h.zh },
        haystack: `${h.sig} ${h.en} ${h.zh}`.toLowerCase()
      });
    });
    DATA.STORAGE_METHODS.forEach((m) => {
      const base = m.sig.split("(")[0].replace(/\./g, "-");
      items.push({
        target: `storage-${base}`,
        cat: { en: "KV Storage", zh: "键值存储" },
        title: { en: m.sig, zh: m.sig },
        sub: { en: m.en, zh: m.zh },
        haystack: `${m.sig} ${m.en} ${m.zh} kv storage`.toLowerCase()
      });
    });
    items.push({
      target: "ai-run-ref",
      cat: { en: "AI Bridge", zh: "受控 AI" },
      title: { en: "await ai.run({ prompt, input, model })", zh: "await ai.run({ prompt, input, model })" },
      sub: { en: "Run text generation via Keychain provider key (max 3 calls/run)", zh: "通过钥匙串密钥发起受控文本生成（单次最多 3 次）" },
      haystack: "ai.run await prompt input model keychain provider 3 calls ai".toLowerCase()
    });
    DATA.QUOTAS.forEach((q, qi) => {
      items.push({
        target: `quota-${qi}`,
        cat: { en: "Sandbox Quota", zh: "沙盒配额" },
        title: { en: `${q.metric.en} · ${q.value}`, zh: `${q.metric.zh} · ${q.value}` },
        sub: q.detail,
        haystack: `${q.metric.en} ${q.metric.zh} ${q.value} ${q.detail.en} ${q.detail.zh}`.toLowerCase()
      });
    });
    DATA.ERROR_CODES.forEach((e) => {
      items.push({
        target: `err-${e.code}`,
        expandErrors: true,
        cat: { en: "Error Code", zh: "错误码" },
        title: { en: e.code, zh: e.code },
        sub: { en: e.en, zh: e.zh },
        haystack: `${e.code} ${e.en} ${e.zh} error`.toLowerCase()
      });
    });
    DATA.HEADER_TAGS.forEach((ht) => {
      items.push({
        target: "import-sync",
        cat: { en: "Import Header", zh: "导入注释头" },
        title: { en: ht.tag, zh: ht.tag },
        sub: { en: ht.en, zh: ht.zh },
        haystack: `${ht.tag} ${ht.en} ${ht.zh} .hushtypescript .js import icloud backup 1.6`.toLowerCase()
      });
    });
    items.push({
      target: "inspector",
      cat: { en: "Tool", zh: "工具" },
      title: { en: "Import Header & Permission Inspector", zh: "导入头部与权限检查器" },
      sub: { en: "Static permission scan, @header generator, .hushtypescript JSON export", zh: "静态权限检测、@name 注释头生成与 .hushtypescript 导出" },
      haystack: "inspector permission header hushtypescript 权限 检查器 注释头 导出".toLowerCase()
    });
    items.push({
      target: "stripped-globals",
      cat: { en: "Security", zh: "安全边界" },
      title: { en: "Stripped & Blocked Globals", zh: "已剥离与封堵的全局量" },
      sub: { en: DATA.STRIPPED_GLOBALS.slice(0, 8).join(", ") + "…", zh: DATA.STRIPPED_GLOBALS.slice(0, 8).join("、") + " 等" },
      haystack: `${DATA.STRIPPED_GLOBALS.join(" ")} sandbox network eval fetch websocket 沙盒 联网 禁用`.toLowerCase()
    });
    return items;
  }

  const SEARCH_INDEX = buildSearchIndex();

  function openSearch() {
    const dlg = document.getElementById("search-dialog");
    const input = document.getElementById("search-input");
    if (!dlg || !input) return;
    if (!dlg.open) dlg.showModal();
    input.value = "";
    renderSearchResults("");
    input.focus();
  }

  function closeSearch() {
    const dlg = document.getElementById("search-dialog");
    if (dlg && dlg.open) dlg.close();
  }

  function renderSearchResults(query) {
    const t = DATA.UI[state.lang];
    const box = document.getElementById("search-results");
    const countEl = document.getElementById("search-count");
    const q = String(query || "").trim().toLowerCase();

    if (!q) {
      const quick = ["ai.run", "autoSpace", "opencc", "250 ms", "storage", "timed_out", ".hushtypescript", state.lang === "zh" ? "光标" : "cursor"];
      state.searchMatches = SEARCH_INDEX.slice(0, 8);
      state.searchSelectedIndex = 0;
      countEl.textContent = t.searchCount(SEARCH_INDEX.length);
      box.innerHTML = `
        <div class="search-quick">
          <p class="search-quick-title">${esc(t.searchQuickLabel)}</p>
          <div class="search-quick-chips">
            ${quick.map((term) => `<button type="button" class="chip-btn" data-quick-q="${esc(term)}">${esc(term)}</button>`).join("")}
          </div>
        </div>
        ${renderSearchItemList(state.searchMatches)}
      `;
      box.querySelectorAll("[data-quick-q]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const inp = document.getElementById("search-input");
          inp.value = btn.getAttribute("data-quick-q");
          renderSearchResults(inp.value);
          inp.focus();
        });
      });
      bindSearchItemClicks();
      return;
    }

    const terms = q.split(/\s+/).filter(Boolean);
    const matches = SEARCH_INDEX.filter((item) => terms.every((tm) => item.haystack.includes(tm)));
    state.searchMatches = matches;
    state.searchSelectedIndex = 0;
    countEl.textContent = t.searchCount(matches.length);

    if (matches.length === 0) {
      box.innerHTML = `<div class="search-empty">${esc(t.searchEmpty)}</div>`;
      return;
    }
    box.innerHTML = renderSearchItemList(matches);
    bindSearchItemClicks();
  }

  function renderSearchItemList(list) {
    return list
      .map((item, idx) => `
        <button type="button" class="search-item${idx === state.searchSelectedIndex ? " is-selected" : ""}" role="option" aria-selected="${idx === state.searchSelectedIndex}" data-search-idx="${idx}">
          <div>
            <div class="search-item-title">${esc(item.title[state.lang])}</div>
            <div class="search-item-sub">${esc(item.sub[state.lang])}</div>
          </div>
          <span class="search-item-cat">${esc(item.cat[state.lang])}</span>
        </button>
      `)
      .join("");
  }

  function bindSearchItemClicks() {
    const box = document.getElementById("search-results");
    box.querySelectorAll("[data-search-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-search-idx"));
        jumpToSearchItem(state.searchMatches[idx]);
      });
    });
  }

  function jumpToSearchItem(item) {
    if (!item) return;
    closeSearch();
    if (item.expandErrors && !state.errorsExpanded) {
      state.errorsExpanded = true;
      const wrap = document.getElementById("error-codes-wrap");
      const btn = document.getElementById("toggle-errors-btn");
      if (wrap) wrap.hidden = false;
      if (btn) {
        const t = DATA.UI[state.lang];
        btn.setAttribute("aria-expanded", "true");
        btn.innerHTML = `<span>${esc(t.errorsToggleHide)}</span>${ICONS.chevronUp}`;
      }
    }
    if (item.target.startsWith("script-") && state.recipeFilter !== "all") {
      state.recipeFilter = "all";
      renderMain();
    }
    requestAnimationFrame(() => {
      const el = document.getElementById(item.target);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.remove("flash-target");
      void el.offsetWidth;
      el.classList.add("flash-target");
    });
  }

  // Mobile Drawer
  function openDrawer() {
    document.getElementById("nav-rail").classList.add("is-open");
    document.getElementById("drawer-backdrop").classList.add("is-open");
    document.getElementById("menu-open-btn").setAttribute("aria-expanded", "true");
  }
  function closeDrawer() {
    document.getElementById("nav-rail").classList.remove("is-open");
    document.getElementById("drawer-backdrop").classList.remove("is-open");
    document.getElementById("menu-open-btn").setAttribute("aria-expanded", "false");
  }

  // Scroll Spy & Persistent Place-Marking
  let observer = null;
  function setupScrollSpy() {
    if (observer) observer.disconnect();
    const ids = ["quickstart", "presets", "recipes", "inspector", "api-context", "api-actions", "api-storage-ai", "sandbox", "import-sync"];
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!("IntersectionObserver" in window) || sections.length === 0) return;
    observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id, false);
        }
      },
      { rootMargin: "-76px 0px -65% 0px", threshold: 0 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  function setActiveSection(id, persistNow) {
    if (!id || state.activeSection === id) {
      if (persistNow && id) writeStorage("ht_scripts_last_section", id);
      return;
    }
    state.activeSection = id;
    writeStorage("ht_scripts_last_section", id);
    document.querySelectorAll(".rail-link").forEach((a) => {
      const match = a.getAttribute("data-nav-target") === id;
      a.classList.toggle("is-active", match);
    });
  }

  function setLanguage(lang) {
    if (lang !== "zh" && lang !== "en") return;
    state.lang = lang;
    writeStorage("ht_scripts_lang", lang);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", lang);
      window.history.replaceState({}, "", url.toString());
    } catch (_) {}
    renderAll();
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", state.theme);
    writeStorage("ht_scripts_theme", state.theme);
    renderChrome();
  }

  function renderAll() {
    renderChrome();
    renderRail();
    renderMain();
    renderFooter();
    setupScrollSpy();
  }

  // Global Event Listeners
  document.getElementById("lang-zh").addEventListener("click", () => setLanguage("zh"));
  document.getElementById("lang-en").addEventListener("click", () => setLanguage("en"));
  document.getElementById("theme-toggle-btn").addEventListener("click", toggleTheme);
  document.getElementById("search-open-btn").addEventListener("click", openSearch);
  document.getElementById("search-close-btn").addEventListener("click", closeSearch);
  document.getElementById("menu-open-btn").addEventListener("click", openDrawer);
  document.getElementById("drawer-backdrop").addEventListener("click", closeDrawer);

  const searchDialog = document.getElementById("search-dialog");
  searchDialog.addEventListener("click", (e) => {
    if (e.target === searchDialog) closeSearch();
  });

  const searchInput = document.getElementById("search-input");
  searchInput.addEventListener("input", () => renderSearchResults(searchInput.value));
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (state.searchMatches.length > 0) {
        state.searchSelectedIndex = (state.searchSelectedIndex + 1) % state.searchMatches.length;
        updateSearchSelection();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (state.searchMatches.length > 0) {
        state.searchSelectedIndex = (state.searchSelectedIndex - 1 + state.searchMatches.length) % state.searchMatches.length;
        updateSearchSelection();
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (state.searchMatches[state.searchSelectedIndex]) {
        jumpToSearchItem(state.searchMatches[state.searchSelectedIndex]);
      }
    }
  });

  function updateSearchSelection() {
    const items = document.querySelectorAll("#search-results .search-item");
    items.forEach((el, i) => {
      const sel = i === state.searchSelectedIndex;
      el.classList.toggle("is-selected", sel);
      el.setAttribute("aria-selected", sel ? "true" : "false");
      if (sel) el.scrollIntoView({ block: "nearest" });
    });
  }

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
      return;
    }
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    const isInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (e.key === "/" && !isInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      openSearch();
    }
    if (e.key === "Escape") {
      closeDrawer();
    }
  });

  // Expose pure helpers for test verification if needed
  window.HT_SCRIPTS_HELPERS = {
    analyzeSource,
    buildJsWithHeaders,
    buildPackageObject,
    buildPackageJson,
    normalizeName,
    normalizeSummary
  };

  renderAll();
})();
