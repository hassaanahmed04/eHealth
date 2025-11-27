import os
from totalsegmentator.python_api import totalsegmentator
import nibabel as nib
import numpy as np
import trimesh
from skimage import measure

# -----------------------------
# Paths
# -----------------------------
input_path = "1013.nii.gz"    # your input file
output_dir = "segmentation_output"

os.makedirs(output_dir, exist_ok=True)

# -----------------------------
# Run segmentation (using pretrained TotalSegmentator model)
# -----------------------------
print("Running segmentation... (this may take 1–2 minutes)")

totalsegmentator(
    input=input_path,    # <-- changed
    output=output_dir,   # <-- changed
    task="brain",
      # use "total" for whole body or "brain" for only brain
    fast=True            # fast mode
)

print("Segmentation complete! Masks saved in:", output_dir)

# -----------------------------
# Convert one mask to 3D mesh (for AR visualization)
# -----------------------------
mask_path = os.path.join(output_dir, "brain.nii.gz")

if os.path.exists(mask_path):
    mask_img = nib.load(mask_path)
    mask_data = mask_img.get_fdata()

    # Create a 3D mesh from binary mask
    verts, faces, normals, values = measure.marching_cubes(mask_data, level=0.5)
    mesh = trimesh.Trimesh(vertices=verts, faces=faces, vertex_normals=normals)

    # Export mesh for AR (GLB, OBJ, or STL)
    mesh.export(os.path.join(output_dir, "brain_mesh.obj"))
    print("3D mesh saved at:", os.path.join(output_dir, "brain_mesh.obj"))
else:
    print("No brain mask found in output directory.")
