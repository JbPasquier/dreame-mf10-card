import { LitElement, html, nothing, type CSSResultGroup } from "lit";

import type {
  DreameMF10CardConfig,
  Hass,
  HassEntity,
  LovelaceCard,
  LovelaceCardEditor,
} from "./types";
import {
  CARD_TAG,
  CARD_TYPE,
  DEFAULT_OSCILLATION_OPTIONS,
  DEFAULT_PRESET_MODES,
  EDITOR_TAG,
  ICON_CHEVRON,
  ICON_FAN_OFF,
  ICON_FAN_ON,
  ICON_OSCILLATION,
  ICON_ROTATION_OFF,
  ICON_ROTATION_ON,
  ICON_TEMPERATURE,
  modeIcon,
  modeLabel,
  oscillationLabel,
} from "./const";
import { attr, friendlyName, getEntity, isAvailable, isOn, openMoreInfo } from "./shared";
import { styles } from "./styles";

/**
 * All-in-one Lovelace card for the Dreame Bladeless Fan MF10.
 *
 * Brings together the control surfaces the dreame_mf10 integration exposes for
 * the fan — power, speed, preset mode, blade oscillation and device rotation —
 * plus an optional ambient temperature readout, into a single card.
 *
 * The card is fully config-driven: it targets any `fan.*` entity (and optional
 * `select.*` / `switch.*` / `sensor.*` companions) so it works regardless of the
 * exact entity IDs your install produced.
 */
export class DreameMF10Card extends LitElement implements LovelaceCard {
  /** Card configuration. */
  private _config?: DreameMF10CardConfig;
  /** Home Assistant connection (set by the Lovelace dashboard). */
  private _hass?: Hass;

  // --- Lovelace surface -------------------------------------------------

  set hass(hass: Hass | undefined) {
    this._hass = hass;
    this.requestUpdate();
  }

  get hass(): Hass | undefined {
    return this._hass;
  }

  public setConfig(config: DreameMF10CardConfig): void {
    if (!config || (config.type && config.type !== CARD_TYPE)) {
      throw new Error("Invalid configuration for dreame-mf10-card");
    }
    // Don't throw on a missing fan_entity: Home Assistant instantiates the card
    // with an empty stub config while adding/previewing it, and throwing there
    // breaks the Lovelace editor (perpetual loader). The unconfigured state is
    // rendered gracefully instead.
    this._config = config;
    this.requestUpdate();
  }

  public getCardSize(): number {
    return 5;
  }

  // --- Lovelace editor integration --------------------------------------
  // HA calls getConfigElement() to open the visual editor and getStubConfig()
  // to seed the card picker preview. Without these, HA's editor flow can fail
  // to resolve the card and report "Custom element not found".

  public static async getConfigElement(): Promise<LovelaceCardEditor> {
    return document.createElement(EDITOR_TAG) as unknown as LovelaceCardEditor;
  }

  public static async getStubConfig(hass: Hass): Promise<DreameMF10CardConfig> {
    const states = hass?.states ?? {};
    const fans = Object.keys(states).filter((id) => id.startsWith("fan."));
    return {
      type: CARD_TYPE,
      ...(fans[0] ? { fan_entity: fans[0] } : {}),
    };
  }

  // --- Entity accessors -------------------------------------------------

  private get _fan(): HassEntity | undefined {
    return getEntity(this._hass, this._config?.fan_entity);
  }

  private get _oscillation(): HassEntity | undefined {
    return getEntity(this._hass, this._config?.oscillation_entity);
  }

  private get _rotation(): HassEntity | undefined {
    return getEntity(this._hass, this._config?.rotation_entity);
  }

  private get _temperature(): HassEntity | undefined {
    return getEntity(this._hass, this._config?.temperature_entity);
  }

  // --- State helpers ----------------------------------------------------

  private get _fanOn(): boolean {
    return isOn(this._fan);
  }

  private get _percentage(): number {
    const pct = attr<number>(this._fan, "percentage");
    return typeof pct === "number" ? pct : this._fanOn ? 100 : 0;
  }

  private get _presetMode(): string | undefined {
    return attr<string>(this._fan, "preset_mode");
  }

