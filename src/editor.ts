import { LitElement, html, css, nothing, type CSSResultGroup } from "lit";

import type { DreameMF10CardConfig, Hass, HassEntity, LovelaceCardEditor } from "./types";
import { EDITOR_TAG } from "./const";

/**
 * Visual editor for the Dreame MF10 card.
 *
 * Exposes a title field plus domain-filtered entity pickers so the card can be
 * wired up entirely from the Lovelace UI without editing YAML. Entity pickers
 * default to the dreame_mf10 integration's domains but allow any entity of the
 * expected domain so the card stays reusable.
 */
export class DreameMF10CardEditor extends LitElement implements LovelaceCardEditor {
  private _config?: DreameMF10CardConfig;
  private _hass?: Hass;

  set hass(hass: Hass | undefined) {
    this._hass = hass;
    this.requestUpdate();
  }
  get hass(): Hass | undefined {
    return this._hass;
  }

  public setConfig(config: DreameMF10CardConfig): void {
    this._config = { ...config };
    this.requestUpdate();
  }

  static override styles: CSSResultGroup = css`
    :host {
      display: block;
      padding: 4px 0;
    }
    .field {
      display: block;
      margin-bottom: 16px;
    }
    .field ha-entity-picker,
    .field ha-textfield {
      width: 100%;
    }
    .help {
      font-size: 0.8rem;
      color: var(--secondary-text-color);
      margin: 2px 4px 0;
    }
    .section-title {
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--secondary-text-color);
      margin: 4px 0 8px;
    }
  `;

  protected override render() {
    if (!this._config) return nothing;

    return html`
      <div class="field">
        <ha-textfield
          type="text"
          label="Card title (optional)"
          .value=${this._config.name ?? ""}
          placeholder="Dreame MF10"
          @input=${this._onNameInput}
        ></ha-textfield>
      </div>

      <p class="section-title">Fan</p>
      <div class="field">
        <ha-entity-picker
          label="Fan entity"
          helper="Required"
          .hass=${this._hass}
          .value=${this._config.fan_entity ?? ""}
          .entityFilter=${(e: HassEntity) => e.entity_id.startsWith("fan.")}
          allow-custom-entity
          @value-changed=${(e: CustomEvent) => this._update("fan_entity", e.detail.value)}
        ></ha-entity-picker>
      </div>

      <p class="section-title">Blade oscillation</p>
      <div class="field">
        <ha-entity-picker
          label="Oscillation select entity"
          helper="Optional"
          .hass=${this._hass}
          .value=${this._config.oscillation_entity ?? ""}
          .entityFilter=${(e: HassEntity) => e.entity_id.startsWith("select.")}
          allow-custom-entity
          @value-changed=${(e: CustomEvent) => this._update("oscillation_entity", e.detail.value)}
        ></ha-entity-picker>
      </div>

      <p class="section-title">Device rotation</p>
      <div class="field">
        <ha-entity-picker
          label="Rotation switch entity"
          helper="Optional"
          .hass=${this._hass}
          .value=${this._config.rotation_entity ?? ""}
          .entityFilter=${(e: HassEntity) => e.entity_id.startsWith("switch.")}
          allow-custom-entity
          @value-changed=${(e: CustomEvent) => this._update("rotation_entity", e.detail.value)}
        ></ha-entity-picker>
      </div>

      <p class="section-title">Temperature</p>
      <div class="field">
        <ha-entity-picker
          label="Temperature sensor entity"
          helper="Optional"
          .hass=${this._hass}
          .value=${this._config.temperature_entity ?? ""}
          .entityFilter=${(e: HassEntity) => e.entity_id.startsWith("sensor.")}
          allow-custom-entity
          @value-changed=${(e: CustomEvent) => this._update("temperature_entity", e.detail.value)}
        ></ha-entity-picker>
        <p class="help">Display only. Tip: pick the MF10 ambient temperature sensor.</p>
      </div>
    `;
  }

  private _onNameInput = (e: Event) => {
    const value = (e.target as HTMLInputElement).value;
    this._update("name", value || undefined);
  };

  private _update<Key extends keyof DreameMF10CardConfig>(
    key: Key,
    value: DreameMF10CardConfig[Key],
  ) {
    if (!this._config) return;
    const config: DreameMF10CardConfig = { ...this._config, [key]: value };
    if (!value) delete config[key];
    this._config = config;
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    [EDITOR_TAG]: DreameMF10CardEditor;
  }
}
