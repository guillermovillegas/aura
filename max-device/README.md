# Aura.amxd — Max for Live device

This folder will contain a fork of Producer Pal (GPL-3.0), customized
for Aura. Forked in Task 7 of the foundation plan.

After Task 7 completes:
- `Aura.amxd` is the compiled Max device the user loads into Live.
- The source patcher lives in this folder.
- The OSC server runs inside the device on `127.0.0.1:8765`.

Until Task 7 lands, the companion can be tested against a local OSC
echo server (see scripts/osc-echo.ts).