  private get _presetModes(): readonly string[] {
    const live = attr<unknown[]>(this._fan, "preset_modes");
    return Array.isArray(live) && live.length ? (live as string[]) : DEFAULT_PRESET_MODES;
  }

  private get _oscillationOptions(): readonly string[] {
    const live = attr<unknown[]>(this._oscillation, "options");
    return Array.isArray(live) && live.length ? (live as string[]) : DEFAULT_OSCILLATION_OPTIONS;
  }

  private get _title(): string {
    return this._config?.name || (this._fan ? friendlyName(this._fan) : "Dreame MF10");
  }

  // --- Service calls ----------------------------------------------------

  private async _togglePower(): Promise<void> {
    if (!this._config?.fan_entity) return;
    await this._hass?.callService("fan", this._fanOn ? "turn_off" : "turn_on", {
      entity_id: this._config.fan_entity,
    });
  }

  private async _setPercentage(value: number): Promise<void> {
    if (!this._config?.fan_entity) return;
    // The integration turns off at 0% and switches to manual mode for >0%,
    // which is exactly the behaviour we want from a single slider control.
    await this._hass?.callService("fan", "set_percentage", {
      entity_id: this._config.fan_entity,
      percentage: value,
    });
  }

  private async _setPresetMode(mode: string): Promise<void> {
    if (!this._config?.fan_entity) return;
    await this._hass?.callService("fan", "set_preset_mode", {
      entity_id: this._config.fan_entity,
      preset_mode: mode,
    });
  }

  private async _setOscillation(option: string): Promise<void> {
    if (!this._config?.oscillation_entity) return;
    await this._hass?.callService("select", "select_option", {
      entity_id: this._config.oscillation_entity,
      option,
    });
  }

  private async _toggleRotation(): Promise<void> {
    if (!this._config?.rotation_entity) return;
    await this._hass?.callService("switch", isOn(this._rotation) ? "turn_off" : "turn_on", {
      entity_id: this._config.rotation_entity,
    });
  }

  // --- Rendering --------------------------------------------------------

  static override styles: CSSResultGroup = styles;

  protected override render() {
    const config = this._config;
    if (!config) return nothing;

    if (!config.fan_entity) {
      return this._renderUnconfigured();
    }

    const fan = this._fan;
    if (!isAvailable(fan)) {
      return this._renderUnavailable();
    }

    const on = this._fanOn;
    const percentage = this._percentage;
    const preset = this._presetMode;

    return html`
      <ha-card>
        <div class="header">
          <div class="title-row" @click=${() => this._openFanMoreInfo()}>
            <span class="title">${this._title}</span>
            ${
              preset
                ? html`<span class="subtitle">${modeLabel(preset)} · ${percentage}%</span>`
                : html`<span class="subtitle">${percentage}%</span>`
            }
          </div>
        </div>

        <div class="hero">
          <button
            class="power-button ${on ? "is-on" : ""}"
            type="button"
            aria-pressed=${on ? "true" : "false"}
            aria-label=${on ? "Turn off" : "Turn on"}
            @click=${() => this._togglePower()}
          >
            <ha-icon icon=${on ? ICON_FAN_ON : ICON_FAN_OFF}></ha-icon>
          </button>
          <div class="speed-control">
            <input
              type="range"
              min="0"
              max="100"
              step="10"
              .value=${String(percentage)}
              .disabled=${!isAvailable(fan)}
              class="slider"
              aria-label="Fan speed"
              @change=${this._onSliderChange}
            />
            <div class="speed-scale"><span>0</span><span>50</span><span>100%</span></div>
          </div>
        </div>

        <div class="divider"></div>
        <div class="bottom-grid">
          ${this._renderModeSelect()} ${this._oscillation ? this._renderOscillation() : nothing}
          ${this._rotation ? this._renderRotation() : nothing}
          ${this._temperature ? this._renderTemperature() : nothing}
        </div>
      </ha-card>
    `;
  }

