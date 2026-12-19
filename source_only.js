// Copyright (c) 2026 Photron USA Inc. - All rights reserved.

// Help pages on an installed build: hides what edition.py SOURCE_ONLY does not offer there. Needs /iw_edition.js first.
(function () {
    const hidden = Object.values(window.IW_STUDIOS || {}).some((s) => s.hidden);
    if (!hidden) return;
    const hide = (el) => { el.style.display = "none"; };
    document.querySelectorAll("[data-source-only]").forEach(hide);
    // a manual section: from its heading up to the heading named in data-source-only-until
    document.querySelectorAll("[data-source-only-until]").forEach((h) => {
        const end = document.getElementById(h.dataset.sourceOnlyUntil);
        for (let e = h; e && e !== end; e = e.nextElementSibling) hide(e);
    });
})();
