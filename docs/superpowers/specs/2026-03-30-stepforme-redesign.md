# StepForme Redesign

**Date:** 2026-03-30
**Status:** Approved

## Objective

Replace the current emoji + text card grid in `StepForme` with a photo-card layout identical to `StepZone`, for visual consistency across the wizard.

## Current State

`StepForme` displays 4 soap shapes (rectangle, ovale, rond, coeur) as 2x2 cards with:
- An emoji in a colored square container
- A label
- A short description text

## Target State

Same 2x2 card grid as `StepZone`, with:
- A full-bleed image (placeholder `View` until real assets are available)
- A gradient overlay (brown, transparent → opaque, bottom third)
- A white label bottom-left
- A checkmark badge top-right when selected
- A primary-color border on the selected card

## Design Details

### Layout

- `CARD_SIZE = (screenWidth - 24 * 2 - 20) / 2`
- Card height: `CARD_SIZE * 1.25` (portrait ratio)
- Grid: `flexDirection: 'row'`, `flexWrap: 'wrap'`, `gap: 20`, `paddingHorizontal: 24`

### Card anatomy (top to bottom, z-order)

1. **Placeholder / Image** — `absoluteFillObject`, `backgroundColor: colors.accent` until real images are wired in. When assets are ready, replace with `<Image source={...} style={StyleSheet.absoluteFillObject} resizeMode="cover" />`
2. **Gradient** — `LinearGradient`, `colors: ['rgba(108,47,0,0)', 'rgba(108,47,0,0.6)']`, `start: {x:0, y:0.4}`, `end: {x:0, y:1}`, `absoluteFillObject`
3. **Label** — `position: absolute`, `left: 16`, `bottom: 15`, white, `Fonts.headingSemiBold`, `fontSize: 18`
4. **Checkmark badge** — `position: absolute`, `top: 10`, `right: 10`, 28×28 circle, `backgroundColor: colors.primary`, `Ionicons checkmark-circle` size 25

### Selection state

- Selected card: `borderWidth: 2`, `borderColor: colors.primary`
- Unselected card: no border

### Card config

| value | label |
|---|---|
| `rectangle` | Rectangle arrondi |
| `ovale` | Ovale |
| `rond` | Rond |
| `coeur` | Cœur |

### Removed elements

- Emoji icon
- Emoji container (`emojiContainer` View)
- Description text (`desc`)

## Image Assets

No images exist yet for soap shapes. The placeholder (`View` with `backgroundColor: colors.accent`) will be replaced with `<Image>` when assets are provided. The component structure already supports this swap — only the child JSX changes.

## Files Changed

- `components/configurateur/steps/StepForme.tsx` — full rewrite of render and styles
