// Copyright (c) 2026 Photron USA Inc. - All rights reserved.

// IW visual themes: one global setting on <html data-iw-theme>, stored in localStorage "iw.theme" (default instrument).
//   IWTheme.get() / IWTheme.set(id)   IWTheme.color("ok", "#4ade80"): the theme's --iw-ok (the fallback in Classic)
//   IWTheme.selectHtml(cls)   window "iw-theme-change" {detail: {theme}} after a switch
// Plain script so pages without modules (share view, test harnesses) can load it.
(function () {
    const KEY = "iw.theme", DEF = "instrument";
    const THEMES = [["instrument", "Instrument"], ["classic", "Classic"], ["notebook", "Lab notebook"], ["photron", "Photron"], ["broadcast", "Broadcast"]];
    const ids = THEMES.map((t) => t[0]);
    const tr = (s) => (typeof window.tr === "function" ? window.tr(s) : s);
    let cache = {}, cacheFor = null;

    function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
    function get() { const t = document.documentElement.dataset.iwTheme; return ids.includes(t) ? t : DEF; }
    function apply(t) { document.documentElement.dataset.iwTheme = ids.includes(t) ? t : DEF; cache = {}; cacheFor = null; }

    function set(t) {
        if (!ids.includes(t)) t = DEF;
        try { localStorage.setItem(KEY, t); } catch (e) { /* private window: this page only */ }
        if (t === get() && document.documentElement.dataset.iwTheme) return;
        apply(t);
        document.querySelectorAll("select[data-iw-theme-select]").forEach((s) => { s.value = t; });
        window.dispatchEvent(new CustomEvent("iw-theme-change", { detail: { theme: t } }));
    }

    // A theme colour for canvas drawing; Classic always gets the caller's literal (today's look, unchanged)
    function color(name, fallback) {
        const t = get();
        if (t === "classic") return fallback;
        if (cacheFor !== t) { cache = {}; cacheFor = t; }
        if (!(name in cache)) cache[name] = getComputedStyle(document.documentElement).getPropertyValue("--iw-" + name).trim();
        return cache[name] || fallback;
    }
    const isClassic = () => get() === "classic";

    function selectHtml(cls) {
        const t = get(), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
        return `<select class="${esc(cls || "")}" data-iw-theme-select title="${esc(tr("Theme"))}" aria-label="${esc(tr("Theme"))}">` +
            THEMES.map(([id, n]) => `<option value="${id}"${id === t ? " selected" : ""}>${esc(tr(n))}</option>`).join("") + "</select>";
    }
    // Any theme select on the page switches the theme
    document.addEventListener("change", (e) => { const s = e.target; if (s && s.matches && s.matches("select[data-iw-theme-select]")) set(s.value); });
    // Another IW tab switched it
    window.addEventListener("storage", (e) => { if (e.key === KEY && e.newValue && e.newValue !== get()) set(e.newValue); });

    if (!document.documentElement.dataset.iwTheme) apply(stored() || DEF);
    window.IWTheme = { THEMES, DEFAULT: DEF, get, set, color, isClassic, selectHtml };
})();
