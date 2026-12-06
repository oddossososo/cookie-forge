/* COOKIE FORGE — SINGLE-FILE BUILD
 * Generated from the modular source files in this repository.
 * Load this file once from the Cookie Clicker console.
 */

/* ===== ForgeBig.js ===== */
/* ============================================================
   COOKIE FORGE BIG 6.0
   Immediate + Game.LoadMod-compatible arbitrary magnitude engine.
   ============================================================ */

(() => {
    'use strict';

    const MOD_ID = 'Cookie Forge Big';

    class BigDecimal {
        constructor(value = 0, exponent = null) {
            if (value instanceof BigDecimal) {
                this.s = value.s;
                this.c = value.c;
                this.e = value.e;
                return this;
            }

            if (exponent !== null) {
                const raw = String(value).trim();
                this.s = raw.startsWith('-') ? -1 : 1;
                this.c = BigInt(
                    raw.replace(/^[+-]/, '').replace(/\D/g, '') || '0'
                );
                this.e = BigInt(exponent);
                return this.normalize();
            }

            return this.parse(value);
        }

        parse(value) {
            if (typeof value === 'bigint') {
                this.s = value < 0n ? -1 : 1;
                this.c = value < 0n ? -value : value;
                this.e = 0n;
                return this.normalize();
            }

            if (typeof value === 'number') {
                if (!Number.isFinite(value)) {
                    throw new RangeError(
                        'ForgeBig: use a string for values beyond Number range.'
                    );
                }
                value = String(value);
            }

            value = String(value).trim().replace(/,/g, '');

            const match = value.match(
                /^([+-])?(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:e([+-]?\d+))?$/i
            );

            if (!match) {
                throw new TypeError(`ForgeBig: invalid number: ${value}`);
            }

            const whole = match[2] || '';
            const fraction =
                match[3] !== undefined ? match[3] : match[4] || '';

            const digits =
                (whole + fraction).replace(/^0+(?=\d)/, '') || '0';

            this.s = match[1] === '-' ? -1 : 1;
            this.c = BigInt(digits);
            this.e = BigInt(match[5] || '0') - BigInt(fraction.length);

            return this.normalize();
        }

        normalize() {
            if (this.c === 0n) {
                this.s = 1;
                this.e = 0n;
                return this;
            }

            while (this.c % 10n === 0n) {
                this.c /= 10n;
                this.e++;
            }

            return this;
        }

        clone() {
            return new BigDecimal(this);
        }

        neg() {
            const result = this.clone();
            result.s *= -1;
            return result;
        }

        isZero() {
            return this.c === 0n;
        }

        add(other) {
            other = new BigDecimal(other);
            if (this.isZero()) return other.clone();
            if (other.isZero()) return this.clone();

            const gap = this.e > other.e ? this.e - other.e : other.e - this.e;
            if (gap > 100000n) {
                throw new RangeError('ForgeBig: exact addition would require an impractically large coefficient.');
            }

            const exponent = this.e < other.e ? this.e : other.e;
            const a = BigInt(this.s) * this.c * (10n ** (this.e - exponent));
            const b = BigInt(other.s) * other.c * (10n ** (other.e - exponent));
            const value = a + b;
            if (value === 0n) return new BigDecimal(0);

            const result = new BigDecimal(0);
            result.s = value < 0n ? -1 : 1;
            result.c = value < 0n ? -value : value;
            result.e = exponent;
            return result.normalize();
        }

        sub(other) {
            return this.add(new BigDecimal(other).neg());
        }

        mul(other) {
            other = new BigDecimal(other);
            const result = new BigDecimal(0);
            result.s = this.s * other.s;
            result.c = this.c * other.c;
            result.e = this.e + other.e;
            return result.normalize();
        }

        div(other, precision = 40) {
            other = new BigDecimal(other);

            if (other.isZero()) {
                throw new RangeError('ForgeBig: division by zero.');
            }

            const scale = BigInt(precision);
            const result = new BigDecimal(0);
            result.s = this.s * other.s;
            result.c = (this.c * 10n ** scale) / other.c;
            result.e = this.e - other.e - scale;
            return result.normalize();
        }

        scientific(significant = 12) {
            if (this.c === 0n) return '0e+0';

            const digits = this.c.toString();
            const exponent = this.e + BigInt(digits.length - 1);
            const count = Math.max(1, Math.min(significant, digits.length));

            let mantissa = digits.slice(0, count);
            if (count > 1) {
                mantissa = mantissa[0] + '.' + mantissa.slice(1);
            }

            return (
                (this.s < 0 ? '-' : '') +
                mantissa +
                'e' +
                (exponent >= 0n ? '+' : '') +
                exponent
            );
        }

        sci(significant = 12) {
            return this.scientific(significant);
        }

        nativeValue() {
            if (this.isZero()) return 0;
            const value = Number(this.scientific(17));
            return Number.isFinite(value)
                ? value
                : this.s < 0 ? -Number.MAX_VALUE : Number.MAX_VALUE;
        }

        fitsNative() {
            if (this.isZero()) return true;
            const value = Number(this.scientific(17));
            return Number.isFinite(value) && value !== 0;
        }

        toString() {
            return this.scientific(18);
        }

        toJSON() {
            return this.toString();
        }
    }

    function beautify(value, places = 12) {
        if (value instanceof BigDecimal) {
            if (value.fitsNative() && typeof window.Beautify === 'function') {
                try {
                    return window.Beautify(value.nativeValue());
                } catch {}
            }
            return value.scientific(places);
        }

        if (value === Infinity) return '∞';
        if (value === -Infinity) return '-∞';

        try {
            return beautify(new BigDecimal(value), places);
        } catch {
            return String(value);
        }
    }

    const ForgeBig = {
        version: '6.1.0',
        engine: 'BigInt coefficient + BigInt exponent',
        Decimal: BigDecimal,
        booted: false,

        d: value => new BigDecimal(value),
        parse: value => new BigDecimal(value),
        add: (a, b) => new BigDecimal(a).add(b),
        sub: (a, b) => new BigDecimal(a).sub(b),
        mul: (a, b) => new BigDecimal(a).mul(b),
        div: (a, b, precision = 40) => new BigDecimal(a).div(b, precision),
        format: beautify,
        beautify,
        scientific: (value, places = 18) => new BigDecimal(value).scientific(places),
        exact: value => new BigDecimal(value).toString(),
        native: value => new BigDecimal(value).nativeValue(),
        fitsNative: value => new BigDecimal(value).fitsNative(),

        compare(a, b) {
            const x = new BigDecimal(a);
            const y = new BigDecimal(b);
            if (x.s !== y.s) return x.s > y.s ? 1 : -1;
            if (x.isZero() && y.isZero()) return 0;
            const xd = x.c.toString();
            const yd = y.c.toString();
            const xo = x.e + BigInt(xd.length);
            const yo = y.e + BigInt(yd.length);
            if (xo !== yo) return x.s * (xo > yo ? 1 : -1);
            const width = Math.max(xd.length, yd.length);
            const xv = xd.padEnd(width, '0');
            const yv = yd.padEnd(width, '0');
            return x.s * (xv > yv ? 1 : xv < yv ? -1 : 0);
        },

        test() {
            const a = new BigDecimal('1e309');
            const b = new BigDecimal('1e1000000');
            const c = b.mul('2');

            return {
                ok:
                    a.scientific() === '1e+309' &&
                    c.scientific() === '2e+1000000',
                oneE309: a.scientific(),
                oneEMillion: b.scientific(),
                doubled: c.scientific(),
                nativeLimit: 'BigDecimal/BigInt magnitude (not Number.MAX_VALUE)'
            };
        },

        destroy() {
            this.booted = false;
        }
    };

    window.ForgeBig = ForgeBig;

    function boot() {
        if (ForgeBig.booted) return;
        ForgeBig.booted = true;

        if (window.CookieForge) {
            window.CookieForge.big = ForgeBig;
            window.CookieForge.features = window.CookieForge.features || {};
            window.CookieForge.features.forgeBig = true;
            window.CookieForge.features.arbitraryMagnitude = true;
        }

        console.log(
            '%c[Cookie Forge Big] ONLINE',
            'color:#ff69b4;font-weight:bold;font-size:14px',
            ForgeBig.test()
        );

        if (typeof Game !== 'undefined' && typeof Game.Notify === 'function') {
            try {
                Game.Notify(
                    'COOKIE FORGE BIG',
                    'Arbitrary-magnitude number engine online.',
                    [16, 5]
                );
            } catch {}
        }
    }

    boot();

    if (
        typeof Game !== 'undefined' &&
        typeof Game.registerMod === 'function'
    ) {
        try {
            Game.registerMod(MOD_ID, {
                init: boot
            });
        } catch (error) {
            console.warn('[Cookie Forge Big] registerMod failed:', error);
        }
    }
})();

