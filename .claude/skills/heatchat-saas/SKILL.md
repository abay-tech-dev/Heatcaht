---
name: heatchat-saas
description: Construire, étendre ou dupliquer un SaaS sur la base du code Heatchat (analyse de chat Twitch en temps réel, score de hype IA, widget OBS, clips automatiques, abonnements Stripe). Utiliser quand on demande de créer un nouveau SaaS à partir de ce repo, d'ajouter une fonctionnalité SaaS (auth, paiement, plans, tableau de bord, widget), ou de reproduire l'architecture pour un autre produit.
---

# Skill : SaaS basé sur Heatchat

Ce skill décrit l'architecture réelle du repo et la manière de s'en servir comme base de SaaS. Lire ce fichier avant de toucher au code.

## 1. Règle préalable (AGENTS.md)

Le projet utilise **Next.js 16.2.9** avec **React 19**. Les APIs, conventions et structure peuvent différer de la version connue. Avant d'écrire du code Next.js, lire le guide pertinent dans `node_modules/next/dist/docs/` et respecter les avis de dépréciation.

## 2. Ce que fait le produit aujourd'hui

- **Landing** (`src/app/page.tsx`) : hero, pricing, `LiveDemo` (démo animée).
- **Inscription / connexion** : email + mot de passe (`/register`, `/login`) et connexion Twitch OAuth via Supabase PKCE (`/api/auth/twitch`, `/auth/callback`).
- **Dashboard** (`src/app/dashboard/page.tsx`) : scores, clips, lien du widget.
- **Rush** (`src/app/rush/page.tsx`) : création automatique de clips quand le hype dépasse un seuil pendant une durée.
- **Widget OBS** (`src/app/widget/[id]/page.tsx`) : interroge `/api/widget/score?token=...` pour afficher le score en direct.
- **Paiement** : Stripe Checkout en mode `payment` (plan `beta`, 4 €), webhook qui met à jour `users.plan`.
- **Analyse de chat** (`src/lib/groq.ts`) : heuristique locale + Groq (`llama3-8b-8192`) avec pondération 80/20 en faveur de l'heuristique.

## 3. Carte du code

| Zone | Fichiers | Rôle |
|---|---|---|
| Sessions | `src/lib/session.ts` | JWT HS256 (`jose`) dans le cookie `heatchat_session`, 30 jours, `httpOnly`, `sameSite=lax` |
| Données | `src/lib/supabase.ts` | Client anon (lecture) + client `supabaseAdmin` (service role, écriture) ; types `User`, `Stream`, `Score` ; helpers `upsertUser`, `startStream`, `saveScore`, etc. |
| Paiement | `src/lib/stripe.ts`, `api/stripe/checkout`, `api/stripe/webhook` | Objet `PLANS` (prix, `priceId` via env), création du client Stripe, webhook `checkout.session.completed` et `customer.subscription.deleted` |
| Analyse IA | `src/lib/groq.ts` | `analyzeChat(messages)` : heuristique (anti-spam, diversité, longueur, caps, exclamations, mots-clés, émotes) + LLM |
| Twitch | `src/lib/twitch.ts` | Client `tmi.js` pour lire le chat d'un canal |
| Clips | `api/clips/route.ts` | GET liste les clips de l'utilisateur ; POST crée un clip via l'API Helix de Twitch avec le token OAuth stocké |
| Score | `api/chat/analyze`, `api/widget/score` | Analyse et sauvegarde d'un score ; lecture du dernier score (périmé après 10 s → 0) |
| Auth API | `api/auth/{register,login,logout,me}` | Email/mot de passe via Supabase Auth + profil dans la table `users` |

Schéma Supabase déduit du code (pas de migration dans le repo) :
- `users` : `id`, `twitch_id` (unique, `email_<uuid>` pour les comptes email), `twitch_username`, `email`, `plan` (`free|starter|pro|agency`), `stripe_customer_id`, `widget_token`, `twitch_access_token`, `created_at`
- `streams` : `id`, `user_id`, `channel`, `started_at`, `ended_at`
- `scores` : `id`, `stream_id`, `user_id`, `hype_score`, `engagement_score`, `toxicity_score`, `summary`, `top_emotes`, `recorded_at`
- `clips` : `id`, `user_id`, `clip_id`, `clip_url`, `thumbnail_url`, `hype_score`, `created_at`

