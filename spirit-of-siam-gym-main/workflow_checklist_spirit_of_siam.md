# 🚀 WORKFLOW & CHECKLIST DE PRODUCTION — SPIRIT OF SIAM

> **Utilisation :** Conserve ce fichier dans ton espace de travail (ou dans `docs/WORKFLOW_CHECKLIST.md`) et coche les cases (`- [x]`) au fur et à mesure de ton avancée.

---

## 1. PRÉPARATION & ASSETS (Avant Mercredi — 0 Token)

- [ ] **Réception des données coach :**
  - [ ] Liste des ~10 produits (noms, prix en THB, catégories, descriptions courtes).
  - [ ] Tailles disponibles par produit (`S`, `M`, `L`, `XL`, etc.) et tableau des tailles en cm.
  - [ ] Tarifs de livraison en THB (Thaïlande, International, et option retrait gratuit au camp).
  - [ ] Adresse email de notification des commandes.
- [ ] **Validation financière :** Encaisser l'acompte de 50 % (**7 500 THB**) avant de démarrer le développement.
- [ ] **Optimisation des visuels produits :**
  - [ ] Recadrer toutes les photos au format **ratio 4:5** (`1200 × 1500 px`).
  - [ ] Aligner à l'identique l'échelle et la position des vues `front` et `back` pour un effet de survol fluide.
  - [ ] Convertir toutes les images en **`.webp`** (< 250 Ko) et les nommer proprement (`[slug]-front.webp`, `[slug]-back.webp`).
  - [ ] Placer les images dans `public/images/products/` (et les éventuels modèles `.glb` dans `public/models/`).
- [ ] **Configuration initiale des comptes & environnements :**
  - [ ] Accepter l'invitation **Développeur** sur le compte Stripe du coach.
  - [ ] Récupérer les clés **Mode Test** (`pk_test_...` et `sk_test_...`) et créer le fichier `.env.local` en local.
  - [ ] Créer le nouveau projet **Vercel** relié au dépôt GitHub (contenant la page d'accueil et la route `/shop`).

---

## 2. DÉVELOPPEMENT FRONT & CATALOGUE (Mercredi — Matin)

- [ ] **Clonage & dépendances :** Cloner le dépôt, vérifier que `npm run dev` affiche la page d'accueil, puis installer `npm install stripe zustand` (et `three @types/three @react-three/fiber @react-three/drei` si la vue 3D est activée).
- [ ] **Catalogue (`src/data/products.ts`) :** Créer la base de données typée avec les ~10 produits, prix THB, tailles et chemins `.webp`.
- [ ] **Store Panier (`src/store/useCartStore.ts`) :** Créer le state global Zustand avec `persist` (`localStorage`), gestion de l'unicité par `(id + size)`, quantités et calcul du total THB.
- [ ] **Grille Boutique (`src/app/shop/page.tsx`) :**
  - [ ] Grille responsive de cartes en ratio `aspect-[4/5]`.
  - [ ] Changement d'image au survol (`front` → `back`), filtres par catégorie et affichage des prix en THB.
- [ ] **Fiche Produit (`src/app/shop/[slug]/page.tsx`) :**
  - [ ] Galerie photos (ou viewer 3D R3F si `model3d` est défini), sélecteur de taille obligatoire, modale guide des tailles (cm) et bouton *Ajouter au panier*.
- [ ] **Navigation & Tiroir Panier (`<CartDrawer />`) :**
  - [ ] Vérifier l'accès à `/shop` depuis le header existant.
  - [ ] Brancher le badge compteur et le tiroir panier latéral avec modification des quantités, sous-total THB et bouton *Passer au paiement*.

---

## 3. TUNNEL PAIEMENT STRIPE & WEBHOOK (Mercredi — Après-midi)

- [ ] **API Checkout (`src/app/api/checkout/route.ts`) :**
  - [ ] **Vérification des prix côté serveur :** Ne faire confiance qu'aux `id`, `size` et `quantity` envoyés par le client ; récupérer les vrais `priceThb` depuis `src/data/products.ts`.
  - [ ] **Conversion en satangs (`× 100`) :** Envoyer les montants en satangs avec `currency: 'thb'` (ex. `890 THB` → `89000`).
  - [ ] **Paiements & livraison :** Activer `payment_method_types: ['card', 'promptpay']`, la collecte d'adresse (`shipping_address_collection`) et les `shipping_options` en THB (retrait camp `0 THB`, livraison Thaïlande, livraison internationale).
- [ ] **Pages de retour client :**
  - [ ] Créer `src/app/checkout/success/page.tsx` (confirmation de commande + vidage automatique du panier).
  - [ ] Créer `src/app/checkout/cancel/page.tsx` (retour fluide vers la boutique/panier).
- [ ] **API Webhook (`src/app/api/webhook/route.ts`) :**
  - [ ] Lire le corps brut via `await req.text()` et vérifier la signature avec `stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)`.
  - [ ] Ne valider une commande que sur l'événement `checkout.session.completed` (jamais simplement parce que l'URL `/checkout/success` a été ouverte).
  - [ ] Activer la notification email native dans le Dashboard Stripe du coach (*Paramètres → Emails*) pour recevoir les alertes de commande.