;
/* ===== Forge.js ===== */
(() => {
'use strict';

/* ============================================================
   COOKIE FORGE 4.1.0
   24-MODULE HOLOGRAPHIC CONTROL SYSTEM
   ============================================================ */

const previous = window.CookieForge;

try {
    previous?.destroy?.();
} catch {}

[
    '#CF4_ROOT',
    '#CF4_STYLE',
    '#CF4_MINI',
    '#CF4_SPOOF',
    '#CF4_STRIP'
].forEach(sel => {
    document.querySelectorAll(sel).forEach(el => el.remove());
});

const CF = window.CookieForge = {
    version: '4.1.0',
    running: true,
    cleanup: [],
    state: {},
    game: {},
    features: {},
    team: {},
    audio: {},
    fx: {},
    ui: {}
};

let destroyed = false;
let raf = 0;

const addCleanup = fn => {
    if (typeof fn === 'function') CF.cleanup.push(fn);
    return fn;
};

const cleanAll = () => {
    while (CF.cleanup.length) {
        try {
            CF.cleanup.pop()();
        } catch {}
    }
};

CF.destroy = () => {
    if (destroyed) return;

    destroyed = true;
    CF.running = false;

    try {
        cancelAnimationFrame(raf);
    } catch {}

    cleanAll();

    [
        '#CF4_ROOT',
        '#CF4_STYLE',
        '#CF4_MINI',
        '#CF4_SPOOF',
        '#CF4_STRIP'
    ].forEach(sel => {
        document.querySelectorAll(sel).forEach(
            el => el.remove()
        );
    });

    if (window.CookieForge === CF)
        delete window.CookieForge;
};

/* ============================================================
   GAME
   ============================================================ */

const Game = window.Game;

if (!Game) {
    console.error(
        '[Cookie Forge] Cookie Clicker Game object not found.'
    );
    CF.destroy();
    return;
}

/* ============================================================
   STATE
   ============================================================ */

const DEFAULT_STATE = {
    version: 4,
    theme: 'holo',
    particles: true,
    performance: false,
    audio: true,
    volume: 0.15,
    intensity: 1,
    activeMenu: 'dashboard',
    teamTopic: 'team',
    newsTitle: 'COOKIE FORGE NEWS',
    newsMessage: 'SYSTEM ONLINE • FORGE READY'
};

let state;

try {
    const raw =
        localStorage.getItem('CookieForgeState');

    const parsed =
        raw ? JSON.parse(raw) : {};

    if (
        !parsed ||
        typeof parsed !== 'object' ||
        Array.isArray(parsed)
    ) {
        throw new Error('Corrupt Forge state');
    }

    state = {
        ...DEFAULT_STATE,
        ...parsed
    };
} catch {
    state = {
        ...DEFAULT_STATE
    };

    try {
        localStorage.removeItem(
            'CookieForgeState'
        );
    } catch {}
}

if (
    typeof state.theme !== 'string'
) {
    state.theme = 'holo';
}

if (
    !Number.isFinite(state.volume)
) {
    state.volume = 0.15;
}

if (
    !Number.isFinite(state.intensity)
) {
    state.intensity = 1;
}

if (
    typeof state.particles !== 'boolean'
) {
    state.particles = true;
}

if (
    typeof state.performance !== 'boolean'
) {
    state.performance = false;
}

if (
    typeof state.audio !== 'boolean'
) {
    state.audio = true;
}

const save = () => {
    try {
        localStorage.setItem(
            'CookieForgeState',
            JSON.stringify(state)
        );
    } catch {}
};

CF.state = state;

/* ============================================================
   THEMES
   ============================================================ */

const THEMES = {
    holo: {
        accent: '#00eaff',
        accent2: '#ff00c8',
        glow: 'rgba(0,234,255,.42)'
    },

    blue: {
        accent: '#4d7cff',
        accent2: '#00eaff',
        glow: 'rgba(77,124,255,.42)'
    },

    pink: {
        accent: '#ff4fd8',
        accent2: '#00eaff',
        glow: 'rgba(255,79,216,.42)'
    },

    violet: {
        accent: '#a855ff',
        accent2: '#ff2bd6',
        glow: 'rgba(168,85,255,.42)'
    }
};

/* ============================================================
   ROOT
   ============================================================ */

const root =
    document.createElement('div');

root.id = 'CF4_ROOT';

Object.assign(root.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '2147483000',
    pointerEvents: 'none',

    '--cf-accent': '#00eaff',
    '--cf-accent2': '#ff00c8',
    '--cf-glow': 'rgba(0,234,255,.42)',
    '--cf-text': '#e8fcff',
    '--cf-panel': 'rgba(3,9,19,.84)'
});

document.body.appendChild(root);

addCleanup(() => root.remove());

/* ============================================================
   STYLE
   ============================================================ */

const style =
    document.createElement('style');

style.id = 'CF4_STYLE';

style.textContent = `

#CF4_ROOT,
#CF4_ROOT * {
    box-sizing:border-box;
}

#CF4_ROOT {
    font-family:
        Inter,
        "Segoe UI",
        Arial,
        sans-serif;
}

#CF4_BG {
    position:fixed;
    inset:0;
    overflow:hidden;
    pointer-events:none;

    background:
        radial-gradient(
            circle at 50% 10%,
            color-mix(
                in srgb,
                var(--cf-accent) 11%,
                transparent
            ),
            transparent 43%
        ),
        radial-gradient(
            circle at 85% 85%,
            color-mix(
                in srgb,
                var(--cf-accent2) 8%,
                transparent
            ),
            transparent 40%
        ),
        linear-gradient(
            rgba(0,0,0,.18),
            rgba(0,0,0,.73)
        );
}

#CF4_CANVAS {
    position:absolute;
    inset:0;
    width:100%;
    height:100%;
}

#CF4_GRID {
    position:absolute;
    inset:-50%;

    opacity:.15;

    background-image:
        linear-gradient(
            color-mix(
                in srgb,
                var(--cf-accent) 17%,
                transparent
            ) 1px,
            transparent 1px
        ),
        linear-gradient(
            90deg,
            color-mix(
                in srgb,
                var(--cf-accent2) 12%,
                transparent
            ) 1px,
            transparent 1px
        );

    background-size:44px 44px;

    transform:
        perspective(560px)
        rotateX(64deg);

    transform-origin:
        center bottom;

    animation:
        CF4_GRID 8s linear infinite;
}

@keyframes CF4_GRID {
    from {
        background-position:
            0 0,
            0 0;
    }

    to {
        background-position:
            0 44px,
            44px 0;
    }
}

#CF4_SCAN {
    position:fixed;
    inset:0;
    pointer-events:none;
    opacity:.045;

    background:
        repeating-linear-gradient(
            to bottom,
            transparent 0,
            transparent 3px,
            #fff 4px
        );
}

#CF4_WINDOW {
    position:absolute;

    left:50%;
    top:50%;

    width:min(1160px,96vw);
    height:min(750px,92vh);

    transform:
        translate(-50%,-50%);

    pointer-events:auto;

    overflow:hidden;

    border:
        1px solid
        color-mix(
            in srgb,
            var(--cf-accent) 62%,
            transparent
        );

    border-radius:20px;

    background:
        linear-gradient(
            135deg,
            color-mix(
                in srgb,
                var(--cf-accent) 8%,
                transparent
            ),
            color-mix(
                in srgb,
                var(--cf-accent2) 5%,
                transparent
            )
        ),
        var(--cf-panel);

    box-shadow:
        0 30px 120px rgba(0,0,0,.82),
        0 0 42px var(--cf-glow),

        inset 0 0 50px
            color-mix(
                in srgb,
                var(--cf-accent) 4%,
                transparent
            );

    backdrop-filter:
        blur(17px);

    transition:
        opacity .22s,
        transform .22s;
}

#CF4_HEADER {
    height:82px;

    display:flex;
    align-items:center;
    justify-content:space-between;

    padding:0 20px;

    border-bottom:
        1px solid
        rgba(0,234,255,.18);

    background:
        linear-gradient(
            90deg,
            color-mix(
                in srgb,
                var(--cf-accent) 8%,
                transparent
            ),
            transparent,
            color-mix(
                in srgb,
                var(--cf-accent2) 7%,
                transparent
            )
        );

    cursor:grab;
}

#CF4_HEADER:active {
    cursor:grabbing;
}

.CF4_BRAND {
    display:flex;
    align-items:center;
    gap:12px;
}

.CF4_ORB {
    width:44px;
    height:44px;

    display:grid;
    place-items:center;

    border:
        1px solid
        var(--cf-accent);

    border-radius:50%;

    box-shadow:
        0 0 17px var(--cf-glow),
        inset 0 0 16px
        color-mix(
            in srgb,
            var(--cf-accent) 21%,
            transparent
        );

    animation:
        CF4_ORB 2.8s ease-in-out infinite;
}

@keyframes CF4_ORB {
    50% {
        box-shadow:
            0 0 28px var(--cf-glow),
            inset 0 0 22px
            color-mix(
                in srgb,
                var(--cf-accent2) 21%,
                transparent
            );
    }
}

.CF4_TITLE {
    color:#fff;

    font:
        950 19px monospace;

    letter-spacing:4px;

    text-shadow:
        0 0 10px var(--cf-accent),
        0 0 25px var(--cf-accent);
}

.CF4_SUB {
    margin-top:4px;

    color:#708691;

    font:
        8px monospace;

    letter-spacing:3px;
}

.CF4_STATUS {
    color:#72ffcb;

    font:
        9px monospace;
}

.CF4_STATUS i {
    display:inline-block;

    width:7px;
    height:7px;

    margin-right:6px;

    border-radius:50%;

    background:#72ffcb;

    box-shadow:
        0 0 12px #72ffcb;

    animation:
        CF4_STATUS 1.5s infinite;
}

@keyframes CF4_STATUS {
    50% {
        opacity:.3;
        transform:scale(.7);
    }
}

#CF4_BODY {
    display:flex;
    height:calc(100% - 82px);
}

#CF4_NAV {
    width:200px;

    padding:12px;

    overflow:auto;

    border-right:
        1px solid
        rgba(0,234,255,.18);

    background:
        rgba(0,0,0,.3);
}

.CF4_NAV_HEADER {
    padding:
        8px 5px 13px;

    color:
        var(--cf-accent);

    font:
        900 9px monospace;

    letter-spacing:2px;
}

.CF4_TAB {
    width:100%;

    min-height:39px;

    margin:3px 0;

    padding:0 10px;

    text-align:left;

    border:
        1px solid transparent;

    border-radius:8px;

    background:
        rgba(255,255,255,.018);

    color:#71838d;

    font:
        800 8px monospace;

    letter-spacing:.7px;

    cursor:pointer;

    transition:.13s;
}

.CF4_TAB:hover,
.CF4_TAB.active {
    color:
        var(--cf-accent);

    border-color:
        color-mix(
            in srgb,
            var(--cf-accent) 50%,
            transparent
        );

    background:
        color-mix(
            in srgb,
            var(--cf-accent) 8%,
            transparent
        );

    box-shadow:
        inset 3px 0
        var(--cf-accent);
}

#CF4_WORKSPACE {
    flex:1;
    min-width:0;

    padding:18px;

    overflow:auto;

    scrollbar-width:thin;

    scrollbar-color:
        var(--cf-accent)
        transparent;
}

#CF4_WORKSPACE::-webkit-scrollbar {
    width:5px;
}

#CF4_WORKSPACE::-webkit-scrollbar-thumb {
    background:
        var(--cf-accent);

    border-radius:8px;
}

.CF4_HEADING {
    color:#fff;

    font:
        900 16px monospace;

    letter-spacing:3px;

    text-shadow:
        0 0 12px
        var(--cf-accent);
}

.CF4_LINE {
    height:1px;

    margin:
        10px 0 15px;

    background:
        linear-gradient(
            90deg,
            var(--cf-accent),
            var(--cf-accent2),
            transparent
        );
}

.CF4_GRID {
    display:grid;

    grid-template-columns:
        repeat(
            auto-fit,
            minmax(165px,1fr)
        );

    gap:9px;
}

.CF4_CARD {
    padding:14px;

    border:
        1px solid
        rgba(255,255,255,.08);

    border-radius:11px;

    background:
        rgba(255,255,255,.025);

    transition:.14s;
}

.CF4_CARD:hover {
    transform:
        translateY(-1px);

    border-color:
        color-mix(
            in srgb,
            var(--cf-accent) 32%,
            transparent
        );
}

.CF4_LABEL {
    margin-bottom:7px;

    color:
        var(--cf-accent);

    font:
        800 8px monospace;

    letter-spacing:2px;
}

.CF4_VALUE {
    color:
        var(--cf-text);

    font:
        900 20px monospace;

    overflow-wrap:anywhere;
}

.CF4_MUTED {
    color:#637984;

    font:
        8px monospace;

    line-height:1.55;
}

.CF4_BUTTON {
    min-height:39px;

    padding:
        9px 12px;

    border:
        1px solid
        color-mix(
            in srgb,
            var(--cf-accent) 44%,
            transparent
        );

    border-radius:8px;

    background:
        color-mix(
            in srgb,
            var(--cf-accent) 6%,
            rgba(0,20,35,.72)
        );

    color:
        var(--cf-text);

    font:
        800 8px monospace;

    letter-spacing:.8px;

    cursor:pointer;

    transition:.13s;
}

.CF4_BUTTON:hover {
    border-color:
        var(--cf-accent);

    box-shadow:
        0 0 16px var(--cf-glow);

    transform:
        translateY(-1px);
}

.CF4_BUTTON:active {
    transform:
        translateY(1px)
        scale(.96);
}

.CF4_WIN {
    color:#fff;

    border-color:
        #ff00c8;

    background:
        linear-gradient(
            135deg,
            rgba(0,234,255,.13),
            rgba(255,0,200,.16)
        );
}

.CF4_INPUT,
.CF4_TEXTAREA,
.CF4_SELECT {
    width:100%;

    padding:9px;

    border:
        1px solid
        color-mix(
            in srgb,
            var(--cf-accent) 32%,
            transparent
        );

    border-radius:8px;

    background:
        rgba(0,0,0,.44);

    color:
        var(--cf-text);

    outline:none;

    font:
        9px monospace;
}

.CF4_INPUT:focus,
.CF4_TEXTAREA:focus,
.CF4_SELECT:focus {
    border-color:
        var(--cf-accent);

    box-shadow:
        0 0 12px var(--cf-glow);
}

#CF4_LOG {
    margin-top:12px;

    height:90px;

    padding:8px;

    overflow:auto;

    border:
        1px solid
        rgba(255,255,255,.05);

    border-radius:8px;

    background:
        rgba(0,0,0,.36);

    color:#617985;

    font:
        8px monospace;
}

.CF4_LOG_ROW {
    padding:3px 0;

    border-bottom:
        1px solid
        rgba(255,255,255,.025);
}

/* ============================================================
   TEAM FORGE
   ============================================================ */

#CF4_TEAM {
    position:fixed;

    left:50%;
    top:50%;

    width:min(940px,94vw);
    height:min(610px,89vh);

    transform:
        translate(-50%,-50%);

    display:none;

    z-index:2147483003;

    pointer-events:auto;

    overflow:hidden;

    border:
        1px solid
        var(--cf-accent);

    border-radius:18px;

    background:
        linear-gradient(
            135deg,
            rgba(2,12,23,.98),
            rgba(25,3,30,.98)
        );

    box-shadow:
        0 0 45px
        var(--cf-glow);
}

#CF4_TEAM_SIDE {
    position:absolute;

    inset:0 auto 0 0;

    width:170px;

    padding:13px;

    border-right:
        1px solid
        rgba(0,234,255,.19);

    background:
        rgba(0,0,0,.30);
}

.CF4_TEAM_BRAND {
    padding:
        8px 5px 15px;

    color:
        var(--cf-accent);

    font:
        900 11px monospace;

    letter-spacing:2px;
}

.CF4_TOPIC {
    display:block;

    width:100%;

    margin:5px 0;

    padding:10px;

    text-align:left;

    border:
        1px solid transparent;

    border-radius:8px;

    background:
        rgba(255,255,255,.025);

    color:#71818d;

    font:
        800 8px monospace;

    cursor:pointer;

    transition:.14s;
}

.CF4_TOPIC:hover,
.CF4_TOPIC.active {
    color:
        var(--cf-accent);

    border-color:
        color-mix(
            in srgb,
            var(--cf-accent) 50%,
            transparent
        );

    background:
        color-mix(
            in srgb,
            var(--cf-accent) 8%,
            transparent
        );

    box-shadow:
        inset 3px 0
        var(--cf-accent);
}

#CF4_TEAM_MAIN {
    position:absolute;

    inset:
        0 0 0 170px;

    padding:20px;

    overflow:auto;
}

.CF4_TEAM_TITLE {
    color:#fff;

    font:
        900 18px monospace;

    letter-spacing:3px;

    text-shadow:
        0 0 12px
        var(--cf-accent);
}

.CF4_PLAYER {
    display:flex;

    align-items:center;

    justify-content:space-between;

    gap:8px;

    padding:
        9px 10px;

    margin-bottom:6px;

    border:
        1px solid
        rgba(0,234,255,.13);

    border-radius:8px;

    background:
        rgba(0,0,0,.19);

    font:
        9px monospace;
}

.CF4_RAINBOW {
    font:
        950 44px monospace;

    letter-spacing:3px;

    background:
        linear-gradient(
            90deg,
            #ff003c,
            #ff8a00,
            #ffe600,
            #00ff85,
            #00eaff,
            #5967ff,
            #d52dff,
            #ff00c8,
            #ff003c
        );

    background-size:
        400% 100%;

    -webkit-background-clip:
        text;

    background-clip:
        text;

    color:transparent;

    animation:
        CF4_RAINBOW 3s linear infinite;
}

@keyframes CF4_RAINBOW {
    from {
        background-position:0% 50%;
    }

    to {
        background-position:400% 50%;
    }
}

.CF4_HEART {
    display:inline-block;

    margin-top:14px;

    font-size:36px;

    animation:
        CF4_HEART 1.1s
        ease-in-out infinite;
}

@keyframes CF4_HEART {
    0%,100% {
        transform:scale(1);
    }

    50% {
        transform:scale(1.18);
    }
}

/* ============================================================
   NEWS
   ============================================================ */

#CF4_NEWS {
    position:fixed;

    left:50%;
    bottom:25px;

    width:min(550px,90vw);

    z-index:2147483647;

    padding:15px;

    transform:
        translate(-50%,20px);

    opacity:0;

    pointer-events:none;

    border:
        1px solid
        var(--cf-accent);

    border-radius:11px;

    background:
        rgba(2,12,22,.95);

    box-shadow:
        0 0 30px
        var(--cf-glow);

    transition:
        opacity .2s,
        transform .2s;
}

#CF4_NEWS.show {
    opacity:1;

    transform:
        translate(-50%,0);
}

#CF4_NEWS_TITLE {
    color:
        var(--cf-accent);

    font:
        900 9px monospace;

    letter-spacing:2px;
}

#CF4_NEWS_MESSAGE {
    margin-top:7px;

    color:
        var(--cf-text);

    font:
        10px monospace;

    line-height:1.5;
}

#CF4_MINI {
    position:fixed;

    right:20px;
    bottom:20px;

    z-index:2147483647;

    display:none;

    padding:11px 16px;

    border:
        1px solid
        var(--cf-accent);

    border-radius:999px;

    background:
        rgba(3,12,24,.95);

    color:
        var(--cf-text);

    font:
        900 9px monospace;

    letter-spacing:2px;

    cursor:pointer;

    box-shadow:
        0 0 22px
        var(--cf-glow);
}

#CF4_TOUR {
    display:none;

    position:fixed;
    inset:0;

    z-index:2147483007;

    align-items:center;
    justify-content:center;

    pointer-events:auto;

    background:
        rgba(0,0,0,.72);
}

#CF4_TOUR_BOX {
    width:min(610px,90vw);

    padding:25px;

    border:
        1px solid
        var(--cf-accent);

    border-radius:18px;

    background:
        rgba(3,10,20,.97);

    box-shadow:
        0 0 40px
        var(--cf-glow);
}

#CF4_TOUR_TITLE {
    color:
        var(--cf-accent);

    font:
        900 19px monospace;

    letter-spacing:2px;
}

#CF4_TOUR_TEXT {
    margin:15px 0;

    color:
        var(--cf-text);

    font:
        10px monospace;

    line-height:1.6;
}

#CF4_BOOT {
    position:fixed;
    inset:0;

    z-index:2147483010;

    display:flex;

    align-items:center;
    justify-content:center;

    flex-direction:column;

    background:#000;

    color:
        var(--cf-accent);

    pointer-events:auto;
}

#CF4_BOOT_TEXT {
    font-size:
        clamp(14px,3vw,28px);

    letter-spacing:4px;

    text-align:center;

    text-shadow:
        0 0 20px
        var(--cf-accent);
}

#CF4_BOOT_BAR {
    width:min(430px,72vw);

    height:3px;

    margin-top:20px;

    background:
        color-mix(
            in srgb,
            var(--cf-accent) 15%,
            transparent
        );
}

#CF4_BOOT_FILL {
    width:0;
    height:100%;

    background:
        var(--cf-accent);

    box-shadow:
        0 0 15px
        var(--cf-accent);
}

@media(max-width:700px) {

    #CF4_WINDOW {
        width:98vw;
        height:94vh;
    }

    #CF4_NAV {
        width:140px;
    }

    #CF4_TEAM_SIDE {
        width:130px;
    }

    #CF4_TEAM_MAIN {
        inset:
            0 0 0 130px;
    }
}
`;

document.head.appendChild(style);
addCleanup(() => style.remove());

/* ============================================================
   THEME ENGINE
   ============================================================ */

function applyTheme(name) {
    const theme =
        THEMES[name] ||
        THEMES.holo;

    root.style.setProperty(
        '--cf-accent',
        theme.accent
    );

    root.style.setProperty(
        '--cf-accent2',
        theme.accent2
    );

    root.style.setProperty(
        '--cf-glow',
        theme.glow
    );

    state.theme =
        THEMES[name]
            ? name
            : 'holo';

    save();
}

applyTheme(state.theme);

/* ============================================================
   BACKGROUND
   ============================================================ */

const bg =
    document.createElement('div');

bg.id = 'CF4_BG';

const canvas =
    document.createElement('canvas');

canvas.id =
    'CF4_CANVAS';

const grid =
    document.createElement('div');

grid.id =
    'CF4_GRID';

bg.append(
    canvas,
    grid
);

root.appendChild(bg);

/* ============================================================
   PARTICLES
   ============================================================ */

const ctx =
    canvas.getContext('2d');

let W = innerWidth;
let H = innerHeight;

let particles = [];

function resizeParticles() {

    const dpr =
        Math.min(
            devicePixelRatio || 1,
            2
        );

    W = innerWidth;
    H = innerHeight;

    canvas.width =
        W * dpr;

    canvas.height =
        H * dpr;

    canvas.style.width =
        W + 'px';

    canvas.style.height =
        H + 'px';

    ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
    );

    const count =
        state.performance
            ? 25
            : state.particles
                ? 85
                : 0;

    particles =
        Array.from(
            { length: count },
            () => ({
                x:
                    Math.random() * W,

                y:
                    Math.random() * H,

                vx:
                    (Math.random() - .5) * .28,

                vy:
                    (Math.random() - .5) * .28,

                r:
                    .4 +
                    Math.random() * 1.5,

                a:
                    .15 +
                    Math.random() * .45
            })
        );
}

