---
name: heatchat-design
description: Système visuel et règles front de Heatchat (tokens Tailwind v4, composants CSS, niveaux de chaleur, graphiques, accessibilité). Utiliser pour créer ou modifier une page, un composant, un graphique ou un style dans ce repo.
---

# Skill : design Heatchat

## 1. Règle préalable
Next.js 16 et Tailwind v4 : lire `node_modules/next/dist/docs/` avant d'écrire du code (voir AGENTS.md). Tailwind v4 se configure en CSS (`@theme`), pas en `tailwind.config.js`.

## 2. Tokens (src/app/globals.css)
- Fonds : `ink-950` (page), `ink-900` (cartes), `ink-850`, `ink-800` (pistes, survol). Bordures : `line`.
- Texte : `fg` (principal), `mute` (secondaire, ≈ 7:1 sur ink-950).
- Marque : `brand-500` = fond de bouton avec texte blanc (≈ 4.6:1). `brand-300` = texte d'accent et liens. Ne jamais utiliser `brand-500` comme texte.
- Chaleur : `heat-cool` (COLD), `heat-warn` (LIVE), `heat-hot` (HOT). Ne pas les réutiliser pour autre chose.
- Accent décoratif : `pink`.

Ajouter une couleur = l'ajouter dans `@theme`, puis vérifier son contraste (voir §6).

## 3. Composants CSS (globals.css, @layer components)
- `btn-primary`, `btn-ghost`, `btn-live` : boutons. Ce sont des classes complètes (pas de `@apply` d'une autre classe de composant : Tailwind v4 refuse). Ne jamais utiliser une classe `btn` seule : elle n'existe plus.
- `card` : surface standard (rounded-2xl, bordure line, fond ink-900).
- `field` : champ de saisie. Toujours associé à un `<label htmlFor>`.
- `eyebrow` : petit titre de section en majuscules, couleur brand-300.
- `pill` : pastille (utiliser avec une classe de couleur de `heat.ts` ou brand).
- `animate-flame-rise` : animation des flammes du widget.

## 4. Niveaux de chaleur (src/lib/heat.ts)
Ne jamais choisir une couleur de score à la main. Utiliser `heatTone(score)` (HOT ≥ 70, LIVE ≥ 40, COLD sinon) et `toxicityLabel(score)`. La couleur ne suffit jamais : toujours afficher le libellé (`tone.label`).

## 5. Graphiques (skill dataviz)
- Une seule série, un seul axe (0–100). Pas de double axe.
- Pas de légende pour une seule série : le titre la nomme.
- Infobulle au survol (voir `HypeChart` dans `src/app/dashboard/page.tsx`).
- Les graphiques sont pensés pour un jeu de couleurs catégoriel fixe ; ici, la chaleur suit la règle de statut.

## 6. Accessibilité (vérifiée)
- Contraste texte normal ≥ 4.5:1, grand texte ≥ 3:1 (WCAG 2.2 AA). Vérifier les paires avec un calcul de luminance, pas à l'œil.
- Focus visible : défini globalement par `:focus-visible` dans globals.css. Ne pas le supprimer.
- `prefers-reduced-motion` : désactive les animations (globals.css).
- Pas d'élément interactif imbriqué (un `<a>` dans un `<button>` est interdit). Utiliser `<article>` + bouton + lien séparés.
- Chaque champ a un libellé, chaque barre de score a `role="meter"` avec ses valeurs.
- Texte de remplacement : `alt=""` pour une vignette décorative.

## 7. Mise en page
- En-têtes : `sticky top-0 z-20 border-b border-line bg-ink-950/85 backdrop-blur`.
- Grilles : `lg:grid-cols-[380px_1fr]` pour le dashboard. Vérifier mobile (390 px) : pas de débordement horizontal (`scrollWidth` = `clientWidth`).
- Boutons secondaires masqués sur petit écran (`hidden md:inline-flex`) plutôt que de faire déborder l'en-tête.

## 8. Widget OBS
- Fond transparent : `Widget` retire le fond sombre du layout au montage. Ne pas ajouter de fond opaque au conteneur racine.

## 9. Vérification
1. `npx tsc --noEmit` puis `npm run lint`.
2. `npm run build` (variables factices, voir le README ou le skill heatchat-saas).
3. Lancer `next start` sur un port libre (vérifier qu'un ancien serveur ne tient pas le port : sinon le HTML sert des CSS périmés et la page apparaît sans style).
4. Capturer avec Playwright aux tailles 1280 et 390 px, vérifier les erreurs console.
