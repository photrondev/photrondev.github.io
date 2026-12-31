// Copyright (c) 2026 Photron USA Inc. - All rights reserved.

// EN | Japanese switch for the user manual (manual/en/<page> and manual/ja/<page>; JA_PAGES lists the pages that have both).
// Works without IW too (photrondev.github.io). The choice made here is kept (cookie iw-doc-lang + localStorage) and always wins,
// Back included; it never changes IW's own language (the infiniworkflow/locale cookie), which decides only until a choice. The #anchor is kept both ways,
// and on a Japanese page the links to other pages that have a Japanese version go to their ja/ page.
(function () {
    var JA_PAGES = ["ai_studio_edition.html","aistudio.html","anomalystudio.html","app_menu.html","app_sdk.html","astronomy_edition.html","biological_sciences_edition.html","broadcast_edition.html","building_edition.html","browser.html","cad_edition.html","cadstudio.html","camera_control_edition.html","camera_edition.html","cameras_nodes.html","camerastudio.html","cardiac_edition.html","command_center.html","city_edition.html","clip_analysis.html","clips.html","codegen.html","crash_edition.html","data_science.html","digital_twin_edition.html","editions_guide.html","education_edition.html","factory_automation_edition.html","fastcam_guide.html","flow_edition.html","flowgraph.html","genai.html","gpu_profiler.html","gui_designer.html","impact_edition.html","index.html","infinicam.html","infinicam_edition.html","infinicam_quickstart.html","infinimath_edition.html","inspectionstudio.html","install.html","knowledge_studio.html","live_boards.html","materials_edition.html","mcp.html","motion_edition.html","motionstudio.html","network_manager.html","optimizationstudio.html","parameter_editor.html","path_editor.html","phone.html","planttwin.html","plasma_edition.html","plugin_sdk.html","road_edition.html","showcase_edition.html","simstudio.html","simulation_edition.html","spcstudio.html","splatstudio.html","sports_edition.html","streamcam_guide.html","thermal_edition.html","thermalstudio.html","tomography_edition.html","tomographystudio.html","toolbox.html","tools.html","trackingstudio.html","user_guide.html","utilities.html","viewer.html","volumetric.html"];   // pages with a Japanese version in ja/
    var STORE = "iw-doc-lang";        // "en" or "ja", once chosen with this switch
    var JA = String.fromCharCode(0x65e5, 0x672c, 0x8a9e);   // the word Japanese in Japanese; ASCII here, the file may be served without a charset
    var path = location.pathname;
    var parts = path.match(/^(.*\/)(en|ja)\/([^\/]*)$/) || ["", path.replace(/[^\/]*$/, ""), "en", path.slice(path.lastIndexOf("/") + 1)];
    var page = parts[3] || "index.html";
    var underJa = parts[2] === "ja";
    var isJaDoc = (document.documentElement.lang || "").toLowerCase().indexOf("ja") === 0;
    var hasJa = isJaDoc || JA_PAGES.indexOf(page) >= 0;
    var enUrl = parts[1] + "en/" + page;
    var jaUrl = parts[1] + "ja/" + page;

    // The reader's choice: cookie iw-doc-lang (kept across browser sessions, the whole site), else localStorage. It always
    // wins; ?lang=en|ja only counts with no choice yet, then IW's language cookie. IW's own locale cookie is never changed here.
    function cookieChoice() { var m = document.cookie.match(/(?:^|;\s*)iw-doc-lang=(en|ja)(?:;|$)/); return m ? m[1] : ""; }
    function stored() { var c = cookieChoice(); if (c) return c; try { return localStorage.getItem(STORE) || ""; } catch (e) { return ""; } }
    function store(v) {
        document.cookie = STORE + "=" + v + "; path=/; max-age=31536000; SameSite=Lax";
        try { localStorage.setItem(STORE, v); } catch (e) { /* private mode */ }
    }
    function urlLang() { var m = location.search.match(/[?&]lang=(en|ja)(?:&|$)/); return m ? m[1] : ""; }
    function cookieJa() { return /(?:^|;\s*)infiniworkflow\/locale=ja-JP(?:;|$)/.test(document.cookie); }
    function goEn() { return enUrl + location.hash; }
    function goJa() { return jaUrl + location.hash; }

    // Follow the choice (replace, so Back never loops); again when Back / Forward shows this page from the cache
    function decide() {
        var want = stored() || urlLang() || (cookieJa() ? "ja" : "");
        if (!isJaDoc && hasJa && want === "ja") { location.replace(goJa()); return true; }
        if (isJaDoc && want === "en") { location.replace(goEn()); return true; }
        return false;
    }
    window.addEventListener("pageshow", function (e) { if (e.persisted) decide(); });
    if (decide()) return;

    // A Japanese page: links to pages that have a Japanese version go to ja/ (same anchor)
    function toJa(a) {
        var href = a.getAttribute("href") || "";
        var m = href.match(/^\.\.\/en\/([^\/?#]+)([?#].*)?$/);
        if (m && JA_PAGES.indexOf(m[1]) >= 0) a.setAttribute("href", m[1] + (m[2] || ""));
    }
    if (underJa) {
        var links = document.querySelectorAll("a[href^='../en/']");
        for (var i = 0; i < links.length; i++) toJa(links[i]);
        document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a[href^='../en/']"); if (a) toJa(a); }, true);
    }

    // Pages without the hub's menu bar (edition and studio guides): a slim top bar with the way back to the manual home + the switch
    function topBar() {
        if (document.querySelector(".navbar") || document.getElementById("iw-doc-top") || page === "index.html") return;
        var bar = document.createElement("div");
        bar.id = "iw-doc-top";
        var home = isJaDoc ? String.fromCharCode(0x30db, 0x30fc, 0x30e0) : "Home";   // one word, never two lines (ja: ホーム)
        bar.innerHTML = '<a class="iw-doc-home" href="index.html"><span aria-hidden="true">&larr;</span> ' + home + '</a><span id="iw-doc-lang"></span>';
        document.body.insertBefore(bar, document.body.firstChild);
        var st = document.createElement("style");
        st.textContent = "html{scroll-padding-top:52px}" +
            "#iw-doc-top{position:sticky;top:0;z-index:2147483000;display:flex;align-items:center;justify-content:space-between;gap:12px;box-sizing:border-box;" +
            "width:100%;height:44px;padding:0 16px;margin:0 0 8px;background:rgba(13,15,20,0.96);border-bottom:1px solid #2a3040;font:14px/1.2 system-ui,-apple-system,'Segoe UI',sans-serif}" +
            "#iw-doc-top .iw-doc-home{color:#e6e9ee;text-decoration:none;font-weight:600;white-space:nowrap}" +
            "#iw-doc-top .iw-doc-home:hover{color:#4fa3e3}";
        document.head.appendChild(st);
    }

    function mount() {
        topBar();
        var box = document.getElementById("iw-doc-lang");
        var navUl = !box && document.querySelector(".navbar-collapse ul.nav");
        if (navUl) {   // a menu bar page without the switch's place (e.g. generated tools.html): add it at the end
            var li = document.createElement("li");
            li.className = "nav-lang-item";
            li.style.cssText = "list-style:none;display:flex;align-items:center;margin:10px 0 0 8px";
            li.innerHTML = '<span id="iw-doc-lang"></span>';
            navUl.appendChild(li);
            box = li.firstChild;
        }
        if (!box || !hasJa) { if (box && box.parentNode) (box.parentNode.id === "iw-doc-top" ? box : box.parentNode).style.display = "none"; return; }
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

// Phones (below 600 px): a table whose cells get squeezed (a column a few characters wide, or wider than the screen) shows each row
// as a small card instead, each value under its column name (manual CSS: table.iw-stack in doc_mobile.css). Wider screens keep the table.
(function () {
    var SKIP = ".ctl-table, .sdk-ref, .node-doc-table-el";
    function squeezed(t) {
        if (t.scrollWidth > t.clientWidth + 2) return true;
        var cs = t.querySelectorAll("td, th");
        for (var i = 0; i < cs.length; i++) {
            var c = cs[i], b = c.getBoundingClientRect(), fs = parseFloat(getComputedStyle(c).fontSize) || 15;
            if (b.width < fs * 9.5 && c.textContent.trim().length > 14 && b.height > fs * 6) return true;
        }
        return false;
    }
    function label(t) {
        var head = t.tHead && t.tHead.rows[0];
        if (!head && t.rows.length && !t.rows[0].querySelector("td")) head = t.rows[0];
        if (!head || head.querySelector("[colspan]:not([colspan='1'])") || t.querySelector("[rowspan]:not([rowspan='1'])")) return;
        head.classList.add("iw-stack-head");
        var names = [].map.call(head.cells, function (c) { return c.textContent.replace(/\s+/g, " ").trim(); });
        for (var r = 0; r < t.rows.length; r++) {
            if (t.rows[r] === head) continue;
            for (var k = 0, col = 0; k < t.rows[r].cells.length; k++) {   // a cell spanning columns gets no name
                var c = t.rows[r].cells[k];
                if (k > 0 && c.colSpan === 1 && names[col]) c.setAttribute("data-label", names[col]);
                col += c.colSpan;
            }
        }
    }
    var lastW = 0;
    function run() {
        if (innerWidth === lastW) return;
        lastW = innerWidth;
        var ts = document.querySelectorAll("table");
        for (var i = 0; i < ts.length; i++) {
            var t = ts[i];
            if (t.matches(SKIP) || t.closest("pre")) continue;
            t.classList.remove("iw-stack");
            if (innerWidth < 600 && t.rows.length > 1 && squeezed(t)) { label(t); t.classList.add("iw-stack"); }
        }
    }
    var timer;
    addEventListener("resize", function () { clearTimeout(timer); timer = setTimeout(run, 150); });
    if (document.readyState === "loading") addEventListener("DOMContentLoaded", run); else run();
    addEventListener("load", function () { lastW = 0; run(); });   // again once pictures have their size
})();

// YouTube links play inside the page (a player over the page), never in a new tab. a.yt tiles have their own in-place player.
(function () {
    function ytInfo(href) {
        var m = /^https?:\/\/(?:www\.)?(?:youtu\.be\/([\w-]{11})|youtube\.com\/(?:watch\?(?:[^#]*&)?v=([\w-]{11})|embed\/([\w-]{11})|shorts\/([\w-]{11})))/.exec(href || "");
        if (!m) return null;
        var id = m[1] || m[2] || m[3] || m[4], list = /[?&]list=([\w-]+)/.exec(href), t = /[?&]t=(\d+)/.exec(href);
        return { id: id, list: list ? list[1] : "", start: t ? t[1] : "" };
    }
    var box = null;
    function close() { if (box) { box.remove(); box = null; document.removeEventListener("keydown", onKey); } }
    function onKey(e) { if (e.key === "Escape") close(); }
    function play(v, title) {
        close();
        box = document.createElement("div");
        box.setAttribute("role", "dialog"); box.setAttribute("aria-label", title || "Video");
        box.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box";
        var wrap = document.createElement("div");
        wrap.style.cssText = "position:relative;width:min(1100px,100%,calc((100vh - 64px) * 16 / 9));aspect-ratio:16/9;background:#000;border-radius:8px;box-shadow:0 8px 40px rgba(0,0,0,.6)";
        var f = document.createElement("iframe");
        f.referrerPolicy = "strict-origin-when-cross-origin";
        f.src = "https://www.youtube-nocookie.com/embed/" + v.id + "?autoplay=1&rel=0" + (v.list ? "&list=" + v.list : "") + (v.start ? "&start=" + v.start : "");
        f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.title = title || "Video";
        f.style.cssText = "position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:8px";
        var x = document.createElement("button");
        x.type = "button"; x.textContent = String.fromCharCode(215); x.title = "Close (Esc)"; x.setAttribute("aria-label", "Close");
        x.style.cssText = "position:absolute;top:-14px;right:-14px;width:34px;height:34px;border-radius:50%;border:1px solid #555;background:#1b1f27;color:#fff;font-size:22px;line-height:30px;cursor:pointer;padding:0";
        x.onclick = close;
        wrap.appendChild(f); wrap.appendChild(x); box.appendChild(wrap);
        box.addEventListener("click", function (e) { if (e.target === box) close(); });
        document.addEventListener("keydown", onKey);
        document.body.appendChild(box);
        x.focus();
    }
    document.addEventListener("click", function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest && e.target.closest("a[href]");
        if (!a || a.classList.contains("yt")) return;
        var v = ytInfo(a.href);
        if (!v) return;
        e.preventDefault();
        play(v, (a.textContent || "").trim());
    });
})();
