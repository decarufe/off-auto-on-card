/*
 * Off Auto On Card
 * https://github.com/decarufe/off-auto-on-card
 *
 * A reusable Off / Auto / On control for Home Assistant dashboards.
 *
 *   Off  : turns the "auto" entities off (e.g. automations) and turns the entities off.
 *   Auto : turns the "auto" entities back on; they take control again.
 *   On   : turns the "auto" entities off and turns the entities on.
 *
 * The displayed mode is derived from the real state:
 *   any auto entity on   -> Auto
 *   else any entity on   -> On
 *   else                 -> Off
 *
 * Example:
 *   type: custom:off-auto-on-card
 *   name: Living room lights
 *   entities:
 *     - switch.living_room_lamp
 *   automations:            # automations, or any switch acting as an "auto mode"
 *     - automation.living_room_presence_lights
 *   layout: stacked         # or inline (everything on one line)
 *   icon: mdi:sofa          # optional
 *   show_name: true         # show_name / show_icon: at least one stays visible
 *   show_icon: true
 *   show_labels: true       # show_labels / show_icons: at least one stays visible
 *   icon_style: dial        # mdi (default), dial, toggle, bulb, presence, shapes
 *   labels: { off: Off, auto: Auto, on: On }          # optional
 *   colors: { off: red, auto: '#03a9f4', on: amber }  # optional
 *
 * MIT License
 */

const VERSION = "2.2.0";

// ---------- translations ----------

const TRANSLATIONS = {
  en: {
    unavailable: "unavailable",
    error: "Error",
    missing_entities: "Add at least one entity to control (entities).",
    stub_name: "Off / Auto / On control",
    editor: {
      name: "Name",
      icon: "Icon (optional)",
      entities: "Entities to control",
      automations: "Auto mode: automations (or switches) to turn on / off",
      layout: "Layout",
      show_name: "Show name",
      show_icon: "Show card icon",
      show_icons: "Show icons in buttons",
      show_labels: "Show state names in buttons",
      icon_style: "Button icon style",
      icon_mdi: "Standard (Material Design)",
      icon_dial: "Dial",
      icon_toggle: "Toggle",
      icon_bulb: "Light bulb",
      icon_presence: "Night / presence / day",
      icon_shapes: "Shapes",
      layout_stacked: "Name on top, buttons below",
      layout_inline: "Everything on one line",
    },
  },
  fr: {
    unavailable: "indisponible",
    error: "Erreur",
    missing_entities: "Indiquez au moins une entité à contrôler (entities).",
    stub_name: "Contrôle trois états",
    editor: {
      name: "Nom",
      icon: "Icône (facultatif)",
      entities: "Entités à contrôler",
      automations: "Mode Auto : automatisations (ou interrupteurs) à activer / désactiver",
      layout: "Disposition",
      show_name: "Afficher le nom",
      show_icon: "Afficher l'icône de la carte",
      show_icons: "Afficher les icônes dans les boutons",
      show_labels: "Afficher les noms d'état dans les boutons",
      icon_style: "Style des icônes des boutons",
      icon_mdi: "Standard (Material Design)",
      icon_dial: "Cadran",
      icon_toggle: "Interrupteur",
      icon_bulb: "Ampoule",
      icon_presence: "Nuit / présence / jour",
      icon_shapes: "Géométrique",
      layout_stacked: "Nom au-dessus, boutons en dessous",
      layout_inline: "Tout sur une seule ligne",
    },
  },
};

function lang(hass) {
  const l = ((hass && ((hass.locale && hass.locale.language) || hass.language)) || "en")
    .toLowerCase()
    .split("-")[0];
  return TRANSLATIONS[l] ? l : "en";
}

function t(hass, key) {
  const parts = key.split(".");
  const lookup = (obj) => parts.reduce((o, p) => (o == null ? undefined : o[p]), obj);
  const v = lookup(TRANSLATIONS[lang(hass)]);
  return v !== undefined ? v : lookup(TRANSLATIONS.en);
}

// ---------- configuration ----------

const DEFAULT_LABELS = { off: "Off", auto: "Auto", on: "On" };
const DEFAULT_ICONS = {
  off: "mdi:power-off",
  auto: "mdi:robot-outline",
  on: "mdi:power-on",
};
// Built-in icon sets (inline SVG, 24x24, drawn with currentColor).
const BULB =
  '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5.9 1.3.9 2.2h5.4c0-.9.3-1.7.9-2.2A6 6 0 0 0 12 3z"/>';
const TOGGLE = '<rect x="2" y="7" width="20" height="10" rx="5"/>';
const DIAL = (d) =>
  `<circle cx="12" cy="12" r="9"/><path d="${d}"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>`;
