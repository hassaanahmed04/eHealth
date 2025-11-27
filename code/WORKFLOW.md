# Complete User Workflow Guide

## 🎯 Quick Start (5 Minutes)

### For First-Time Users

1. **Open the app** → Click "Try Demo" on homepage
2. **Select a model** → Choose "Human Brain"
3. **View in 3D** → Click the "3D" button
4. **Explore controls** → Try rotation, zoom, annotations
5. **Launch AR** → Click "View in AR" (mobile device recommended)
6. **Place model** → Point camera at floor, tap to place
7. **Interact** → Use side controls to rotate, scale, change colors

**Congratulations!** You've experienced the full workflow.

---

## 📱 Detailed AR Workflow

### Step 1: Preparation
- **Device**: Use a smartphone or tablet
- **Browser**: Chrome (Android) or Safari (iOS)
- **Environment**: Find a well-lit room with flat surfaces
- **Permissions**: Allow camera access when prompted

### Step 2: Model Selection
- Navigate to `/demo` page
- Browse 4 anatomical models
- Read descriptions to understand each model
- Click "AR" button on your chosen model

### Step 3: AR Initialization
- Wait for "Loading AR Experience" (5-10 seconds)
- App checks device compatibility
- If unsupported, you'll see requirements list
- If supported, you'll see "AR Mode Ready"

### Step 4: Entering AR
- Tap the blue "Start AR" button at bottom
- Grant camera permissions if prompted
- Your camera view will appear
- Look for the blue circular reticle

### Step 5: Surface Detection
- **Move your device slowly** around the room
- Point camera at flat surfaces (floor, table, desk)
- The reticle appears when surface is detected
- Reticle pulses to indicate good placement spot

### Step 6: Model Placement
- Position reticle where you want the model
- **Tap the screen** to place the model
- Model appears at reticle location
- "Model Placed" indicator shows in top-left

### Step 7: Interaction
**Right-side control panel appears with:**

#### Basic Controls
- **Auto Rotate** (🔄): Toggle automatic spinning
- **X-Ray Mode** (👁️): See-through transparency
- **Scale Up** (⬆️): Make model larger
- **Scale Down** (⬇️): Make model smaller

#### Advanced Controls
- **Grid** (⊞): Show spatial reference grid
- **Lighting** (☀️): Adjust scene brightness
- **Slice Mode** (✂️): Enable cross-sectional cutting
- **Color** (🎨): Cycle through color themes
- **Screenshot** (📷): Capture current view
- **Reset** (↻): Return to defaults

#### Slice Mode (Special Feature)
1. Tap "Slice Mode" button
2. Left-side controls appear
3. Use ▲/▼ to move cutting plane
4. View internal structures
5. Tap again to disable

### Step 8: Advanced Interaction
- **Walk around** the model to view from all angles
- **Get closer** to see fine details
- **Step back** for full view
- **Adjust lighting** for better visibility
- **Try different colors** to highlight features

### Step 9: Capture & Share
- Position model for best view
- Tap screenshot button
- Image saves to device
- Share with colleagues or students

### Step 10: Exit AR
- Tap back arrow (top-left)
- Returns to previous page
- Model data preserved for re-entry

---

## 🖥️ 3D Viewer Workflow

### Basic Viewing
1. **Rotate**: Click and drag
2. **Zoom**: Scroll wheel
3. **Pan**: Right-click and drag

### Adding Annotations
1. Click "Add Annotation" in sidebar
2. Enter annotation text
3. Click on 3D model to place
4. Annotation appears with label
5. Click annotation to edit/delete

### Taking Measurements
1. Click "Add Measurement" in sidebar
2. Click first point on model
3. Click second point on model
4. Distance displays automatically
5. Measurements saved in sidebar

### Layer Management
1. View layers in sidebar
2. Toggle visibility with eye icon
3. Adjust opacity with slider
4. Change color with color picker
5. Multiple layers can be active

### Exporting
1. Click "Screenshot" for image
2. Click "Export" for 3D file
3. Click "Share" for link
4. Choose format and quality

