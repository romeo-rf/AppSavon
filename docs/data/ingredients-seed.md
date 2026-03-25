# Base de données ingrédients — Mon Beau Savon
Source : CosIng (Commission Européenne) + PubChem (NIH)
Version : 1.0 — 24 mars 2026

---

## Structure d'un ingrédient

```
id               : identifiant unique
name             : nom français
inci_name        : nom INCI officiel (étiquetage EU)
category         : huile_base | beurre | actif | huile_essentielle | colorant
description      : description courte (affichée dans l'app)
good_for         : types de peau et problèmes favorisés
avoid_for        : types de peau et problèmes à éviter
allergens        : allergènes EU 26 présents
properties       : bénéfices (tags)
scent_profile    : boisé | floral | fruité | neutre | frais | épicé
color_hex        : couleur visuelle dans le flacon
default_%        : proportion recommandée dans la recette
min_%            : minimum autorisé
max_%            : maximum autorisé
```

---

## Catégorie 1 — Huiles de base (~60–80% de la recette)

### 1. Huile de coco
- **inci_name** : Cocos Nucifera Oil
- **description** : Huile lavante et moussante par excellence. Nettoie en profondeur.
- **good_for** : peau_normale, peau_grasse, acne
- **avoid_for** : peau_seche, eczema (peut être asséchante à haute dose)
- **allergens** : []
- **properties** : lavant, moussant, purifiant, antibacterien
- **scent_profile** : neutre (légèrement noix de coco)
- **color_hex** : #FFF8E7
- **default_%** : 30 | **min_%** : 15 | **max_%** : 40

---

### 2. Huile d'olive
- **inci_name** : Olea Europaea Fruit Oil
- **description** : Huile nourrissante riche en acide oléique. Douce et universelle.
- **good_for** : peau_seche, peau_sensible, eczema, psoriasis, peau_normale
- **avoid_for** : peau_grasse (peut boucher les pores à haute dose)
- **allergens** : []
- **properties** : hydratant, nourrissant, apaisant, anti_age
- **scent_profile** : neutre
- **color_hex** : #C8D96B
- **default_%** : 30 | **min_%** : 20 | **max_%** : 60

---

### 3. Huile de ricin
- **inci_name** : Ricinus Communis Seed Oil
- **description** : Booste la mousse et la tenue du savon. Utiliser en petite quantité.
- **good_for** : peau_normale, peau_grasse, peau_seche
- **avoid_for** : psoriasis (peut irriter en excès)
- **allergens** : []
- **properties** : moussant, conditionneur, filmogene
- **scent_profile** : neutre
- **color_hex** : #E8D5A3
- **default_%** : 5 | **min_%** : 2 | **max_%** : 10

---

### 4. Huile d'amande douce
- **inci_name** : Prunus Amygdalus Dulcis Oil
- **description** : Huile légère, douce, idéale pour les peaux fragiles et les enfants.
- **good_for** : peau_seche, peau_sensible, eczema, peau_normale
- **avoid_for** : []
- **allergens** : [amande — personnes allergiques aux fruits à coque]
- **properties** : adoucissant, hydratant, apaisant, emollient
- **scent_profile** : neutre (légèrement doux)
- **color_hex** : #F5E6C8
- **default_%** : 20 | **min_%** : 10 | **max_%** : 30

---

### 5. Huile de jojoba
- **inci_name** : Simmondsia Chinensis Seed Oil
- **description** : Cire liquide imitant le sébum naturel. Régule le sébum, ne graisse pas.
- **good_for** : peau_grasse, peau_mixte, acne, peau_sensible, peau_normale
- **avoid_for** : []
- **allergens** : []
- **properties** : regulateur_sebum, hydratant, anti_acne, non_comedogene
- **scent_profile** : neutre
- **color_hex** : #F0D080
- **default_%** : 10 | **min_%** : 5 | **max_%** : 20

---

### 6. Huile d'argan
- **inci_name** : Argania Spinosa Kernel Oil
- **description** : "Or liquide" du Maroc. Riche en vitamine E, anti-âge et réparateur.
- **good_for** : peau_seche, rides, peau_normale, peau_mixte
- **avoid_for** : []
- **allergens** : []
- **properties** : anti_age, reparateur, antioxydant, nourrissant, illuminant
- **scent_profile** : neutre (légèrement noisette)
- **color_hex** : #E8A830
- **default_%** : 10 | **min_%** : 5 | **max_%** : 20

---

## Catégorie 2 — Beurres (~10–20% de la recette)

### 7. Beurre de karité
- **inci_name** : Butyrospermum Parkii Butter
- **description** : Beurre ultra-nourrissant, référence pour les peaux sèches et irritées.
- **good_for** : peau_seche, eczema, psoriasis, peau_sensible, rides
- **avoid_for** : peau_grasse (peut obstruer les pores)
- **allergens** : []
- **properties** : hydratant, cicatrisant, apaisant, anti_inflammatoire, protecteur
- **scent_profile** : neutre (légèrement noix)
- **color_hex** : #F5ECD0
- **default_%** : 15 | **min_%** : 5 | **max_%** : 25

