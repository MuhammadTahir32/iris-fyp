# Measures the face in every original team photo and writes "Assets/team photos/faces.json",
# which scripts/optimize-team.mjs uses to crop all photos to the same framing (same eye line, same head size).
#
# Only needed when a photo is added or replaced. Python 3.12 + MediaPipe 0.10.21 (the last line that still bundles
# the face mesh model; newer releases need a separate model download):
#   python -m venv .venv-faces
#   .venv-faces/Scripts/python -m pip install mediapipe==0.10.21      (macOS/Linux: .venv-faces/bin/python)
#   .venv-faces/Scripts/python scripts/measure-faces.py
#   npm run images:team
#
# Per photo it stores, in original-image pixels (after EXIF rotation):
#   eye    midpoint between the two iris centres: the crop puts it at the same height in every photo
#   cx     horizontal centre of the face outline: the crop centres on it (it stays centred when the head is turned)
#   face   face size: geometric mean of the forehead-to-chin height and 1.75 x the outer-eye-corner distance,
#          both measured on the 3D mesh, so turning or tilting the head doesn't change it
#   scale  optical correction, kept from the previous file (1 = none); edit by hand if a head still looks off
#   edge   optional, kept from the previous file: "mirror" to reflect a busy edge when the crop runs past it
#   framing  optional, kept from the previous file: "original" keeps sharp's automatic crop for that photo
import json
import math
import os

import numpy as np
from PIL import Image, ImageOps
import mediapipe as mp

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "Assets", "team photos")
OUT = os.path.join(SRC, "faces.json")
OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176,
        149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]

old = json.load(open(OUT)) if os.path.exists(OUT) else {}
mesh = mp.solutions.face_mesh.FaceMesh(static_image_mode=True, refine_landmarks=True, max_num_faces=1,
                                       min_detection_confidence=0.2)
faces = {}
for f in sorted(os.listdir(SRC)):
    if not f.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
        continue
    im = ImageOps.exif_transpose(Image.open(os.path.join(SRC, f))).convert("RGB")
    w, h = im.size
    found = mesh.process(np.array(im)).multi_face_landmarks
    if not found:
        raise SystemExit(f"No face found in {f}: measure it by hand and add it to faces.json")
    lm = found[0].landmark
    p3 = lambda i: np.array([lm[i].x * w, lm[i].y * h, lm[i].z * w])
    eye = (p3(468) + p3(473)) / 2
    xs = [lm[i].x * w for i in OVAL]
    height = np.linalg.norm(p3(10) - p3(152))
    corners = np.linalg.norm(p3(33) - p3(263))
    name = os.path.splitext(f)[0]
    faces[name] = {
        "eye": [round(float(eye[0])), round(float(eye[1]))],
        "cx": round((min(xs) + max(xs)) / 2),
        "face": round(math.sqrt(height * corners * 1.75)),
        "scale": old.get(name, {}).get("scale", 1),
    }
    for key in ("edge", "framing"):
        if key in old.get(name, {}):
            faces[name][key] = old[name][key]
    print(name, faces[name])

with open(OUT, "w") as fh:
    json.dump(faces, fh, indent=2)
    fh.write("\n")
print("wrote", OUT)
