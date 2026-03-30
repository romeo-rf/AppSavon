# Spec — Page détail savon : Commander direct au panier

**Date :** 2026-03-30

## Contexte

Actuellement, le bouton "Commander" sur la page de détail d'un savon (`app/savon/[id].tsx`) charge la recette dans `useRecetteStore` et redirige l'utilisateur vers le wizard de création (`/(tabs)/creer`). L'utilisateur doit repasser par toutes les étapes du wizard avant que le savon arrive au panier.

Ce comportement est une mauvaise UX : l'utilisateur consulte un savon existant et veut simplement le commander, pas le recréer.

## Objectif

Remplacer la redirection vers le wizard par un ajout direct au panier depuis la page de détail.

## Comportement cible

### Tap sur "Commander"

1. **Pas connecté** → redirect vers `/auth/login`.
2. **Connecté, savon déjà dans le panier** → toast "Déjà dans votre panier", aucun ajout.
3. **Connecté, savon absent du panier** → `addItem(userId, soap)` avec taille `M` par défaut → toast "Ajouté au panier ✓".

### État du bouton

- Un état `adding` (boolean) désactive le bouton pendant l'appel async pour éviter les doubles taps.
- Le bouton affiche un `ActivityIndicator` ou est simplement désactivé (`activeOpacity` réduit) pendant `adding === true`.

## Changements

### `app/savon/[id].tsx`

- **Supprimer** l'import et l'usage de `useRecetteStore` (plus nécessaire dans ce fichier).
- **Importer** `useCartStore`.
- **Réécrire** `handleCommander` :

```ts
const handleCommander = async () => {
  if (!soap) return
  if (!session) { router.push('/auth/login'); return }

  const alreadyInCart = cartItems.some(item => item.soap_id === soap.id)
  if (alreadyInCart) {
    showToast('Déjà dans votre panier')
    return
  }

  setAdding(true)
  await addItem(session.user.id, soap)
  setAdding(false)
  showToast('Ajouté au panier ✓')
}
```

- **Ajouter** `const [adding, setAdding] = useState(false)`.
- **Mettre à jour** le bouton sticky : `disabled={adding}`, `activeOpacity={adding ? 1 : 0.85}`.

## Ce qui ne change pas

- Le layout, le hero, les ingrédients, le flacon — aucun changement visuel.
- Le bouton "Copier cette recette" (`handleFork`) — inchangé.
- Le wizard de création (`/(tabs)/creer`) — inchangé, toujours accessible depuis l'onglet dédié.
- Le store `useRecetteStore` — non touché dans ce fichier.

## Hors périmètre

- Sélecteur de taille (S / M / L) — taille M hardcodée, pas de choix exposé à l'utilisateur.
- Modification du toast visuel ou de sa durée.
- Navigation vers le panier depuis le toast.