resizeParticles();

const resizeHandler =
    () => resizeParticles();

window.addEventListener(
    'resize',
    resizeHandler
);

addCleanup(() =>
    window.removeEventListener(
        'resize',
        resizeHandler
    )
);

/* ============================================================
   POINTER
   ============================================================ */

const pointer = {
    x: W / 2,
    y: H / 2,
    tx: W / 2,
    ty: H / 2
};

const pointerHandler =
    e => {
        pointer.tx =
            e.clientX;

        pointer.ty =
            e.clientY;
    };

window.addEventListener(
    'pointermove',
    pointerHandler
);

addCleanup(() =>
    window.removeEventListener(
        'pointermove',
        pointerHandler
    )
);

/* ============================================================
   AUDIO
   ============================================================ */

let audioCtx = null;

function ensureAudio() {

    if (!state.audio)
        return;

    try {

        if (!audioCtx) {

            const AudioContext =
                window.AudioContext ||
                window.webkitAudioContext;

            if (!AudioContext)
                return;

            audioCtx =
                new AudioContext();
        }

        if (
            audioCtx.state ===
            'suspended'
        ) {
            audioCtx.resume();
        }

    } catch {}
}

function beep(
    frequency = 500,
    duration = .06,
    type = 'triangle'
) {

    if (!state.audio)
        return;

    try {

        ensureAudio();

        if (!audioCtx)
            return;

        const osc =
            audioCtx.createOscillator();

        const gain =
            audioCtx.createGain();

        osc.type =
            type;

        osc.frequency.value =
            frequency;

        gain.gain.setValueAtTime(
            .0001,
            audioCtx.currentTime
        );

        gain.gain.exponentialRampToValueAtTime(
            Math.max(
                .0001,
                state.volume
            ),
            audioCtx.currentTime + .008
        );

        gain.gain.exponentialRampToValueAtTime(
            .0001,
            audioCtx.currentTime + duration
        );

        osc.connect(gain);
        gain.connect(
            audioCtx.destination
        );

        osc.start();

        osc.stop(
            audioCtx.currentTime +
            duration +
            .02
        );

    } catch {}
}

CF.audio = {
    enable() {
        state.audio = true;
        ensureAudio();
        save();
    },

    disable() {
        state.audio = false;
        save();
    },

    beep
};

/* ============================================================
   NEWS
   ============================================================ */

const news =
    document.createElement('div');

news.id =
    'CF4_NEWS';

news.innerHTML = `
    <div id="CF4_NEWS_TITLE"></div>
    <div id="CF4_NEWS_MESSAGE"></div>
`;

root.appendChild(news);

const newsTitleEl =
    news.querySelector(
        '#CF4_NEWS_TITLE'
    );

const newsMessageEl =
    news.querySelector(
        '#CF4_NEWS_MESSAGE'
    );

let newsTimer = 0;

function showNews(
    title,
    message,
    duration = 3200
) {

    state.newsTitle =
        String(title);

    state.newsMessage =
        String(message);

    save();

    newsTitleEl.textContent =
        state.newsTitle;

    newsMessageEl.textContent =
        state.newsMessage;

    clearTimeout(
        newsTimer
    );

    news.classList.add(
        'show'
    );

    newsTimer =
        setTimeout(
            () =>
                news.classList.remove(
                    'show'
                ),
            duration
        );
}

CF.features.news = {
    show: showNews
};

/* ============================================================
   GAME ADAPTER
   ============================================================ */

const GAME = CF.game;

function refreshGame() {
    // Refresh the game's own calculations and visible store/menu state.
    try { Game.CalculateGains?.(); } catch {}
    try { Game.RebuildStore?.(); } catch {}
    try { Game.RebuildUpgrades?.(); } catch {}
    try { Game.RefreshStore?.(); } catch {}
    try { Game.UpdateMenu?.(); } catch {}
    try { Game.storeDisplayAmount?.(); } catch {}
}

function findBuilding(name) {

    const wanted =
        String(name).toLowerCase();

    return Game.ObjectsById?.find(
        b =>
            String(
                b.name
            ).toLowerCase() ===
            wanted
    ) || null;
}

GAME.refresh =
    refreshGame;

GAME.getBuilding =
    findBuilding;

GAME.setCookies =
    amount => {

        const value =
            Number(amount);

        if (
            !Number.isFinite(value)
        ) {
            return false;
        }

        try {

            Game.cookies =
                value;

            if (
                typeof Game.cookiesEarned ===
                'number'
            ) {

                Game.cookiesEarned =
                    Math.max(
                        Game.cookiesEarned,
                        value
                    );
            }

            refreshGame();

            return true;

        } catch {
            return false;
        }
    };

GAME.addCookies =
    amount => {

        const value =
            Number(amount);

        if (!Number.isFinite(value))
            return false;

        return GAME.setCookies(
            (Number(Game.cookies) || 0) +
            value
        );
    };

GAME.setBuilding =
    (name, amount) => {
        const building = findBuilding(name);
        const value = Math.floor(Number(amount));
        if (!building || !Number.isSafeInteger(value) || value < 0) return false;
        try {
            building.amount = value;
            // Keep the lifetime-purchased counter coherent with the new owned amount.
            building.bought = Math.max(Number(building.bought) || 0, value);
            building.refresh?.();
            refreshGame();
            return building.amount === value;
        } catch (error) {
            console.warn('[Cookie Forge] Set building failed:', error);
            return false;
        }
    };

GAME.setYou =
    amount =>
        GAME.setBuilding(
            'You',
            amount
        );

GAME.buy =
    (name, count = 1) => {
        const building = findBuilding(name);
        const total = Math.max(0, Math.min(10000, Math.floor(Number(count))));
        if (!building || !Number.isFinite(total) || typeof building.buy !== 'function') return 0;
        let bought = 0;
        for (let i = 0; i < total; i++) {
            const before = Number(building.amount) || 0;
            try { building.buy(); } catch (error) {
                console.warn('[Cookie Forge] Building purchase failed:', error);
                break;
            }
            if ((Number(building.amount) || 0) <= before) break;
            bought++;
        }
        refreshGame();
        return bought;
    };

GAME.maxBuilding =
    name => {
        const building = findBuilding(name);
        if (!building || typeof building.buy !== 'function') return 0;
        let bought = 0;
        let safety = 10000;
        while (safety-- > 0) {
            let price;
            try {
                price = typeof building.getPrice === 'function' ? building.getPrice() : building.price;
            } catch { break; }
            if (!Number.isFinite(price) || price < 0 || price > Game.cookies) break;
            const before = Number(building.amount) || 0;
            try { building.buy(); } catch { break; }
            if ((Number(building.amount) || 0) <= before) break;
            bought++;
        }
        refreshGame();
        return bought;
    };

GAME.unlockUpgrades =
    () => {
        let count = 0;
        for (const upgrade of Game.UpgradesById || []) {
            if (!upgrade) continue;
            const wasUnlocked = !!upgrade.unlocked;
            try {
                if (typeof Game.Unlock === 'function') Game.Unlock(upgrade.name);
                else {
                    upgrade.unlocked = 1;
                    upgrade.unlock?.();
                }
                if (upgrade.unlocked) count++;
            } catch (error) {
                console.warn('[Cookie Forge] Upgrade unlock failed:', upgrade.name, error);
            }
        }
        refreshGame();
        return count;
    };

GAME.buyUpgrades =
    () => {
        let count = 0;
        for (const upgrade of Game.UpgradesById || []) {
            if (!upgrade || upgrade.bought) continue;
            try {
                // Cookie Clicker's earn() is the supported free grant path for upgrades.
                if (typeof upgrade.earn === 'function') upgrade.earn();
                else if (typeof upgrade.buy === 'function') {
                    upgrade.unlocked = 1;
                    upgrade.buy();
                }
                if (upgrade.bought) count++;
            } catch (error) {
                console.warn('[Cookie Forge] Upgrade grant failed:', upgrade.name, error);
            }
        }
        refreshGame();
        return count;
    };

