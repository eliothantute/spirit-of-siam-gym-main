# Catalogue boutique — Spirit of Siam

Source de vérité pour générer `src/data/products.ts`. Les prix servent ensuite au tunnel Stripe (`/api/checkout`).

## Règles de génération

- **Prix affichés en dollars** (`priceUsd`) sur tout le site (boutique, fiches, panier, promo de l'accueil) : taux fixe ≈ 32,4 THB/$ (20,99 $ = 680 THB), arrondi à ,99. **Le paiement reste en THB** (`priceThb`), pour garder PromptPay ; le panier affiche aussi le montant réellement débité en THB.
- **Prix** en THB entiers (`priceThb`). Ils sont envoyés à Stripe en satangs via `toSatangs()`. Ne jamais faire confiance au prix envoyé par le navigateur.
- **`id` = `slug`** = nom du dossier dans `public/images/products/`.
- **Images** : 4 vues par produit, en WebP 1200×1500 (ratio 4:5), chemin `/images/products/<slug>/<slug>-<vue>.webp`. Le type `Product` actuel ne prévoit que `images: { front, back }` : il faut l'étendre avec `modelFront` et `modelBack`.
- **Poids** en grammes (`weightG`), champ à ajouter au type `Product` pour le calcul de livraison. T-shirts 300 g, shorts 400 g, veste 1 200 g.
- **Catégories** : `shirt`, `shorts`, `jacket`. Remplacent les catégories actuelles (`shirt`, `book`) ; les 3 livres de test sont retirés.
- **Tailles** : listées par produit. Remplacent `SHIRT_SIZES` (`SS`…`3XL`).
- **Descriptions** : reprises telles que fournies (voir « À confirmer » pour les erreurs repérées).
- Un produit dont le prix vaut `null` doit être publié avec `comingSoon: true` tant qu'il n'a pas de prix.

## Récapitulatif

| # | Nom | Slug | Catégorie | Prix affiché (USD) | Prix débité (THB) | Poids | Tailles |
|---|---|---|---|---|---|---|---|
| 1 | Black and Green T-Shirt (Limited Edition) | `black-and-green-shirt-limited-edition` | shirt | $25.99 | 850 | 300 g | S, M, L, XL |
| 2 | Black and Red T-Shirt | `black-and-red-shirt` | shirt | $20.99 | 680 | 300 g | S, M, L, XL |
| 3 | Spirit Black T-Shirt | `spirit-black-shirt` | shirt | $20.99 | 680 | 300 g | S, M, L, XL |
| 4 | Varsity Jacket | `varsity-jacket` | jacket | $67.99 | 2,210 | 1.2 kg | M, L, XL |
| 5 | Casual Red T-Shirt | `casual-red-shirt` | shirt | $20.99 | 680 | 300 g | S, M, L, XL |
| 6 | Casual Black T-Shirt | `casual-black-shirt` | shirt | $20.99 | 680 | 300 g | S, M, L, XL |
| 7 | Spirit Cotton T-Shirt | `spirit-cotton-shirt` | shirt | $20.99 | 680 | 300 g | S, M, L, XL |
| 8 | Red and White Muay Thai Short | `red-and-white-muay-thai-short` | shorts | $51.99 | 1,700 | 400 g | S, M, L, XL |
| 9 | Black and Green Muay Thai Short | `black-and-green-muay-thai-short` | shorts | $51.99 | 1,700 | 400 g | S, M, L, XL |
| 10 | Blue and White Muay Thai Short | `blue-and-white-muay-thai-short` | shorts | $51.99 | 1,700 | 400 g | S, M, L, XL |

## Fiches produit

### 1. Black and Green T-Shirt (Limited Edition)

- **slug** : `black-and-green-shirt-limited-edition`
- **catégorie** : shirt
- **priceThb** : 850
- **priceUsd** : 25.99 (affiché)
- **weightG** : 300
- **sizes** : S, M, L, XL
- **badge** : Limited
- **images** : `-front`, `-back`, `-model-front`, `-model-back`

> Exclusive limited-edition Spirit of Siam T-shirt, featuring a distinctive black and green design. Made for those who represent the Spirit of Siam Muay Thai Gym.

### 2. Black and Red T-Shirt

- **slug** : `black-and-red-shirt`
- **catégorie** : shirt
- **priceThb** : 680
- **priceUsd** : 20.99 (affiché)
- **weightG** : 300
- **sizes** : S, M, L, XL
- **images** : `-front`, `-back`, `-model-front`, `-model-back`

> Design featuring the Spirit of Siam identity and the iconic “The Art of 8 Weapons”

### 3. Spirit Black T-Shirt

- **slug** : `spirit-black-shirt`
- **catégorie** : shirt
- **priceThb** : 680
- **priceUsd** : 20.99 (affiché)
- **weightG** : 300
- **sizes** : S, M, L, XL
- **images** : `-front`, `-back`, `-model-front`, `-model-back`

> A clean and versatile design suitable for training and casual wear

### 4. Varsity Jacket

- **slug** : `varsity-jacket`
- **catégorie** : jacket
- **priceThb** : 2210
- **priceUsd** : 67.99 (affiché)
- **weightG** : 1200
- **sizes** : M, L, XL
- **images** : `-front`, `-back`, `-model-front`, `-model-back`

> An elegant varsity jacket combining classic athletic style with the identity of Spirit of Siam. Featuring the gym’s name on the front and the iconic “The Art of 8 Weapons” logo on the back. A distinctive design inspired by the tradition and spirit of Muay Thai

### 5. Casual Red T-Shirt

- **slug** : `casual-red-shirt`
- **catégorie** : shirt
- **priceThb** : 680
- **priceUsd** : 20.99 (affiché)
- **weightG** : 300
- **sizes** : S, M, L, XL
- **images** : `-front`, `-back`, `-model-front`, `-model-back`

> Perfect for everyday wearing with the identity and style of our gym.

### 6. Casual Black T-Shirt

- **slug** : `casual-black-shirt`
- **catégorie** : shirt
- **priceThb** : 680
- **priceUsd** : 20.99 (affiché)
- **weightG** : 300
- **sizes** : S, M, L, XL
- **images** : `-front`, `-back`, `-model-front`, `-model-back`

> Classic black Spirit of Siam T-shirt. A clean and versatile design suitable for training and casual wear.

### 7. Spirit Cotton T-Shirt

- **slug** : `spirit-cotton-shirt`
- **catégorie** : shirt
- **priceThb** : 680 (donné en 20,99 US$ ≈ 680 THB)
- **priceUsd** : 20.99 (affiché)
- **weightG** : 300
- **sizes** : S, M, L, XL
- **images** : `-front`, `-back`, `-model-front`, `-model-back`

> An elegant cotton T-shirt featuring the Spirit of Siam name printed on the chest. Designed for everyday casual wear, combining comfort, simplicity and the identity of our Muay Thai gym.

### 8. Red and White Muay Thai Short

- **slug** : `red-and-white-muay-thai-short`
- **catégorie** : shorts
- **priceThb** : 1700
- **priceUsd** : 51.99 (affiché)
- **weightG** : 400
- **sizes** : S, M, L, XL
- **images** : `-front`, `-back`, `-model-front`, `-model-back`

> Our iconic Red and white Muay Thai shorts featuring the Spirit of Siam identity. Designed for freedom of movement, comfort and performance, whether training at the gym or competing in the ring. Represent Spirit of Siam with every strike, kick and fight.

### 9. Black and Green Muay Thai Short

- **slug** : `black-and-green-muay-thai-short`
- **catégorie** : shorts
- **priceThb** : 1700
- **priceUsd** : 51.99 (affiché)
- **weightG** : 400
- **sizes** : S, M, L, XL
- **badge** : Limited
- **images** : `-front`, `-back`, `-model-front`, `-model-back`

> Exclusive limited-edition Muay Thai shorts in black and green, designed for comfort training and representing Spirit of Siam with style

### 10. Blue and White Muay Thai Short

- **slug** : `blue-and-white-muay-thai-short`
- **catégorie** : shorts
- **priceThb** : 1700
- **priceUsd** : 51.99 (affiché)
- **weightG** : 400
- **sizes** : S, M, L, XL
- **images** : `-front`, `-back`, `-model-front`, `-model-back`

> Our iconic Blue and white Muay Thai shorts featuring the Spirit of Siam identity. Designed for freedom of movement, comfort and performance, whether training at the gym or competing in the ring. Represent Spirit of Siam with every strike, kick and fight.

## Livraison

Texte à afficher tel quel côté client (page produit / panier / page de livraison) :

> **Shipping Costs:** Shipping fees are paid separately by the customer and calculated according to the destination country and total parcel weight.
>
> **Shipping Method:** International tracked shipping from Thailand. The available carrier and service will depend on the destination.
>
> **Import Duties and Taxes:** Import duties, customs fees and local taxes are not included in the product or shipping prices. Any applicable charges are the responsibility of the customer and may be collected upon delivery.
>
> **Order Processing:** Orders will be prepared and dispatched after payment confirmation.
>
> **Tracking:** A tracking number will be provided once the order has been dispatched.

### Tarifs internationaux (coach, 16/12/2026)

Tarif unique pour tous les pays hors Thaïlande, selon le poids total du colis :

| Poids du colis | Frais estimés |
|---|---|
| Jusqu'à 500 g | 900 THB (27,99 $ affiché) |
| Plus de 500 g – jusqu'à 1 kg | 1 200 THB (36,99 $ affiché) |
| Plus de 1 kg – jusqu'à 2 kg | 1 800 THB (55,99 $ affiché) |

Lecture retenue : la grille reçue indiquait « 500 g up to 1 kg : 900 THB » puis « Up to 1 kg : 1,200 THB », interprétée comme ≤ 500 g → 900 et 500 g–1 kg → 1 200 (à confirmer). Au-delà de 2 kg : pas de tarif, la commande en ligne est bloquée avec un message « contact the gym ».

Texte « Shipping Information » à afficher :

> • International shipping rates are approximate.
> • Shipping costs are charged separately at checkout.
> • Rates apply to international orders shipped from Thailand.
> • Import duties, customs fees and destination taxes are not included and must be paid by the customer, if applicable.
> • International tracked shipping is preferred.

Conséquences pour le code :

- Le prix de livraison dépend du **pays** et du **poids total** du colis : somme de `weightG × quantité` sur toutes les lignes du panier, calculée côté serveur dans `/api/checkout`, comme les prix.
- `src/data/shipping.ts` utilise aujourd'hui des tarifs fixes (gratuit en Thaïlande, 950 THB à l'international). Ce sont des valeurs de test, à remplacer par une grille zone × tranche de poids.
- Stripe Checkout ne recalcule pas les frais quand le client change de pays sur sa page. Le pays doit donc être choisi sur le site **avant** de créer la session Stripe, puis verrouillé dans `shipping_address_collection.allowed_countries`.
- Le texte « Import Duties and Taxes » doit être visible avant le paiement (panier ou page checkout). On peut aussi le reprendre dans `custom_text.submit` de Stripe Checkout.

## Décisions (16/12/2026)

- **Thaïlande** : livraison gratuite, quel que soit le poids.
- **Retrait à la salle** : maintenu, gratuit.
- **International > 2 kg** : commande en ligne bloquée, le client contacte le gym (e-mail : markslandazuri@gmail.com → `GYM_CONTACT_EMAIL` dans `src/data/shipping.ts`).
- **Spirit Black T-Shirt** : « Fighter Edition » retiré de la description (reste en badge).
- **Ville du gym** : Chiang Mai (pas Bangkok comme sur la maquette).
- **Bannière** : texte unique « Wear the Spirit of Siam », images qui défilent seules, sans flèches.

## À confirmer

1. **Grille internationale** : confirmer la lecture (≤ 500 g = 900 THB, 500 g–1 kg = 1 200 THB).
2. **Guide des tailles** : shorts → `/images/sizes-chart/shorts-size-chart.webp` (S–3XL alors que les shorts sont vendus S–XL). T-shirts → ancienne image en pouces. Veste → aucun guide.
