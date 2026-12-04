# Cookie Forge

**Cookie Forge 4.0.0** — holographic control system for Cookie Clicker.

## Files

- `Forge.js` — main 24-module interface and game controls
- `ForgeBig.js` — arbitrary-magnitude decimal engine
- `ForgeBigMod.js` — Big Mode controls
- `ForgeBigCookies.js` and `ForgeBigBridge.js` — large cookie balance integration
- `ForgeGUI.js` — title, minimize/restore and UI enhancements
- `ForgeBeautify.js`, `ForgeMinimizeMod.js`, `ForgeSpoofPositionMod.js` — optional UI modules
- `ForgeLoadMod.js` — sequential loader for the complete stack
- `main.js` and `info.txt` — Cookie Clicker mod entry points/metadata
- `forge_big.py` and `forge_big.rs` — reference/testing implementations

## Console loader

Run this in the Cookie Clicker browser console:

```js
fetch('https://raw.githubusercontent.com/oddossososo/cookie-forge/main/ForgeLoadMod.js')
  .then(response => {
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response.text();
  })
  .then(code => (0, eval)(code));
```

The loader fetches the modules from this repository in dependency order.

## Big numbers

See [FORGE_BIG.md](FORGE_BIG.md) for the Big engine notes and examples.

## Version

Core UI: 4.0.0. The repository's latest archived source is tracked on the `main` branch.
