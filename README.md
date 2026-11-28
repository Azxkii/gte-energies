# Site GTE Énergies — version statique

Site en HTML/CSS/JS pur, sans WordPress ni framework. Polices hébergées localement
(aucun appel à Google). Prévu pour **GitHub Pages** + formulaire via **FormSubmit** :
hébergement et formulaire gratuits, seul le nom de domaine IONOS reste payant.

## Structure

```
index.html            Accueil : hero, bloc 360°, 4 domaines, secteurs, engagements,
                      avant/après, carte d'intervention, accès simulateur
entreprise.html       Vision (méthode en 5 étapes), savoir-faire, valeurs
expertises.html       4 domaines (CFO/CFA, réseaux & fibre, SSI, infrastructures) + FAQ dépliante
contact.html          Simulateur de pré-demande + formulaire de devis (FormSubmit)
merci.html            Page affichée après l'envoi du formulaire (non indexée)
mentions-legales.html / confidentialite.html / 404.html
CNAME                 Domaine personnalisé pour GitHub Pages (www.gte-energies.com)
.nojekyll             Indique à GitHub de publier les fichiers tels quels
.gitignore            Exclut le dossier _sources/ du dépôt
sitemap.xml, robots.txt, llms.txt   Référencement Google + moteurs IA
assets/               CSS, JS, images, polices
_sources/             Hors ligne : réalisations (à réintégrer plus tard), ancien contact.php
```

## 1. Mettre le site sur GitHub Pages

1. Créer un compte sur github.com puis un dépôt **public** (ex. `gte-energies`).
2. Envoyer le contenu du dossier (sauf `_sources/`) :
   - simple : sur la page du dépôt, *Add file → Upload files*, glisser tous les fichiers
     et dossiers, puis *Commit changes* ;
   - ou en ligne de commande depuis le dossier :
     ```
     git init
     git add .
     git commit -m "Site GTE Énergies"
     git branch -M main
     git remote add origin https://github.com/PSEUDO/gte-energies.git
     git push -u origin main
     ```
     Attention : `.nojekyll`, `.gitignore` et `CNAME` sont des fichiers « cachés » sous Windows,
     vérifier qu'ils sont bien envoyés.
3. Dans le dépôt : *Settings → Pages* → *Source : Deploy from a branch* → branche `main`, dossier `/ (root)`.
4. Toujours dans *Settings → Pages*, *Custom domain* : `www.gte-energies.com` (déjà indiqué
   par le fichier `CNAME`).

## 2. Brancher le domaine IONOS sur GitHub

Dans l'espace client IONOS → *Domaines & SSL* → `gte-energies.com` :

1. Si le domaine est relié au site MyWebsite, choisir *Modifier l'utilisation du domaine* et
   passer en **configuration DNS personnalisée**.
2. Dans *DNS*, remplacer les enregistrements A/AAAA du domaine principal (`@`) par :
   ```
   A     @     185.199.108.153
   A     @     185.199.109.153
   A     @     185.199.110.153
   A     @     185.199.111.153
   CNAME www   PSEUDO.github.io
   ```
3. **Ne pas toucher aux enregistrements MX, SPF (TXT) ni autodiscover** : ce sont eux qui font
   fonctionner l'adresse e-mail `t.alfocea@gte-energies.com`.
4. Attendre la propagation (quelques minutes à 24 h), puis dans GitHub *Settings → Pages*,
   cocher **Enforce HTTPS** dès que la case est disponible.

## 3. Activer le formulaire (FormSubmit)

1. Une fois le site en ligne, envoyer **soi-même** une demande de test depuis la page Contact.
2. FormSubmit envoie un e-mail « Confirm your email » à `t.alfocea@gte-energies.com` :
   cliquer sur le lien d'activation. (Les fichiers joints de ce tout premier envoi sont perdus,
   c'est normal.)
3. Recommandé : l'e-mail d'activation fournit une **adresse aléatoire** (ex. `a1b2c3d4…`).
   Dans `contact.html`, remplacer
   `action="https://formsubmit.co/t.alfocea@gte-energies.com"` par
   `action="https://formsubmit.co/a1b2c3d4…"` pour que l'adresse e-mail n'apparaisse plus
   dans le code du site (moins de spam).
4. Refaire un test avec une pièce jointe et vérifier la réception (et le dossier spam).

Limites de FormSubmit : 10 Mo de pièces jointes **au total** par demande (contrôlé par le site),
fichiers non conservés par FormSubmit (ils arrivent uniquement par e-mail).

## 4. Seulement ensuite : le contrat IONOS

Quand le site, les e-mails et le formulaire fonctionnent, le pack MyWebsite peut être résilié,
**en conservant le nom de domaine** (et l'offre e-mail si les boîtes y sont rattachées).

## À compléter avant la mise en ligne

1. **Mentions légales** : forme juridique, capital, SIRET/RCS, TVA, directeur de la publication.
2. **Certifications** : si l'entreprise en a (Qualifelec, ISO, MASE…), les ajouter dans
   « Nos engagements » sur l'accueil.
3. **Avant / après** : remplacer `assets/img/avant*.webp` et `assets/img/apres*.webp`
   par de vraies photos (mêmes noms, format 16:10, 1600 et 800 px de large).
4. **Textes des expertises** : sous-prestations à valider par le dirigeant.

## Modifier le site plus tard

Modifier les fichiers, puis les renvoyer sur GitHub (upload ou `git add . && git commit -m "…" && git push`) :
le site se met à jour en une à deux minutes. Le menu et le pied de page sont répétés dans
chaque page HTML : une modification doit être faite dans toutes les pages.
