import type { Hass, HassEntity } from "./types";

/** Resolve an entity's state object, tolerating missing ids/states. */
export function getEntity(
  hass: Hass | undefined,
  entityId: string | undefined,
): HassEntity | undefined {
  if (!hass || !entityId) return undefined;
  return hass.states[entityId];
}

/** True when the entity exists and reports a usable (non-unknown) state. */
export function isAvailable(state: HassEntity | undefined): boolean {
  return !!state && state.state !== "unavailable" && state.state !== "unknown";
}

export function isOn(state: HassEntity | undefined): boolean {
  return !!state && state.state === "on";
}

export function attr<T = unknown>(state: HassEntity | undefined, key: string): T | undefined {
  if (!state) return undefined;
  return state.attributes[key] as T | undefined;
}

export function friendlyName(state: HassEntity | undefined): string {
  if (!state) return "";
  const name = attr<string>(state, "friendly_name");
  return name ?? state.entity_id;
}

/** Fire a Home Assistant more-info dialog for an entity. */
export function openMoreInfo(host: HTMLElement, entityId: string): void {
  host.dispatchEvent(
    new CustomEvent("hass-more-info", {
      bubbles: true,
      composed: true,
      detail: { entityId },
    }),
  );
}