const ICON_SETS = {
  dial: { off: DIAL("M12 12 7 7"), auto: DIAL("M12 12V5"), on: DIAL("m12 12 5-5") },
  toggle: {
    off: TOGGLE + '<circle cx="7" cy="12" r="2.5"/>',
    auto: TOGGLE + '<circle cx="12" cy="12" r="2.5"/>',
    on: TOGGLE + '<circle cx="17" cy="12" r="2.5" fill="currentColor"/>',
  },
  bulb: {
    off: BULB + '<path d="m3 3 18 18"/>',
    auto: BULB + '<path d="m10.3 12 1.7-4 1.7 4M10.9 10.6h2.2"/>',
    on: BULB + '<path d="M2 9h1.5M20.5 9H22M4.5 2.5l1 1M19.5 2.5l-1 1"/>',
  },
  presence: {
    off: '<path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>',
    auto: '<circle cx="8" cy="5" r="2"/><path d="M8 8v6M5 21l3-7 3 7M5 11h6M15 8.5a5 5 0 0 1 0 7M18 5.5a9 9 0 0 1 0 13"/>',
    on: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  },
  shapes: {
    off: '<circle cx="12" cy="12" r="8"/>',
    auto: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor"/>',
    on: '<circle cx="12" cy="12" r="8" fill="currentColor"/>',
  },
};
const ICON_STYLES = ["mdi", ...Object.keys(ICON_SETS)];

