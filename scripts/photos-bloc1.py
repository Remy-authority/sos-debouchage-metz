#!/usr/bin/env python3
"""Photos du bloc 1 des pages zones, prestations et Tarifs, nettes en plein cadre (02/12/2026,
kickoff « bloc 1 de l'accueil partout », 30/11/2026). Modèle : forage-puits-auvergne.fr.

Chaque page garde SA photo (aucune photo neuve, rien de payé) ; /tarifs prend la photo du siphon
démonté au-dessus du seau (public/zones/zone-siphon.jpg, utilisée nulle part ailleurs) au lieu du
salon. Les tirages (1 184 x 864 à 1 400 x 1 045) sont trop petits en plein écran : on les agrandit
en local (Real-ESRGAN x4, gratuit), UNE passe par photo, puis :
  - TÉLÉPHONE : bande au rapport 1,12 centrée sur le sujet, 2 412 px de haut (~2 700 px de large)
    et une version légère de 1 200 px de large (premier affichage, la nette arrive après le
    chargement) : public/bloc1/tel/<nom>-2700.webp et <nom>-1200.webp ;
  - ORDINATEUR : la photo entière, 2 880 px et 1 600 px de large :
    public/bloc1/ordi/<nom>-2880.webp et <nom>-1600.webp.

Usage : ESRGAN=~/outils/realesrgan/realesrgan-ncnn-vulkan python3 scripts/photos-bloc1.py [noms…]
        python3 scripts/photos-bloc1.py --legeres (versions légères seules, sans agrandissement)
        python3 scripts/photos-bloc1.py --plafond (grandes versions ramenées sous 400 Ko, sans agrandissement)
        environ 40 secondes par photo, 15 minutes en tout ; CODE 0 si tout est écrit.
"""
import json, os, subprocess, sys, tempfile
from glob import glob
from PIL import Image, ImageFilter

ESRGAN = os.path.expanduser(os.environ.get("ESRGAN", ""))
if sys.argv[1:] not in (["--legeres"], ["--plafond"]) and not os.access(ESRGAN, os.X_OK):
    print("ECHEC : variable ESRGAN absente ou binaire introuvable (voir l'usage en tête du script)")
    sys.exit(2)
HAUTEUR_TEL, RAPPORT = 2412, 1.12
LARGEURS_TEL, LARGEURS_ORDI = (2700, 1200), (2880, 1600)

racine = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# nom servi : (tirage dans public/, centre du sujet en fraction de la largeur)
PHOTOS = {}
# 02/12 : sujet décalé à droite (plombier et machine), la bande du téléphone le suit
CENTRES = {"debouchage-colonne-immeuble-copropriete-v2": 0.58}
for f in sorted(glob(os.path.join(racine, "content", "zones", "*.json"))):
    slug = json.load(open(f))["slug"]
    PHOTOS[slug] = (f"zones/{slug}.jpg", 0.5)
for f in sorted(glob(os.path.join(racine, "content", "services", "*.json"))):
    d = json.load(open(f))
    # nom servi = nom du tirage (lib/bloc1.ts) : une photo refaite (-v2) change de nom, le cache ne sert pas l'ancienne
    nom = os.path.splitext(os.path.basename(d["image"]))[0]
    PHOTOS[nom] = (d["image"].lstrip("/"), CENTRES.get(nom, 0.5))
PHOTOS["tarifs"] = ("zones/zone-siphon.jpg", 0.55)

choix = sys.argv[1:] or list(PHOTOS)
for d in ("tel", "ordi"):
    os.makedirs(os.path.join(racine, "public", "bloc1", d), exist_ok=True)


def agrandir(im):
    with tempfile.TemporaryDirectory() as tmp:
        entree, x4 = os.path.join(tmp, "in.png"), os.path.join(tmp, "x4.png")
        im.save(entree)
        subprocess.run([ESRGAN, "-i", entree, "-o", x4, "-n", "realesrgan-x4plus",
                        "-m", os.path.join(os.path.dirname(ESRGAN), "models")], check=True, capture_output=True)
        return Image.open(x4).convert("RGB")


