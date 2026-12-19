// Copyright (c) 2026 Photron USA Inc. - All rights reserved.

// EN | Japanese switch for the studios and edition homes (INFINICAM Studio, Dynamics, Motion, Analytics). The language is IW's own
// cookie (infiniworkflow/locale). In the editor page it switches the way IW's language menu does (catalog.reinitializeCatalog,
// no reload) and calls onChange once the new translations are in; a standalone page reloads and asks for its strings again.
//   IWLang.mount(container, {onChange})   IWLang.current()   IWLang.LANGS
(function () {
    const KEY = "infiniworkflow/locale";
    const LANGS = [["en_US", "EN"], ["ja-JP", "\u65e5\u672c\u8a9e"]];   // escaped: the file may be served without a UTF-8 charset

    function cookie(name) {
        const m = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&") + "=([^;]*)"));
        return m ? decodeURIComponent(m[1]) : "";
    }

    function current() {
        return cookie(KEY) || (window.IW_LOCALE || "en_US");
    }

    function save(locale) {
        document.cookie = KEY + "=" + encodeURIComponent(locale) + "; max-age=" + 365 * 86400 + "; path=/";
    }

    async function set(locale, onChange) {
        if (locale === current()) return;
        save(locale);
        if (!document.getElementById("graph")) { location.reload(); return; }   // a standalone page
        const before = typeof window.tr === "function" ? window.tr("Footage") : "";
        const { catalog } = await import("/catalog.js");
        catalog.currentLocale = locale;
        catalog.reinitializeCatalog();
        const t0 = Date.now();
        (function wait() {   // the translations arrive with the catalog
            if ((typeof window.tr === "function" && window.tr("Footage") !== before) || Date.now() - t0 > 8000) {
                if (onChange) onChange(locale);
                document.dispatchEvent(new CustomEvent("iw:lang", { detail: { locale } }));   // page chips (Settings, Exit) re-label
            }
            else setTimeout(wait, 250);
        })();
    }

    function mount(container, opts) {
        if (!container) return;
        const now = current();
        container.innerHTML = `<div class="iw-lang" role="group" aria-label="Language">${LANGS.map(([id, label]) =>
            `<button type="button" data-lang="${id}" aria-pressed="${now === id}">${label}</button>`).join("")}</div>`;
        container.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => set(b.dataset.lang, (opts || {}).onChange)));
    }

    if (!document.getElementById("iw-lang-style")) {
        const st = document.createElement("style");
        st.id = "iw-lang-style";
        st.textContent = ".iw-lang{display:inline-flex;border:1px solid var(--iw-line-2,#2c3440);border-radius:9px;overflow:hidden}" +
            ".iw-lang button{height:30px;padding:0 12px;border:0;background:transparent;color:var(--iw-ink-2,#aab2bf);font:inherit;font-size:13px;cursor:pointer}" +
            ".iw-lang button[aria-pressed=true]{background:var(--iw-accent,#f2c230);color:#141414;font-weight:600}";
        document.head.appendChild(st);
    }
    window.IWLang = { mount, current, set, LANGS };
})();
