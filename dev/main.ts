// Local dev harness for the Dreame MF10 card.
// NOT shipped to HACS — excluded from the production build and from tsc.
//
// It stubs the Home Assistant custom elements the card renders (ha-card,
// ha-icon), imports the card entry so <dreame-mf10-card> is registered, then
// creates instances with document.createElement. That is the spec-safe way:
// `new` on an unregistered HTMLElement subclass throws "Illegal constructor".

import { LitElement, html } from "lit";
import "../src/main"; // registers <dreame-mf10-card> + <dreame-mf10-card-editor>

import type { DreameMF10Card } from "../src/dreame-mf10-card";

// --- Stub HA custom elements --------------------------------------------
class HaCard extends LitElement {
  protected render() {
    return html`<slot></slot>`;
  }
}
class HaIcon extends HTMLElement {
  connectedCallback() {
    this.textContent = this.getAttribute("icon") ?? "";
    this.style.fontSize = "0.7rem";
    this.style.opacity = "0.6";
  }
}
customElements.define("ha-card", HaCard);
customElements.define("ha-icon", HaIcon);

// --- Fake hass -----------------------------------------------------------
type FakeState = {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
};

const entities: Record<string, FakeState> = {
  "fan.dreame_mf10": {
    entity_id: "fan.dreame_mf10",
    state: "on",
    attributes: {
      friendly_name: "Dreame MF10",
      percentage: 60,
      preset_mode: "manual",
      preset_modes: ["ai", "powerful", "night", "manual", "natural"],
    },
  },
  "fan.dreame_mf10_off": {
    entity_id: "fan.dreame_mf10_off",
    state: "off",
    attributes: {
      friendly_name: "Dreame MF10 (off)",
      percentage: 0,
      preset_mode: "manual",
      preset_modes: ["ai", "powerful", "night", "manual", "natural"],
    },
  },
  "select.dreame_mf10_oscillation": {
    entity_id: "select.dreame_mf10_oscillation",
    state: "both_sync",
    attributes: {
      friendly_name: "Blade oscillation",
      options: ["off", "left", "right", "both", "both_sync", "both_staggered"],
    },
  },
  "switch.dreame_mf10_device_rotation": {
    entity_id: "switch.dreame_mf10_device_rotation",
    state: "on",
    attributes: { friendly_name: "Device rotation" },
  },
  "sensor.dreame_mf10_temperature": {
    entity_id: "sensor.dreame_mf10_temperature",
    state: "23.4",
    attributes: {
      friendly_name: "Temperature",
      unit_of_measurement: "°C",
    },
  },
};

const fakeHass = {
  states: entities,
  locale: { language: "en" },
  async callService(domain: string, service: string, data: Record<string, unknown>) {
    console.log("[fake hass] callService", domain, service, data);
    // Apply a few side effects so the UI reacts locally.
    if (domain === "fan" && data.entity_id === "fan.dreame_mf10") {
      if (service === "turn_on") entities["fan.dreame_mf10"].state = "on";
      if (service === "turn_off") {
        entities["fan.dreame_mf10"].state = "off";
        (entities["fan.dreame_mf10"].attributes as any).percentage = 0;
      }
      if (service === "set_percentage")
        (entities["fan.dreame_mf10"].attributes as any).percentage = data.percentage;
      if (service === "set_preset_mode")
        (entities["fan.dreame_mf10"].attributes as any).preset_mode = data.preset_mode;
    }
    if (domain === "select")
      entities["select.dreame_mf10_oscillation"].state = data.option as string;
    if (domain === "switch" && data.entity_id === "switch.dreame_mf10_device_rotation")
      entities["switch.dreame_mf10_device_rotation"].state = service === "turn_on" ? "on" : "off";
  },
};

// --- Mount ---------------------------------------------------------------
function mount(target: HTMLElement, config: Record<string, unknown>) {
  const card = document.createElement("dreame-mf10-card") as unknown as DreameMF10Card;
  card.setConfig(config as never);
  card.hass = fakeHass as never;
  target.appendChild(card);
  return card;
}

const cardOn = mount(document.getElementById("card-on")!, {
  type: "custom:dreame-mf10-card",
  name: "Dreame MF10",
  fan_entity: "fan.dreame_mf10",
  oscillation_entity: "select.dreame_mf10_oscillation",
  rotation_entity: "switch.dreame_mf10_device_rotation",
  temperature_entity: "sensor.dreame_mf10_temperature",
});

const cardOff = mount(document.getElementById("card-off")!, {
  type: "custom:dreame-mf10-card",
  name: "Dreame MF10",
  fan_entity: "fan.dreame_mf10_off",
  oscillation_entity: "select.dreame_mf10_oscillation",
  rotation_entity: "switch.dreame_mf10_device_rotation",
  temperature_entity: "sensor.dreame_mf10_temperature",
});

// Re-render on service calls so the dev harness reflects the local side effects.
const origCall = fakeHass.callService.bind(fakeHass);
(fakeHass as any).callService = async (...args: unknown[]) => {
  await (origCall as any)(...args);
  cardOn.hass = fakeHass as any;
  cardOff.hass = fakeHass as any;
};