function buttonIcon(style, mode) {
  const set = ICON_SETS[style];
  if (!set) return `<ha-icon icon="${DEFAULT_ICONS[mode]}"></ha-icon>`;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${set[mode]}</svg>`;
}

const DEFAULT_COLORS = {
  off: "var(--red-color, #db4437)",
  auto: "var(--primary-color, #03a9f4)",
  on: "var(--amber-color, #ffc107)",
};

const toList = (v) => (v == null || v === "" ? [] : Array.isArray(v) ? v : [v]);

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

// The name and the card icon can each be hidden, but never both:
// if both are turned off, the name is shown.
function headerVisibility(config) {
  const show_name = config.show_name !== false;
  const show_icon = config.show_icon !== false;
  return show_name || show_icon ? { show_name, show_icon } : { show_name: true, show_icon: false };
}

// Same rule for the buttons: icons and state names can't both be hidden;
// if both are turned off, the state names are shown.
function buttonVisibility(config) {
  const show_icons = config.show_icons !== false;
  const show_labels = config.show_labels !== false;
  return show_icons || show_labels ? { show_icons, show_labels } : { show_icons: false, show_labels: true };
}

function normalizeConfig(config) {
  const entities = [...toList(config.entities), ...toList(config.entity)];
  const automations = [...toList(config.automations), ...toList(config.automation)];
  return {
    ...config,
    entities: [...new Set(entities)],
    automations: [...new Set(automations)],
    layout: config.layout === "inline" ? "inline" : "stacked",
    labels: { ...DEFAULT_LABELS, ...(config.labels || {}) },
    colors: { ...DEFAULT_COLORS, ...(config.colors || {}) },
    ...headerVisibility(config),
    ...buttonVisibility(config),
    icon_style: ICON_STYLES.includes(config.icon_style) ? config.icon_style : "mdi",
  };
}

// ---------- card ----------

class OffAutoOnCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("off-auto-on-card-editor");
  }

  static getStubConfig(hass) {
    const first = (domain) =>
      Object.keys(hass.states).find((e) => e.startsWith(domain + ".")) || "";
    return {
      name: t(hass, "stub_name"),
      entities: [first("switch") || first("light")].filter(Boolean),
      automations: [first("automation")].filter(Boolean),
      layout: "stacked",
    };
  }

  setConfig(config) {
    const c = normalizeConfig(config || {});
    if (!c.entities.length) {
      throw new Error(t(this._hass, "missing_entities"));
    }
    this._config = c;
    this._signature = null;
    this._build();
    if (this._hass) this._update(true);
  }

  set hass(hass) {
    const langChanged = this._hass && lang(this._hass) !== lang(hass);
    this._hass = hass;
    if (langChanged) this._build();
    this._update(langChanged);
  }

  getCardSize() {
    return this._config && this._config.layout === "inline" ? 1 : 2;
  }

  getGridOptions() {
    const inline = this._config && this._config.layout === "inline";
    return { columns: 12, min_columns: 6, rows: inline ? 1 : 2, min_rows: inline ? 1 : 2 };
  }

  // ----- state -----

  _mode() {
    const s = (id) => this._hass.states[id];
    const c = this._config;
    if (c.automations.some((a) => s(a) && s(a).state === "on")) return "auto";
    if (c.entities.some((e) => s(e) && s(e).state === "on")) return "on";
    return "off";
  }

  _unavailable() {
    return this._config.entities.every((e) => {
      const st = this._hass.states[e];
      return !st || st.state === "unavailable" || st.state === "unknown";
    });
  }

  // ----- actions -----

  async _select(mode) {
    if (!this._hass || this._busy) return;
    const c = this._config;
    this._busy = true;
    this._root.classList.add("busy");
    try {
      if (mode === "auto") {
        if (c.automations.length)
          await this._hass.callService("homeassistant", "turn_on", { entity_id: c.automations });
      } else {
        if (c.automations.length)
          await this._hass.callService("homeassistant", "turn_off", { entity_id: c.automations });
        await this._hass.callService("homeassistant", mode === "on" ? "turn_on" : "turn_off", {
          entity_id: c.entities,
        });
      }
    } catch (err) {
      const ev = new Event("hass-notification", { bubbles: true, composed: true });
      ev.detail = { message: `${t(this._hass, "error")}: ${err.message || err}` };
      this.dispatchEvent(ev);
    } finally {
      this._busy = false;
      this._root.classList.remove("busy");
    }
  }

  _moreInfo() {
    const ev = new Event("hass-more-info", { bubbles: true, composed: true });
    ev.detail = { entityId: this._config.entities[0] };
    this.dispatchEvent(ev);
  }

  // ----- rendering -----

  _build() {
    const c = this._config;
    if (!c) return;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const modes = c.automations.length ? ["off", "auto", "on"] : ["off", "on"];
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; height: 100%; }
        ha-card { height: 100%; box-sizing: border-box; padding: 10px 12px; display: flex; }
        .root { display: flex; flex-direction: column; justify-content: center; gap: 8px; width: 100%; }
        .root.inline { flex-direction: row; align-items: center; gap: 12px; }
        .header { display: flex; align-items: center; gap: 10px; min-width: 0; cursor: pointer; }
        .root.inline .header { flex: 1 1 auto; }
        .header ha-state-icon, .header ha-icon { color: var(--state-icon-color, var(--paper-item-icon-color)); --mdc-icon-size: 22px; flex: none; }
        .name { font-weight: 500; font-size: 14px; color: var(--primary-text-color);
                white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .warn { font-size: 12px; color: var(--warning-color, #ffa600); margin-left: 4px; white-space: nowrap; }
        .buttons { display: flex; gap: 4px; padding: 3px; border-radius: 12px;
                   background: var(--secondary-background-color, rgba(127,127,127,.12)); }
        .root.inline .buttons { flex: 0 0 auto; }
        button { flex: 1 1 0; min-width: 0; display: flex; align-items: center; justify-content: center; gap: 6px;
                 height: 36px; padding: 0 12px; border: none; border-radius: 9px; cursor: pointer;
                 background: transparent; color: var(--primary-text-color);
                 font: inherit; font-size: 13px; font-weight: 500;
                 transition: background-color .2s, color .2s; }
        .root.inline button { flex: 0 0 auto; }
        button:hover { background: rgba(127,127,127,.15); }
        button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 1px; }
        button ha-icon { --mdc-icon-size: 18px; }
        button svg { width: 18px; height: 18px; flex: none; }
        button.active { color: #fff; font-weight: 700; }
        button.active.off  { background: var(--oaoc-off); }
        button.active.auto { background: var(--oaoc-auto); }
        button.active.on   { background: var(--oaoc-on); color: #1c1c1c; }
        .busy button { opacity: .6; pointer-events: none; }
        .unavailable button { opacity: .5; }
      </style>
      <ha-card>
        <div class="root ${c.layout}">
          <div class="header">
            ${!c.show_icon ? "" : c.icon ? `<ha-icon icon="${escapeHtml(c.icon)}"></ha-icon>` : `<ha-state-icon></ha-state-icon>`}
            <span class="name"${c.show_name ? "" : " hidden"}></span><span class="warn" hidden>${escapeHtml(t(this._hass, "unavailable"))}</span>
          </div>
          <div class="buttons" role="radiogroup">
            ${modes
              .map((m) => {
                const label = escapeHtml(c.labels[m]);
                return `<button class="${m}" data-mode="${m}" role="radio" aria-checked="false" title="${label}" aria-label="${label}">
                  ${c.show_icons ? buttonIcon(c.icon_style, m) : ""}${c.show_labels ? `<span>${label}</span>` : ""}
                </button>`;
              })
              .join("")}
          </div>
        </div>
      </ha-card>`;
    this._root = this.shadowRoot.querySelector(".root");
    this._root.style.setProperty("--oaoc-off", c.colors.off);
    this._root.style.setProperty("--oaoc-auto", c.colors.auto);
    this._root.style.setProperty("--oaoc-on", c.colors.on);
    this.shadowRoot.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this._select(b.dataset.mode);
      })
    );
    this.shadowRoot.querySelector(".header").addEventListener("click", () => this._moreInfo());
  }

  _update(force) {
    if (!this._config || !this._hass || !this._root) return;
    const c = this._config;
    const ids = [...c.entities, ...c.automations];
    const sig = ids.map((id) => (this._hass.states[id] || {}).state).join("|");
    if (!force && sig === this._signature) return;
    this._signature = sig;

    const first = this._hass.states[c.entities[0]];
    const name = c.name || (first && first.attributes.friendly_name) || c.entities[0];
    this.shadowRoot.querySelector(".name").textContent = name;
    // With the name hidden, keep it as a tooltip and accessible label.
    const header = this.shadowRoot.querySelector(".header");
    if (c.show_name) header.removeAttribute("title");
    else header.setAttribute("title", name);
    const si = this.shadowRoot.querySelector("ha-state-icon");
    if (si) {
      si.hass = this._hass;
      si.stateObj = first;
    }

    const unavailable = this._unavailable();
    this._root.classList.toggle("unavailable", unavailable);
    const warn = this.shadowRoot.querySelector(".warn");
    warn.hidden = !unavailable;
    warn.textContent = t(this._hass, "unavailable");

    const mode = this._mode();
    this.shadowRoot.querySelectorAll("button").forEach((b) => {
      const active = b.dataset.mode === mode;
      b.classList.toggle("active", active);
      b.setAttribute("aria-checked", String(active));
    });
  }
}