GAME.unlockAchievements =
    () => {

        let count = 0;

        for (
            const achievement
            of Game.AchievementsById || []
        ) {

            if (!achievement)
                continue;

            try {

                if (
                    typeof Game.Win ===
                    'function'
                ) {
                    Game.Win(
                        achievement.name
                    );
                }

                achievement.won = 1;

                count++;

            } catch {}
        }

        refreshGame();

        return count;
    };

GAME.spawnGoldenCookie =
    () => {
        try {
            // Current game builds expose golden shimmer constructors.
            if (Game.shimmerTypes?.golden) {
                new Game.shimmerTypes.golden('click');
                return true;
            }
            // Older builds expose the generic shimmer constructor.
            if (typeof Game.shimmer === 'function') {
                new Game.shimmer('golden');
                return true;
            }
            // Compatibility fallback for older mod APIs.
            if (typeof Game.goldenCookie?.spawn === 'function') {
                Game.goldenCookie.spawn();
                return true;
            }
        } catch (error) {
            console.warn('[Cookie Forge] Golden cookie spawn failed:', error);
        }
        return false;
    };

GAME.setLumps =
    amount => {

        const value =
            Math.floor(
                Number(amount)
            );

        if (
            !Number.isFinite(value)
        ) {
            return false;
        }

        try {

            if (
                typeof Game.lumps ===
                'number'
            ) {
                Game.lumps =
                    value;
            }

            if (
                typeof Game.lumpsTotal ===
                'number'
            ) {
                Game.lumpsTotal =
                    Math.max(
                        Game.lumpsTotal,
                        value
                    );
            }

            refreshGame();

            return true;

        } catch {
            return false;
        }
    };

GAME.clearWrinklers =
    () => {
        try {
            if (typeof Game.CollectWrinklers === 'function') {
                const before = (Game.wrinklers || []).filter(w => w && w.phase > 0).length;
                Game.CollectWrinklers();
                refreshGame();
                return before;
            }
            let count = 0;
            for (const wrinkler of Game.wrinklers || []) {
                if (!wrinkler || wrinkler.phase <= 0) continue;
                wrinkler.hp = 0;
                count++;
            }
            refreshGame();
            return count;
        } catch (error) {
            console.warn('[Cookie Forge] Wrinkler collection failed:', error);
            return 0;
        }
    };

GAME.win =
    () => {

        GAME.setCookies(
            Number.MAX_VALUE
        );

        GAME.setBuilding(
            'You',
            10000
        );

        GAME.unlockUpgrades();
        GAME.buyUpgrades();
        GAME.unlockAchievements();

        refreshGame();

        return true;
    };

GAME.status =
    () => ({
        cookies:
            Game.cookies,

        cps:
            Game.cookiesPs,

        buildings:
            Game.ObjectsById?.length || 0,

        upgrades:
            Game.UpgradesById?.length || 0,

        achievements:
            Game.AchievementsById?.length || 0,

        lumps:
            Game.lumps
    });

/* ============================================================
   SPOOF
   ============================================================ */

const nativeCookies =
    document.getElementById(
        'cookies'
    );

let spoof = null;
let strip = null;
let nativeVisibilityBefore = null;

if (nativeCookies) {
    nativeVisibilityBefore = {
        value: nativeCookies.style.getPropertyValue('visibility'),
        priority: nativeCookies.style.getPropertyPriority('visibility')
    };
    spoof = document.createElement('div');
    spoof.id = 'CF4_SPOOF';
    Object.assign(spoof.style, {
        position: 'fixed', zIndex: '2147483638', pointerEvents: 'none',
        whiteSpace: 'nowrap', transform: 'translateX(-50%)', color: '#fff',
        textAlign: 'center', margin: '0', padding: '0', maxWidth: '90vw'
    });
    const balanceLine = document.createElement('div');
    balanceLine.id = 'CF4_SPOOF_BALANCE';
    Object.assign(balanceLine.style, {
        display: 'block',
        width: 'min(90vw, 340px)',
        maxWidth: '90vw',
        margin: '0 auto',
        whiteSpace: 'normal',
        overflowWrap: 'anywhere',
        textAlign: 'center',
        lineHeight: '0.92',
        fontSize: 'clamp(34px, 12vw, 52px)',
        fontWeight: '900',
        color: '#fff',
        WebkitTextStroke: '1.5px #000',
        textShadow: '2px 3px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 0 4px 5px #000'
    });
    const nativeCpsLine = nativeCookies.querySelector('#cookiesPerSecond');
    const cpsLine = nativeCpsLine
        ? nativeCpsLine.cloneNode(true)
        : document.createElement('div');
    cpsLine.id = 'CF4_SPOOF_CPS';
    cpsLine.style.display = 'block';
    spoof.append(balanceLine, cpsLine);
    strip = document.createElement('div');
    strip.id = 'CF4_STRIP';
    Object.assign(strip.style, {
        position: 'fixed', zIndex: '2147483637', pointerEvents: 'none',
        background: 'rgba(0,0,0,.4)', margin: '0', padding: '0'
    });
    document.body.append(strip, spoof);
    nativeCookies.style.setProperty('visibility', 'hidden', 'important');
    addCleanup(() => {
        if (nativeVisibilityBefore.value) {
            nativeCookies.style.setProperty('visibility', nativeVisibilityBefore.value, nativeVisibilityBefore.priority);
        } else {
            nativeCookies.style.removeProperty('visibility');
        }
        spoof?.remove();
        strip?.remove();
    });
}

function formatHuge(value) {
    try {
        const Big = window.ForgeBig;
        if (Big) {
            const x = value instanceof Big.Decimal ? value : Big.d(value);
            if (x.fitsNative() && typeof window.Beautify === 'function') {
                return window.Beautify(x.nativeValue());
            }
            const digits = x.c.toString();
            if (digits === '0') return '0';
            const exponent = x.e + BigInt(digits.length - 1);
            const mantissa = digits.length === 1
                ? digits
                : digits[0] + '.' + digits.slice(1);
            return (x.s < 0 ? '-' : '') + mantissa + 'e' +
                (exponent >= 0n ? '+' : '') + exponent.toString();
        }
    } catch (error) {
        console.warn('[Cookie Forge] ForgeBig formatter fallback:', error);
    }
    const number = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(number)) return number < 0 ? '-∞' : '∞';
    if (Math.abs(number) < 1e6) return Math.floor(number).toLocaleString();
    return number.toExponential(4);
}

function setFixedImportant(element, property, value) {
    element.style.setProperty(property, String(value), 'important');
}