---

## 4. VARIABLES D'ENVIRONNEMENT (`.env.local` & VERCEL)

Variables à renseigner dans **`.env.local`** (en local, non versionné sur Git) puis dans **Vercel → Project Settings → Environment Variables** :

| Variable | Rôle / Sécurité | Valeur en Test | Valeur en Live (Production) |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Clé publique Stripe (utilisable côté client) | `pk_test_...` | `pk_live_...` |
| `STRIPE_SECRET_KEY` | **Clé secrète serveur uniquement** (jamais côté client ni dans Git) | `sk_test_...` | `sk_live_...` |
| `STRIPE_WEBHOOK_SECRET` | **Clé secrète serveur uniquement** pour vérifier `stripe-signature` | `whsec_...` (via `stripe listen`) | `whsec_...` (endpoint `/api/webhook`) |

---

## 5. PIÈGES À ÉVITER SUR LE TUNNEL DE PAIEMENT

* **Prix manipulables côté client :** Ne jamais envoyer ou accepter le prix unitaire ou le total calculé dans le navigateur. Toujours recalculer côté serveur à partir de `src/data/products.ts`.
* **Oubli de la multiplication par 100 (`unit_amount`) :** Stripe traite le THB en satangs (`1 THB = 100 satangs`). Envoyer `890` au lieu de `89000` ferait payer `8,90 THB`.
* **Validation sur la page `/checkout/success` :** Un utilisateur peut visiter l'URL de succès directement. La source de vérité d'un paiement encaissé est uniquement l'événement `checkout.session.completed` reçu et vérifié via le webhook.
* **PromptPay non activé sur le compte Stripe :** Même avec `promptpay` dans le code, le moyen de paiement doit être activé dans les paramètres du compte Stripe du coach (en mode Test et en mode Live).
* **Clés secrètes exposées ou confondues :** Ne jamais commiter `.env.local` sur GitHub, ne jamais mettre `STRIPE_SECRET_KEY` dans un composant React client, et ne pas oublier de basculer les variables Vercel de `test` vers `live` avant l'ouverture officielle.
* **Webhook non testé en local :** Lancer `stripe listen --forward-to localhost:3000/api/webhook` dans un terminal dédié pendant les tests locaux pour vérifier que les événements arrivent sans erreur de signature.

---

## 6. TESTS, DOMAINE & MISE EN PRODUCTION (Jeudi / Vendredi)

- [ ] **Tests en local (`npm run dev`) :**
  - [ ] Tester l'ajout/suppression d'articles, le changement de taille, le rechargement de page (`localStorage`) et l'affichage mobile.
  - [ ] Simuler un paiement complet avec `stripe listen --forward-to localhost:3000/api/webhook` et vérifier les logs côté serveur.
- [ ] **Déploiement Vercel & DNS :**
  - [ ] Pousser le code sur GitHub (`git push`) et vérifier le build Vercel.
  - [ ] Ajouter les 3 variables d'environnement dans **Vercel → Settings → Environment Variables**.
  - [ ] Ajouter le domaine dans **Vercel → Settings → Domains** et configurer les enregistrements DNS (`A` et `CNAME`) chez le registrar du coach.
- [ ] **Bascule en Mode Live :**
  - [ ] Activer **PromptPay** en mode Live sur le compte Stripe du coach et créer le webhook de production pointant vers `https://[domaine]/api/webhook` (`checkout.session.completed`).
  - [ ] Remplacer les variables `test` par les clés **Live** (`pk_live_...`, `sk_live_...`, `whsec_...`) dans Vercel et redéployer.
  - [ ] Effectuer un paiement réel de contrôle (ex. `20 THB`) pour valider l'encaissement et la réception de l'email de commande.
- [ ] **Clôture :** Encaisser le solde de 50 % (**7 500 THB**) et remettre la prise en main au coach.