  private _renderUnconfigured() {
    return html`
      <ha-card>
        <div class="header">
          <div class="title-row">
            <span class="title">${this._title}</span>
          </div>
        </div>
        <div class="unavailable">
          <ha-icon icon=${ICON_FAN_OFF}></ha-icon>
          <p>Configure a fan entity in the card options.</p>
        </div>
      </ha-card>
    `;
  }

  private _renderUnavailable() {
    return html`
      <ha-card>
        <div class="header">
          <div class="title-row">
            <span class="title">${this._title}</span>
            <span class="subtitle">Unavailable</span>
          </div>
        </div>
        <div class="unavailable">
          <ha-icon icon=${ICON_FAN_OFF}></ha-icon>
          <p>The fan entity is not available.</p>
        </div>
      </ha-card>
    `;
  }

  private _renderSelectRow(opts: {
    label: string;
    icon: string;
    value: string | undefined;
    options: readonly string[];
    labelFor: (option: string) => string;
    disabled: boolean;
    onChange: (value: string) => void;
  }) {
    const { label, icon, value, options, labelFor, disabled, onChange } = opts;
    return html`
      <label class="cell cell--select">
        <span class="cell__label">
          <ha-icon icon=${icon}></ha-icon>
          ${label}
        </span>
        <div class="select-wrap">
          <select
            ?disabled=${disabled}
            @change=${(e: Event) => onChange((e.target as HTMLSelectElement).value)}
          >
            ${
              value && !options.includes(value)
                ? html`<option value=${value} selected>${labelFor(value)}</option>`
                : nothing
            }
            ${options.map(
              (o) => html`<option value=${o} ?selected=${o === value}>${labelFor(o)}</option>`,
            )}
          </select>
          <ha-icon class="chevron" icon=${ICON_CHEVRON}></ha-icon>
        </div>
      </label>
    `;
  }

  private _renderModeSelect() {
    const current = this._presetMode;
    return this._renderSelectRow({
      label: "Mode",
      icon: current ? modeIcon(current) : ICON_FAN_OFF,
      value: current,
      options: this._presetModes,
      labelFor: modeLabel,
      disabled: false,
      onChange: (v) => {
        void this._setPresetMode(v);
      },
    });
  }

  private _renderOscillation() {
    return this._renderSelectRow({
      label: "Oscillation",
      icon: ICON_OSCILLATION,
      value: this._oscillation?.state,
      options: this._oscillationOptions,
      labelFor: oscillationLabel,
      disabled: !isAvailable(this._oscillation),
      onChange: (v) => {
        void this._setOscillation(v);
      },
    });
  }

  private _renderRotation() {
    const on = isOn(this._rotation);
    const disabled = !isAvailable(this._rotation);
    return html`
      <button
        type="button"
        class="cell cell--button ${on ? "is-active" : ""}"
        ?disabled=${disabled}
        aria-pressed=${on ? "true" : "false"}
        @click=${() => this._toggleRotation()}
      >
        <span class="cell__label">
          <ha-icon icon=${on ? ICON_ROTATION_ON : ICON_ROTATION_OFF}></ha-icon>
          Rotation
        </span>
        <span class="cell__value">${on ? "On" : "Off"}</span>
      </button>
    `;
  }

  private _renderTemperature() {
    const state = this._temperature;
    const unit = attr<string>(state, "unit_of_measurement") ?? "";
    const value = isAvailable(state) ? `${state!.state}${unit ? " " + unit : ""}` : "—";
    return html`
      <div class="cell cell--readonly">
        <span class="cell__label">
          <ha-icon icon=${ICON_TEMPERATURE}></ha-icon>
          Temperature
        </span>
        <span class="cell__value">${value}</span>
      </div>
    `;
  }

  // --- Event handlers ---------------------------------------------------

  private _onSliderChange = (e: Event) => {
    const target = e.target as HTMLInputElement;
    const value = Number(target.value);
    if (Number.isFinite(value)) void this._setPercentage(value);
  };

  // --- Misc -------------------------------------------------------------

  private _openFanMoreInfo() {
    if (this._config?.fan_entity) {
      openMoreInfo(this, this._config.fan_entity);
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    [CARD_TAG]: DreameMF10Card;
  }
}
