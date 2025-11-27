from flask import Flask, render_template
import SimpleITK as sitk
import numpy as np
import trimesh
from skimage import measure
import os

app = Flask(__name__)

@app.route('/')
def index():
    # Only generate if files don't exist (optional optimization)
    model_dir = os.path.join(app.static_folder, "models")
    os.makedirs(model_dir, exist_ok=True)

    seg = sitk.ReadImage("brain_seg_3class.nii.gz")
    seg_np = sitk.GetArrayFromImage(seg)

    labels = {1: "csf", 2: "gray_matter", 3: "white_matter"}

    for label, name in labels.items():
        out_path = os.path.join(model_dir, f"{name}.obj")
        if not os.path.exists(out_path):
            verts, faces, _, _ = measure.marching_cubes(seg_np == label, level=0)
            mesh = trimesh.Trimesh(vertices=verts, faces=faces)
            mesh.export(out_path)
            print(f"✅ Exported {out_path}")
    return render_template('index.html')

if __name__ == '__main__':
    app.run(debug=True)