function syncSpoof() {
    if (!nativeCookies || !spoof || !strip || !nativeCookies.isConnected) return;
    const box = nativeCookies.getBoundingClientRect();
    if (!box.width || !box.height) {
        spoof.style.visibility = 'hidden';
        strip.style.visibility = 'hidden';
        return;
    }
    const cs = getComputedStyle(nativeCookies);
    const walker = document.createTreeWalker(nativeCookies, NodeFilter.SHOW_TEXT);
    let textRect = null;
    let node;
    while ((node = walker.nextNode())) {
        if (!node.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const rect = range.getBoundingClientRect();
        if (rect.width || rect.height) {
            textRect = rect;
            break;
        }
    }
    const top = textRect?.height ? textRect.top : box.top;
    const left = box.left + box.width / 2;
    const bigBalance =
        window.ForgeBigMode?.getCookies?.() ??
        window.ForgeBigCookies?.get?.() ??
        Game.cookies;
    const bigCps =
        window.ForgeBigMode?.getCps?.() ??
        window.ForgeBigCookies?.getCps?.() ??
        Game.cookiesPs;
    const balanceNode = spoof.querySelector('#CF4_SPOOF_BALANCE');
    const cpsNode = spoof.querySelector('#CF4_SPOOF_CPS');
    if (balanceNode) balanceNode.textContent = formatHuge(bigBalance) + ' cookies';
    if (cpsNode) {
        cpsNode.textContent = 'per second: ' + formatHuge(bigCps);
        cpsNode.style.textAlign = 'center';
        cpsNode.style.color = '#fff';
        cpsNode.style.fontWeight = '900';
        cpsNode.style.WebkitTextStroke = '0.8px #000';
        cpsNode.style.textShadow = '1px 2px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000';
        const nativeCps = nativeCookies.querySelector('#cookiesPerSecond');
        if (nativeCps) {
            const cpsStyle = getComputedStyle(nativeCps);
            for (const property of [
                'fontFamily', 'fontSize', 'fontWeight', 'fontStyle',
                'lineHeight', 'letterSpacing', 'textAlign', 'color',
                'textShadow', 'marginTop', 'width', 'height'
            ]) cpsNode.style[property] = cpsStyle[property];
        } else {
            Object.assign(cpsNode.style, {
                font: '14px Georgia, serif',
                lineHeight: '14px',
                textAlign: 'center',
                marginTop: '2px'
            });
        }
    }
    spoof.style.visibility = 'visible';
    strip.style.visibility = 'visible';
    for (const [property, value] of Object.entries({
        left: `${left}px`, top: `${top}px`,
        fontFamily: cs.fontFamily, fontSize: cs.fontSize,
        fontWeight: cs.fontWeight, fontStyle: cs.fontStyle,
        lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing,
        textShadow: cs.textShadow, color: cs.color
    })) setFixedImportant(spoof, property, value);
    setFixedImportant(spoof, 'position', 'fixed');
    setFixedImportant(spoof, 'transform', 'translateX(-50%)');
    setFixedImportant(spoof, 'z-index', '2147483638');
    setFixedImportant(spoof, 'pointer-events', 'none');
    for (const [property, value] of Object.entries({
        left: `${box.left}px`, top: `${box.top}px`,
        width: `${box.width}px`, height: `${box.height}px`
    })) setFixedImportant(strip, property, value);
    setFixedImportant(strip, 'position', 'fixed');
    setFixedImportant(strip, 'z-index', '2147483637');
    setFixedImportant(strip, 'pointer-events', 'none');
}

CF.ui.syncSpoof = syncSpoof;
CF.features.cookieSpoof = !!nativeCookies;

/* ============================================================
   WINDOW
   ============================================================ */

const windowEl =
    document.createElement('div');

windowEl.id =
    'CF4_WINDOW';

windowEl.innerHTML = `

<header id="CF4_HEADER">

    <div class="CF4_BRAND">

        <div class="CF4_ORB">
            🍪
        </div>

        <div>

            <div class="CF4_TITLE">
                COOKIE FORGE
            </div>

            <div class="CF4_SUB">
                ULTIMATE HOLOGRAPHIC CONTROL SYSTEM
            </div>

        </div>

    </div>

    <div class="CF4_STATUS">
        <i></i>
        SYSTEM ONLINE • FORGE READY
    </div>

</header>

<div id="CF4_BODY">

    <nav id="CF4_NAV">

        <div class="CF4_NAV_HEADER">
            MAIN SYSTEMS
        </div>

    </nav>

    <main id="CF4_WORKSPACE"></main>

</div>
`;

root.appendChild(
    windowEl
);

const nav =
    windowEl.querySelector(
        '#CF4_NAV'
    );

const workspace =
    windowEl.querySelector(
        '#CF4_WORKSPACE'
    );

/* ============================================================
   MINI
   ============================================================ */

const mini =
    document.createElement('button');

mini.id =
    'CF4_MINI';

mini.textContent =
    '🍪 FORGE';

document.body.appendChild(
    mini
);

function minimize() {

    windowEl.style.display =
        'none';

    mini.style.display =
        'block';
}

function restore() {

    windowEl.style.display =
        '';

    mini.style.display =
        'none';
}

mini.onclick =
    restore;

CF.ui.minimize =
    minimize;

CF.ui.restore =
    restore;

addCleanup(() =>
    mini.remove()
);

/* ============================================================
   LOG
   ============================================================ */

const logBox =
    document.createElement('div');

logBox.id =
    'CF4_LOG';

function log(message) {

    const row =
        document.createElement('div');

    row.className =
        'CF4_LOG_ROW';

    row.textContent =
        `[${new Date().toLocaleTimeString()}] ${message}`;

    logBox.prepend(row);

    while (
        logBox.children.length > 20
    ) {
        logBox.lastChild.remove();
    }
}

function button(
    label,
    action,
    extra = ''
) {

    const b =
        document.createElement('button');

    b.className =
        `CF4_BUTTON ${extra}`;

    b.textContent =
        label;

    b.onclick =
        () => {

            ensureAudio();
            beep(650,.05);

            try {
                action();
            } catch (err) {

                console.error(
                    '[Cookie Forge]',
                    err
                );

                log(
                    'ACTION ERROR'
                );
            }
        };

    return b;
}

function card(
    title,
    value,
    note = ''
) {

    const el =
        document.createElement('div');

    el.className =
        'CF4_CARD';

    el.innerHTML = `

        <div class="CF4_LABEL">
            ${escapeHTML(title)}
        </div>

        <div class="CF4_VALUE">
            ${escapeHTML(value)}
        </div>

        ${
            note
                ? `
                    <div
                        class="CF4_MUTED"
                        style="margin-top:6px"
                    >
                        ${escapeHTML(note)}
                    </div>
                  `
                : ''
        }

    `;

    return el;
}

function escapeHTML(value) {

    return String(value)
        .replaceAll('&','&amp;')
        .replaceAll('<','&lt;')
        .replaceAll('>','&gt;')
        .replaceAll('"','&quot;')
        .replaceAll("'","&#039;");
}

/* ============================================================
   24 MODULES
   ============================================================ */

const MENUS = [
    ['dashboard',      '◈ DASHBOARD'],
    ['cookies',        '🍪 COOKIES'],
    ['buildings',      '🏭 BUILDINGS'],
    ['upgrades',       '⬆ UPGRADES'],
    ['achievements',   '🏆 ACHIEVEMENTS'],
    ['golden',         '✨ GOLDEN COOKIES'],
    ['wrinklers',      '🪱 WRINKLERS'],
    ['lumps',          '🍬 SUGAR LUMPS'],
    ['garden',         '🌱 GARDEN'],
    ['stocks',         '📈 STOCK MARKET'],
    ['grimoire',       '📖 GRIMOIRE'],
    ['dragon',         '🐉 DRAGON'],
    ['pantheon',       '⚡ PANTHEON'],
    ['seasons',        '🎭 SEASONS'],
    ['stats',          '📊 STATS'],
    ['telemetry',      '📡 TELEMETRY'],
    ['team',           '⚒ TEAM FORGE'],
    ['news',           '📰 NEWS'],
    ['tools',          '🧰 TOOLS'],
    ['settings',       '⚙ SETTINGS'],
    ['tutorial',       '▶ TUTORIAL'],
    ['audio',          '🔊 AUDIO'],
    ['themes',         '🎨 THEMES'],
    ['debug',          '🧪 DEBUG']
];

const tabs = {};

for (
    const [id,label]
    of MENUS
) {

    const tab =
        document.createElement('button');

    tab.className =
        'CF4_TAB';

    tab.dataset.menu =
        id;

    tab.textContent =
        label;

    nav.appendChild(
        tab
    );

    tabs[id] =
        tab;
}

/* ============================================================
   WORKSPACE HELPERS
   ============================================================ */

function setWorkspace(title) {

    workspace.innerHTML = '';

    const heading =
        document.createElement('div');

    heading.className =
        'CF4_HEADING';

    heading.textContent =
        title;

    const line =
        document.createElement('div');

    line.className =
        'CF4_LINE';

    workspace.append(
        heading,
        line
    );

    return workspace;
}

/* ============================================================
   DASHBOARD
   ============================================================ */

function menuDashboard() {

    const area =
        setWorkspace(
            'DASHBOARD'
        );

    const grid =
        document.createElement('div');

    grid.className =
        'CF4_GRID';

    grid.append(
        card(
            'COOKIES',
            formatHuge(
                Game.cookies
            )
        ),

        card(
            'COOKIES / SECOND',
            formatHuge(
                Game.cookiesPs
            )
        ),

        card(
            'BUILDINGS',
            String(
                Game.ObjectsById?.length || 0
            )
        ),

        card(
            'UPGRADES',
            String(
                Game.UpgradesById?.length || 0
            )
        ),

        card(
            'ACHIEVEMENTS',
            String(
                Game.AchievementsById?.length || 0
            )
        ),

        card(
            'SUGAR LUMPS',
            String(
                Game.lumps ?? 0
            )
        )
    );

    area.appendChild(
        grid
    );

    const actions =
        document.createElement('div');

    actions.className =
        'CF4_GRID';

    actions.style.marginTop =
        '12px';

    actions.append(
        button(
            '⚡ WIN',
            () => {

                GAME.win();

                showNews(
                    'FORGE',
                    'WIN SEQUENCE COMPLETE'
                );
            },
            'CF4_WIN'
        ),

        button(
            '💾 SAVE FORGE STATE',
            () => {

                save();

                showNews(
                    'FORGE',
                    'STATE SAVED'
                );
            }
        ),

        button(
            '▶ START SYSTEM TOUR',
            startTour
        )
    );

    area.appendChild(
        actions
    );

    area.appendChild(
        logBox
    );
}

/* ============================================================
   COOKIES
   ============================================================ */

function menuCookies() {

    const area =
        setWorkspace(
            'COOKIES'
        );

    const input =
        document.createElement('input');

    input.className =
        'CF4_INPUT';

    input.value =
        String(
            Game.cookies || 0
        );

    input.placeholder =
        'Cookie amount';

    area.appendChild(
        input
    );

    const grid =
        document.createElement('div');

    grid.className =
        'CF4_GRID';

    grid.style.marginTop =
        '8px';

    grid.append(

        button(
            'SET COOKIES',
            () => {

                const raw = String(input.value || '').trim();

                if (!raw) {
                    showNews(
                        'COOKIES',
                        'INVALID NUMBER'
                    );
                    return;
                }

                // Prefer ForgeBigMode so values above Number.MAX_VALUE
                // remain exact instead of being converted to Infinity.
                const bigMode = window.ForgeBigMode;

                if (bigMode && typeof bigMode.setCookies === 'function') {
                    try {
                        const accepted = bigMode.setCookies(raw);
                        showNews(
                            'COOKIES',
                            accepted
                                ? 'COOKIE BALANCE UPDATED'
                                : 'OUTSIDE COOKIE CLICKER NUMBER RANGE'
                        );
                    } catch (error) {
                        console.warn('[Cookie Forge] Big cookie input rejected:', error);
                        showNews(
                            'COOKIES',
                            'INVALID NUMBER'
                        );
                    }
                    return;
                }

                const value = Number(raw);

                if (!Number.isFinite(value) || value < 0) {
                    showNews(
                        'COOKIES',
                        'INVALID NUMBER'
                    );
                    return;
                }

                if (!GAME.setCookies(value)) {
                    showNews(
                        'COOKIES',
                        'COOKIE UPDATE FAILED'
                    );
                    return;
                }

                showNews(
                    'COOKIES',
                    'COOKIE BALANCE UPDATED'
                );
            }
        ),

        button(
            '+1,000,000 COOKIES',
            () => {

                GAME.addCookies(
                    1000000
                );

                showNews(
                    'COOKIES',
                    '+1,000,000'
                );
            }
        ),

        button(
            '+1e100 COOKIES',
            () => {

                GAME.addCookies(
                    1e100
                );

                showNews(
                    'COOKIES',
                    '+1e100'
                );
            }
        ),

        button(
            '∞ SET INFINITY',
            () => {

                Game.cookies =
                    Infinity;

                Game.cookiesEarned =
                    Infinity;

                refreshGame();

                showNews(
                    'COOKIES',
                    'INFINITY ENABLED'
                );
            },
            'CF4_WIN'
        )
    );

    area.appendChild(
        grid
    );

    area.appendChild(
        card(
            'VISIBLE SPOOF',
            nativeCookies
                ? 'ACTIVE'
                : 'UNAVAILABLE',
            'The Forge layer follows the native cookie-counter geometry.'
        )
    );
}

/* ============================================================
   BUILDINGS
   ============================================================ */

function menuBuildings() {

    const area =
        setWorkspace(
            'BUILDINGS'
        );

    const grid =
        document.createElement('div');

    grid.className =
        'CF4_GRID';

    for (
        const building
        of Game.ObjectsById || []
    ) {

        grid.appendChild(
            card(
                building.name,
                formatHuge(
                    building.amount
                )
            )
        );
    }

    area.appendChild(
        grid
    );

    const controls =
        document.createElement('div');

    controls.className =
        'CF4_GRID';

    controls.style.marginTop =
        '12px';

    controls.append(

        button(
            '+100 ALL',
            () => {

                for (
                    const b
                    of Game.ObjectsById || []
                ) {

                    try {
                        b.amount += 100;
                        b.bought += 100;
                    } catch {}
                }

                refreshGame();
            }
        ),

        button(
            'SET ALL → 1001',
            () => {

                for (
                    const b
                    of Game.ObjectsById || []
                ) {

                    try {
                        b.amount =
                            Math.max(
                                b.amount || 0,
                                1001
                            );
                    } catch {}
                }

                refreshGame();
            }
        ),

        button(
            'SET YOU → 10000',
            () =>
                GAME.setYou(
                    10000
                )
        ),

        button(
            'MAX YOU',
            () => {

                const count =
                    GAME.maxBuilding(
                        'You'
                    );

                showNews(
                    'YOU',
                    `PURCHASED ${count} YOU`
                );
            }
        )
    );

    area.appendChild(
        controls
    );
}

/* ============================================================
   UPGRADES
   ============================================================ */

function menuUpgrades() {

    const area =
        setWorkspace(
            'UPGRADES'
        );

    area.appendChild(
        card(
            'TOTAL UPGRADES',
            String(
                Game.UpgradesById?.length || 0
            )
        )
    );

    const grid =
        document.createElement('div');

    grid.className =
        'CF4_GRID';

    for (
        const upgrade
        of Game.UpgradesById || []
    ) {

        grid.appendChild(
            card(
                upgrade.name,
                upgrade.bought
                    ? 'BOUGHT'
                    : upgrade.unlocked
                        ? 'UNLOCKED'
                        : 'LOCKED'
            )
        );
    }

    area.appendChild(
        grid
    );

    const actions =
        document.createElement('div');

    actions.className =
        'CF4_GRID';

    actions.style.marginTop =
        '12px';

    actions.append(
        button(
            'UNLOCK ALL',
            () => {

                const n =
                    GAME.unlockUpgrades();

                showNews(
                    'UPGRADES',
                    `${n} processed`
                );
            }
        ),

        button(
            'BUY ALL',
            () => {

                const n =
                    GAME.buyUpgrades();

                showNews(
                    'UPGRADES',
                    `${n} processed`
                );
            }
        )
    );

    area.appendChild(
        actions
    );
}

/* ============================================================
   ACHIEVEMENTS
   ============================================================ */

function menuAchievements() {

    const area =
        setWorkspace(
            'ACHIEVEMENTS'
        );

    area.appendChild(
        button(
            'UNLOCK ALL ACHIEVEMENTS',
            () => {

                const n =
                    GAME.unlockAchievements();

                showNews(
                    'ACHIEVEMENTS',
                    `${n} processed`
                );
            },
            'CF4_WIN'
        )
    );

    const grid =
        document.createElement('div');

    grid.className =
        'CF4_GRID';

    for (
        const achievement
        of Game.AchievementsById || []
    ) {

        grid.appendChild(
            card(
                achievement.name,
                achievement.won
                    ? 'WON'
                    : 'LOCKED'
            )
        );
    }

    area.appendChild(
        grid
    );
}

/* ============================================================
   GOLDEN
   ============================================================ */

function menuGolden() {

    const area =
        setWorkspace(
            'GOLDEN COOKIES'
        );

    area.appendChild(
        card(
            'CURRENT SHIMMERS',
            String(
                Game.shimmers?.length || 0
            )
        )
    );

    const grid =
        document.createElement('div');

    grid.className =
        'CF4_GRID';

    grid.append(
        button(
            'SPAWN GOLDEN COOKIE',
            () => {

                const ok =
                    GAME.spawnGoldenCookie();

                showNews(
                    'GOLDEN COOKIE',
                    ok
                        ? 'SPAWN REQUEST SENT'
                        : 'API UNAVAILABLE'
                );
            }
        ),

        button(
            'CLEAR SHIMMERS',
            () => {

                for (
                    const shimmer
                    of Game.shimmers || []
                ) {

                    try {
                        shimmer.pop?.();
                    } catch {}
                }
            }
        )
    );

    area.appendChild(
        grid
    );
}

/* ============================================================
   WRINKLERS
   ============================================================ */

function menuWrinklers() {

    const area =
        setWorkspace(
            'WRINKLERS'
        );

    area.appendChild(
        card(
            'WRINKLER SLOTS',
            String(
                Game.wrinklers?.length || 0
            )
        )
    );

    area.appendChild(
        button(
            'CLEAR WRINKLERS',
            () => {

                const n =
                    GAME.clearWrinklers();

                showNews(
                    'WRINKLERS',
                    `${n} processed`
                );
            }
        )
    );
}

/* ============================================================
   LUMPS
   ============================================================ */

function menuLumps() {

    const area =
        setWorkspace(
            'SUGAR LUMPS'
        );

    area.appendChild(
        card(
            'CURRENT LUMPS',
            String(
                Game.lumps ?? 0
            )
        )
    );

    const input =
        document.createElement('input');

    input.className =
        'CF4_INPUT';

    input.value =
        String(
            Game.lumps ?? 0
        );

    area.appendChild(
        input
    );

    area.appendChild(
        button(
            'SET LUMPS',
            () => {

                GAME.setLumps(
                    input.value
                );

                showNews(
                    'LUMPS',
                    'BALANCE UPDATED'
                );
            }
        )
    );
}

/* ============================================================
   GENERIC MODULES
   ============================================================ */

function genericModule(
    title,
    description
) {

    const area =
        setWorkspace(
            title
        );

    area.appendChild(
        card(
            'MODULE',
            'ONLINE',
            description
        )
    );

    area.appendChild(
        button(
            'RUN MODULE CHECK',
            () =>
                showNews(
                    title,
                    'MODULE CHECK COMPLETE'
                )
        )
    );
}

function menuGarden() {
    genericModule(
        'GARDEN',
        'Garden diagnostics and controls.'
    );
}

function menuStocks() {
    genericModule(
        'STOCK MARKET',
        'Stock-market diagnostics and telemetry.'
    );
}

function menuGrimoire() {
    genericModule(
        'GRIMOIRE',
        'Spell and magic-meter diagnostics.'
    );
}

function menuDragon() {
    genericModule(
        'DRAGON',
        'Dragon progress diagnostics.'
    );
}

function menuPantheon() {
    genericModule(
        'PANTHEON',
        'Pantheon diagnostics.'
    );
}

function menuSeasons() {
    genericModule(
        'SEASONS',
        'Season and event telemetry.'
    );
}

/* ============================================================
   STATS
   ============================================================ */

function menuStats() {

    const area =
        setWorkspace(
            'STATS'
        );

    const grid =
        document.createElement('div');

    grid.className =
        'CF4_GRID';

    [
        ['Cookies', Game.cookies],
        ['CPS', Game.cookiesPs],
        [
            'Buildings',
            Game.ObjectsById?.length || 0
        ],
        [
            'Upgrades',
            Game.UpgradesById?.length || 0
        ],
        [
            'Achievements',
            Game.AchievementsById?.length || 0
        ],
        [
            'Lumps',
            Game.lumps ?? 0
        ]
    ].forEach(
        ([name,value]) =>
            grid.appendChild(
                card(
                    name,
                    formatHuge(
                        Number(value)
                    )
                )
            )
    );

    area.appendChild(
        grid
    );
}

/* ============================================================
   TELEMETRY
   ============================================================ */

function menuTelemetry() {

    const area =
        setWorkspace(
            'TELEMETRY'
        );

    const grid =
        document.createElement('div');

    grid.className =
        'CF4_GRID';

    grid.append(
        card(
            'GAME VERSION',
            String(
                Game.version ||
                'UNKNOWN'
            )
        ),

        card(
            'FORGE',
            CF.running
                ? 'ONLINE'
                : 'OFFLINE'
        ),

        card(
            'PARTICLES',
            state.particles
                ? 'ACTIVE'
                : 'OFF'
        ),

        card(
            'AUDIO',
            state.audio
                ? 'ONLINE'
                : 'MUTED'
        )
    );

    area.appendChild(
        grid
    );
}

/* ============================================================
   NEWS MENU
   ============================================================ */

function menuNews() {

    const area =
        setWorkspace(
            'NEWS'
        );

    const titleInput =
        document.createElement(
            'input'
        );

    titleInput.className =
        'CF4_INPUT';

    titleInput.value =
        state.newsTitle;

    const messageInput =
        document.createElement(
            'textarea'
        );

    messageInput.className =
        'CF4_TEXTAREA';

    messageInput.rows =
        4;

    messageInput.value =
        state.newsMessage;

    area.append(
        titleInput,
        messageInput
    );

    area.appendChild(
        button(
            'PUBLISH NEWS',
            () => {

                state.newsTitle =
                    titleInput.value ||
                    'FORGE NEWS';

                state.newsMessage =
                    messageInput.value ||
                    '';

                save();

                showNews(
                    state.newsTitle,
                    state.newsMessage
                );
            }
        )
    );
}

/* ============================================================
   TOOLS
   ============================================================ */

function menuTools() {

    const area =
        setWorkspace(
            'TOOLS'
        );

    const grid =
        document.createElement(
            'div'
        );

    grid.className =
        'CF4_GRID';

    grid.append(

        button(
            '⚡ WIN',
            () => {

                GAME.win();

                showNews(
                    'FORGE',
                    'WIN SEQUENCE COMPLETE'
                );
            },
            'CF4_WIN'
        ),

        button(
            'SET YOU → 10000',
            () =>
                GAME.setYou(10000)
        ),

        button(
            'UNLOCK UPGRADES',
            () =>
                GAME.unlockUpgrades()
        ),

        button(
            'UNLOCK ACHIEVEMENTS',
            () =>
                GAME.unlockAchievements()
        ),

        button(
            'CLEAR WRINKLERS',
            () =>
                GAME.clearWrinklers()
        ),

        button(
            'SPAWN GOLDEN COOKIE',
            () =>
                GAME.spawnGoldenCookie()
        )
    );

    area.appendChild(
        grid
    );
}

/* ============================================================
   SETTINGS
   ============================================================ */

function menuSettings() {

    const area =
        setWorkspace(
            'SETTINGS'
        );

    const grid =
        document.createElement(
            'div'
        );

    grid.className =
        'CF4_GRID';

    grid.append(

        button(
            'FULLSCREEN',
            async () => {

                try {

                    if (
                        !document.fullscreenElement
                    ) {
                        await root
                            .requestFullscreen?.();
                    } else {
                        await document
                            .exitFullscreen?.();
                    }

                } catch {}
            }
        ),

        button(
            'MINIMIZE',
            minimize
        ),

        button(
            'PERFORMANCE MODE',
            () => {

                state.performance =
                    !state.performance;

                state.particles =
                    !state.performance;

                resizeParticles();
                save();

                openMenu(
                    'settings'
                );
            }
        ),

        button(
            'MUTE / UNMUTE',
            () => {

                state.audio =
                    !state.audio;

                save();

                openMenu(
                    'settings'
                );
            }
        ),

        button(
            'RESET STATE',
            () => {

                state =
                    {
                        ...DEFAULT_STATE
                    };

                CF.state =
                    state;

                save();

                applyTheme(
                    state.theme
                );

                openMenu(
                    'settings'
                );
            }
        ),

        button(
            'CLOSE FORGE',
            () =>
                CF.destroy()
        )
    );

    area.appendChild(
        grid
    );
}

/* ============================================================
   TUTORIAL
   ============================================================ */

const tutorial =
    document.createElement(
        'div'
    );

tutorial.id =
    'CF4_TOUR';

tutorial.innerHTML = `

    <div id="CF4_TOUR_BOX">

        <div
            id="CF4_TOUR_TITLE"
        ></div>

        <div
            id="CF4_TOUR_TEXT"
        ></div>

        <div
            style="
                color:var(--cf-accent);
                font:8px monospace;
                letter-spacing:2px;
                margin-bottom:12px;
            "
            id="CF4_TOUR_PROGRESS"
        ></div>

        <div
            style="
                display:flex;
                justify-content:flex-end;
                gap:7px;
                flex-wrap:wrap;
            "
        >

            <button
                class="CF4_BUTTON"
                id="CF4_TOUR_BACK"
            >
                BACK
            </button>

            <button
                class="CF4_BUTTON"
                id="CF4_TOUR_PAUSE"
            >
                PAUSE
            </button>

            <button
                class="CF4_BUTTON"
                id="CF4_TOUR_NEXT"
            >
                NEXT
            </button>

            <button
                class="CF4_BUTTON"
                id="CF4_TOUR_SKIP"
            >
                SKIP
            </button>

        </div>

    </div>
`;

root.appendChild(
    tutorial
);

const TOUR_STEPS = [
    [
        'DASHBOARD',
        'Live Cookie Clicker telemetry and Forge system status.'
    ],
    [
        'COOKIES',
        'Cookie balance and visual counter controls.'
    ],
    [
        'BUILDINGS',
        'Building inspection and bulk controls.'
    ],
    [
        'UPGRADES',
        'Upgrade inspection and processing.'
    ],
    [
        'ACHIEVEMENTS',
        'Achievement inspection and processing.'
    ],
    [
        'GAME SYSTEMS',
        'Golden Cookies, Wrinklers, Lumps, Garden, Stocks, Grimoire, Dragon, Pantheon and Seasons.'
    ],
    [
        'TEAM FORGE',
        'Team player, OVR, training, news and credits workspace.'
    ],
    [
        'SETTINGS',
        'Theme, performance, audio, fullscreen, minimize and reset controls.'
    ]
];

let tourIndex = 0;
let tourPaused = false;

function renderTour() {

    const step =
        TOUR_STEPS[
            tourIndex
        ];

    if (!step) {
        endTour();
        return;
    }

    tutorial.querySelector(
        '#CF4_TOUR_TITLE'
    ).textContent =
        step[0];

    tutorial.querySelector(
        '#CF4_TOUR_TEXT'
    ).textContent =
        step[1];

    tutorial.querySelector(
        '#CF4_TOUR_PROGRESS'
    ).textContent =
        `SYSTEM TOUR ${
            tourIndex + 1
        } / ${
            TOUR_STEPS.length
        }`;
}

function startTour() {

    tourIndex = 0;
    tourPaused = false;

    tutorial.style.display =
        'flex';

    renderTour();

    beep(
        650,
        .08
    );
}

function endTour() {

    tutorial.style.display =
        'none';

    tourPaused = false;

    state.tutorialStep =
        tourIndex;

    save();
}

tutorial.querySelector(
    '#CF4_TOUR_NEXT'
).onclick = () => {

    if (tourPaused)
        return;

    tourIndex++;

    renderTour();

    beep(
        700,
        .05
    );
};

tutorial.querySelector(
    '#CF4_TOUR_BACK'
).onclick = () => {

    tourIndex =
        Math.max(
            0,
            tourIndex - 1
        );

    renderTour();

    beep(
        500,
        .05
    );
};

tutorial.querySelector(
    '#CF4_TOUR_PAUSE'
).onclick = () => {

    tourPaused =
        !tourPaused;

    tutorial.querySelector(
        '#CF4_TOUR_PAUSE'
    ).textContent =
        tourPaused
            ? 'RESUME'
            : 'PAUSE';
};

tutorial.querySelector(
    '#CF4_TOUR_SKIP'
).onclick =
    endTour;

/* ============================================================
   AUDIO MENU
   ============================================================ */

function menuAudio() {

    const area =
        setWorkspace(
            'AUDIO'
        );

    const slider =
        document.createElement(
            'input'
        );

    slider.type =
        'range';

    slider.min =
        '0';

    slider.max =
        '1';

    slider.step =
        '.01';

    slider.value =
        String(
            state.volume
        );

    slider.style.width =
        '100%';

    slider.oninput =
        () => {

            state.volume =
                Number(
                    slider.value
                );

            save();
        };

    area.appendChild(
        card(
            'AUDIO STATUS',
            state.audio
                ? 'ONLINE'
                : 'MUTED'
        )
    );

    area.appendChild(
        slider
    );

    const grid =
        document.createElement(
            'div'
        );

    grid.className =
        'CF4_GRID';

    grid.append(

        button(
            'TEST UI SOUND',
            () =>
                beep(
                    900,
                    .04
                )
        ),

        button(
            'TEST SUCCESS',
            () => {

                beep(
                    600,
                    .08
                );

                setTimeout(
                    () =>
                        beep(
                            1000,
                            .12
                        ),
                    80
                );
            }
        ),

        button(
            'MUTE / UNMUTE',
            () => {

                state.audio =
                    !state.audio;

                save();

                openMenu(
                    'audio'
                );
            }
        )
    );

    area.appendChild(
        grid
    );
}

/* ============================================================
   THEMES
   ============================================================ */

function menuThemes() {

    const area =
        setWorkspace(
            'THEMES'
        );

    const grid =
        document.createElement(
            'div'
        );

    grid.className =
        'CF4_GRID';

    Object.keys(
        THEMES
    ).forEach(
        name => {

            grid.appendChild(
                button(
                    name.toUpperCase(),
                    () => {

                        applyTheme(
                            name
                        );

                        openMenu(
                            'themes'
                        );
                    }
                )
            );
        }
    );

    area.appendChild(
        grid
    );
}

/* ============================================================
   DEBUG
   ============================================================ */

function menuDebug() {

    const area =
        setWorkspace(
            'DEBUG'
        );

    area.appendChild(
        card(
            'FORGE VERSION',
            CF.version
        )
    );

    area.appendChild(
        card(
            'GAME COOKIES',
            formatHuge(
                Game.cookies
            )
        )
    );

    area.appendChild(
        card(
            'GAME CPS',
            formatHuge(
                Game.cookiesPs
            )
        )
    );

    const box =
        document.createElement(
            'pre'
        );

    box.style.cssText = `
        margin-top:10px;
        padding:10px;
        max-height:260px;
        overflow:auto;
        border:1px solid rgba(0,234,255,.15);
        border-radius:8px;
        background:rgba(0,0,0,.35);
        color:#6f8a94;
        font:8px monospace;
        white-space:pre-wrap;
    `;

    box.textContent =
        JSON.stringify(
            {
                version:
                    CF.version,

                state:
                    CF.state,

                game:
                    GAME.status(),

                cleanup:
                    CF.cleanup.length
            },
            null,
            2
        );

    area.appendChild(
        box
    );
}

/* ============================================================
   TEAM FORGE
   ============================================================ */

const team =
    document.createElement('div');

team.id =
    'CF4_TEAM';

team.innerHTML = `

    <aside id="CF4_TEAM_SIDE">

        <div class="CF4_TEAM_BRAND">
            TEAM FORGE
        </div>

    </aside>

    <main id="CF4_TEAM_MAIN"></main>
`;

root.appendChild(
    team
);

const teamSide =
    team.querySelector(
        '#CF4_TEAM_SIDE'
    );

const teamMain =
    team.querySelector(
        '#CF4_TEAM_MAIN'
    );

const teamTopics = [
    ['team','⚒ TEAM'],
    ['players','👥 PLAYERS'],
    ['ovr','📊 OVR'],
    ['training','⚡ TRAINING'],
    ['news','📰 NEWS'],
    ['credits','💖 CREDITS']
];

const topicButtons = {};

for (
    const [id,label]
    of teamTopics
) {

    const b =
        document.createElement(
            'button'
        );

    b.className =
        'CF4_TOPIC';

    b.textContent =
        label;

    b.onclick =
        () => {

            state.teamTopic =
                id;

            save();

            renderTeamTopic(
                id
            );
        };

    teamSide.appendChild(
        b
    );

    topicButtons[id] =
        b;
}

function openTeamForge() {

    team.style.display =
        'block';

    renderTeamTopic(
        state.teamTopic ||
        'team'
    );
}

function closeTeamForge() {

    team.style.display =
        'none';
}

function renderTeamTopic(
    topic
) {

    Object.entries(
        topicButtons
    ).forEach(
        ([id,b]) =>
            b.classList.toggle(
                'active',
                id === topic
            )
    );

    teamMain.innerHTML = '';

    if (topic === 'team')
        renderTeamHome();

    if (topic === 'players')
        renderTeamPlayers();

    if (topic === 'ovr')
        renderTeamOVR();

    if (topic === 'training')
        renderTeamTraining();

    if (topic === 'news')
        renderTeamNews();

    if (topic === 'credits')
        renderTeamCredits();
}

function teamTitle(text) {

    const title =
        document.createElement(
            'div'
        );

    title.className =
        'CF4_TEAM_TITLE';

    title.textContent =
        text;

    teamMain.appendChild(
        title
    );

    const line =
        document.createElement(
            'div'
        );

    line.className =
        'CF4_LINE';

    teamMain.appendChild(
        line
    );
}

function renderTeamHome() {

    teamTitle(
        'TEAM FORGE'
    );

    const grid =
        document.createElement(
            'div'
        );

    grid.className =
        'CF4_GRID';

    grid.append(
        card(
            'TEAM',
            'FORGE XI'
        ),

        card(
            'PLAYERS',
            '1'
        ),

        card(
            'CAPTAIN',
            'Notacoder'
        ),

        card(
            'STATUS',
            'ONLINE'
        )
    );

    teamMain.appendChild(
        grid
    );
}

function renderTeamPlayers() {

    teamTitle(
        'PLAYERS'
    );

    const player =
        document.createElement(
            'div'
        );

    player.className =
        'CF4_PLAYER';

    player.innerHTML = `

        <span>
            01 • Notacoder
        </span>

        <strong
            style="
                color:var(--cf-accent);
            "
        >
            ACTIVE
        </strong>
    `;

    teamMain.appendChild(
        player
    );
}

function renderTeamOVR() {

    teamTitle(
        'OVR CONTROL'
    );

    teamMain.append(
        card(
            'PLAYER OVR',
            '999'
        ),

        card(
            'TEAM OVR',
            '999'
        )
    );

    teamMain.appendChild(
        button(
            'MAX OVR',
            () =>
                showNews(
                    'TEAM FORGE',
                    'NOTACODER OVR → 999'
                )
        )
    );
}

function renderTeamTraining() {

    teamTitle(
        'TRAINING'
    );

    const grid =
        document.createElement(
            'div'
        );

    grid.className =
        'CF4_GRID';

    [
        'FINISHING',
        'SPEED',
        'PASSING',
        'DEFENDING',
        'PHYSICAL',
        'CHEMISTRY'
    ].forEach(
        skill =>
            grid.appendChild(
                button(
                    `MAX ${skill}`,
                    () =>
                        showNews(
                            'TEAM FORGE',
                            `${skill} TRAINING MAXED`
                        )
                )
            )
    );

    teamMain.appendChild(
        grid
    );
}

function renderTeamNews() {

    teamTitle(
        'TEAM NEWS'
    );

    const titleInput =
        document.createElement(
            'input'
        );

    titleInput.className =
        'CF4_INPUT';

    titleInput.value =
        state.newsTitle;

    const messageInput =
        document.createElement(
            'textarea'
        );

    messageInput.className =
        'CF4_TEXTAREA';

    messageInput.rows =
        5;

    messageInput.value =
        state.newsMessage;

    teamMain.append(
        titleInput,
        messageInput
    );

    teamMain.appendChild(
        button(
            'PUBLISH NEWS',
            () => {

                showNews(
                    titleInput.value ||
                    'TEAM FORGE',
                    messageInput.value ||
                    ''
                );
            }
        )
    );
}

function renderTeamCredits() {

    teamTitle(
        'CREDITS'
    );

    const box =
        document.createElement(
            'div'
        );

    box.style.cssText = `
        min-height:330px;
        display:flex;
        flex-direction:column;
        align-items:center;
        justify-content:center;
        text-align:center;
    `;

    box.innerHTML = `

        <div class="CF4_RAINBOW">
            Notacoder
        </div>

        <div
            style="
                margin-top:13px;
                color:#708690;
                font:8px monospace;
                letter-spacing:3px;
            "
        >
            TEAM FORGE CREATOR
        </div>

        <div class="CF4_HEART">
            💖
        </div>
    `;

    teamMain.appendChild(
        box
    );
}

CF.team.open =
    openTeamForge;

CF.team.close =
    closeTeamForge;

CF.team.render =
    renderTeamTopic;

/* ============================================================
   RENDERER
   ============================================================ */

const renderer = {
    dashboard: menuDashboard,
    cookies: menuCookies,
    buildings: menuBuildings,
    upgrades: menuUpgrades,
    achievements: menuAchievements,
    golden: menuGolden,
    wrinklers: menuWrinklers,
    lumps: menuLumps,
    garden: menuGarden,
    stocks: menuStocks,
    grimoire: menuGrimoire,
    dragon: menuDragon,
    pantheon: menuPantheon,
    seasons: menuSeasons,
    stats: menuStats,
    telemetry: menuTelemetry,

    team: () => {
        workspace.style.display =
            'none';

        openTeamForge();
    },

    news: menuNews,
    tools: menuTools,
    settings: menuSettings,

    tutorial: () => {
        workspace.style.display =
            '';

        setWorkspace(
            'TUTORIAL'
        );

        startTour();
    },

    audio: menuAudio,
    themes: menuThemes,
    debug: menuDebug
};

function openMenu(id) {

    state.activeMenu =
        id;

    save();

    Object.entries(
        tabs
    ).forEach(
        ([key,el]) =>
            el.classList.toggle(
                'active',
                key === id
            )
    );

    if (
        id === 'team'
    ) {

        workspace.style.display =
            'none';

        openTeamForge();

        return;
    }

    closeTeamForge();

    workspace.style.display =
        '';

    try {
        renderer[id]();
    } catch (err) {

        console.error(
            '[Cookie Forge menu error]',
            id,
            err
        );

        const area =
            setWorkspace(
                'MODULE ERROR'
            );

        area.appendChild(
            card(
                'MODULE',
                id.toUpperCase(),
                'The module failed safely.'
            )
        );
    }
}

Object.entries(
    tabs
).forEach(
    ([id,tab]) => {

        tab.onclick =
            () =>
                openMenu(id);
    }
);

/* ============================================================
   BOOT SCREEN
   ============================================================ */

const boot =
    document.createElement(
        'div'
    );

boot.id =
    'CF4_BOOT';

boot.innerHTML = `

    <div id="CF4_BOOT_TEXT">
        INITIALIZING COOKIE FORGE...
    </div>

    <div id="CF4_BOOT_BAR">
        <div id="CF4_BOOT_FILL"></div>
    </div>
`;

root.appendChild(
    boot
);

const bootText =
    boot.querySelector(
        '#CF4_BOOT_TEXT'
    );

const bootFill =
    boot.querySelector(
        '#CF4_BOOT_FILL'
    );

const bootMessages = [
    'INITIALIZING COOKIE FORGE...',
    'LOADING GAME ADAPTER...',
    'MATERIALIZING HOLOGRAPHIC CORE...',
    'STARTING PARTICLES...',
    'STARTING AUDIO...',
    'LOADING 24 MODULES...',
    'TEAM FORGE ONLINE...',
    'SYSTEM ONLINE • FORGE READY'
];

let bootIndex = 0;

const bootTimer =
    setInterval(
        () => {

            if (destroyed) {

                clearInterval(
                    bootTimer
                );

                return;
            }

            const progress =
                Math.min(
                    100,
                    (
                        bootIndex + 1
                    ) /
                    bootMessages.length *
                    100
                );

            bootFill.style.width =
                `${progress}%`;

            bootText.textContent =
                bootMessages[
                    bootIndex
                ];

            beep(
                280 +
                bootIndex * 85,
                .035
            );

            bootIndex++;

            if (
                bootIndex >=
                bootMessages.length
            ) {

                clearInterval(
                    bootTimer
                );

                setTimeout(
                    () => {

                        if (destroyed)
                            return;

                        boot.style.transition =
                            'opacity .5s';

                        boot.style.opacity =
                            '0';

                        setTimeout(
                            () =>
                                boot.remove(),
                            520
                        );

                    },
                    180
                );
            }

        },
        145
    );

addCleanup(() =>
    clearInterval(
        bootTimer
    )
);

/* ============================================================
   MASTER RAF
   ============================================================ */

function frame() {

    if (
        !CF.running ||
        destroyed
    ) {
        return;
    }

    raf =
        requestAnimationFrame(
            frame
        );

    pointer.x +=
        (
            pointer.tx -
            pointer.x
        ) * .12;

    pointer.y +=
        (
            pointer.ty -
            pointer.y
        ) * .12;

    ctx.clearRect(
        0,
        0,
        W,
        H
    );

    if (
        state.particles
    ) {

        for (
            const p
            of particles
        ) {

            p.x +=
                p.vx *
                state.intensity;

            p.y +=
                p.vy *
                state.intensity;

            if (p.x < -5)
                p.x = W + 5;

            if (p.x > W + 5)
                p.x = -5;

            if (p.y < -5)
                p.y = H + 5;

            if (p.y > H + 5)
                p.y = -5;

            ctx.beginPath();

            ctx.arc(
                p.x,
                p.y,
                p.r,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                `rgba(
                    80,
                    235,
                    255,
                    ${p.a}
                )`;

            ctx.fill();
        }
    }

    syncSpoof();
}

raf =
    requestAnimationFrame(
        frame
    );

/* ============================================================
   DRAGGING
   ============================================================ */

let dragging = false;
let dx = 0;
let dy = 0;

const header =
    document.getElementById(
        'CF4_HEADER'
    );

const down =
    e => {

        if (
            e.target.closest(
                'button'
            )
        ) {
            return;
        }

        dragging = true;

        const rect =
            windowEl
                .getBoundingClientRect();

        dx =
            e.clientX -
            rect.left;

        dy =
            e.clientY -
            rect.top;

        windowEl.style.left =
            `${rect.left}px`;

        windowEl.style.top =
            `${rect.top}px`;

        windowEl.style.transform =
            'none';

        header.setPointerCapture?.(
            e.pointerId
        );
    };

const move =
    e => {

        if (!dragging)
            return;

        windowEl.style.left =
            `${e.clientX - dx}px`;

        windowEl.style.top =
            `${e.clientY - dy}px`;
    };

const up =
    () => {
        dragging = false;
    };

header.addEventListener(
    'pointerdown',
    down
);

header.addEventListener(
    'pointermove',
    move
);

header.addEventListener(
    'pointerup',
    up
);

addCleanup(() => {

    header.removeEventListener(
        'pointerdown',
        down
    );

    header.removeEventListener(
        'pointermove',
        move
    );

    header.removeEventListener(
        'pointerup',
        up
    );
});

/* ============================================================
   ESC
   ============================================================ */

const keyHandler =
    e => {

        if (
            e.key !== 'Escape'
        ) {
            return;
        }

        if (
            tutorial.style.display ===
            'flex'
        ) {

            endTour();
            return;
        }

        if (
            team.style.display ===
            'block'
        ) {

            closeTeamForge();
            workspace.style.display =
                '';

            openMenu(
                state.activeMenu ===
                'team'
                    ? 'dashboard'
                    : state.activeMenu
            );

            return;
        }

        if (
            mini.style.display ===
            'block'
        ) {
            restore();
        } else {
            minimize();
        }
    };

document.addEventListener(
    'keydown',
    keyHandler
);

addCleanup(() =>
    document.removeEventListener(
        'keydown',
        keyHandler
    )
);

/* ============================================================
   PUBLIC API
   ============================================================ */

CF.openMenu =
    openMenu;

CF.showNews =
    showNews;

CF.startTour =
    startTour;

CF.minimize =
    minimize;

CF.restore =
    restore;

/* ============================================================
   START
   ============================================================ */

openMenu(
    tabs[state.activeMenu]
        ? state.activeMenu
        : 'dashboard'
);

showNews(
    'COOKIE FORGE',
    'SYSTEM ONLINE • 24 MODULES READY',
    2800
);

console.clear();

console.log(
    '%c🍪 COOKIE FORGE 4.1.0',
    `
        font-size:22px;
        font-weight:950;
        color:#00eaff;
        text-shadow:
            0 0 18px #00eaff;
    `
);

console.log(
    '%c24 MODULES ONLINE • TEAM FORGE ONLINE',
    `
        color:#ff00c8;
        font-weight:900;
    `
);

console.log(
    CF
);

})();

