import { css, type CSSResultGroup } from "lit";

// Card styling. Uses Home Assistant CSS variables so the card follows the
// active theme (light/dark, custom accents) automatically.
export const styles: CSSResultGroup = css`
  :host {
    display: block;
  }

  ha-card {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px;
    box-sizing: border-box;
  }

  /* ---- Header ---- */
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .title-row {
    display: flex;
    flex-direction: column;
    cursor: pointer;
    min-width: 0;
  }
  .title {
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--primary-text-color);
    line-height: 1.2;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .subtitle {
    font-size: 0.85rem;
    color: var(--secondary-text-color);
    margin-top: 2px;
  }

  /* ---- Hero: power button + speed slider ---- */
  .hero {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 4px 0 8px;
  }
  .power-button {
    flex: 0 0 auto;
    width: 72px;
    height: 72px;
    border-radius: 50%;
    border: none;
    cursor: pointer;
    background: var(--card-background-color, #fff);
    color: var(--disabled-text-color, #888);
    box-shadow: inset 0 0 0 2px var(--divider-color, #ddd);
    display: grid;
    place-items: center;
    transition:
      box-shadow 0.2s ease,
      color 0.2s ease,
      background 0.2s ease;
    padding: 0;
  }
  .power-button ha-icon {
    --mdc-icon-size: 36px;
    display: block;
  }
  .power-button.is-on {
    color: var(--primary-color);
    box-shadow: inset 0 0 0 2px var(--primary-color);
  }
  .power-button.is-on ha-icon {
    animation: spin 2.4s linear infinite;
  }
  .power-button:hover {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
  .power-button:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .speed-control {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .slider {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 28px;
    background: transparent;
    cursor: pointer;
    padding: 0;
    margin: 0;
  }
  .slider:focus {
    outline: none;
  }
  .slider::-webkit-slider-runnable-track {
    height: 6px;
    border-radius: 3px;
    background: var(--divider-color, #ddd);
  }
  .slider::-moz-range-track {
    height: 6px;
    border-radius: 3px;
    background: var(--divider-color, #ddd);
  }
  .slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--primary-color);
    border: none;
    margin-top: -7px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  }
  .slider::-moz-range-thumb {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--primary-color);
    border: none;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  }
  .slider:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .speed-scale {
    display: flex;
    justify-content: space-between;
    font-size: 0.72rem;
    color: var(--secondary-text-color);
  }

  /* ---- Bottom grid: oscillation / rotation / temperature ---- */
  .bottom-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .cell {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 10px 12px;
    border-radius: 10px;
    border: 1px solid var(--divider-color, #ddd);
    background: var(--card-background-color, transparent);
    color: var(--primary-text-color);
    box-sizing: border-box;
    text-align: left;
    text-decoration: none;
    font: inherit;
  }
  .cell__label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.78rem;
    color: var(--secondary-text-color);
  }
  .cell__label ha-icon {
    --mdc-icon-size: 18px;
  }
  .cell__value {
    font-size: 0.95rem;
    font-weight: 600;
  }
  .cell--button {
    cursor: pointer;
    transition:
      border-color 0.15s ease,
      background 0.15s ease;
  }
  .cell--button:hover:not(:disabled) {
    border-color: var(--primary-color);
  }
  .cell--button.is-active {
    border-color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 12%, transparent);
  }
  .cell--button.is-active .cell__value {
    color: var(--primary-color);
  }
  .cell--button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .cell--select {
    grid-column: span 2;
  }

  /* ---- Select (oscillation) ---- */
  .select-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }
  .select-wrap select {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 36px;
    padding: 0 32px 0 10px;
    border-radius: 8px;
    border: 1px solid var(--divider-color, #ddd);
    background: var(--input-background-color, var(--card-background-color, #fff));
    color: var(--primary-text-color);
    font: inherit;
    font-size: 0.9rem;
    cursor: pointer;
  }
  .select-wrap select:focus {
    outline: 2px solid var(--primary-color);
    outline-offset: -1px;
  }
  .select-wrap .chevron {
    position: absolute;
    right: 8px;
    pointer-events: none;
    --mdc-icon-size: 20px;
    color: var(--secondary-text-color);
  }

  /* ---- Unavailable ---- */
  .unavailable {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 24px 0;
    color: var(--secondary-text-color);
  }
  .unavailable ha-icon {
    --mdc-icon-size: 40px;
  }
  .unavailable p {
    margin: 0;
    font-size: 0.9rem;
  }
`;
