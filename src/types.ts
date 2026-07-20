// Minimal Home Assistant type shims for the Lovelace card surface.
// We intentionally avoid depending on Home Assistant's internal TypeScript
// types (they are not published to npm); only the runtime contract used by the
// card is modelled here.

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed: string;
  last_updated: string;
}

export interface Hass {
  states: Record<string, HassEntity | undefined>;
  callService: (
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
  ) => Promise<unknown>;
  locale?: { language: string };
}

export interface LovelaceCardConfig {
  type: string;
  [key: string]: unknown;
}

export interface DreameMF10CardConfig extends LovelaceCardConfig {
  type: "custom:dreame-mf10-card";
  /** Optional card title. Defaults to the fan entity's friendly name. */
  name?: string;
  /** Primary fan entity (`fan.*`) — on/off, speed, preset mode. */
  fan_entity?: string;
  /** Blade oscillation select entity (`select.*`). Optional. */
  oscillation_entity?: string;
  /** Device rotation switch entity (`switch.*`). Optional. */
  rotation_entity?: string;
  /** Ambient temperature sensor entity (`sensor.*`) for display only. Optional. */
  temperature_entity?: string;
}

export interface LovelaceCard extends HTMLElement {
  setConfig(config: LovelaceCardConfig): void;
  hass: Hass | undefined;
  getCardSize(): number;
}

export interface LovelaceCardEditor extends HTMLElement {
  setConfig(config: LovelaceCardConfig): void;
  hass: Hass | undefined;
}