;
/* ===== ForgeBigMod.js ===== */
(() => {
'use strict';

/* ============================================================
   FORGE-GUI — BIG MODE MOD 2.1
   Safe arbitrary-magnitude cookie balance bridge.

   Vanilla Cookie Clicker uses Number for Game.cookies. Values
   beyond ~1e308 become Infinity, so Forge keeps the exact balance
   separately using ForgeBig and only sends a finite boundary value
   to the vanilla game.

   API:
     ForgeBigMode.setCookies('1e309')
     ForgeBigMode.addCookies('5e1000')
     ForgeBigMode.subCookies('1e10')
     ForgeBigMode.getCookies()
     ForgeBigMode.getCookiesText()
     ForgeBigMode.getCookiesExact()
     ForgeBigMode.syncNative()
     ForgeBigMode.test()
     ForgeBigMode.unlockThirdParty()

   F8 = toggle Big Mode
   ============================================================ */

const KEY = 'CookieForgeBigMode';
const BALANCE_KEY = 'CookieForgeBigBalance';
const CPS_KEY = 'CookieForgeBigCPS';
const ROOT_ID = 'CF_BIG_MOD_STYLE';

function getBig() {
    if (!window.ForgeBig) {
        throw new Error('ForgeBig.js is not loaded.');
    }
    return window.ForgeBig;
}

function getCF() {
    if (!window.CookieForge) {
        throw new Error('CookieForge is not loaded.');
    }
    return window.CookieForge;
}

function exactString(value) {
    const x = getBig().d(value);
    if (x.c === 0n) return '0';
    const digits = x.c.toString();
    const exponent = x.e + BigInt(digits.length - 1);
    const mantissa = digits.length === 1 ? digits : digits[0] + '.' + digits.slice(1);
    return (x.s < 0 ? '-' : '') + mantissa + 'e' +
        (exponent >= 0n ? '+' : '') + exponent.toString();
}

function readBalance() {
    const CF = getCF();
    const Big = getBig();

    if (CF.bigCookies) {
        return Big.d(CF.bigCookies);
    }

    try {
        const raw = localStorage.getItem(BALANCE_KEY);
        if (raw) {
            const x = Big.d(raw);
            CF.bigCookies = exactString(x);
            return x;
        }
    } catch {}

    const native = window.Game?.cookies;
    const initial = Big.d(
        Number.isFinite(native) ? String(native) : '0'
    );

    CF.bigCookies = initial.sci(24);
    return initial;
}

function writeBalance(value) {
    const Big = getBig();
    const CF = getCF();
    const x = Big.d(value);
    const stored = exactString(x);

    CF.bigCookies = stored;
    CF.features = CF.features || {};
    CF.features.arbitraryCookies = true;
    CF.features.numberSafeStorage = true;

    try {
        localStorage.setItem(BALANCE_KEY, stored);
    } catch {}

    return x;
}

function readCps() {
    const CF = getCF();
    const Big = getBig();
    if (CF.bigCps) return Big.d(CF.bigCps);
    try {
        const raw = localStorage.getItem(CPS_KEY);
        if (raw) {
            const x = Big.d(raw);
            CF.bigCps = exactString(x);
            return x;
        }
    } catch {}
    const native = window.Game?.cookiesPs;
    return Big.d(Number.isFinite(native) ? String(native) : '0');
}

function writeCps(value) {
    const Big = getBig();
    const CF = getCF();
    const x = Big.d(value);
    const stored = exactString(x);
    CF.bigCps = stored;
    CF.features = CF.features || {};
    CF.features.arbitraryCps = true;
    try {
        localStorage.setItem(CPS_KEY, stored);
    } catch {}
    return x;
}

function safeNativeSync() {
    const Game = window.Game;
    if (!Game) return false;

    const x = readBalance();
    const native = x.nativeValue();

    // Never write Infinity or NaN into Cookie Clicker's Number fields.
    Game.cookies = Number.isFinite(native)
        ? native
        : Number.MAX_VALUE;

    if (!Number.isFinite(Game.cookies)) {
        Game.cookies = Number.MAX_VALUE;
    }

    try {
        if (!Number.isFinite(Game.cookiesEarned)) {
            Game.cookiesEarned = 0;
        }
        Game.cookiesEarned = Math.max(
            Game.cookiesEarned,
            Game.cookies
        );
    } catch {}

    try {
        Game.recalculateGains?.();
    } catch {}

    return true;
}

function awardThirdParty() {
    try {
        if (window.Game?.Win) {
            window.Game.Win('Third-party');
            console.log(
                '[Forge-GUI] Third-party achievement unlocked.'
            );
            return true;
        }
    } catch (error) {
        console.warn(
            '[Forge-GUI] Third-party achievement failed:',
            error
        );
    }
    return false;
}

function start() {
    const CF = window.CookieForge;
    const win = document.querySelector('#CF4_WINDOW');
    const header = document.querySelector('#CF4_HEADER');

    if (!CF || !win || !header || !window.ForgeBig) {
        return false;
    }

    if (window.ForgeBigMode?.__ready) {
        return true;
    }

    document.querySelector('#CF4_BIG_BTN')?.remove();
    document.querySelector('#CF_BIG_MOD_STYLE')?.remove();

    const style = document.createElement('style');
    style.id = ROOT_ID;
    style.textContent = `
#CF4_WINDOW.cf-big-mode {
  width:98vw !important;
  height:96vh !important;
  max-width:none !important;
  max-height:none !important;
  border-radius:12px !important;
}
#CF4_WINDOW.cf-big-mode #CF4_WORKSPACE {
  padding:20px !important;
}
#CF4_BIG_BTN {
  width:34px;height:30px;margin-left:7px;
  display:grid;place-items:center;
  padding:0;border:1px solid rgba(0,234,255,.35);
  border-radius:8px;background:rgba(0,234,255,.05);
  color:var(--cf-accent,#00eaff);
  font:900 16px/1 monospace;cursor:pointer;
  transition:.14s;
}
#CF4_BIG_BTN:hover {
  transform:translateY(-1px);
  background:rgba(0,234,255,.13);
  box-shadow:0 0 15px var(--cf-glow,rgba(0,234,255,.4));
}
`;
    document.head.appendChild(style);

    const button = document.createElement('button');
    button.id = 'CF4_BIG_BTN';
    button.type = 'button';
    button.title = 'Big Mode (F8)';
    button.textContent = '□';

    const controls =
        header.querySelector('.FGUI_CONTROLS') ||
        header.querySelector('#CF4_MIN_CONTROLS');

    (controls || header).appendChild(button);

    let enabled = false;

    const apply = value => {
        enabled = Boolean(value);
        win.classList.toggle('cf-big-mode', enabled);
        button.textContent = enabled ? '❐' : '□';
        button.title = enabled
            ? 'Restore Forge size'
            : 'Big Mode (F8)';

        try {
            localStorage.setItem(
                KEY,
                enabled ? '1' : '0'
            );
        } catch {}

        CF.bigMode = enabled;
        CF.features = CF.features || {};
        CF.features.bigMode = enabled;
    };

    const toggle = () => apply(!enabled);

    button.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
    });

    const keydown = e => {
        if (e.key === 'F8') {
            e.preventDefault();
            toggle();
        }
    };

    document.addEventListener('keydown', keydown);

    const api = function(value) {
        if (typeof value === 'boolean') {
            apply(value);
        } else {
            toggle();
        }
        return enabled;
    };

    api.toggle = toggle;
    api.enabled = () => enabled;
    api.__ready = true;
    api.version = '2.1.0';

    // ========================================================
    // ARBITRARY COOKIE API
    // ========================================================

    api.setCookies = value => {
        const x = writeBalance(value);
        safeNativeSync();
        console.log(
            '[Forge-GUI] Big cookies set:',
            x.sci(18)
        );
        return x;
    };

    api.addCookies = value => {
        const x = readBalance().add(value);
        writeBalance(x);
        safeNativeSync();
        return x;
    };

    api.subCookies = value => {
        const x = readBalance().sub(value);
        writeBalance(x);
        safeNativeSync();
        return x;
    };

    api.getCookies = () => readBalance();

    api.getCookiesText = (sig = 18) =>
        readBalance().sci(sig);

    api.getCookiesExact = () =>
        exactString(readBalance());

    // Exact display-rate storage. This does not alter vanilla game simulation.
    api.setCps = value => writeCps(value);
    api.addCps = value => writeCps(readCps().add(value));
    api.getCps = () => readCps();
    api.getCpsText = (sig = 18) => readCps().sci(sig);
    api.getCpsExact = () => exactString(readCps());

    api.syncNative = () => safeNativeSync();

    api.unlockThirdParty = () =>
        awardThirdParty();

    api.test = () => {
        const Big = getBig();
        const huge = Big.d('1e309');
        const absurd = Big.d('1e1000000');
        const doubled = absurd.mul('2');

        return {
            ok:
                huge.sci() === '1e+309' &&
                doubled.sci() === '2e+1000000',
            huge: huge.sci(),
            absurd: absurd.sci(),
            doubled: doubled.sci(),
            nativeIsFinite:
                Number.isFinite(huge.nativeValue()),
            nativeBoundary:
                huge.nativeValue() === Number.MAX_VALUE
        };
    };

    window.ForgeBigMode = api;

    CF.big = window.ForgeBig;
    CF.bigMode = enabled;
    CF.features = CF.features || {};
    CF.features.forgeBig = true;
    CF.features.arbitraryCookies = true;

    try {
        if (localStorage.getItem(KEY) === '1') {
            apply(true);
        }
    } catch {}

    try {
        readBalance();
    } catch (error) {
        console.warn(
            '[Forge-GUI] Big balance restore failed:',
            error
        );
    }

    // Award the Cookie Clicker third-party/mod achievement on load.
    awardThirdParty();

    const oldDestroy = CF.destroy;

    if (
        typeof oldDestroy === 'function' &&
        !oldDestroy.__bigModeWrapped
    ) {
        const destroy = () => {
            document.removeEventListener(
                'keydown',
                keydown
            );
            button.remove();
            style.remove();
            delete window.ForgeBigMode;

            try {
                oldDestroy();
            } catch {}
        };

        destroy.__bigModeWrapped = true;
        CF.destroy = destroy;
    }

    console.log(
        '[Forge-GUI] Big Mode 2.1 ready — arbitrary cookie balance enabled.'
    );

    return true;
}

