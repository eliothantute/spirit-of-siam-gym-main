# 🤝 HANDOVER & PROMPT CLAUDE CODE — SPIRIT OF SIAM

> **Utilisation :** Place ce fichier à la racine de ton projet (`HANDOVER_CLAUDE_CODE.md`). Mercredi matin, une fois tes images `.webp` (`4:5`) déposées dans `public/images/products/` et ton `.env.local` prêt, lance `claude` dans VS Code et dis-lui simplement :  
> *"Lis `HANDOVER_CLAUDE_CODE.md` et implémente la boutique en utilisant les données produits ci-dessous : [colle les infos du coach]."*

---

## 1. CONTEXTE DU PROJET
- **Client :** Spirit of Siam — Camp de Muay Thai (Chiang Mai, Thaïlande).
- **Objectif :** Ajouter une boutique e-commerce (~10 produits) haute performance et sans frais mensuels dans l'application **Next.js** existante (la page d'accueil est déjà terminée, la route `/shop` existe et doit être construite).
- **Stack technique :** Next.js (App Router), TypeScript, Tailwind CSS, Zustand (`persist`), Stripe Checkout (`thb` + Carte + **PromptPay**), hébergement sur **Vercel**.

---

## 2. ARCHITECTURE & FICHIERS ATTENDUS

```text
public/
 ├── images/products/        # Visuels produits en .webp, ratio 4:5 (1200x1500px), nommés [slug]-front.webp & [slug]-back.webp
 └── models/                 # (Optionnel) Modèles 3D .glb pour React Three Fiber
src/
 ├── data/
 │    └── products.ts        # Base de données typée des produits (source de vérité unique pour les prix)
 ├── store/
 │    └── useCartStore.ts    # Panier Zustand avec persistance localStorage (clé unique: id + size)
 ├── components/
 │    ├── CartDrawer.tsx     # Tiroir panier latéral + badge compteur dans le header
 │    └── SizeChartModal.tsx # Guide des tailles en cm
 └── app/
      ├── shop/
      │    ├── page.tsx           # Catalogue grille 4:5, hover swap (front -> back), filtres catégories
      │    └── [slug]/page.tsx    # Fiche produit détaillée, sélecteur taille obligatoire, galerie / 3D
      ├── checkout/
      │    ├── success/page.tsx   # Confirmation paiement + vidage automatique du panier
      │    └── cancel/page.tsx    # Retour panier en cas d'annulation
      └── api/
           ├── checkout/route.ts  # Création session Stripe Checkout sécurisée (prix recalculés côté serveur)
           └── webhook/route.ts   # Réception & vérification signature Stripe (checkout.session.completed)
```

---

## 3. RÈGLES DE SÉCURITÉ & CONTRAINTES TECHNIQUES (CRITIQUES)

1. **Calcul des prix 100 % côté serveur :**
   - Le front-end n'envoie à `/api/checkout` que `[{ id, size, quantity }]`.
   - `/api/checkout` doit impérativement rechercher chaque produit dans `src/data/products.ts` pour récupérer son vrai `priceThb`.
2. **Conversion en Satangs (`× 100`) :**
   - Stripe exige les montants en plus petite unité monétaire. Pour le Baht thaïlandais (`currency: 'thb'`), toujours envoyer `Math.round(product.priceThb * 100)` (ex. `890 THB` $\rightarrow$ `89000`). Idem pour les frais de livraison.
3. **Moyens de paiement & Livraison :**
   - Configurer `payment_method_types: ['card', 'promptpay']`.
   - Activer `shipping_address_collection` et les `shipping_options` en THB (Retrait gratuit au camp Chiang Mai `0`, Livraison Thaïlande, Livraison Internationale).
4. **Vérification du Webhook Stripe :**
   - Dans `src/app/api/webhook/route.ts`, lire le corps brut via `await req.text()` et vérifier l'en-tête `stripe-signature` avec `stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)`.
   - Ne valider une commande que sur `event.type === 'checkout.session.completed'`.
5. **Gestion des clés secrètes :**
   - Variables requises dans `.env.local` et dans Vercel (*Settings $\rightarrow$ Environment Variables*) :
     - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
     - `STRIPE_SECRET_KEY`
     - `STRIPE_WEBHOOK_SECRET`
   - Ne jamais exposer `STRIPE_SECRET_KEY` ou `STRIPE_WEBHOOK_SECRET` dans un composant client ni dans Git.

---

## 4. PROMPT D'EXÉCUTION POUR CLAUDE CODE

```markdown
Lis attentivement le fichier `HANDOVER_CLAUDE_CODE.md` à la racine du projet.
Nous allons implémenter la boutique e-commerce complète pour Spirit of Siam en respectant strictement l'architecture, le design system de la page d'accueil existante et toutes les règles de sécurité listées dans le handover.

### Étapes d'exécution attendues :
1. Vérifie les dépendances installées dans `package.json` et installe `stripe` et `zustand` si manquants (ainsi que `three @types/three @react-three/fiber @react-three/drei` uniquement si des modèles `.glb` sont présents dans `public/models/`).
2. Inspecte les images disponibles dans `public/images/products/` et génère `src/data/products.ts` avec les données fournies ci-dessous.
3. Crée le store panier `src/store/useCartStore.ts` (Zustand + persist) et le tiroir `<CartDrawer />` relié au header existant.
4. Implémente `src/app/shop/page.tsx` (grille `aspect-[4/5]`, hover swap `front`/`back`, filtres) et `src/app/shop/[slug]/page.tsx` (galerie, sélecteur de taille obligatoire, guide des tailles, ajout au panier).
5. Implémente le tunnel Stripe : `src/app/api/checkout/route.ts`, `src/app/api/webhook/route.ts`, `src/app/checkout/success/page.tsx` et `src/app/checkout/cancel/page.tsx`.
6. Vérifie l'absence d'erreurs TypeScript (`npm run build` ou vérification des types) et résume les commandes de test local (`stripe listen`).

Voici les données catalogue, prix THB et tarifs de livraison du client :
[COLLER ICI LES INFOS DU COACH MERCREDI]
```