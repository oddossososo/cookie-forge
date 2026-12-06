(() => {
'use strict';

/* ============================================================
   FORGE-GUI — UI ENHANCEMENT LAYER
   Adds title branding, minimize/restore, cookie-counter positioning
   and hotkeys. Safe to load after Forge.js.
   ============================================================ */

const START = () => {
    const root = document.querySelector('#CF4_ROOT');
    const win = document.querySelector('#CF4_WINDOW');
    const header = document.querySelector('#CF4_HEADER');

    if (!root || !win || !header) return false;
    if (document.querySelector('#FGUI_MINIMIZE')) return true;

    /* ---------- CSS ---------- */
    const style = document.createElement('style');
    style.id = 'FORGE_GUI_STYLE';
    style.textContent = `
#CF4_WINDOW.fgui-minimized {
    width:260px !important;
    height:auto !important;
    min-height:0 !important;
    border-radius:16px !important;
    transform:translate(-50%,-50%) scale(.98) !important;
}
#CF4_WINDOW.fgui-minimized #CF4_BODY {
    display:none !important;
}
#CF4_WINDOW.fgui-minimized #CF4_HEADER {
    border-bottom:0 !important;
}
#CF4_HEADER {
    user-select:none;
}
.FGUI_CONTROLS {
    display:flex;
    align-items:center;
    gap:7px;
    margin-left:auto;
}
.FGUI_BTN {
    width:34px;
    height:30px;
    display:grid;
    place-items:center;
    padding:0;
    border:1px solid rgba(0,234,255,.28);
    border-radius:8px;
    background:rgba(0,234,255,.045);
    color:var(--cf-accent,#00eaff);
    font:900 14px/1 monospace;
    cursor:pointer;
    transition:transform .14s,background .14s,border-color .14s,box-shadow .14s;
}
.FGUI_BTN:hover {
    transform:translateY(-1px);
    background:rgba(0,234,255,.12);
    border-color:var(--cf-accent,#00eaff);
    box-shadow:0 0 14px var(--cf-glow,rgba(0,234,255,.42));
}
.FGUI_BTN:active { transform:scale(.94); }
.FGUI_ARCHIVE_BADGE {
    display:inline-flex;
    align-items:center;
    gap:6px;
    margin-top:5px;
    padding:3px 7px;
    border:1px solid rgba(114,255,203,.42);
    border-radius:5px;
    background:rgba(114,255,203,.07);
    color:#72ffcb;
    font:800 7px monospace;
    letter-spacing:1px;
    line-height:1.3;
}
.FGUI_MINI_ICON {
    width:12px;
    height:2px;
    display:block;
    border-radius:2px;
    background:currentColor;
}

#FORGE_GUI_RESTORE {
    position:fixed;
    right:18px;
    bottom:18px;
    z-index:2147483646;
    display:none;
    align-items:center;
    gap:9px;
    padding:11px 14px;
    border:1px solid var(--cf-accent,#00eaff);
    border-radius:12px;
    background:rgba(3,9,19,.9);
    color:var(--cf-text,#e8fcff);
    box-shadow:0 0 24px var(--cf-glow,rgba(0,234,255,.42));
    backdrop-filter:blur(12px);
    font:900 10px monospace;
    letter-spacing:1.5px;
    cursor:pointer;
}
#FORGE_GUI_RESTORE.show { display:flex; animation:FGUI_IN .18s ease-out; }
@keyframes FGUI_IN {
    from { opacity:0; transform:translateY(8px) scale(.96); }
    to { opacity:1; transform:none; }
}
#FORGE_GUI_RESTORE b { color:var(--cf-accent,#00eaff); }

/* ---------- MOTION + FINISHING ---------- */
@keyframes FGUI_WINDOW_IN {
    from { opacity:0; transform:translate(-50%,-47%) scale(.965); filter:blur(7px); }
    to { opacity:1; transform:translate(-50%,-50%) scale(1); filter:blur(0); }
}
#CF4_WINDOW:not(.fgui-minimized) { animation:FGUI_WINDOW_IN .42s cubic-bezier(.2,.8,.2,1) both; }
#CF4_WINDOW::before {
    content:""; position:absolute; inset:0; pointer-events:none; z-index:3;
    border-radius:inherit; opacity:.22;
    background:linear-gradient(115deg,transparent 20%,rgba(255,255,255,.09) 43%,transparent 58%);
    transform:translateX(-130%); animation:FGUI_SHEEN 8s ease-in-out infinite;
}
@keyframes FGUI_SHEEN { 0%,65% { transform:translateX(-130%); } 85%,100% { transform:translateX(130%); } }
.CF4_CARD {
    position:relative; overflow:hidden;
    transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease,background .2s ease;
}
.CF4_CARD:hover {
    transform:translateY(-3px);
    border-color:color-mix(in srgb,var(--cf-accent) 55%,transparent);
    box-shadow:0 10px 28px rgba(0,0,0,.25),0 0 18px var(--cf-glow);
}
.CF4_BUTTON,.CF4_TAB,.FGUI_BTN {
    transition:transform .16s ease,filter .16s ease,box-shadow .16s ease,background .16s ease,border-color .16s ease;
}
.CF4_BUTTON:hover,.CF4_TAB:hover { transform:translateY(-2px); filter:brightness(1.18); }
.CF4_BUTTON:active,.CF4_TAB:active { transform:translateY(0) scale(.97); }
.CF4_TAB.active { box-shadow:inset 3px 0 var(--cf-accent),0 0 16px color-mix(in srgb,var(--cf-accent) 13%,transparent); }
#CF4_WORKSPACE > * { animation:FGUI_CONTENT_IN .24s ease both; }
@keyframes FGUI_CONTENT_IN { from { opacity:0; transform:translateY(7px); } to { opacity:1; transform:none; } }
#CF4_TOUR {
    backdrop-filter:blur(10px);
    background:rgba(1,5,14,.76);
    animation:FGUI_FADE_IN .22s ease both;
}
#CF4_TOUR_BOX {
    position:relative; overflow:hidden;
    border:1px solid color-mix(in srgb,var(--cf-accent) 72%,transparent);
    border-radius:18px;
    background:linear-gradient(145deg,rgba(10,25,42,.98),rgba(8,7,25,.97));
    box-shadow:0 24px 90px rgba(0,0,0,.65),0 0 38px var(--cf-glow);
    animation:FGUI_TOUR_POP .28s cubic-bezier(.2,.8,.2,1) both;
}
#CF4_TOUR_BOX::before {
    content:""; position:absolute; inset:0 0 auto; height:3px;
    background:linear-gradient(90deg,var(--cf-accent),var(--cf-accent2),var(--cf-accent));
    background-size:200% 100%; animation:FGUI_GRADIENT 3s linear infinite;
}
#CF4_TOUR_TITLE { color:#fff; text-shadow:0 0 16px var(--cf-accent); letter-spacing:2px; }
#CF4_TOUR_TEXT { color:#c5d8e4; line-height:1.7; }
#CF4_TOUR_PROGRESS { text-transform:uppercase; }
@keyframes FGUI_FADE_IN { from { opacity:0; } to { opacity:1; } }
@keyframes FGUI_TOUR_POP { from { opacity:0; transform:translateY(12px) scale(.97); } to { opacity:1; transform:none; } }
@keyframes FGUI_GRADIENT { to { background-position:200% 0; } }
@media (prefers-reduced-motion: reduce) {
    #CF4_WINDOW,#CF4_WINDOW::before,.CF4_CARD,.CF4_BUTTON,.CF4_TAB,#CF4_TOUR,#CF4_TOUR_BOX,#CF4_WORKSPACE > * {
        animation:none !important; transition:none !important;
    }
}

@media (max-width:600px) {
    #CF4_WINDOW { width:96vw !important; height:90vh !important; }
    #CF4_NAV { width:155px !important; }
    .CF4_TITLE { font-size:15px !important; letter-spacing:2px !important; }
}
`;
    root.appendChild(style);

    /* ---------- TITLE ---------- */
    const title = header.querySelector('.CF4_TITLE');
    if (title) title.textContent = 'FORGE-GUI';

    const sub = header.querySelector('.CF4_SUB');
    if (sub) sub.textContent = 'HOLOGRAPHIC CONTROL SYSTEM';

    /* ---------- ARCHIVED VERSION INDICATOR ---------- */
    document.querySelectorAll('#FGUI_LATEST_ARCHIVED').forEach(el => el.remove());
    const archiveBadge = document.createElement('div');
    archiveBadge.id = 'FGUI_LATEST_ARCHIVED';
    archiveBadge.className = 'FGUI_ARCHIVE_BADGE';
    archiveBadge.textContent = 'LATEST VERSION — ARCHIVED · v' +
        (window.CookieForge?.version || '4.0.0');
    if (sub?.parentElement) sub.parentElement.appendChild(archiveBadge);

    /* ---------- CONTROLS ---------- */
    const controls = document.createElement('div');
    controls.className = 'FGUI_CONTROLS';

    const minimize = document.createElement('button');
    minimize.id = 'FGUI_MINIMIZE';
    minimize.className = 'FGUI_BTN';
    minimize.type = 'button';
    minimize.title = 'Minimize Forge-GUI (M)';
    minimize.setAttribute('aria-label', 'Minimize Forge-GUI');
    minimize.innerHTML = '<span class="FGUI_MINI_ICON"></span>';

    controls.appendChild(minimize);
    header.appendChild(controls);

    /* ---------- RESTORE CHIP ---------- */
    const restore = document.createElement('button');
    restore.id = 'FORGE_GUI_RESTORE';
    restore.type = 'button';
    restore.innerHTML = '<b>◆</b> FORGE-GUI <span>RESTORE</span>';
    root.appendChild(restore);

    const setMinimized = value => {
        win.classList.toggle('fgui-minimized', value);
        restore.classList.toggle('show', value);
        minimize.title = value ? 'Restore Forge-GUI' : 'Minimize Forge-GUI (M)';
        minimize.setAttribute('aria-label', value ? 'Restore Forge-GUI' : 'Minimize Forge-GUI');
        try { localStorage.setItem('ForgeGUI_Minimized', value ? '1' : '0'); } catch {}
    };

    const toggle = () => setMinimized(!win.classList.contains('fgui-minimized'));
    minimize.addEventListener('click', toggle);
    restore.addEventListener('click', () => setMinimized(false));

    const keydown = e => {
        if (e.key.toLowerCase() === 'm' && !e.ctrlKey && !e.altKey && !e.metaKey) {
            const tag = document.activeElement?.tagName;
            if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') toggle();
        }
    };
    document.addEventListener('keydown', keydown);

    /* ---------- CLEANUP ---------- */
    const oldDestroy = window.CookieForge?.destroy;
    if (typeof oldDestroy === 'function' && !oldDestroy.__forgeGuiWrapped) {
        const wrapped = () => {
            document.querySelector('#FORGE_GUI_STYLE')?.remove();
            document.querySelector('#FORGE_GUI_RESTORE')?.remove();
            document.querySelector('#FGUI_LATEST_ARCHIVED')?.remove();
            document.removeEventListener('keydown', keydown);
            oldDestroy();
        };
        wrapped.__forgeGuiWrapped = true;
        window.CookieForge.destroy = wrapped;
    }

    /* ---------- SAVED STATE ---------- */
    try {
        if (localStorage.getItem('ForgeGUI_Minimized') === '1') setMinimized(true);
    } catch {}

    console.log('[Forge-GUI] UI enhancement loaded. Cookie counter repositioned. Press M to minimize/restore.');
    return true;
};

if (!START()) {
    let tries = 0;
    const timer = setInterval(() => {
        if (START() || ++tries > 100) clearInterval(timer);
    }, 50);
}
})();
