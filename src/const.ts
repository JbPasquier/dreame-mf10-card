// Dreame MF10 card constants: known preset modes, icons and friendly labels.
// All of these are fallbacks — the card reads the live `preset_modes` /
// `options` attributes from the configured entities at runtime so it stays
// correct if the integration adds or renames modes.

export const CARD_TAG = "dreame-mf10-card";
export const EDITOR_TAG = "dreame-mf10-card-editor";
export const CARD_TYPE = "custom:dreame-mf10-card";

// Preset modes exposed by the dreame_mf10 fan entity (see integration const.py,
// MF10_MODE_OPTIONS). Used only as a fallback ordering.
export const DEFAULT_PRESET_MODES = ["ai", "powerful", "night", "manual", "natural"] as const;

export const MODE_ICONS: Record<string, string> = {
  ai: "mdi:rocket-launch",
  powerful: "mdi:weather-windy",
  night: "mdi:weather-night",
  manual: "mdi:tune",
  natural: "mdi:leaf",
};

export const MODE_LABELS: Record<string, string> = {
  ai: "AI",
  powerful: "Powerful",
  night: "Night",
  manual: "Manual",
  natural: "Natural",
};

// Oscillation options exposed by the dreame_mf10 select entity (see
// integration const.py, MF10_OSC_OPTIONS).
export const DEFAULT_OSCILLATION_OPTIONS = [
  "off",
  "left",
  "right",
  "both",
  "both_sync",
  "both_staggered",
] as const;

export const OSCILLATION_LABELS: Record<string, string> = {
  off: "Off",
  left: "Left",
  right: "Right",
  both: "Both · independent",
  both_sync: "Both · synchronized",
  both_staggered: "Both · staggered",
};

export const ICON_FAN_ON = "mdi:fan";
export const ICON_FAN_OFF = "mdi:fan-off";
export const ICON_ROTATION_ON = "mdi:rotate-360";
export const ICON_ROTATION_OFF = "mdi:rotate-left";
export const ICON_OSCILLATION = "mdi:rotate-3d-variant";
export const ICON_TEMPERATURE = "mdi:thermometer";
export const ICON_CHEVRON = "mdi:chevron-down";

export function modeLabel(mode: string): string {
  return MODE_LABELS[mode] ?? mode.charAt(0).toUpperCase() + mode.slice(1);
}

export function modeIcon(mode: string): string {
  return MODE_ICONS[mode] ?? "mdi:tune";
}

export function oscillationLabel(option: string): string {
  return OSCILLATION_LABELS[option] ?? option;
}
