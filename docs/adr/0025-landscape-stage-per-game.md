# ADR-0025: A landscape game may set its own stage size

- **Date:** 2026-11-30
- **Status:** accepted
- **Scope:** all landscape games (amends ADR-0013)

## Context

ADR-0013 gave landscape games a 640 by 360 design space (16:9). Ronin v0.2 was designed through eight sketch rounds on an 874 by 402 stage, close to the shape of a modern phone held sideways, and the designer asked for no black bands. A 16:9 stage on those phones either leaves bands or needs every scene stretched.

## Decision

A landscape game's PRD may choose its own stage size; 640 by 360 stays the default. Whatever the size, the world is drawn out to every edge of the screen, and the HUD stays inside all four safe-area insets.

## Consequences

- Ronin keeps the 874 by 402 stage its sketches were tuned on.
- The builder of a landscape game says its stage size in the report, and checks run at both landscape phone sizes (844x390 and 667x375).

## Alternatives considered

- Rescale Ronin to 640 by 360: retunes every distance the designer has already played, for no gain to the player.