LEGER_MAX = 60_000  # octets : la version légère du téléphone est le premier affichage (vitesse mobile)
# 02/12 : à 86 de qualité, la légère pesait jusqu'à 411 Ko (regard) et coûtait 11 points de vitesse
# mobile (Lighthouse, aperçu contre production). Elle ne reste à l'écran que le temps du chargement :
# qualité baissée par paliers, puis un léger flou (grain de la photo) si elle dépasse encore 60 Ko.
# Reprise sans tout refaire : python3 scripts/photos-bloc1.py --legeres (recalcule depuis les 2700).


def legere(sortie, chemin):
    for image in (sortie, sortie.filter(ImageFilter.GaussianBlur(1))):
        for q in (80, 70, 60, 50, 40):
            image.save(chemin, "WEBP", quality=q, method=6)
            if os.path.getsize(chemin) <= LEGER_MAX:
                return


PLAFOND = 400_000  # octets, pour toutes les autres versions
# 02/12 (relecture à froid) : à 86 de qualité sans plafond, la photo du regard pesait 1,97 Mo au
# téléphone et 1,86 Mo sur ordinateur (herbe très fine). Qualité baissée par paliers, puis un flou
# léger (0,5 puis 0,8 px sur 2 880, soit 0,4 px à l'écran : invisible, vérifié à l'œil le 02/12).


def plafonner(sortie, chemin):
    for flou, qualites in ((0, (86, 80, 75, 70, 65, 60)), (0.5, (60, 50)), (0.8, (60, 50, 45, 40))):
        image = sortie.filter(ImageFilter.GaussianBlur(flou)) if flou else sortie
        for q in qualites:
            image.save(chemin, "WEBP", quality=q, method=6)
            if os.path.getsize(chemin) <= PLAFOND:
                return


def ecrire(im, dossier, nom, largeur):
    sortie = im.resize((largeur, round(largeur * im.size[1] / im.size[0])), Image.LANCZOS)
    chemin = os.path.join(racine, "public", "bloc1", dossier, f"{nom}-{largeur}.webp")
    if dossier == "tel" and largeur == min(LARGEURS_TEL):
        legere(sortie, chemin)
    else:
        plafonner(sortie, chemin)
    return sortie.size


if choix == ["--legeres"]:
    for nom in PHOTOS:
        nette = Image.open(os.path.join(racine, "public", "bloc1", "tel", f"{nom}-{max(LARGEURS_TEL)}.webp")).convert("RGB")
        ecrire(nette, "tel", nom, min(LARGEURS_TEL))
        print(f"{nom:42} {os.path.getsize(os.path.join(racine, 'public', 'bloc1', 'tel', f'{nom}-{min(LARGEURS_TEL)}.webp')) // 1000} Ko")
    print(f"OK : {len(PHOTOS)} versions légères réécrites")
    sys.exit(0)


if choix == ["--plafond"]:
    for chemin in sorted(glob(os.path.join(racine, "public", "bloc1", "*", "*.webp"))):
        if chemin.endswith(f"-{min(LARGEURS_TEL)}.webp") and "/tel/" in chemin or os.path.getsize(chemin) <= PLAFOND:
            continue
        avant = os.path.getsize(chemin)
        plafonner(Image.open(chemin).convert("RGB"), chemin)
        print(f"{os.path.relpath(chemin, racine):70} {avant // 1000} -> {os.path.getsize(chemin) // 1000} Ko")
    trop = [c for c in glob(os.path.join(racine, "public", "bloc1", "*", "*.webp")) if os.path.getsize(c) > PLAFOND]
    print(f"ECHEC : {len(trop)} photo(s) au-dessus du plafond" if trop else "OK : grandes versions sous le plafond")
    sys.exit(1 if trop else 0)


faits = 0
for nom in choix:
    tirage, centre = PHOTOS[nom]
    im = Image.open(os.path.join(racine, "public", tirage)).convert("RGB")
    l, h = im.size
    grand = agrandir(im)
    k = grand.size[0] / l
    bande = min(l, round(h * RAPPORT))
    x0 = min(max(round(centre * l - bande / 2), 0), l - bande)
    tel = grand.crop((round(x0 * k), 0, round((x0 + bande) * k), grand.size[1]))
    tailles = [ecrire(tel, "tel", nom, w) for w in LARGEURS_TEL] + [ecrire(grand, "ordi", nom, w) for w in LARGEURS_ORDI]
    faits += 1
    print(f"{nom:42} {l}x{h} : " + ", ".join(f"{a}x{b}" for a, b in tailles), flush=True)
print(f"OK : {faits} photos écrites dans public/bloc1/")
