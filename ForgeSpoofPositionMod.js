(() => {
'use strict';

/* Cookie Forge spoof-position companion.
 * Positioning is owned by Forge.js; this module only requests a refresh
 * on viewport changes. It intentionally creates no animation loop.
 */
const CF = window.CookieForge;
if (!CF?.ui?.syncSpoof) {
    console.warn('[Cookie Forge] Load Forge.js before the spoof-position companion.');
    return;
}
const refresh = () => CF.ui.syncSpoof();
const events = ['resize','scroll','orientationchange'];
for (const event of events) window.addEventListener(event, refresh, {passive:true});
window.visualViewport?.addEventListener('resize', refresh, {passive:true});
window.visualViewport?.addEventListener('scroll', refresh, {passive:true});

const observer = new ResizeObserver(refresh);
const nativeCounter = document.getElementById('cookies');
if (nativeCounter) observer.observe(nativeCounter);

CF.cleanup?.push(() => {
    for (const event of events) window.removeEventListener(event, refresh);
    window.visualViewport?.removeEventListener('resize', refresh);
    window.visualViewport?.removeEventListener('scroll', refresh);
    observer.disconnect();
});
window.CookieForgeSpoofPosition = {
    position: refresh,
    stop() {
        for (const event of events) window.removeEventListener(event, refresh);
        window.visualViewport?.removeEventListener('resize', refresh);
        window.visualViewport?.removeEventListener('scroll', refresh);
        observer.disconnect();
    }
};
refresh();
console.info('[Cookie Forge] Spoof positioning delegated to the master renderer.');
})();