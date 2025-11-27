import os
import numpy as np
import nibabel as nib
from skimage import measure
import trimesh
import random

# ================= Configuration =================
segmented_folder = "liver_output"  # Folder with segmented NIfTI files
original_nii_path = "T2.nii"  # <-- You provide the path here
output_folder = "output_meshes"
os.makedirs(output_folder, exist_ok=True)

# Opacity for the original NIfTI mesh
nii_opacity = 0.3  # 30%

# ================= Helper Functions =================
def random_color():
    """Return a random RGBA color."""
    return [random.random(), random.random(), random.random(), 1.0]

def nifti_to_mesh(nifti_path, level=0.5):
    """Convert a NIfTI file to a trimesh mesh using marching cubes."""
    print(f"Processing {nifti_path} ...")
    img = nib.load(nifti_path)
    data = img.get_fdata()
    zooms = img.header.get_zooms()

    # Normalize volume
    data = (data - np.min(data)) / (np.max(data) - np.min(data) + 1e-8)

    # Marching cubes surface extraction
    verts, faces, normals, _ = measure.marching_cubes(data, level=level, spacing=zooms)
    mesh = trimesh.Trimesh(vertices=verts, faces=faces, vertex_normals=normals, process=False)
    return mesh

# ================= Main Pipeline =================
segmented_files = [f for f in os.listdir(segmented_folder) if f.endswith('.nii') or f.endswith('.nii.gz')]
if not segmented_files:
    raise ValueError(f"No segmented NIfTI files found in {segmented_folder}")

scene_segmented = trimesh.Scene()
scene_with_nii = trimesh.Scene()

# Convert and add segmented meshes
for i, seg_file in enumerate(segmented_files, start=1):
    seg_path = os.path.join(segmented_folder, seg_file)
    mesh_name = f"Layer {i}"  # Give custom layer names

    seg_mesh = nifti_to_mesh(seg_path)
    seg_mesh.visual.vertex_colors = random_color()
    seg_mesh.name = mesh_name  # Assign name to mesh

    # Save individual segmented mesh
    seg_glb_path = os.path.join(output_folder, f"{mesh_name}.glb")
    seg_mesh.export(seg_glb_path)
    print(f"✅ Saved segmented mesh: {seg_glb_path}")

    scene_segmented.add_geometry(seg_mesh,node_name=mesh_name)
    scene_with_nii.add_geometry(seg_mesh)

# Convert original NIfTI to mesh (semi-transparent)
if os.path.exists(original_nii_path):
    orig_mesh = nifti_to_mesh(original_nii_path)
    orig_mesh.visual.vertex_colors = [0.8, 0.8, 0.8, nii_opacity]  # light gray, 30% opacity
    orig_mesh.name = "original_nii"
    scene_with_nii.add_geometry(orig_mesh)
    print(f"✅ Added original NIfTI mesh: {original_nii_path}")
else:
    print(f"⚠️ Original NIfTI not found at {original_nii_path}. Skipping.")

# ================= Export GLBs =================
output_segmented = os.path.join(output_folder, 'merged_brain_layers.glb')
scene_segmented.export(output_segmented)
print(f"\n🎉 Segmented meshes merged and saved to: {output_segmented}")

output_with_nii = os.path.join(output_folder, 'merged_with_nii.glb')
scene_with_nii.export(output_with_nii)
print(f"🎉 Segmented meshes + original NIfTI (30% opacity) saved to: {output_with_nii}")
