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
        environ 40 secondes par photo, 15 minutes en tout ; CODE 0 si tout est écrit.
"""
import json, os, subprocess, sys, tempfile
from glob import glob
from PIL import Image

ESRGAN = os.path.expanduser(os.environ.get("ESRGAN", ""))
if not os.access(ESRGAN, os.X_OK):
    print("ECHEC : variable ESRGAN absente ou binaire introuvable (voir l'usage en tête du script)")
    sys.exit(2)
HAUTEUR_TEL, RAPPORT = 2412, 1.12
LARGEURS_TEL, LARGEURS_ORDI = (2700, 1200), (2880, 1600)

racine = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# nom servi : (tirage dans public/, centre du sujet en fraction de la largeur)
PHOTOS = {}
for f in sorted(glob(os.path.join(racine, "content", "zones", "*.json"))):
    slug = json.load(open(f))["slug"]
    PHOTOS[slug] = (f"zones/{slug}.jpg", 0.5)
for f in sorted(glob(os.path.join(racine, "content", "services", "*.json"))):
    d = json.load(open(f))
    PHOTOS[d["slug"]] = (d["image"].lstrip("/"), 0.5)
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


def ecrire(im, dossier, nom, largeur):
    sortie = im.resize((largeur, round(largeur * im.size[1] / im.size[0])), Image.LANCZOS)
    sortie.save(os.path.join(racine, "public", "bloc1", dossier, f"{nom}-{largeur}.webp"), "WEBP", quality=86, method=6)
    return sortie.size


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