// ---------- visual editor ----------

function editorSchema(hass) {
  return [
    { name: "name", selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    {
      name: "entities",
      required: true,
      selector: { entity: { multiple: true, domain: ["switch", "light", "fan", "input_boolean"] } },
    },
    {
      name: "automations",
      selector: { entity: { multiple: true, domain: ["automation", "switch", "input_boolean"] } },
    },
    {
      name: "layout",
      selector: {
        select: {
          mode: "dropdown",
          options: [
            { value: "stacked", label: t(hass, "editor.layout_stacked") },
            { value: "inline", label: t(hass, "editor.layout_inline") },
          ],
        },
      },
    },
    { name: "show_name", selector: { boolean: {} } },
    { name: "show_icon", selector: { boolean: {} } },
    { name: "show_icons", selector: { boolean: {} } },
    { name: "show_labels", selector: { boolean: {} } },
    {
      name: "icon_style",
      selector: {
        select: {
          mode: "dropdown",
          options: ICON_STYLES.map((v) => ({ value: v, label: t(hass, `editor.icon_${v}`) })),
        },
      },
    },
  ];
}

class OffAutoOnCardEditor extends HTMLElement {
  setConfig(config) {
    const c = normalizeConfig(config || {});
    this._config = {
      ...config,
      entities: c.entities,
      automations: c.automations,
      layout: c.layout,
      show_name: c.show_name,
      show_icon: c.show_icon,
      show_icons: c.show_icons,
      show_labels: c.show_labels,
      icon_style: c.icon_style,
    };
    delete this._config.entity;
    delete this._config.automation;
    this._render();
  }

  set hass(hass) {
    const langChanged = !this._hass || lang(this._hass) !== lang(hass);
    this._hass = hass;
    if (!this._form) return;
    this._form.hass = hass;
    if (langChanged) this._form.schema = editorSchema(hass);
  }

  _render() {
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => t(this._hass, `editor.${s.name}`) || s.name;
      this._form.addEventListener("value-changed", (ev) => {
        const value = { ...ev.detail.value };
        // Never hide both the name and the icon: switch the other one back on.
        if (value.show_name === false && value.show_icon === false) {
          if (this._config.show_name !== false) value.show_icon = true;
          else value.show_name = true;
        }
        // Same for the buttons: icons and state names.
        if (value.show_icons === false && value.show_labels === false) {
          if (this._config.show_icons !== false) value.show_labels = true;
          else value.show_icons = true;
        }
        this._config = value;
        this._form.data = value;
        const out = new Event("config-changed", { bubbles: true, composed: true });
        out.detail = { config: value };
        this.dispatchEvent(out);
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = editorSchema(this._hass);
    this._form.data = this._config;
  }
}

if (!customElements.get("off-auto-on-card")) {
  customElements.define("off-auto-on-card", OffAutoOnCard);
  customElements.define("off-auto-on-card-editor", OffAutoOnCardEditor);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "off-auto-on-card",
    name: "Off Auto On Card",
    description:
      "Off / Auto / On control for one or more entities. Auto re-enables the automations that normally drive them.",
    preview: true,
    documentationURL: "https://github.com/decarufe/off-auto-on-card",
  });
  console.info(
    `%c OFF-AUTO-ON-CARD %c ${VERSION} `,
    "background:#03a9f4;color:#fff;font-weight:bold",
    ""
  );
}
