<p align="center"><img src="https://raw.githubusercontent.com/decarufe/off-auto-on-card/main/images/icon.png" alt="Off Auto On Card" width="128" height="128"></p>

# Off Auto On Card

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz/docs/faq/custom_repositories)
[![Validate](https://github.com/decarufe/off-auto-on-card/actions/workflows/validate.yml/badge.svg)](https://github.com/decarufe/off-auto-on-card/actions/workflows/validate.yml)

A reusable **Off / Auto / On** control for Home Assistant dashboards.

Typical use: lights that are normally driven by a presence automation, where you sometimes want to force them off or on without the automation getting in the way.

*[Version française plus bas](#français)*

| Button | What it does |
|---|---|
| **Off** | Turns the *auto* entities off (e.g. disables the automations), then turns the entities off |
| **Auto** | Turns the *auto* entities back on, so the automations take control again |
| **On** | Turns the *auto* entities off, then turns the entities on |

The active mode is **derived from the real state**, so no helper is needed and the card stays correct when something changes elsewhere:

1. any *auto* entity is on → **Auto**
2. otherwise any controlled entity is on → **On**
3. otherwise → **Off**

The card follows your Home Assistant language (English and French included) and comes with a visual editor.

## Installation

### HACS (recommended)

1. HACS → ⋮ → **Custom repositories**
2. Repository: `https://github.com/decarufe/off-auto-on-card`, type: **Dashboard**
3. Search for **Off Auto On Card**, download it, then reload your browser.

### Manual

1. Copy `dist/off-auto-on-card.js` to `<config>/www/`.
2. Settings → Dashboards → ⋮ → **Resources** → add `/local/off-auto-on-card.js` as a **JavaScript module**.
3. Reload your browser.

## Configuration

Add the card from the card picker (**Off Auto On Card**) and use the visual editor, or in YAML:

```yaml
type: custom:off-auto-on-card
name: Living room lights
icon: mdi:sofa
entities:
  - switch.living_room_lamp_1
  - switch.living_room_lamp_2
automations:
  - automation.living_room_lights_on_presence
  - automation.living_room_lights_off_no_presence
layout: stacked
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entities` | list | **required** | Entities to turn on / off (`switch`, `light`, `fan`, `input_boolean`, … anything `homeassistant.turn_on` supports). `entity` (single) is also accepted. |
| `automations` | list | — | Entities that represent the *auto* mode. Usually automations, but any toggleable entity works (e.g. the built-in motion sensor switch of a smart wall switch). `automation` (single) is also accepted. Without it, only **Off** and **On** are shown. |
| `name` | string | friendly name of the first entity | Card title |
| `icon` | string | icon of the first entity | Header icon |
| `layout` | `stacked` \| `inline` | `stacked` | `stacked`: name on one line, buttons below. `inline`: everything on one line. |
| `show_name` | boolean | `true` | Show the name. Hidden, it stays available as a tooltip. |
| `show_icon` | boolean | `true` | Show the card icon. The name and the icon can't both be hidden: if both are `false`, the name is shown. |
| `show_icons` | boolean | `true` | Show icons inside the buttons |
| `show_labels` | boolean | `true` | Show the state names (Off / Auto / On) inside the buttons. Hidden, they stay available as tooltips and for screen readers. Icons and state names can't both be hidden: if both are `false`, the state names are shown. |
| `icon_style` | string | `mdi` | Button icons: `mdi` (power-off / robot / power-on), `dial`, `toggle`, `bulb`, `presence` (night / presence / day) or `shapes`. See below. |
| `labels` | map | `{off: Off, auto: Auto, on: On}` | Button labels |
| `colors` | map | red / primary / amber | Background of the active button, any CSS color or variable |

Button icon styles (Off · Auto · On):

| `icon_style` | Off | Auto | On |
|---|---|---|---|
| `mdi` | power off | robot | power on |
| `dial` | dial pointing left | dial pointing up | dial pointing right |
| `toggle` | knob on the left | knob in the middle | knob on the right, filled |
| `bulb` | crossed-out bulb | bulb with an "A" | glowing bulb |
| `presence` | moon | person with motion waves | sun |
| `shapes` | empty circle | half-filled circle | filled circle |

The built-in styles are inline SVG drawn with the button's text color, so they follow your theme and the active button colors.

Tapping the name opens the *more info* dialog of the first entity.

### Examples

Everything on one line, custom labels:

```yaml
type: custom:off-auto-on-card
name: Garage
entities: switch.garage_light
automation: automation.garage_presence
layout: inline
labels: { off: Off, auto: Motion, on: Always on }
```

Wall switch with a built-in motion sensor (no automation needed):

```yaml
type: custom:off-auto-on-card
name: Stairs
entities: switch.stairs
automations: switch.stairs_motion_sensor
```

### Notes

- In **Off** and **On** modes the card does not fight manual changes: if someone turns a light on while in *Off*, the card simply shows *On*. Use an automation if you need to enforce a state.
- Switching back to **Auto** only re-enables the automations; the lights stay as they are until the automations next run.

---

## Français

Un contrôle **Off / Auto / On** réutilisable pour les tableaux de bord Home Assistant.

Cas typique : des lumières normalement gérées par une automatisation de présence, que l'on veut parfois forcer éteintes ou allumées sans que l'automatisation s'en mêle.

| Bouton | Effet |
|---|---|
| **Off** | Désactive les entités *auto* (par ex. les automatisations), puis éteint les entités |
| **Auto** | Réactive les entités *auto* : les automatisations reprennent le contrôle |
| **On** | Désactive les entités *auto*, puis allume les entités |

Le mode affiché est **déduit de l'état réel** (aucun helper nécessaire) : une entité *auto* active → **Auto** ; sinon une entité allumée → **On** ; sinon **Off**.

La carte suit la langue de Home Assistant (anglais et français inclus) et offre un éditeur visuel.

### Installation

**HACS :** HACS → ⋮ → **Dépôts personnalisés** → `https://github.com/decarufe/off-auto-on-card`, type **Dashboard**, puis téléchargez **Off Auto On Card** et rechargez le navigateur.

**Manuelle :** copiez `dist/off-auto-on-card.js` dans `<config>/www/`, puis ajoutez la ressource `/local/off-auto-on-card.js` (type *module JavaScript*) dans Paramètres → Tableaux de bord → ⋮ → **Ressources**.

### Configuration

```yaml
type: custom:off-auto-on-card
name: Lumières du salon
entities:
  - switch.lampe_salon
automations:
  - automation.salon_presence
layout: stacked   # ou inline : tout sur une ligne
labels: { off: Éteint, auto: Auto, on: Allumé }   # facultatif
```

Les options sont les mêmes que dans le tableau anglais ci-dessus. Quelques précisions :

- `show_name` / `show_icon` masquent le nom ou l'icône de la carte. Les deux ne peuvent pas être masqués en même temps : dans ce cas, le nom reste affiché.
- `show_labels` masque les noms d'état (Off / Auto / On) dans les boutons ; ils restent en infobulle. Les icônes et les noms d'état ne peuvent pas être masqués en même temps : dans ce cas, les noms d'état restent affichés.
- `icon_style` choisit les icônes des boutons : `mdi` (par défaut), `dial` (cadran), `toggle` (interrupteur), `bulb` (ampoule), `presence` (nuit / présence / jour) ou `shapes` (géométrique).

**À savoir :** en mode *Off* ou *On*, la carte ne s'oppose pas aux changements manuels ; et le retour en *Auto* réactive seulement les automatisations, sans modifier l'état actuel des lumières.

## License

[MIT](LICENSE)