Variables d'environnement attendues : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `GROQ_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_BETA_PRICE_ID`, `TWITCH_CLIENT_ID`.

## 4. Procédure pour créer un nouveau SaaS à partir de ce code

1. **Copier le socle, pas le produit.** Garder : `lib/session.ts`, `lib/supabase.ts`, `lib/stripe.ts`, les routes `api/auth/*`, `api/stripe/*`, la structure `app/`, Tailwind. Remplacer : `lib/groq.ts`, `lib/twitch.ts`, `api/clips`, `api/chat`, `api/widget`, `rush`, `LiveDemo`.
2. **Renommer les identifiants propres au produit** (`heatchat_session`, `Heatchat`, `heatcaht-temp` dans `package.json`, textes de la landing) avant toute publication.
3. **Définir le modèle de données** dans Supabase (tables + RLS). Ajouter une migration SQL versionnée dans le repo, ce qui manque aujourd'hui.
4. **Définir les plans** dans `PLANS` (`lib/stripe.ts`) et une table de correspondance plan → droits. Le champ `plan` existe déjà sur `users`.
5. **Brancher les pages** : une route `api/<feature>/route.ts` qui appelle `getSession()`, valide l'entrée, puis lit/écrit via `supabaseAdmin` (côté serveur uniquement).
6. **Tester le paiement** avec les clés Stripe de test et `stripe listen --forward-to localhost:3000/api/stripe/webhook`.
7. **Vérifier** : `npm run lint`, `npm run build`, puis test manuel du parcours inscription → paiement → dashboard.

## 5. Points de vigilance dans le code actuel

Ces points doivent être corrigés avant une mise en production d'un SaaS dérivé :

- **Secret de session en repli** : `lib/session.ts` utilise `'fallback-secret-change-me'` si `NEXTAUTH_SECRET` est absent. Faire échouer le démarrage à l'absence de la variable.
- **Route `api/widget/score` sans authentification** : le `widget_token` sert de clé. Il doit être long, aléatoire, révocable, et jamais exposé dans des logs.
- **Corrigé** : secret de session obligatoire (`getSecret()` dans `lib/session.ts`, plus de repli).
- **Corrigé** : webhook Stripe n'active le plan que si `session.payment_status === 'paid'`.
- **Corrigé** : `/api/stripe/checkout` exige une session (401 sinon), l'achat est toujours lié à un compte.
- **Corrigé** : `/api/clips` POST refuse les comptes au plan `free` (plan relu en base).
- **Restant** : webhook Stripe sans idempotence (un même événement peut arriver deux fois). Il faut stocker les IDs d'événements traités dans une table dédiée.
- **`api/chat/stream`** : renvoie un flux SSE avec un seul message de connexion, sans données réelles. À ne pas présenter comme fonctionnel.
- **Table `users` et `twitch_access_token`** : le token Twitch est stocké en clair. Le chiffrer ou le limiter aux colonnes nécessaires.
- **Clés Supabase** : `supabaseAdmin` ne doit jamais être importé dans un composant client. Garder `lib/supabase.ts` hors des fichiers `'use client'`.
- **Pas de tests** dans le repo. Ajouter au minimum des tests sur `analyzeChat` (heuristique pure, facile à tester) et sur les routes de paiement.

## 6. Ce qu'il ne faut pas faire

- Ne pas exposer `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY` ou `GROQ_API_KEY` côté client.
- Ne pas créer de pull request ni pousser sans demande explicite de l'utilisateur.
- Ne pas ajouter de modèle IA ou de fournisseur sans vérifier la documentation actuelle, les noms de modèles changeant vite.

## 7. Exemple de nouvelle route protégée

```ts
// src/app/api/<feature>/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(_req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabaseAdmin
    .from('<table>')
    .select('*')
    .eq('user_id', session.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data })
}
```
