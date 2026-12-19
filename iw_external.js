// Copyright (c) 2026 Photron USA Inc. - All rights reserved.

// Another IW page (a studio, a dashboard) shows as a layer over this one instead of a new tab or window, which keeps the
// workflow alive; IWHome.go() is every studio's way back. IW's own window also: stock CEF has no H.264, so a <video> it
// can't play offers the user's browser, and the manual and guides open there.
(function () {
    let inIw = !!window.iwNative;
    try { inIw = inIw || !!window.top.iwNative; } catch (e) { /* another site above */ }
    const T = (s) => (typeof window.tr === "function" ? window.tr(s) : s);
    const MANUAL = /\/(?:ja\/)?(manual|user_guide|aistudio|app_sdk|codegen|fastcam_guide|streamcam_guide|genai|infinicam|knowledge_studio|live_boards|mcp|motionstudio|optimizationstudio|planttwin|thermalstudio|trackingstudio|volumetric|simstudio|tomographystudio|inspectionstudio|anomalystudio|spcstudio|camerastudio|cadstudio|splatstudio|clip_analysis|clips|tools|viewer|browser|app_menu|network_manager|flowgraph|plugin_sdk|toolbox|parameter_editor|path_editor|cameras_nodes|utilities|data_science|gui_designer|install|editions_guide|gpu_profiler|infinicam_quickstart|[a-z_]+_edition)\.html$/;   // the manual and the guides (ja/: the Japanese pages)
    const IS_TOP = window.top === window;
    const LAYER_FRAME = "iw-layer-frame";
    const inLayer = !IS_TOP && !!window.frameElement && window.frameElement.id === LAYER_FRAME;
    const hub = () => window.top.IWLayer;

    // The host binds the main frame only: a page in the layer uses the top page's binding, before its own code looks
    if (inIw && inLayer && hub())
        window.iwNative = hub().binding;

    // Home: back to the editor (an edition's home, in an edition) without ending the session.
    // A studio that loaded its own graph names it (window.IWStudioGraph): Home clears that graph first, never a user's workflow.
    async function clearStudioGraph() {
        const studio = window.IWStudioGraph;
        if (!studio) return;
        try {
            await Promise.race([
                fetch("/studio_home/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ studio }) }),
                new Promise((r) => setTimeout(r, 4000)),
            ]);
        } catch (e) { /* the server is gone: nothing to clear */ }
    }
    async function goHome() {
        await clearStudioGraph();
        leave();
    }
    function leave() {
        try {
            if (inLayer && hub())
                return hub().close();
        } catch (e) { /* not ours */ }
        try {
            if (window.opener && window.opener.location.origin === location.origin) {
                window.opener.focus();
                window.close();
                return;
            }
        } catch (e) { /* another site opened this */ }
        location.href = "/";   // this studio was the only page: the editor takes its place
    }
    window.IWHome = { go: goHome, leave };   // leave: back without clearing (the graph went to the editor on purpose)

    // The editor's own studios (overlays over the graph): a Home button beside each one's close, in that button's own style.
    // Home closes the studio and shows the edition's front page (the plain editor when there is none).
    const STUDIO_CLOSE = ["#ms-close", "#ms-l-close", "#spc-close", "#th-close", "#tk-close", "#pt-close", "#as4-close", "#cs3-close",
        "#ss-close", "#os5-close", ".ks-ibtn[data-a=close]", ".cs-ibtn[data-a=close]"].join(",");
    function addStudioHome(close) {
        close.dataset.iwHome = "1";
        const b = document.createElement(close.tagName === "SPAN" ? "span" : "button");
        if (b.tagName === "BUTTON") b.type = "button";
        else b.setAttribute("role", "button");
        b.className = (close.className || "") + " iw-studio-home";
        b.setAttribute("style", (close.getAttribute("style") || "") + ";width:auto;display:inline-flex;align-items:center;gap:6px;padding:0 10px;margin-right:6px;cursor:pointer");
        b.title = T("Home");
        b.innerHTML = '<i class="bi bi-house"></i><span></span>';
        b.querySelector("span").textContent = T("Home");
        b.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            close.click();
            if (window.IWEditionHome) window.IWEditionHome.show();
        });
        close.parentNode.insertBefore(b, close);
        const cs = getComputedStyle(close);
        if (cs.position === "absolute" || cs.position === "fixed") {   // a close pinned to a corner (Motion Studio's launcher): Home just left of it
            b.style.position = cs.position;
            b.style.top = cs.top;
            b.style.right = (parseFloat(cs.right) || 0) + (close.offsetWidth || 32) + 6 + "px";
            b.style.marginRight = "0";
        }
    }
    if (IS_TOP && !inLayer) {
        let queued = false;
        const scan = () => {
            queued = false;
            if (!document.getElementById("graph")) return;   // the editor page only
            document.querySelectorAll(STUDIO_CLOSE).forEach((c) => { if (!c.dataset.iwHome && c.parentNode) addStudioHome(c); });
        };
        const watch = () => new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(scan); } })
            .observe(document.body, { childList: true, subtree: true });
        if (document.body) watch();
        else document.addEventListener("DOMContentLoaded", watch);
    }

    function openInBrowser(url) {
        const u = new URL(url, location.href);
        return fetch("/open_in_browser/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: u.pathname + u.search + u.hash }) }).then((r) => r.json());
    }

    // Where a URL goes from a new-window request
    function route(url) {
        const u = new URL(url, location.href);
        if (u.origin !== location.origin)
            return /^https?:$/.test(u.protocol) ? "external" : "";
        if (MANUAL.test(u.pathname))
            return inIw ? "browser" : "";   // a browser keeps its own tab for the manual and guides
        if (u.pathname === "/" || u.pathname === "/index.html")
            return "root";   // never loaded here: the root handler ends the session
        const name = u.pathname.split("/").pop();
        if (/(file|export|download)/i.test(name) && !/\.html?$/i.test(name))
            return "download";
        const ext = /\.([a-z0-9]+)$/i.exec(name);
        if (ext && !/^(html?|png|jpe?g|gif|webp|svg|pdf)$/i.test(ext[1]))
            return "download";
        return "layer";
    }

    function download(url) {
        const a = document.createElement("a");
        a.href = url;
        a.download = "";
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        a.remove();
    }

    // true: handled here
    function dispatch(url) {
        const to = route(url);
        if (to === "browser")
            openInBrowser(url);
        else if (to === "download")
            download(new URL(url, location.href).href);
        else if (to === "root")
            hub().root();
        else if (to === "layer")
            hub().open(new URL(url, location.href).href);
        return to === "browser" || to === "download" || to === "root" || to === "layer";
    }

    const realOpen = window.open;
    window.open = function (url, ...rest) {
        try {
            if (url && dispatch(url))
                return null;
        } catch (e) { /* a bad URL: as usual */ }
        return realOpen.call(window, url, ...rest);   // the host sends an outside address to the user's browser
    };
    document.addEventListener("click", (e) => {
        const a = e.target.closest && e.target.closest("a[href]");
        if (inIw && a && a.origin === location.origin && MANUAL.test(a.pathname)) {
            e.preventDefault();
            e.stopPropagation();
            openInBrowser(a.href);
        }
    }, true);

    // After the page's handlers, so one that decides for itself still wins
    function onLink(e) {
        if (e.defaultPrevented || (e.type === "auxclick" && e.button !== 1))
            return;
        const a = e.target.closest && e.target.closest("a[href]");
        if (!a || a.hasAttribute("download") || !a.getAttribute("href") || a.getAttribute("href").startsWith("#"))
            return;
        const newWindow = a.target === "_blank" || e.type === "auxclick" || e.ctrlKey || e.shiftKey || e.metaKey;
        if (a.origin === location.origin) {
            if (newWindow) {
                e.preventDefault();
                dispatch(a.href);
            }
        } else if (inLayer && !newWindow) {   // would load the site inside the layer
            e.preventDefault();
            realOpen.call(window, a.href, "_blank");
        }
    }
    window.addEventListener("click", onLink);
    window.addEventListener("auxclick", onLink);

    // Pages with no script tag of their own, in the layer or in a panel of this page, get the same rules
    document.addEventListener("load", (e) => {
        if (e.target.tagName !== "IFRAME")
            return;
        try {
            const d = e.target.contentDocument;
            if (d && d.location.origin === location.origin && d.head && !d.querySelector('script[src$="iw_external.js"]')) {
                const s = d.createElement("script");
                s.src = "/iw_external.js";
                d.head.appendChild(s);
            }
        } catch (err) { /* another site */ }
    }, true);

    if (inLayer) {
        window.close = () => hub().close();   // a frame can't close itself: a studio's own close, and its "opened in the editor"
        if (window.navigation)
            window.navigation.addEventListener("navigate", (e) => {   // what a click can't see: location.href = "/" in a page's own code
                if (!e.cancelable || e.downloadRequest !== null)
                    return;
                const d = new URL(e.destination.url);
                if (d.origin === location.origin && route(d.href) === "root") {
                    e.preventDefault();
                    hub().root();
                } else if (d.origin !== location.origin && /^https?:$/.test(d.protocol)) {
                    e.preventDefault();
                    realOpen.call(window, d.href, "_blank");
                }
            });
    }

    function onEscape(e) {
        if (e.key !== "Escape" || e.defaultPrevented || document.fullscreenElement || !hub() || !hub().isOpen())
            return;
        const t = e.target;
        if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
            return;
        if ([...document.querySelectorAll(".ui-dialog, [role=dialog], dialog[open]")].some((d) => d.getClientRects().length))
            return;   // the page's own dialog takes it
        if (inLayer && window.IWStudioGraph)
            return void goHome();   // as Home: the studio's own graph goes with it
        hub().close();
    }
    window.addEventListener("keydown", onEscape);

    if (IS_TOP && !window.IWLayer) {
        const native = inIw ? window.iwNative : null;
        const STYLE = `html.iw-layer-on body > *:not(#iw-layer) { visibility: hidden !important; }
#iw-layer { position: fixed; inset: 0; z-index: 2147483647; display: flex; flex-direction: column; background: rgb(28,28,28); }
#iw-layer .iw-layer-close { position: absolute; top: 5px; right: 6px; z-index: 1; width: 26px; height: 22px; padding: 0; cursor: pointer; font-size: 16px; line-height: 18px; background: #232326; color: #ddd; border: 1px solid #3a3a3a; border-radius: 4px; }
#iw-layer .iw-layer-close:hover { color: gold; }
#iw-layer .iw-layer-close[hidden] { display: none; }
#${LAYER_FRAME} { flex: 1; width: 100%; border: 0; background: rgb(28,28,28); }`;
        let box = null, turn = 0;
        const views = new Set();

        // Views belong to this page's context, so a removed frame doesn't close its own: they are kept here
        const binding = native && {
            version: native.version, read: native.read, stats: native.stats,
            attach: async (name) => {
                const mine = turn, id = await native.attach(name);
                if (mine === turn)
                    views.add(id);
                else
                    native.detach(id);
                return id;
            },
            detach: (id) => { views.delete(id); native.detach(id); },
        };

        function close() {
            if (!box)
                return;
            turn++;
            box.remove();   // the frame goes with it, and its sockets and timers
            box = null;
            if (native)
                views.forEach((id) => native.detach(id));
            views.clear();
            document.documentElement.classList.remove("iw-layer-on");
            window.focus();
        }

        function open(url) {
            close();
            if (!document.getElementById("iw-layer-style")) {
                const s = document.createElement("style");
                s.id = "iw-layer-style";
                s.textContent = STYLE;
                document.head.appendChild(s);
            }
            box = document.createElement("div");
            box.id = "iw-layer";
            const x = document.createElement("button");
            x.className = "iw-layer-close";
            x.type = "button";
            x.textContent = "×";
            x.title = T("Close");
            x.addEventListener("click", close);
            const f = document.createElement("iframe");
            f.id = LAYER_FRAME;
            f.allow = "fullscreen; camera; microphone; clipboard-write; autoplay";
            f.addEventListener("load", () => {
                try {
                    if (!f.contentDocument.querySelector("dialog[open]"))   // a prompt that came up before the load keeps the focus
                        f.focus();
                    x.hidden = !!f.contentDocument.querySelector("#ics-exit, #fcs-exit, #bcs-close, .iw-home");   // the page has its own way out
                } catch (e) { f.focus(); /* not ours */ }
            });
            f.src = url;
            box.append(f, x);
            document.body.appendChild(box);
            document.documentElement.classList.add("iw-layer-on");
        }

        // Back to the page underneath. With none, this studio is the window's only page: the editor takes its place
        function root() {
            if (box)
                return close();
            if (location.pathname !== "/" && location.pathname !== "/index.html")
                location.href = "/";
        }

        window.IWLayer = { open, close, root, binding, isOpen: () => !!box, views: () => views.size };
    }

    if (!inIw)
        return;   // the rest is IW's own window only

    function offer(video) {
        if (video._iwOffer)
            return;
        video._iwOffer = true;
        const box = document.createElement("div");
        box.className = "iw-video-offer";
        box.style.cssText = "position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;text-align:center;padding:16px;background:#14161a;color:#e8eaed;font-size:14px;z-index:5;";
        const text = document.createElement("div");
        text.textContent = T("This window can't play this video (H.264).");
        box.appendChild(text);
        const same = new URL(video.currentSrc || video.src, location.href).origin === location.origin;
        const src = video.currentSrc || video.src;
        if (same && !src.startsWith("blob:")) {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = T("Open in browser");
            b.style.cssText = "padding:6px 14px;border-radius:6px;border:1px solid #5a6270;background:#2a2f38;color:#fff;cursor:pointer;";
            const note = document.createElement("div");
            note.style.cssText = "font-size:12px;opacity:.75;";
            b.addEventListener("click", (e) => {
                e.stopPropagation();
                openInBrowser(src).then((r) => { note.textContent = r && r.ok ? T("If the browser can't play it either, use another player.") : T("No browser could be opened."); });
            });
            box.appendChild(b);
            box.appendChild(note);
        }
        const host = video.parentNode;
        if (window.getComputedStyle(host).position === "static")
            host.style.position = "relative";
        video.style.visibility = "hidden";
        host.appendChild(box);
    }

    // error 4 is also a missing file: only a file that is there means the codec
    document.addEventListener("error", (e) => {
        const v = e.target;
        if (!v || v.tagName !== "VIDEO" || !v.error || (v.error.code !== 4 && v.error.code !== 3))
            return;
        const src = v.currentSrc || v.src;
        if (!src || src.startsWith("blob:"))
            return offer(v);
        fetch(src, { method: "HEAD" }).then((r) => { if (r.ok) offer(v); }, () => {});
    }, true);
})();
