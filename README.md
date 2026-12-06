# Cookie Forge 4.2

Cookie Forge is a browser-side Cookie Clicker control panel. It now leaves Cookie Clicker's native cookie counter visible and unmodified; there is no replacement counter overlay or spoof-position module.

## Load
Paste [ForgeLoadMod.js](ForgeLoadMod.js) into the Cookie Clicker console after the game has initialized. It fetches and executes [ForgeBundle.js](ForgeBundle.js), which contains the bundled modules.

For modular loading, [Forge.js](Forge.js), [ForgeBig.js](ForgeBig.js), [ForgeBigMod.js](ForgeBigMod.js), [ForgeGUI.js](ForgeGUI.js), [ForgeBigCookies.js](ForgeBigCookies.js), and [ForgeBigBridge.js](ForgeBigBridge.js) are available separately.

## Native counter
The original Cookie Clicker counter is no longer hidden, cloned, repositioned, or replaced. Cookie Forge does not expose a `syncSpoof()` function.

## Forge Big
ForgeBig stores decimal values using a BigInt coefficient and BigInt exponent. It can format and compare values such as `1e1000000` without converting them to JavaScript Infinity.

Big Mode stores an exact virtual cookie balance in local storage and sends a finite boundary value to vanilla Cookie Clicker. **Cookie Clicker's internal simulation still uses JavaScript Number**, so enormous virtual balances do not make the game's native purchases and calculations arbitrary-precision.

Try:
```js
ForgeBig.d('1e1000').mul('2').sci();
ForgeBig.d('1e1000000').sci();
ForgeBig.test();
ForgeBigMode.getCookiesText();
```

## Compatibility
Requires a modern browser with BigInt and fetch. Cookie Clicker updates may change internal APIs.