---

### 8. Beurre de cacao
- **inci_name** : Theobroma Cacao Seed Butter
- **description** : Beurre durci et fondant au contact de la peau. Sent le chocolat.
- **good_for** : peau_seche, peau_normale, rides
- **avoid_for** : peau_grasse, acne (très occlusif)
- **allergens** : []
- **properties** : hydratant, nourrissant, durcissant, antioxydant
- **scent_profile** : fruité (cacao)
- **color_hex** : #8B5E3C
- **default_%** : 10 | **min_%** : 5 | **max_%** : 15

---

### 9. Beurre de mangue
- **inci_name** : Mangifera Indica Seed Butter
- **description** : Plus léger que le karité, idéal pour les peaux délicates. Ne graisse pas.
- **good_for** : peau_sensible, peau_normale, peau_mixte, psoriasis
- **avoid_for** : []
- **allergens** : [mangue — personnes allergiques]
- **properties** : adoucissant, hydratant, emollient, non_comedogene
- **scent_profile** : fruité (légèrement exotique)
- **color_hex** : #F0C060
- **default_%** : 10 | **min_%** : 5 | **max_%** : 15

---

## Catégorie 3 — Actifs (~5–15% de la recette)

### 10. Argile verte (illite)
- **inci_name** : Illite
- **description** : Argile purifiante et absorbante. Nettoie les pores en profondeur.
- **good_for** : peau_grasse, acne, peau_mixte
- **avoid_for** : peau_seche, eczema, peau_sensible (trop asséchante)
- **allergens** : []
- **properties** : purifiant, absorbant, detoxifiant, anti_acne
- **scent_profile** : neutre (minéral)
- **color_hex** : #8FAF6E
- **default_%** : 5 | **min_%** : 2 | **max_%** : 8

---

### 11. Argile blanche (kaolin)
- **inci_name** : Kaolin
- **description** : Argile douce, la plus tolérée. Nettoie sans agresser.
- **good_for** : peau_sensible, peau_seche, peau_normale, eczema
- **avoid_for** : []
- **allergens** : []
- **properties** : purifiant, doux, exfoliant_leger, matifiant
- **scent_profile** : neutre
- **color_hex** : #F5F0E8
- **default_%** : 5 | **min_%** : 2 | **max_%** : 10

---

### 12. Argile rose
- **inci_name** : Kaolin (+ iron oxides)
- **description** : Mix d'argile blanche et rouge. Équilibrante, convient à tous les types de peau.
- **good_for** : peau_mixte, peau_normale, peau_sensible, peau_seche
- **avoid_for** : []
- **allergens** : []
- **properties** : equilibrant, doux, purifiant, illuminant
- **scent_profile** : neutre
- **color_hex** : #E8B0A0
- **default_%** : 5 | **min_%** : 2 | **max_%** : 8

---

### 13. Avoine colloïdale
- **inci_name** : Avena Sativa Kernel Flour
- **description** : Farine d'avoine micronisée. Soulage les démangeaisons et l'inflammation.
- **good_for** : eczema, psoriasis, peau_sensible, peau_seche
- **avoid_for** : []
- **allergens** : [gluten — personnes cœliaques (contact cutané généralement toléré)]
- **properties** : apaisant, anti_prurit, anti_inflammatoire, calmant, emollient
- **scent_profile** : neutre (céréale)
- **color_hex** : #E8D8B0
- **default_%** : 5 | **min_%** : 2 | **max_%** : 8

---

### 14. Charbon actif végétal
- **inci_name** : Charcoal Powder
- **description** : Charbon de bois activé. Absorbe les impuretés et les toxines des pores.
- **good_for** : peau_grasse, acne, peau_mixte
- **avoid_for** : peau_seche, eczema, psoriasis
- **allergens** : []
- **properties** : detoxifiant, purifiant, absorbant, anti_acne
- **scent_profile** : neutre
- **color_hex** : #2A2A2A
- **default_%** : 3 | **min_%** : 1 | **max_%** : 5

---

