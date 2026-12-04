(() => {
'use strict';

/* ============================================================
   COOKIE FORGE — SINGLE-FILE LOADER
   Downloads one combined bundle instead of seven separate files.
   ============================================================ */

const URL = 'https://raw.githubusercontent.com/oddossososo/cookie-forge/main/ForgeBundle.js';

(async () => {
    try {
        console.log('[Cookie Forge] Downloading single-file bundle...');

        const response = await fetch(URL + '?v=' + Date.now(), {
            cache: 'no-store'
        });
        if (!response.ok) {
            throw new Error('ForgeBundle.js: HTTP ' + response.status);
        }

        const code = await response.text();
        if (!code.trim()) throw new Error('ForgeBundle.js is empty');

        // Validate syntax before executing anything.
        new Function(code);

        const script = document.createElement('script');
        script.textContent = code + '\n//# sourceURL=' + URL;
        (document.head || document.documentElement).appendChild(script);
        script.remove();

        const status = {
            forge: !!window.CookieForge,
            bigEngine: !!window.ForgeBig,
            bigMode: !!window.ForgeBigMode,
            bigCookies: !!window.ForgeBigCookies,
            bigBridge: !!window.CookieForge?.game?.__forgeBigBridgeInstalled,
            gui: !!document.querySelector('#FGUI_MINIMIZE'),
            spoofPosition: !!window.CookieForgeSpoofPosition
        };

        window.ForgeModLoad = {
            ready: Object.values(status).every(Boolean),
            status
        };

        console.table(status);
        console.log(
            window.ForgeModLoad.ready
                ? '[Cookie Forge] FULLY LOADED from one bundle!'
                : '[Cookie Forge] Loaded with missing components. Check status.'
        );
    } catch (error) {
        window.ForgeModLoad = { ready: false, error: String(error) };
        console.error('[Cookie Forge] LOAD FAILED:', error);
    }
})();
})();