if (!start()) {
    let tries = 0;

    const timer = setInterval(() => {
        if (start() || ++tries >= 200) {
            clearInterval(timer);
        }
    }, 50);
}

})();

;
/* ===== ForgeGUI.js ===== */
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

/* Counter geometry is owned by Forge.js syncSpoof(). */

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
@media (max-width:600px) {
    #CF4_WINDOW { width:96vw !important; height:90vh !important; }
    #CF4_NAV { width:155px !important; }
    .CF4_TITLE { font-size:15px !important; letter-spacing:2px !important; }
    #CF4_SPOOF { font-size:12px !important; max-width:94vw; text-align:center; }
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

;
/* ===== ForgeBigCookies.js ===== */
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
        const result = Mode.setCookies(Big.d(value));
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
        const result = Mode.addCookies(Big.d(value));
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
    exact:() => Mode.getCookiesExact(),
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

;
/* ===== ForgeBigBridge.js ===== */
(() => {
'use strict';

/* ============================================================
   COOKIE FORGE — BIG COOKIE BRIDGE
   Patches the existing Forge game adapter after ForgeBigMode loads.
   Keeps normal Number-compatible values working while allowing
   arbitrary-magnitude scientific notation such as 1e309+.
   ============================================================ */

function install() {
    const CF = window.CookieForge;
    const Game = window.Game;
    const Big = window.ForgeBig;
    const BigMode = window.ForgeBigMode;

    if (!CF || !CF.game || !Game || !Big || !BigMode?.setCookies) {
        return false;
    }

    if (CF.game.__forgeBigBridgeInstalled) return true;

    const refresh = () => {
        try { Game.CalculateGains?.(); } catch {}
        try { Game.RefreshStore?.(); } catch {}
        try { Game.UpdateMenu?.(); } catch {}
        try { Game.storeDisplayAmount?.(); } catch {}
    };

    CF.game.setCookies = amount => {
        try {
            const value = Big.d(String(amount).trim());
            const result = BigMode.setCookies(value.sci(24));
            refresh();
            return !!result;
        } catch (error) {
            console.error('[Cookie Forge] Set Cookies failed:', error);
            return false;
        }
    };

    CF.game.addCookies = amount => {
        try {
            const result = BigMode.addCookies(String(amount).trim());
            refresh();
            return !!result;
        } catch (error) {
            console.error('[Cookie Forge] Add Cookies failed:', error);
            return false;
        }
    };

    CF.game.testBigCookieInputs = () => {
        const inputs = ['1e308', '1e309', '1e1000', '1e1000000'];
        const results = inputs.map(input => {
            try {
                const value = Big.d(input);
                return {
                    input,
                    accepted: true,
                    normalized: value.sci(18),
                    fitsNative: value.fitsNative()
                };
            } catch (error) {
                return {
                    input,
                    accepted: false,
                    error: String(error)
                };
            }
        });

        return {
            ok: results.every(result => result.accepted),
            results
        };
    };

    CF.game.__forgeBigBridgeInstalled = true;
    CF.features = CF.features || {};
    CF.features.arbitraryMagnitudeCookies = true;

    console.info('[Cookie Forge] Set Cookies bridge installed — ForgeBigMode active.');
    console.info('[Cookie Forge] Dry-run tests:', CF.game.testBigCookieInputs());
    return true;
}

if (!install()) {
    let tries = 0;
    const timer = setInterval(() => {
        if (install() || ++tries >= 200) clearInterval(timer);
    }, 50);
}
})();

;
/* ===== ForgeSpoofPositionMod.js ===== */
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


console.info("[Cookie Forge] Single-file bundle executed.");