### 15. Miel
- **inci_name** : Mel / Honey
- **description** : Actif antibactérien naturel, hygroscopique. Attire l'humidité sur la peau.
- **good_for** : peau_seche, peau_normale, acne, peau_sensible
- **avoid_for** : []
- **allergens** : [propolis, cire d'abeille — allergie aux produits de la ruche]
- **properties** : antibacterien, hydratant, cicatrisant, nourrissant, adoucissant
- **scent_profile** : fruité (doux miel)
- **color_hex** : #F0A830
- **default_%** : 3 | **min_%** : 1 | **max_%** : 5

---

### 16. Aloe vera
- **inci_name** : Aloe Barbadensis Leaf Juice Powder
- **description** : Gel d'aloe vera en poudre. Hydrate, apaise et régénère.
- **good_for** : peau_sensible, eczema, psoriasis, peau_seche, acne
- **avoid_for** : []
- **allergens** : []
- **properties** : hydratant, apaisant, regenerant, anti_inflammatoire, calmant
- **scent_profile** : neutre (végétal frais)
- **color_hex** : #B8D8A0
- **default_%** : 3 | **min_%** : 1 | **max_%** : 5

---

### 17. Calendula (souci)
- **inci_name** : Calendula Officinalis Flower Extract
- **description** : Extrait de fleur de souci. Cicatrisant et anti-inflammatoire puissant.
- **good_for** : eczema, psoriasis, peau_sensible, peau_seche
- **avoid_for** : []
- **allergens** : [asteraceae — allergie aux plantes de la famille des astéracées]
- **properties** : cicatrisant, anti_inflammatoire, apaisant, reparateur
- **scent_profile** : floral (léger)
- **color_hex** : #F0B840
- **default_%** : 3 | **min_%** : 1 | **max_%** : 5

---

## Catégorie 4 — Huiles essentielles (~1–3% de la recette)

### 18. HE Lavande vraie
- **inci_name** : Lavandula Angustifolia Oil
- **description** : L'huile essentielle universelle. Apaisante, cicatrisante, anti-infectieuse.
- **good_for** : peau_sensible, eczema, peau_normale, peau_seche, acne
- **avoid_for** : []
- **allergens** : [linalool, linalyl acetate — EU 26]
- **properties** : apaisant, cicatrisant, anti_infectieux, calmant, anti_acne
- **scent_profile** : floral
- **color_hex** : #9B8EC4
- **default_%** : 1.5 | **min_%** : 0.5 | **max_%** : 3

---

### 19. HE Tea Tree
- **inci_name** : Melaleuca Alternifolia Leaf Oil
- **description** : Antibactérienne et antifongique. Référence anti-acné.
- **good_for** : peau_grasse, acne, peau_mixte
- **avoid_for** : peau_sensible, eczema (peut irriter)
- **allergens** : [terpinen-4-ol — EU 26 en concentration élevée]
- **properties** : antibacterien, antifongique, purifiant, anti_acne
- **scent_profile** : frais (camphré)
- **color_hex** : #C8E8C0
- **default_%** : 1 | **min_%** : 0.5 | **max_%** : 2

---

### 20. HE Rose de Damas
- **inci_name** : Rosa Damascena Flower Oil
- **description** : Huile précieuse, anti-âge et régénérante. Odeur florale luxueuse.
- **good_for** : peau_seche, rides, peau_normale, peau_sensible
- **avoid_for** : []
- **allergens** : [geraniol, citronellol, eugenol — EU 26]
- **properties** : anti_age, regenerant, hydratant, illuminant, tonifiant
- **scent_profile** : floral
- **color_hex** : #F0A0B0
- **default_%** : 1 | **min_%** : 0.3 | **max_%** : 2

---

### 21. HE Menthe poivrée
- **inci_name** : Mentha Piperita Oil
- **description** : Fraîcheur intense, effet tonique et purifiant. Décongestionnante.
- **good_for** : peau_grasse, peau_mixte, peau_normale
- **avoid_for** : peau_sensible, eczema, psoriasis (effet irritant)
- **allergens** : [menthol — EU 26]
- **properties** : purifiant, tonique, rafraichissant, antibacterien
- **scent_profile** : frais
- **color_hex** : #A8D8B0
- **default_%** : 1 | **min_%** : 0.3 | **max_%** : 2

---

### 22. HE Ylang-ylang
- **inci_name** : Cananga Odorata Flower Oil
- **description** : Rééquilibre le sébum. Odeur florale exotique, relaxante.
- **good_for** : peau_grasse, peau_mixte, peau_normale
- **avoid_for** : peau_sensible (odeur puissante, peut être irritant)
- **allergens** : [benzyl benzoate, benzyl salicylate, farnesol — EU 26]
- **properties** : regulateur_sebum, relaxant, anti_stress
- **scent_profile** : floral
- **color_hex** : #F8E080
- **default_%** : 0.5 | **min_%** : 0.2 | **max_%** : 1

---

### 23. HE Cèdre de l'Atlas
- **inci_name** : Cedrus Atlantica Bark Oil
- **description** : Boisé chaud et profond. Purifiant, tonique et ancrant.
- **good_for** : peau_grasse, peau_mixte, peau_normale
- **avoid_for** : peau_sensible (peut irriter à haute dose)
- **allergens** : []
- **properties** : purifiant, tonique, regulateur_sebum, anti_stress
- **scent_profile** : boisé
- **color_hex** : #A0784A
- **default_%** : 1 | **min_%** : 0.3 | **max_%** : 2

---

### 24. HE Orange douce
- **inci_name** : Citrus Sinensis Peel Oil
- **description** : Agrume fruité et joyeux. Purifiant doux, anti-stress, bonne humeur.
- **good_for** : peau_normale, peau_grasse, peau_mixte
- **avoid_for** : peau_sensible (légèrement photo-sensibilisant — rinçage requis)
- **allergens** : [limonène — EU 26]
- **properties** : purifiant, anti_stress, tonique, illuminant
- **scent_profile** : fruité
- **color_hex** : #F0A040
- **default_%** : 1 | **min_%** : 0.5 | **max_%** : 2

---

## Catégorie 5 — Colorants naturels (~0.5–1% de la recette)

### 23. Spiruline
- **inci_name** : Arthrospira Platensis Powder
- **description** : Algue bleue-verte riche en protéines. Colore en vert, antioxydant.
- **good_for** : peau_normale, peau_grasse, peau_mixte
- **avoid_for** : []
- **allergens** : []
- **properties** : antioxydant, detoxifiant, illuminant
- **scent_profile** : neutre (marin léger)
- **color_hex** : #4A9B6A
- **default_%** : 0.5 | **min_%** : 0.2 | **max_%** : 1

---

### 24. Curcuma
- **inci_name** : Curcuma Longa Root Powder
- **description** : Épice dorée anti-inflammatoire. Donne une couleur jaune-orangée.
- **good_for** : peau_normale, acne, peau_grasse
- **avoid_for** : peau_sensible (peut teindre si utilisé en excès)
- **allergens** : []
- **properties** : anti_inflammatoire, antioxydant, illuminant, anti_acne
- **scent_profile** : épicé
- **color_hex** : #E8A020
- **default_%** : 0.5 | **min_%** : 0.2 | **max_%** : 1

---

### 25. Oxyde de fer rouge (naturel)
- **inci_name** : Iron Oxides (CI 77491)
- **description** : Pigment minéral naturel. Teinte de terracotta à rose poudré selon la dose.
- **good_for** : tous types de peau (inerte, non actif)
- **avoid_for** : []
- **allergens** : []
- **properties** : colorant
- **scent_profile** : neutre
- **color_hex** : #C05030
- **default_%** : 0.5 | **min_%** : 0.1 | **max_%** : 1

---

### 26. Poudre de betterave
- **inci_name** : Beta Vulgaris Root Powder
- **description** : Colorant naturel rosé-violet. Sensible à la chaleur (légère décoloration).
- **good_for** : tous types de peau
- **avoid_for** : []
- **allergens** : []
- **properties** : colorant, antioxydant
- **scent_profile** : neutre
- **color_hex** : #C060A0
- **default_%** : 0.5 | **min_%** : 0.2 | **max_%** : 1

---

## Règles de composition (scoring)

### Contraintes de somme
- Huiles de base + Beurres = **70–85%** du total
- Actifs = **5–15%** max
- Huiles essentielles = **max 3%** (sécurité dermato)
- Colorants = **max 1%**
- Total doit toujours = **100%**

### Mapping questionnaire → ingrédients recommandés

| Type de peau | Huiles prioritaires | Beurre prioritaire | Actif prioritaire |
|---|---|---|---|
| Sèche | Olive (30%), Amande douce (20%) | Karité (15%) | Aloe vera |
| Grasse | Jojoba (20%), Coco (30%) | — | Argile verte, Charbon |
| Mixte | Jojoba (15%), Olive (25%) | Mangue (10%) | Argile rose |
| Sensible | Olive (30%), Amande douce (20%) | Karité (15%) | Calendula, Avoine |
| Normale | Olive (25%), Coco (25%) | Cacao (10%) | Argile blanche |

| Problème | Ingrédients ajoutés | Ingrédients retirés |
|---|---|---|
| Eczéma | Avoine colloïdale, Calendula, Aloe vera | Charbon, Argile verte, HE Tea Tree, HE Menthe |
| Acné | Charbon actif, Argile verte, HE Tea Tree | Beurre de cacao, Karité (>10%) |
| Psoriasis | Avoine colloïdale, Calendula, Aloe vera | HE Menthe, Argile verte, Charbon |
| Rides | Argan, HE Rose, Beurre de karité | Argile verte, Charbon |
| Aucun | Recette équilibrée standard | — |

| Parfum | HE recommandée |
|---|---|
| Floral | HE Lavande ou HE Rose de Damas |
| Boisé | HE Cèdre de l'Atlas |
| Fruité | HE Orange douce |
| Frais | HE Menthe poivrée |
| Neutre | Aucune HE (ou HE Lavande à dose minimale) |
