// Copyright (c) 2026 Photron USA Inc. - All rights reserved.

// EN | Japanese switch for the user manual. A page with a Japanese version lives at ja/<page> beside it; JA_PAGES lists them.
// Works without IW too (photrondev.github.io). The choice made here is kept in localStorage, so it never changes IW's own
// language (the infiniworkflow/locale cookie); until a choice is made, that cookie decides. The #anchor is kept both ways,
// and on a Japanese page the links to other pages that have a Japanese version go to their ja/ page.
(function () {
    var JA_PAGES = ["manual.html"];   // pages with a Japanese version in ja/
    var STORE = "iw-doc-lang";        // "en" or "ja", once chosen with this switch
    var JA = String.fromCharCode(0x65e5, 0x672c, 0x8a9e);   // the word Japanese in Japanese; ASCII here, the file may be served without a charset
    var path = location.pathname;
    var underJa = /\/ja\/[^\/]*$/.test(path);
    var page = path.slice(path.lastIndexOf("/") + 1) || "index.html";
    var jaPage = page === "index.html" ? "manual.html" : page;   // the docs site's index is the manual
    var isJaDoc = (document.documentElement.lang || "").toLowerCase().indexOf("ja") === 0;
    var hasJa = isJaDoc || JA_PAGES.indexOf(jaPage) >= 0;
    var enUrl = underJa ? path.replace(/ja\/([^\/]*)$/, "$1") : path;
    var jaUrl = underJa ? path : path.replace(/[^\/]*$/, "ja/" + jaPage);
    var forcedEn = /[?&]lang=en(?:&|$)/.test(location.search);

    function stored() { try { return localStorage.getItem(STORE) || ""; } catch (e) { return ""; } }
    function store(v) { try { localStorage.setItem(STORE, v); } catch (e) { /* private mode */ } }
    function cookieJa() { return /(?:^|;\s*)infiniworkflow\/locale=ja-JP(?:;|$)/.test(document.cookie); }
    function goEn() { return enUrl + "?lang=en" + location.hash; }
    function goJa() { return jaUrl + location.hash; }

    // Follow the reader's language: IW in Japanese, or Japanese chosen here before
    var want = stored();
    if (!isJaDoc && hasJa && !forcedEn && (want === "ja" || (!want && cookieJa()))) { location.replace(goJa()); return; }
    if (isJaDoc && !underJa && want === "en") { location.replace(goEn()); return; }   // IW served the Japanese page, English was chosen

    // A Japanese page: links to pages that have a Japanese version go to ja/ (same anchor)
    function toJa(a) {
        var href = a.getAttribute("href") || "";
        var m = href.match(/^\/([^\/?#]+)([?#].*)?$/);
        if (m && JA_PAGES.indexOf(m[1]) >= 0) a.setAttribute("href", "/ja/" + m[1] + (m[2] || ""));
    }
    if (isJaDoc) {
        var links = document.querySelectorAll("a[href^='/']");
        for (var i = 0; i < links.length; i++) toJa(links[i]);
        document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a[href^='/']"); if (a) toJa(a); }, true);
    }

    function mount() {
        var box = document.getElementById("iw-doc-lang");
        if (!box || !hasJa) { if (box && box.parentNode) box.parentNode.style.display = "none"; return; }
        box.innerHTML = '<span class="iw-doc-lang" role="group" aria-label="' + (isJaDoc ? String.fromCharCode(0x8a00, 0x8a9e) : "Language") + '">' +
            '<a href="#" data-lang="en" lang="en"' + (isJaDoc ? "" : ' aria-current="true"') + '>EN</a>' +
            '<a href="#" data-lang="ja" lang="ja"' + (isJaDoc ? ' aria-current="true"' : "") + '>' + JA + '</a></span>';
        box.querySelectorAll("[data-lang]").forEach(function (b) {
            b.addEventListener("click", function (e) {
                e.preventDefault();
                var ja = b.getAttribute("data-lang") === "ja";
                store(ja ? "ja" : "en");
                if (ja !== isJaDoc) location.href = ja ? goJa() : goEn();
            });
        });
        // Phones: the menu folds into its button, so a copy of the switch stays in the top bar
        var head = document.querySelector(".navbar-header");
        if (head && !document.getElementById("iw-doc-lang-bar")) {
            var bar = box.firstChild.cloneNode(true);
            bar.id = "iw-doc-lang-bar";
            bar.querySelectorAll("[data-lang]").forEach(function (b) {
                b.addEventListener("click", function (e) { e.preventDefault(); var o = box.querySelector('[data-lang="' + b.getAttribute("data-lang") + '"]'); if (o) o.click(); });
            });
            head.appendChild(bar);
        }
        if (!document.getElementById("iw-doc-lang-style")) {
            var st = document.createElement("style");
            st.id = "iw-doc-lang-style";
            st.textContent = ".iw-doc-lang{display:inline-flex;height:30px;border:1px solid #2a3040;border-radius:6px;overflow:hidden;white-space:nowrap}" +
                ".iw-doc-lang a{display:flex;align-items:center;padding:0 10px;color:#aab2bf;font-size:13px;text-decoration:none}" +
                ".iw-doc-lang a:hover{color:#fff;text-decoration:none}" +
                ".iw-doc-lang a[aria-current=true]{background:#4fa3e3;color:#0d0f14;font-weight:600}" +
                "#iw-doc-lang-bar{display:none}" +
                "@media (max-width:767px){#iw-doc-lang-bar{display:inline-flex;float:right;margin:10px 12px 0 0}}";
            document.head.appendChild(st);
        }
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
