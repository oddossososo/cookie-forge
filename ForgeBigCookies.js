(() => {
'use strict';

/* COOKIE FORGE BIG COOKIES 3.0
 * Single source of truth: ForgeBigMode.
 * Does not hide the native counter with display:none and creates no RAF loop.
 */
const CF = window.CookieForge;
const Big = window.ForgeBig;
const Game = window.Game;
const Mode = window.ForgeBigMode;
if (!CF || !Big || !Game || !Mode) {
    console.error('[Forge Big Cookies] Load Forge.js, ForgeBig.js and ForgeBigMod.js first.');
    return;
}

function current() {
    return Mode.getCookies();
}
function apply(value, announce = true) {
    try {
        const result = Mode.setCookies(Big.d(value).sci(24));
        CF.ui.syncSpoof?.();
        if (announce) CF.showNews?.('BIG COOKIES', 'SET ' + current().sci(14));
        return !!result;
    } catch (error) {
        console.error('[Forge Big Cookies]', error);
        return false;
    }
}
function add(value) {
    try {
        const result = Mode.addCookies(Big.d(value).sci(24));
        CF.ui.syncSpoof?.();
        return !!result;
    } catch (error) {
        console.error('[Forge Big Cookies]', error);
        return false;
    }
}
function patchShopping() {
    for (const el of document.querySelectorAll('.product, .crate, .productBox')) {
        if (el.dataset.forgeShoppingPatched === '1') continue;
        el.dataset.forgeShoppingPatched = '1';
        el.addEventListener('mouseenter', () => {
            document.title = 'Cookie Forge — Shopping Mode';
        }, {passive:true});
        el.addEventListener('mouseleave', () => {
            document.title = 'Cookie Clicker';
        }, {passive:true});
    }
}
const observer = new MutationObserver(patchShopping);
observer.observe(document.body,{childList:true,subtree:true});
CF.cleanup?.push(() => observer.disconnect());

CF.game = CF.game || {};
CF.game.setBigCookies = apply;
CF.game.addBigCookies = add;
CF.game.getBigCookies = current;
CF.game.getBigCookiesExact = () => current().toString();

window.ForgeBigCookies = {
    version:'3.0.0',
    set:apply,
    add,
    get:current,
    exact:() => current().toString(),
    scientific:(sig=18) => current().sci(sig),
    setCps(value) {
        const result = Mode.setCps(value);
        CF.ui.syncSpoof?.();
        return result;
    },
    addCps(value) {
        const result = Mode.addCps(value);
        CF.ui.syncSpoof?.();
        return result;
    },
    getCps:() => Mode.getCps(),
    getCpsExact:() => Mode.getCpsExact(),
    native:() => Game.cookies,
    test:() => Big.test(),
    hideNativeCounter() {
        const el = document.getElementById('cookies');
        if (el) {
            el.style.setProperty('visibility','hidden','important');
            el.style.pointerEvents = 'none';
        }
        CF.ui.syncSpoof?.();
    },
    limit:'Exact virtual balance is stored by ForgeBigMode; Cookie Clicker simulation uses a finite Number boundary.'
};

CF.features = CF.features || {};
CF.features.bigCookies = true;
CF.features.exactScientificInput = true;
patchShopping();
CF.ui.syncSpoof?.();
console.info('[Forge Big Cookies] READY 3.0 — shared Big Mode balance; no duplicate render loop.');
})();