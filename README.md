# Dreame MF10 Fan Card

[![hacs][hacs-badge]][hacs]
[![License: MIT][license-badge]](LICENSE)

An all-in-one Lovelace card for the **Dreame Bladeless Fan MF10**, designed to
pair with the
[Dreame MF10 custom integration][integration].

The card surfaces everything the fan exposes into a single card:

- **Power** on/off — a tappable fan icon
- **Speed** — a 0–100% slider (matches the integration's 1–10 speed scale)
- **Mode** — dropdown for the preset modes (AI · Powerful · Night · Manual ·
  Natural)
- **Blade oscillation** — dropdown for the 6 coherent oscillation states
  (off / left / right / both: independent · synchronized · staggered)
- **Device rotation** — the base swiveling on itself, as a toggle
- **Ambient temperature** — optional readout

> Although it is tailored to the Dreame MF10, the card is **fully config-driven**
> and targets any `fan.*` entity (plus optional `select.*` / `switch.*` /
> `sensor.*` companions), so it works with any fan integration that exposes
> similar entities.

![Dreame MF10 Fan Card](docs/screenshot.png)

## Installation

### HACS (recommended)

1. In HACS, open **⋮ → Custom repositories**.
2. Add `https://github.com/jbpasquier/dreame-mf10-card` with category
   **Dashboard (Lovelace)**.
3. Install **Dreame MF10 Fan Card**, then refresh your browser.
4. Add the card from the Lovelace editor (**Add card → Dreame MF10 Fan**), or via
   the YAML below.

### Manual

1. Download the latest [`dreame-mf10-card.js`][dist] from the releases page.
2. Copy it to `<config>/www/community/dreame-mf10-card/dreame-mf10-card.js`.
3. Add it as a Lovelace resource
   (**Settings → Dashboards → ⋮ → Resources → Add resource**):

   ```
   URL: /local/community/dreame-mf10-card/dreame-mf10-card.js
   Resource type: JavaScript module
   ```

4. Refresh your browser.

## Configuration

The card is configured from the visual editor. You pick the entities you want to
surface — only the fan is required.

| Field                     | Entity domain | Required | Purpose                                             |
| ------------------------- | ------------- | -------- | --------------------------------------------------- |
| Card title                | —             | no       | Custom title (defaults to the fan's friendly name). |
| Fan entity                | `fan.*`       | **yes**  | Power, speed and preset mode.                       |
| Oscillation select entity | `select.*`    | no       | Blade oscillation dropdown.                         |
| Rotation switch entity    | `switch.*`    | no       | Base rotation toggle.                               |
| Temperature sensor entity | `sensor.*`    | no       | Ambient temperature readout.                        |

### YAML example

```yaml
type: custom:dreame-mf10-card
name: Dreame MF10
fan_entity: fan.dreame_mf10
oscillation_entity: select.dreame_mf10_oscillation
rotation_entity: switch.dreame_mf10_device_rotation
temperature_entity: sensor.dreame_mf10_temperature
```

### How it maps to the integration

The Dreame MF10 integration exposes these entities; the card wires up the
matching services for each:

| Card control      | Entity                               | HA service called                    |
| ----------------- | ------------------------------------ | ------------------------------------ |
| Power             | `fan.dreame_mf10`                    | `fan.turn_on` / `fan.turn_off`       |
| Speed             | `fan.dreame_mf10`                    | `fan.set_percentage`                 |
| Mode              | `fan.dreame_mf10`                    | `fan.set_preset_mode`                |
| Blade oscillation | `select.dreame_mf10_oscillation`     | `select.select_option`               |
| Device rotation   | `switch.dreame_mf10_device_rotation` | `switch.turn_on` / `switch.turn_off` |

> Fan speed is only honored by the device in **Manual** mode. Moving the speed
> slider automatically switches the fan to Manual (handled by the integration).

## Development

Requires Node.js 24+ and npm. Releases are built by CI (`.github/workflows/`),
so `dist/` is not committed — it is produced by `npm run build`.

```bash
npm install
npm run typecheck
npm run build      # Bundles to dist/dreame-mf10-card.js
```

### Against a real Home Assistant (recommended)

```bash
npm start            # vite build --watch + preview server on :4000 (CORS)
npm run start:hass   # docker HA on :8123, config in .hass_dev/
```

The `.hass_dev/configuration.yaml` loads the card from the preview server and
exposes template entities (`fan.dreame_mf10`, `select.dreame_mf10_oscillation`,
`switch.dreame_mf10_device_rotation`, `sensor.dreame_mf10_temperature`) backed by
input helpers, mimicking the real integration — no device or cloud credentials
needed. Open <http://localhost:8123>, onboard, then add the card.

### Quick layout iteration (no Docker)

For fast CSS/layout work, a stubbed `hass` harness is available:

```bash
npm run dev          # Vite dev server at http://localhost:5173 (fake hass)
```

The `index.html` + `dev/main.ts` harness stubs the Home Assistant custom
elements. It is not a substitute for testing against real `ha-*` elements.

### Project layout

```
dreame-mf10-card/
├── src/                     # card source (TypeScript + Lit)
│   ├── main.ts              # entry: registers the card + editor + GUI metadata
│   ├── dreame-mf10-card.ts  # the card element
│   ├── editor.ts            # visual config editor (entity pickers)
│   ├── styles.ts            # card CSS
│   ├── const.ts             # modes, icons, labels (fallbacks)
│   ├── shared.ts            # entity/state helpers
│   └── types.ts             # HA surface type shims
├── dev/                     # fake-hass dev harness (not shipped)
├── .hass_dev/               # real-HA docker dev config + template entities
├── .github/workflows/       # build, HACS validation, release
├── index.html               # Vite fake-hass dev entry
├── vite.config.ts
├── .browserslistrc
└── hacs.json
```

## Credits

Built to complement the [Dreame MF10 Home Assistant integration][integration].

## AI disclosure

This repository was created with the assistance of **GLM-5.2** (Z.ai). All
AI-assisted code was reviewed and tested before publishing.

## License

[MIT](LICENSE)

---

_Not affiliated with or endorsed by Dreame. "Dreame" and "Dreamehome" are
trademarks of their respective owners._

[hacs]: https://github.com/hacs/integration
[hacs-badge]: https://img.shields.io/badge/HACS-Custom-41BDF5.svg
[license-badge]: https://img.shields.io/badge/License-MIT-yellow.svg
[integration]: https://github.com/xmavgithub/dreame-mf10-integration
[dist]: https://github.com/jbpasquier/dreame-mf10-card/releases/latest
