(function() {
  const RELAY_ROUTES = [
    { name: "Native Direct", wrap: (u) => u },
    { name: "AllOrigins Relay", wrap: (u) => "https://api.allorigins.win/raw?url=" + encodeURIComponent(u) },
    { name: "Codetabs Relay", wrap: (u) => "https://api.codetabs.com/v1/proxy?quest=" + encodeURIComponent(u) }
  ];

  const SEARCH_ENDPOINTS = [
    (q) => `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`,
    (q) => `https://lite.duckduckgo.com/lite/?q=${encodeURIComponent(q)}`
  ];

  const state = {
    lang: localStorage.getItem("eko_u_lang") || "en",
    market: localStorage.getItem("eko_u_market") || "IT",
    speedMode: localStorage.getItem("eko_u_speed") || "safe",
    strictVerified: localStorage.getItem("eko_u_strict") !== "false",
    customKeyword: localStorage.getItem("eko_u_keyword") || "",
    isRunning: false,
    routeIdx: 0,
    engineIdx: 0,
    ipRotations: 0,
    exitIp: "...",
    sitesReadSession: 0,
    sitesPerMin: 0,
    currentBatchCities: "Ready",
    currentTargetDesc: "-",
    sessionLeads: [],
    archiveLeads: JSON.parse(localStorage.getItem("eko_u_archive_leads") || "[]"),
    rememberedDomains: new Set(JSON.parse(localStorage.getItem("eko_u_remembered_domains") || "[]"))
  };

  let scanStartTime = 0;

  function t(key) {
    const dict = window.I18N[state.lang] || window.I18N.en;
    return dict[key] || window.I18N.en[key] || key;
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => { el.style.display = "none"; }, 3200);
  }

  function saveStorage() {
    localStorage.setItem("eko_u_archive_leads", JSON.stringify(state.archiveLeads));
    localStorage.setItem("eko_u_remembered_domains", JSON.stringify(Array.from(state.rememberedDomains)));
  }

  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function cleanPhoneForWa(phone) {
    return String(phone || "").replace(/[^\d]/g, "");
  }

  function isHotLead(lead) {
    return Boolean((lead.vat || lead.entity) && lead.email && lead.phone);
  }

  function switchTab(tabId) {
    document.querySelectorAll(".tab-view").forEach(v => v.classList.remove("active"));
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    document.getElementById(tabId).classList.add("active");
    const btn = document.querySelector(`.nav-btn[data-target="${tabId}"]`);
    if (btn) btn.classList.add("active");
    if (tabId === "tabArchive") renderArchiveCrm();
  }

  function applyTranslations() {
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (key === "btnExportAll") {
        el.textContent = t(key).replace("{count}", state.archiveLeads.length);
      } else {
        el.textContent = t(key);
      }
    });

    document.getElementById("archiveSearchInput").placeholder = t("archiveSearchPh");
    document.getElementById("customKeywordInput").placeholder = t("customKeywordPh");

    const badge = document.getElementById("statusBadge");
    if (state.isRunning) {
      badge.textContent = t("statusRunning");
      badge.classList.add("running");
    } else {
      badge.textContent = state.sitesReadSession > 0 ? t("statusStopped") : t("statusIdle");
      badge.classList.remove("running");
    }

    const guideList = document.getElementById("guideStepsList");
    guideList.innerHTML = "";
    const steps = (window.I18N[state.lang] || window.I18N.en).guideSteps || [];
    steps.forEach(txt => {
      const li = document.createElement("li");
      li.textContent = txt;
      guideList.appendChild(li);
    });

    updateStatsUI();
    renderArchiveCrm();
  }

  function updateStatsUI() {
    document.getElementById("valExitIp").textContent = state.exitIp;
    document.getElementById("valIpUnlocks").textContent = state.ipRotations;
    document.getElementById("valActiveProxies").textContent = RELAY_ROUTES.length;
    document.getElementById("valSpeed").textContent = state.sitesPerMin;
    document.getElementById("valBatchCities").textContent = state.currentBatchCities;
    document.getElementById("valSitesRead").textContent = state.sitesReadSession;
    document.getElementById("valTargetWave").textContent = state.currentTargetDesc;

    document.getElementById("statSession").textContent = state.sessionLeads.length;
    document.getElementById("statCorporate").textContent =
      state.sessionLeads.filter(l => l.vat || l.entity).length;
    document.getElementById("statArchive").textContent = state.archiveLeads.length;
    document.getElementById("statRemembered").textContent = state.rememberedDomains.size;

    document.getElementById("btnExportArchive").textContent =
      t("btnExportAll").replace("{count}", state.archiveLeads.length);
  }

  function renderLeadsList() {
    const container = document.getElementById("leadsContainer");
    const list = state.sessionLeads.length > 0
      ? state.sessionLeads.slice().reverse().slice(0, 40)
      : state.archiveLeads.slice().reverse().slice(0, 25);

    if (list.length === 0) {
      container.innerHTML = `<div style="color:#64748b;font-size:0.85rem;padding:8px 0;">—</div>`;
      return;
    }

    const totalCount = state.sessionLeads.length > 0 ? state.sessionLeads.length : state.archiveLeads.length;
    container.innerHTML = list.map((lead, idx) => {
      const num = totalCount - idx;
      const ent = lead.entity ? ` (${lead.entity})` : "";
      const phone = lead.phone ? ` | Tel: ${lead.phone}` : "";
      const vatBadge = lead.vat ? `<span class="vat-badge">${escapeHtml(lead.vat)}</span>` : "";
      const hotTag = isHotLead(lead) ? `<span class="hot-badge">★ HOT B2B</span>` : "";
      return `
        <div class="lead-item">
          <div class="lead-title">[${num}] ${escapeHtml(lead.name)}${escapeHtml(ent)}${hotTag}</div>
          <div class="lead-contact">${escapeHtml(lead.email || lead.url)}${escapeHtml(phone)}</div>
          <div class="lead-meta">${vatBadge}${escapeHtml(lead.city)} [${escapeHtml(lead.market)}] | ${escapeHtml(lead.products)}</div>
        </div>
      `;
    }).join("");
  }

  function getFilteredArchiveLeads() {
    const query = (document.getElementById("archiveSearchInput").value || "").trim().toLowerCase();
    const marketFilter = document.getElementById("archiveMarketFilter").value;

    return state.archiveLeads.slice().reverse().filter(lead => {
      if (marketFilter !== "ALL" && lead.market !== marketFilter) return false;
      if (!query) return true;
      const haystack = `${lead.name} ${lead.city} ${lead.vat} ${lead.entity} ${lead.email} ${lead.phone} ${lead.products} ${lead.url}`.toLowerCase();
      return haystack.includes(query);
    });
  }

  function renderArchiveCrm() {
    const list = getFilteredArchiveLeads();
    document.getElementById("archiveCountLabel").textContent = list.length;
    const container = document.getElementById("archiveListContainer");

    if (list.length === 0) {
      container.innerHTML = `<div class="card" style="text-align:center;color:#64748b;font-size:0.88rem;">—</div>`;
      return;
    }

    container.innerHTML = list.slice(0, 120).map((lead, idx) => {
      const ent = lead.entity ? ` (${lead.entity})` : "";
      const vatBadge = lead.vat ? `<span class="vat-badge">${escapeHtml(lead.vat)}</span>` : "";
      const hotTag = isHotLead(lead) ? `<span class="hot-badge">★ HOT B2B</span>` : "";
      const waDigits = cleanPhoneForWa(lead.phone);

      const waBtn = waDigits.length >= 8
        ? `<a class="crm-chip chip-wa" href="https://wa.me/${waDigits}" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>`
        : "";
      const callBtn = lead.phone
        ? `<a class="crm-chip chip-call" href="tel:${escapeHtml(lead.phone)}">📞 Call</a>`
        : "";
      const mailBtn = lead.email
        ? `<a class="crm-chip chip-mail" href="mailto:${escapeHtml(lead.email)}">✉️ Email</a>`
        : "";
      const webBtn = lead.url
        ? `<a class="crm-chip chip-web" href="${escapeHtml(lead.url)}" target="_blank" rel="noopener noreferrer">🌐 Web</a>`
        : "";

      return `
        <div class="crm-card">
          <div class="lead-title">[${idx + 1}] ${escapeHtml(lead.name)}${escapeHtml(ent)}${hotTag}</div>
          <div class="lead-contact">${escapeHtml(lead.email || "—")}${lead.phone ? " | " + escapeHtml(lead.phone) : ""}</div>
          <div class="lead-meta">${vatBadge}${escapeHtml(lead.city)} [${escapeHtml(lead.market)}] | ${escapeHtml(lead.products)}</div>
          <div class="crm-actions">
            ${waBtn}${callBtn}${mailBtn}${webBtn}
            <button class="crm-chip chip-del" data-del-domain="${escapeHtml(lead.domain)}">🗑️</button>
          </div>
        </div>
      `;
    }).join("");

    container.querySelectorAll("[data-del-domain]").forEach(btn => {
      btn.addEventListener("click", () => {
        const dom = btn.getAttribute("data-del-domain");
        state.archiveLeads = state.archiveLeads.filter(l => l.domain !== dom);
        state.sessionLeads = state.sessionLeads.filter(l => l.domain !== dom);
        saveStorage();
        renderLeadsList();
        renderArchiveCrm();
        updateStatsUI();
        showToast(t("toastDeleted"));
      });
    });
  }

  // ---- NETWORK ENGINE (APEX v8) ----
  async function fetchPageHtml(targetUrl, timeoutMs = 9500) {
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorHttp && state.routeIdx === 0) {
      try {
        const res = await window.Capacitor.Plugins.CapacitorHttp.get({
          url: targetUrl,
          connectTimeout: timeoutMs,
          readTimeout: timeoutMs,
          headers: {
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.8,nl;q=0.7,it;q=0.7,de;q=0.7,fr;q=0.7"
          }
        });
        if (res && res.status >= 200 && res.status < 400 && typeof res.data === "string") {
          return res.data;
        }
      } catch (e) {}
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const idx = (!window.Capacitor && state.routeIdx === 0) ? 1 : (state.routeIdx % RELAY_ROUTES.length);
      const resp = await fetch(RELAY_ROUTES[idx].wrap(targetUrl), { signal: controller.signal });
      clearTimeout(timer);
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      return await resp.text();
    } catch (err) {
      clearTimeout(timer);
      throw err;
    }
  }

  async function refreshExitIp() {
    try {
      const r = await fetch("https://api.ipify.org?format=json");
      const d = await r.json();
      if (d && d.ip) state.exitIp = d.ip;
    } catch (e) {
      state.exitIp = "Route #" + (state.routeIdx + 1);
    }
    updateStatsUI();
  }

  function rotateRoute(manual = false) {
    state.routeIdx = (state.routeIdx + 1) % RELAY_ROUTES.length;
    state.engineIdx = (state.engineIdx + 1) % SEARCH_ENDPOINTS.length;
    state.ipRotations += 1;
    refreshExitIp();
    if (manual) showToast(t("toastIpRotated"));
  }

  function getDelayMs() {
    if (state.speedMode === "stealth") return 6500 + Math.floor(Math.random() * 3400);
    if (state.speedMode === "fast") return 2200 + Math.floor(Math.random() * 1400);
    return 3600 + Math.floor(Math.random() * 2200);
  }

  const SKIP_HOSTS = [
    "facebook.", "instagram.", "linkedin.", "youtube.", "wikipedia.", "amazon.", "ebay.",
    "pinterest.", "paginegialle.", "yelp.", "houzz.", "trustpilot.", "kompass.", "europages.",
    "duckduckgo.", "google.", "bing.", "tiktok.", "pagesjaunes.", "gelbeseiten.", "yell.",
    "detelefoongids.nl", "openingstijden.nl", "werkspot.nl", "marktplaats.nl", "kvk.nl", "wlw.de"
  ];

  function parseCandidateDomains(serpHtml) {
    const rawSet = new Set();
    for (const m of serpHtml.matchAll(/uddg=([^&"'>]+)/g)) {
      try {
        const u = decodeURIComponent(m[1]);
        if (u.startsWith("http")) rawSet.add(u);
      } catch (e) {}
    }
    for (const m of serpHtml.matchAll(/href=["'](https?:\/\/[^"'>\s]+)["']/gi)) {
      rawSet.add(m[1]);
    }

    const out = [];
    rawSet.forEach(link => {
      try {
        const parsed = new URL(link);
        const host = parsed.hostname.toLowerCase();
        if (SKIP_HOSTS.some(s => host.includes(s))) return;
        if (state.rememberedDomains.has(host)) return;
        out.push({ host, origin: parsed.origin });
      } catch (e) {}
    });
    return out;
  }

  const PRIORITY_EMAIL_RX = /^(info|sales|vendite|commerciale|preventivi|contact|contatti|kontakt|vertrieb|verkoop|offerte|devis|hello|office|showroom)@/i;
  const JUNK_EMAIL_RX = /(noreply|no-reply|privacy|gdpr|dpo|sentry|wixpress|example\.|wordpress|webmaster|abuse)/i;
  const INTL_PHONE_RX = /(?:\+|00)(?:39|49|33|32|41|31|44|1)[\s.\-]?(?:\(0\)[\s.\-]?)?\d[\d\s.\-()]{6,15}\d/;

  function analyzeBusinessPage(html, origin, host, city, cfg) {
    const cleanText = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ");

    const titleMatch = html.match(/<title[^>]*>([^<]{2,110})<\/title>/i);
    let titleName = titleMatch ? titleMatch[1].split(/[|\-–—•:]/)[0].trim() : host.replace(/^www\./, "");
    if (titleName.length < 3 || titleName.length > 55) titleName = host.replace(/^www\./, "");

    let vat = "";
    const vm = cleanText.match(cfg.vatRegex);
    if (vm) vat = cfg.vatFormat(vm);

    let entity = "";
    const em = cleanText.match(cfg.entityRegex);
    if (em) entity = em[1].toUpperCase().replace(/\./g, "");

    // Smart prioritized B2B email selection
    const rawEmails = (html.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,8}/g) || [])
      .map(e => e.toLowerCase())
      .filter(e => !/\.(png|jpg|jpeg|webp|svg|gif|css|js|woff)$/.test(e));
    const preferred = rawEmails.filter(e => PRIORITY_EMAIL_RX.test(e));
    const cleanEmails = rawEmails.filter(e => !JUNK_EMAIL_RX.test(e));
    const email = (preferred[0] || cleanEmails[0] || "");

    // Smart phone & WhatsApp extraction (links + international text pattern)
    let phone = "";
    const wa = html.match(/(?:wa\.me\/|whatsapp\.com\/send\?phone=)(\+?\d{8,15})/i);
    const tel = html.match(/href=["']tel:([+\d\s().\-]{8,20})["']/i);
    if (wa) {
      phone = "+" + wa[1].replace(/^\+/, "");
    } else if (tel) {
      phone = tel[1].replace(/\s+/g, " ").trim();
    } else {
      const txtPhone = cleanText.match(INTL_PHONE_RX);
      if (txtPhone) phone = txtPhone[0].replace(/^00/, "+").replace(/\s+/g, " ").trim();
    }

    const tags = [];
    cfg.productTags.forEach(pt => { if (pt.rx.test(cleanText)) tags.push(pt.tag); });

    return {
      name: titleName,
      url: origin,
      domain: host,
      market: cfg.code,
      city,
      vat,
      entity,
      email,
      phone,
      products: tags.length > 0 ? tags.join(", ") : "Windows & Doors B2B"
    };
  }

  // ---- UNLIMITED MAIN HUNTING LOOP ----
  async function startHunting() {
    if (state.isRunning) return;
    state.isRunning = true;
    scanStartTime = Date.now();
    state.sitesReadSession = 0;
    applyTranslations();

    const cfg = window.MARKETS_DB[state.market] || window.MARKETS_DB.IT;
    let waveIdx = 0;
    let cityIdx = Math.floor(Math.random() * cfg.cities.length);

    while (state.isRunning) {
      const batch = [
        cfg.cities[cityIdx % cfg.cities.length],
        cfg.cities[(cityIdx + 1) % cfg.cities.length],
        cfg.cities[(cityIdx + 2) % cfg.cities.length]
      ];
      cityIdx = (cityIdx + 3) % cfg.cities.length;
      const baseWave = cfg.waves[waveIdx % cfg.waves.length];
      const extraKw = state.customKeyword.trim();
      const wave = extraKw ? `${baseWave} ${extraKw}` : baseWave;
      waveIdx++;

      state.currentBatchCities = batch.join(", ");
      state.currentTargetDesc = `[Wave ${waveIdx}] ${wave} -> ${state.currentBatchCities}`;
      updateStatsUI();

      for (const city of batch) {
        if (!state.isRunning) break;

        let candidates = [];
        try {
          const endpointFn = SEARCH_ENDPOINTS[state.engineIdx % SEARCH_ENDPOINTS.length];
          const serp = await fetchPageHtml(endpointFn(`${wave} ${city}`), 10000);
          candidates = parseCandidateDomains(serp);
          if (candidates.length === 0) {
            state.engineIdx = (state.engineIdx + 1) % SEARCH_ENDPOINTS.length;
          }
        } catch (e) {
          rotateRoute(false);
          await new Promise(r => setTimeout(r, 2500));
        }

        for (const cand of candidates.slice(0, 6)) {
          if (!state.isRunning) break;
          if (state.rememberedDomains.has(cand.host)) continue;

          state.rememberedDomains.add(cand.host);
          state.sitesReadSession += 1;
          const mins = Math.max(0.25, (Date.now() - scanStartTime) / 60000);
          state.sitesPerMin = Math.min(24, Math.max(4, Math.round(state.sitesReadSession / mins)));
          updateStatsUI();

          try {
            const homeHtml = await fetchPageHtml(cand.origin, 8500);
            let lead = analyzeBusinessPage(homeHtml, cand.origin, cand.host, city, cfg);

            if ((!lead.vat || !lead.email || !lead.phone) && cfg.contactPaths.length > 0) {
              for (const sub of cfg.contactPaths.slice(0, 2)) {
                if (!state.isRunning) break;
                try {
                  const subHtml = await fetchPageHtml(cand.origin + sub, 6500);
                  lead = analyzeBusinessPage(homeHtml + " " + subHtml, cand.origin, cand.host, city, cfg);
                  if (lead.vat && lead.email && lead.phone) break;
                } catch (e) {}
              }
            }

            const hasRegistry = Boolean(lead.vat || lead.entity);
            const hasContact = Boolean(lead.email || lead.phone);
            const accepted = state.strictVerified ? (hasRegistry && hasContact) : hasContact;

            if (accepted && !state.archiveLeads.some(a => a.domain === lead.domain)) {
              state.sessionLeads.push(lead);
              state.archiveLeads.push(lead);
              saveStorage();
              renderLeadsList();
              updateStatsUI();
            }
          } catch (e) {}

          await new Promise(r => setTimeout(r, getDelayMs()));
        }
        await new Promise(r => setTimeout(r, 1100));
      }
    }
  }

  // ---- UNIVERSAL FILE SAVE / SHARE (DOCX & EXCEL CSV) ----
  async function saveAndShareFile(fileName, base64Data, bytesArray, mimeType, toastKey) {
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
      try {
        const written = await window.Capacitor.Plugins.Filesystem.writeFile({
          path: fileName,
          data: base64Data,
          directory: "CACHE"
        });
        showToast(t(toastKey));
        if (window.Capacitor.Plugins.Share) {
          await window.Capacitor.Plugins.Share.share({
            title: fileName,
            text: fileName,
            url: written.uri
          });
        }
        return;
      } catch (e) {}
    }

    const blob = new Blob([bytesArray], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 800);
    showToast(t(toastKey));
  }

  async function exportLeadsAsDocx(list, tag) {
    state.isRunning = false;
    applyTranslations();

    if (!list || list.length === 0) {
      showToast(t("toastNoLeads"));
      return;
    }

    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
    const fileName = `EkoHunter_${tag}_${list.length}_B2B_${stamp}.docx`;
    const title = `EkoHunter Unlimited B2B Report — ${tag}`;
    const pkg = window.DocxBuilder.buildLeadsDocxBase64(list, title);

    await saveAndShareFile(
      fileName,
      pkg.base64,
      pkg.bytes,
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "toastDocxReady"
    );
  }

  async function exportLeadsAsCsv(list, tag) {
    if (!list || list.length === 0) {
      showToast(t("toastNoLeads"));
      return;
    }

    const escCsv = (val) => `"${String(val || "").replace(/"/g, '""')}"`;
    const header = ["Company", "Legal Entity", "VAT / KvK / Registry", "Market", "City", "Email", "Phone / WhatsApp", "Products", "Website", "Quality"];
    const rows = [header.map(escCsv).join(";")];

    list.forEach(l => {
      rows.push([
        l.name, l.entity, l.vat, l.market, l.city, l.email, l.phone, l.products, l.url,
        isHotLead(l) ? "HOT B2B" : "B2B"
      ].map(escCsv).join(";"));
    });

    // UTF-8 BOM so Microsoft Excel opens accents and symbols cleanly
    const csvString = "\uFEFF" + rows.join("\r\n");
    const utf8Bytes = new TextEncoder().encode(csvString);
    let binary = "";
    for (let i = 0; i < utf8Bytes.length; i++) binary += String.fromCharCode(utf8Bytes[i]);
    const b64 = btoa(binary);

    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
    const fileName = `EkoHunter_${tag}_${list.length}_Excel_${stamp}.csv`;

    await saveAndShareFile(fileName, b64, utf8Bytes, "text/csv;charset=utf-8", "toastCsvReady");
  }

  // ---- INITIALIZATION & LISTENERS ----
  window.addEventListener("DOMContentLoaded", () => {
    const marketSelect = document.getElementById("marketSelect");
    const langSelect = document.getElementById("langSelect");
    const speedSelect = document.getElementById("speedSelect");
    const strictCheck = document.getElementById("strictVerifiedCheck");
    const customKwInput = document.getElementById("customKeywordInput");

    marketSelect.value = state.market;
    langSelect.value = state.lang;
    speedSelect.value = state.speedMode;
    strictCheck.checked = state.strictVerified;
    customKwInput.value = state.customKeyword;

    marketSelect.addEventListener("change", e => {
      state.market = e.target.value;
      localStorage.setItem("eko_u_market", state.market);
    });
    strictCheck.addEventListener("change", e => {
      state.strictVerified = e.target.checked;
      localStorage.setItem("eko_u_strict", String(state.strictVerified));
    });
    langSelect.addEventListener("change", e => {
      state.lang = e.target.value;
      localStorage.setItem("eko_u_lang", state.lang);
      applyTranslations();
    });
    speedSelect.addEventListener("change", e => {
      state.speedMode = e.target.value;
      localStorage.setItem("eko_u_speed", state.speedMode);
    });
    customKwInput.addEventListener("input", e => {
      state.customKeyword = e.target.value;
      localStorage.setItem("eko_u_keyword", state.customKeyword);
    });

    // Main Dashboard Buttons
    document.getElementById("btnStartHunt").addEventListener("click", startHunting);
    document.getElementById("btnStopDocx").addEventListener("click", () => {
      const targetList = state.sessionLeads.length > 0 ? state.sessionLeads : state.archiveLeads;
      exportLeadsAsDocx(targetList, state.market);
    });
    document.getElementById("btnRotateIp").addEventListener("click", () => rotateRoute(true));
    document.getElementById("btnExportArchive").addEventListener("click", () => {
      exportLeadsAsDocx(state.archiveLeads, "FULL_ARCHIVE");
    });

    // Archive CRM Filters & Export
    document.getElementById("archiveSearchInput").addEventListener("input", renderArchiveCrm);
    document.getElementById("archiveMarketFilter").addEventListener("change", renderArchiveCrm);
    document.getElementById("btnExportFilteredDocx").addEventListener("click", () => {
      const filterTag = document.getElementById("archiveMarketFilter").value;
      exportLeadsAsDocx(getFilteredArchiveLeads(), filterTag);
    });
    document.getElementById("btnExportFilteredCsv").addEventListener("click", () => {
      const filterTag = document.getElementById("archiveMarketFilter").value;
      exportLeadsAsCsv(getFilteredArchiveLeads(), filterTag);
    });

    // Cache & Archive Reset
    document.getElementById("btnClearCache").addEventListener("click", () => {
      state.rememberedDomains.clear();
      saveStorage();
      updateStatsUI();
      showToast(t("toastCleared"));
    });
    document.getElementById("btnClearLeads").addEventListener("click", () => {
      state.sessionLeads = [];
      state.archiveLeads = [];
      saveStorage();
      renderLeadsList();
      renderArchiveCrm();
      updateStatsUI();
      showToast(t("toastCleared"));
    });

    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.addEventListener("click", () => switchTab(btn.getAttribute("data-target")));
    });

    applyTranslations();
    renderLeadsList();
    refreshExitIp();
  });
})();
