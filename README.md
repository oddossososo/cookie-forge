# Cookie Forge 4.1.0

Cookie Forge is a browser-side Cookie Clicker control panel with a visual cookie-counter overlay and a virtual arbitrary-magnitude cookie balance.

## Load
Paste the contents of [ForgeLoadMod.js](ForgeLoadMod.js) into the Cookie Clicker console after the game has initialized. The loader loads the stack in order:

1. `ForgeBig.js` — BigInt coefficient/exponent decimal engine.
2. `Forge.js` — main control panel and Big Mode-aware cookie/CPS counter spoofer.
3. `ForgeBigMod.js` — persistent virtual Big Mode balance and finite native-game bridge.
4. `ForgeGUI.js` — UI controls; no longer hard-codes spoof position.
5. `ForgeBigCookies.js` — compatibility facade over the single Big Mode balance.
6. `ForgeBigBridge.js` — connects the main game adapter to Big Mode.
7. `ForgeSpoofPositionMod.js` — viewport refresh hooks; no extra animation loop.

## Counter spoof fix
The bug came from conflicting owners: ForgeGUI forced the spoof to a fixed top position, while another module ran a second animation loop to move it. The Big Cookies module also set the native counter to `display:none`, removing the geometry used for alignment.

The fix:
- lets `Forge.js` own positioning using the native counter's viewport rectangle;
- removes hard-coded desktop/mobile top positions from ForgeGUI;
- removes the competing positioning RAF;
- keeps the native counter measurable (hidden with visibility, never display:none);
- restores the original inline visibility when destroyed;
- exposes `CookieForge.ui.syncSpoof()` for manual refresh;
- displays the exact virtual balance from Big Mode, not the Number-clamped native value.

## Forge Big
ForgeBig stores decimal values using a BigInt coefficient and BigInt exponent. It can format and compare values such as `1e1000000` without converting them to JavaScript Infinity. Exact addition has a safety guard for extreme exponent gaps so it does not allocate an unexpectedly enormous BigInt.

Big Mode stores the exact virtual cookie balance in local storage and sends a finite boundary value to vanilla Cookie Clicker. **Cookie Clicker's internal simulation still uses JavaScript Number**, so very large virtual balances display exactly but the game's own purchases and calculations cannot become fully arbitrary-precision without rewriting the game economy.

Try:
```js
ForgeBig.d('1e1000').mul('2').sci();
ForgeBig.d('1e1000000').sci();
ForgeBig.test();
ForgeBigMode.getCookiesText();
CookieForge.ui.syncSpoof();
```

## AI integration
No AI provider keys are embedded in this browser script. A real model integration requires a server-side endpoint that stores credentials securely. Do not place API keys in this public repository or browser console.

## Compatibility
Requires a modern browser with BigInt, fetch, ResizeObserver, and requestAnimationFrame. Cookie Clicker updates may change internal APIs.