# MedAR Viewer - Medical Imaging AR Visualization Platform

A comprehensive web-based platform for visualizing medical imaging data (MRI/CT scans) in 3D and Augmented Reality. Built with Next.js, Three.js, and WebXR.

## 🚀 Complete Workflow

### Option 1: Demo Mode (Recommended for Testing)

**Perfect for exploring all features without uploading real medical data.**

1. **Visit the Demo Page**
   - Navigate to `/demo` from the homepage
   - Click "Try Demo" button on the landing page

2. **Select a Pre-loaded Model**
   - Choose from 4 anatomical models:
     - Human Brain (with cortical folds)
     - Human Heart (anatomical chambers)
     - Human Skull (complete cranial structure)
     - Spinal Column (vertebral segments)

3. **View in 3D**
   - Click "3D" button on any model card
   - Explore with interactive controls:
     - Mouse drag to rotate
     - Scroll to zoom
     - Right-click drag to pan
   - Use sidebar tools for annotations and measurements

4. **Experience in AR**
   - Click "AR" button on any model card
   - On mobile device: Grant camera permissions
   - Point camera at flat surface
   - Tap to place model in your environment
   - Use on-screen controls to interact

### Option 2: Upload Real Medical Data

**For processing actual MRI/CT scans.**

1. **Upload Medical Scan**
   - Navigate to `/viewer`
   - Drag & drop or select files
   - Supported formats: NIfTI (.nii, .nii.gz), DICOM (.dcm)
   - Maximum file size: 500MB

2. **Configure Processing**
   - Select segmentation method:
     - Threshold-based (fast)
     - Region Growing (accurate)
     - Deep Learning U-Net (advanced)
   - Choose target structure (brain, skull, tumor, custom)
   - Set mesh quality (low/medium/high)

3. **Process & Generate 3D Mesh**
   - Click "Process & View in 3D"
   - Backend pipeline:
     - Loads NIfTI/DICOM data
     - Applies segmentation algorithm
     - Generates 3D mesh using Marching Cubes
     - Optimizes for visualization

4. **View & Analyze**
   - Explore in 3D viewer
   - Add annotations to specific regions
   - Measure distances between points
   - Control layer visibility and opacity
   - Export or share results

5. **Launch AR Experience**
   - Click "View in AR" from 3D viewer
   - Follow AR placement instructions
   - Interact with model in real environment

## 🎮 Interactive Features

### 3D Viewer Features
- **Rotation Controls**: Auto-rotate toggle, manual rotation
- **Zoom & Pan**: Mouse wheel zoom, right-click pan
- **Wireframe Mode**: Toggle mesh wireframe view
- **Annotations**: Add text notes to specific 3D points
- **Measurements**: Calculate distances between points
- **Layer Control**: Toggle visibility, adjust opacity, change colors
- **Screenshots**: Capture current view
- **Fullscreen Mode**: Immersive viewing experience

### AR Viewer Features
- **Auto Rotation**: Automatic model spinning (toggle on/off)
- **X-Ray Mode**: See-through transparency effect
- **Scale Control**: Resize model from 0.2x to 3x
- **Grid Helper**: Spatial reference grid on ground plane
- **Lighting Control**: Adjust scene brightness (0.2x to 2x)
- **Slice Mode**: Cross-sectional cutting plane
  - Adjust slice position with up/down controls
  - View internal structures
- **Color Themes**: Cycle through 6 color schemes
- **Wireframe Toggle**: View mesh structure
- **Screenshot**: Capture AR moments
- **Reset All**: Return to default settings

### Gesture Controls (AR)
- **Tap**: Place model on detected surface
- **Pinch**: Scale model (coming soon)
- **Two-finger rotate**: Rotate model (coming soon)
- **Drag**: Move model position (coming soon)

## 📱 AR Requirements

### Device Requirements
- **Android**: ARCore-compatible device
- **iOS**: ARKit-compatible device (iPhone 6S or newer)

### Browser Requirements
- **Android**: Chrome 79+ or Edge 79+
- **iOS**: Safari 13+ (iOS 13+)

### Environment Requirements
- Well-lit space
- Flat surfaces for model placement
- Camera permissions enabled
- Stable internet connection

### Checking AR Support
The app automatically detects AR capability and displays:
- ✅ "AR Mode Ready" if supported
- ❌ "AR Not Available" with requirements list if not supported

## 🏗️ Technical Architecture

### Frontend Stack
- **Framework**: Next.js 16 (App Router)
- **3D Rendering**: Three.js + React Three Fiber
- **AR**: WebXR API + ARButton
- **UI**: shadcn/ui + Tailwind CSS v4
- **State**: React hooks + sessionStorage

### Backend Processing
- **Medical Imaging**: NIfTI.js for file parsing
- **Segmentation**: 
  - Threshold-based segmentation
  - Region-growing algorithm
  - U-Net deep learning (placeholder)
- **Mesh Generation**: Marching Cubes algorithm
- **API Routes**: Next.js Route Handlers

### File Structure
\`\`\`
app/
├── page.tsx                 # Landing page
├── demo/page.tsx           # Demo model gallery
├── viewer/
│   ├── page.tsx            # Upload & management
│   ├── 3d/page.tsx         # 3D viewer
│   └── ar/page.tsx         # AR viewer
components/
├── ar-viewer.tsx           # AR component with WebXR
├── model-viewer.tsx        # 3D viewer component
├── annotation-tool.tsx     # Annotation system
├── measurement-tool.tsx    # Distance measurement
└── layer-control.tsx       # Layer management
lib/
├── demo-models.ts          # Pre-generated anatomical models
├── medical-processing.ts   # Image processing utilities
└── types.ts                # TypeScript definitions
\`\`\`

## 🎨 Design System

### Color Palette
- **Primary**: Medical Blue (#4a90e2)
- **Secondary**: Medical Teal (#00d4ff)
- **Accent**: Medical Coral (#ec7063)
- **Neutral**: Grays and off-whites

### Typography
- **Headings**: Bold, clear hierarchy
- **Body**: Readable, relaxed line-height
- **UI**: Semibold for emphasis

## 🔧 Development

### Getting Started
\`\`\`bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
\`\`\`

### Environment Variables
No environment variables required for demo mode. For production with real medical data processing, you may need:
- `DATABASE_URL` (if storing processed data)
- `STORAGE_URL` (if using cloud storage)

## 📊 Performance Optimization

### 3D Model Optimization
- Automatic mesh decimation for large models
- Level-of-detail (LOD) rendering
- Frustum culling
- Efficient buffer geometry

### AR Optimization
- Hit-test caching
- Render loop optimization
- Texture compression
- Memory management

## 🔒 Security & Privacy

- All processing happens client-side (demo mode)
- No medical data stored on servers
- HIPAA-compliant architecture ready
- Secure file upload with validation

## 🚧 Future Enhancements

- [ ] Multi-model AR placement
- [ ] Collaborative viewing sessions
- [ ] Advanced gesture controls
- [ ] VR support (WebXR immersive-vr)
- [ ] Cloud processing for large datasets
- [ ] Real-time collaboration tools
- [ ] Export to GLTF/OBJ formats
- [ ] Integration with PACS systems

## 📄 License

For educational and research purposes.

## 🤝 Contributing

This is a demonstration project. For production use, ensure compliance with medical data regulations (HIPAA, GDPR, etc.).

## 📞 Support

For issues or questions, please refer to the documentation or contact support.

---

**Built with ❤️ for medical education and research**