---

## 🏥 Real Medical Data Workflow

### Step 1: Data Preparation
- Ensure scan is in NIfTI or DICOM format
- Check file size (max 500MB)
- Verify scan quality and completeness

### Step 2: Upload
- Navigate to `/viewer`
- Drag & drop file or click "Select Files"
- Wait for upload completion
- File appears in "Uploaded Files" list

### Step 3: Configuration
**Segmentation Method:**
- **Threshold**: Fast, good for high-contrast structures
- **Region Growing**: Accurate, better for complex anatomy
- **Deep Learning**: Advanced, best quality (slower)

**Target Structure:**
- Brain, Skull, Tumor, or Custom
- Affects segmentation parameters

**Mesh Quality:**
- Low: Fast processing, lower detail
- Medium: Balanced (recommended)
- High: Slow processing, maximum detail

### Step 4: Processing
- Click "Process & View in 3D"
- Backend performs:
  1. File parsing and validation
  2. Data normalization
  3. Segmentation algorithm
  4. Mesh generation
  5. Optimization
- Progress indicator shows status
- Processing time: 30 seconds to 5 minutes

### Step 5: Review & Analyze
- Model loads in 3D viewer
- Check mesh quality
- Verify anatomical accuracy
- Add annotations for findings
- Take measurements if needed

### Step 6: AR Visualization
- Click "View in AR"
- Follow AR workflow above
- Use for:
  - Patient education
  - Surgical planning
  - Medical training
  - Research presentations

---

## 🎓 Educational Use Cases

### Medical Students
- Study 3D anatomy without cadavers
- Rotate and examine from all angles
- Add study notes as annotations
- Practice identifying structures

### Surgeons
- Pre-operative planning
- Visualize patient-specific anatomy
- Measure distances and angles
- Share with surgical team

### Patients
- Understand their condition
- See treatment areas
- Ask informed questions
- Reduce anxiety through visualization

### Researchers
- Analyze anatomical variations
- Compare multiple specimens
- Document findings
- Present results interactively

---

## 🔧 Troubleshooting

### AR Not Working
**Problem**: "AR Not Available" message
**Solutions**:
- Use mobile device (not desktop)
- Update browser to latest version
- Enable camera permissions
- Try different browser (Chrome/Safari)
- Check device AR compatibility

### Model Not Placing
**Problem**: Can't place model in AR
**Solutions**:
- Improve lighting in room
- Point at flatter surface
- Move device more slowly
- Clean camera lens
- Restart AR session

### Performance Issues
**Problem**: Laggy or slow rendering
**Solutions**:
- Close other apps
- Reduce model quality
- Disable auto-rotate
- Turn off grid and effects
- Use newer device

### Upload Failing
**Problem**: File won't upload
**Solutions**:
- Check file format (NIfTI/DICOM)
- Verify file size (<500MB)
- Check internet connection
- Try different browser
- Compress file if too large

---

## 💡 Pro Tips

### For Best AR Experience
- Use in well-lit environment
- Start with smaller models
- Place on textured surfaces (not plain white)
- Keep device steady during placement
- Experiment with different angles

### For Best 3D Viewing
- Use mouse for precise control
- Enable fullscreen for immersion
- Add annotations while exploring
- Save screenshots for reference
- Try different layer combinations

### For Medical Data
- Start with medium quality
- Use threshold for quick preview
- Switch to deep learning for final
- Always verify anatomical accuracy
- Document processing parameters

---

## 📈 Feature Comparison

| Feature | Demo Mode | Real Data Mode |
|---------|-----------|----------------|
| 3D Viewing | ✅ | ✅ |
| AR Visualization | ✅ | ✅ |
| Annotations | ✅ | ✅ |
| Measurements | ✅ | ✅ |
| Layer Control | ✅ | ✅ |
| File Upload | ❌ | ✅ |
| Segmentation | ❌ | ✅ |
| Custom Processing | ❌ | ✅ |
| Data Export | ✅ | ✅ |

---

**Ready to start?** Head to the [demo page](/demo) and begin exploring!
