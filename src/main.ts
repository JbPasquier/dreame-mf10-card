import { DreameMF10Card } from "./dreame-mf10-card";
import { DreameMF10CardEditor } from "./editor";
import { CARD_TAG, EDITOR_TAG } from "./const";

// --- Custom element registration -----------------------------------------
customElements.define(CARD_TAG, DreameMF10Card);
customElements.define(EDITOR_TAG, DreameMF10CardEditor);

// --- Lovelace GUI card picker registration -------------------------------
// NOTE: `type` MUST be the bare element tag (no "custom:" prefix). HA's card
// picker prepends "custom:" itself when building the card config — so a value
// that is already prefixed becomes "custom:custom:dreame-mf10-card", HA strips
// one "custom:", and looks up "custom:dreame-mf10-card" which doesn't exist
// ("Custom element not found"). The card CONFIG (e.g. in getStubConfig) keeps
// the "custom:" prefix; only this picker metadata is bare.
interface CustomCardMeta {
  type: string;
  name: string;
  description: string;
  preview?: boolean;
  documentationURL?: string;
}

const w = window as unknown as { customCards?: CustomCardMeta[] };
w.customCards = w.customCards ?? [];
if (!w.customCards.some((c) => c.type === CARD_TAG)) {
  w.customCards.push({
    type: CARD_TAG,
    name: "Dreame MF10 Fan",
    description:
      "All-in-one control for the Dreame Bladeless Fan MF10: power, speed, mode, blade oscillation and device rotation.",
    preview: true,
    documentationURL: "https://github.com/jbpasquier/dreame-mf10-card",
  });
}

console.info(
  "%cDREAME-MF10-CARD%c 0.1.0 installed",
  "color:#41BDF5;font-weight:700",
  "color:inherit",
);
