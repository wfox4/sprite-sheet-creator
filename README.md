# Character Animation Toolkit

A comprehensive tool for viewing 3D character models, creating sprite sheets, and exporting animations. Updated this with some QoL improvements, like importing multiple animations after you upload a mesh, and fixing textures for meshes after importing.

## Features

### 3D Model Viewer
- Loads and displays character models in GLB or FBX format
- Automatic fallback to simple character if no model is found
- Orthographic camera with side view perfect for 2D game sprites
- Camera controls:
  - Mouse wheel zoom
  - Arrow keys for precise positioning
  - Facing, tilt (1–359°), and orbit sliders
  - Camera reset button

### Animation Player
- Plays animations included in the model
- Animation selector dropdown for multiple animations
- Play/pause controls
- Shows animation information

### Model and Animation Import
- Upload GLB or FBX characters with Babylon.js loader support
- Import textures immediately and reapply them to later model imports
- Create fallback materials when textures are missing
- Import animation-only FBX, GLB, or glTF files to retarget clips without replacing the current mesh
- Handle missing animation targets and skeleton bone lookups safely

### Camera and Framing
- Automatically frame imported models using their projected screen bounds instead of their full 3D diagonal
- Center the projected content while preserving the selected camera angle
- Support large imports with explicit hierarchy transform updates, large camera clipping bounds, and active-mesh rendering for imported meshes
- Use a numeric **Zoom multiplier** in **Camera Position → Framing**: `1` is the fitted view and larger values zoom out
- Use **Re-fit model** to reapply framing after adjusting the camera
- Keep a fixed internal safety margin; there is no user padding control

### Sprite Sheet Generator
- Creates sprite sheets from any animation
- Customizable settings:
  - Number of frames to capture
  - Grid layout (columns)
  - Cell dimensions (width & height)
- Uses one fixed camera view and fixed cell origins for every frame
- Does not recenter or trim individual frames, preserving the model anchor for animation blending
- Maintains transparent backgrounds and exact cell dimensions
- Exports both sprite sheet image (PNG) and metadata (JSON)

### Animation Viewer and GIF Exporter
- Uses local `gif.js` and worker files, including a Blob worker for direct `file://` use
- Reports encoding progress and handles worker/export errors
- Supports FPS, scale, quality, and loop/no-loop settings
- Provides GIF preview and download

### Notable Fixes
- Replaced the unsupported `scene.updateTransforms()` call with explicit imported-hierarchy transform updates
- Preserved camera angles and radius while fitting the camera target
- Limited vertex sampling for very large imports and retained a bounding-box fallback
- Removed the per-frame centering option that caused GIF content to follow the animation center

## Example Outputs

### Sample Sprite Sheet
![Example Sprite Sheet](sprites/character.png)

*Generated sprite sheet with 64 frames arranged in a 8x8 grid.*

### Exported GIF Animation
![Example Animation](sprites/character.gif) ![Example Animation](sprites/creature.gif)

*The resulting smooth animation exported as a GIF file.*

## Getting Started

### Installation
1. Clone or download this repository
2. No build step required - it runs directly in the browser
3. For local development, use a web server to serve the files

### Creating Sprite Sheets
1. Load your model and select the desired animation
2. Position the camera for the perfect view:
   - Use arrow keys for precise positioning
   - Use mouse wheel to zoom in/out
   - Use **Camera Position → Framing → Zoom multiplier** for numeric zoom control (`1` = fitted view; larger values zoom out)
   - Use **Re-fit model** to reapply the automatic framing
3. Configure sprite sheet settings:
   - Number of frames (16-64 recommended)
   - Number of columns (4-8 recommended)
   - Cell dimensions (in pixels)
4. Click **Record Sprite Sheet**
5. Two files will be automatically downloaded:
   - `[animation_name]_spritesheet.png`: The sprite sheet image
   - `[animation_name]_metadata.json`: Metadata for using the sprite sheet

Every frame is captured with the same camera view and placed at a fixed cell origin. The generator does not recenter or trim individual frames, so the model anchor remains consistent for GIF playback and blending.

### Viewing & Exporting Animations
1. Open `sheet-animation.html` in your browser
2. Click **Upload Files** and select your PNG sprite sheet
3. Click **Upload Metadata** and select the corresponding JSON file
4. Click **Load Files**
5. Use play/pause controls to preview the animation
6. Adjust playback speed using the slider
7. Configure GIF export settings:
   - FPS: Frames per second
   - Scale: Size multiplier
   - Loop: Whether the GIF should repeat
   - Quality: Lower values = smaller file size
8. Click **Generate GIF**
9. Preview the GIF and click **Download GIF** to save it

The GIF exporter uses local encoder/worker files and a Blob worker, so it can also run when the HTML is opened directly as a file.

## File Structure

```
/c:/source/game/
├── index.html              # Main 3D model viewer and sprite sheet generator
├── sheet-animation.html    # Sprite sheet viewer and GIF exporter
├── characterLoader.js      # Character, texture, and model import handling
├── README.md               # This file
├── js/
│   ├── fbxViewer.js        # Main viewer, camera, animation, and sprite sheet functionality
│   ├── SpriteSheetHelper.js# Helper functions for sprite sheet generation
│   ├── SpriteSheetPlayer.js# Reusable sprite sheet player
│   ├── GifExporter.js      # Reusable GIF export utility
│   ├── gif.js              # Local GIF encoder
│   ├── gif.worker.js       # GIF worker source
│   └── gif.worker.inline.js# Inline worker source used for Blob-worker export
├── models/
│   └── character.glb       # Your 3D character model (put yours here)
└── sprites/
    ├── character.png       # Generated sprite sheet
    └── character.json      # Generated metadata
```

## Metadata Format

The generated JSON metadata file contains:

```json
{
  "frameWidth": 256,
  "frameHeight": 256,
  "frames": 16,
  "columns": 4,
  "rows": 4,
  "animationName": "walk",
  "optimized": false,
  "date": "2026-12-27T00:00:00.000Z",
  "transparent": true,
  "view": {
    "characterYRotation": 1.5707963267948966,
    "characterFacingDeg": 90,
    "cameraBeta": 1.0471975511965976,
    "cameraTiltDeg": 60,
    "cameraAlpha": 1.5707963267948966,
    "cameraOrbitDeg": 90,
    "offsetX": 0,
    "offsetY": 0
  }
}
```

`optimized` remains in the metadata for compatibility and is `false` in the fixed-frame generator. There is no per-frame optimization or cropping metadata because frames are no longer recentered or trimmed.

## Browser Compatibility

- Chrome 70+
- Firefox 65+
- Edge 80+
- Safari 13+

## Dependencies

- [BabylonJS](https://www.babylonjs.com/) - 3D rendering engine and GLB/FBX loaders
- [gif.js](https://github.com/jnordberg/gif.js) - GIF encoding library, included locally with its worker files

## Tips for Best Results

1. **Positioning**: Use the camera controls to position your character before recording; frames keep the same anchor
2. **Frame Count**: More frames = smoother animation but larger files
3. **Transparent Background**: Already enabled by default
4. **Animation Clipping**: Play each clip and increase **Zoom multiplier** if any part goes out of frame
5. **Consistent Lighting**: The default lighting is optimized for side view animations
6. **GIF Quality**: Use lower quality values (5-10) for smaller file sizes
7. **Textures**: If an FBX references unavailable external texture paths, use **Import Textures** to select the image files

## Using in Your Game

### HTML5 Canvas Example
```javascript
// Load the sprite sheet image
const spriteSheet = new Image();
spriteSheet.src = 'sprites/character_walk_spritesheet.png';

// Animation parameters from metadata.json
const frameWidth = 256;
const frameHeight = 256;
const columns = 4;

let currentFrame = 0;
const fps = 24;
const frameInterval = 1000 / fps;
let lastFrameTime = 0;

function drawFrame(timestamp) {
    if (!lastFrameTime) lastFrameTime = timestamp;
    
    // Calculate elapsed time since last frame
    const elapsed = timestamp - lastFrameTime;
    
    // Update animation if it's time for next frame
    if (elapsed >= frameInterval) {
        currentFrame = (currentFrame + 1) % totalFrames;
        lastFrameTime = timestamp;
    }
    
    // Calculate position in sprite sheet
    const col = currentFrame % columns;
    const row = Math.floor(currentFrame / columns);
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw the current frame
    ctx.drawImage(
        spriteSheet,
        col * frameWidth, row * frameHeight, frameWidth, frameHeight,
        0, 0, canvas.width, canvas.height
    );
    
    requestAnimationFrame(drawFrame);
}

// Start the animation
spriteSheet.onload = () => requestAnimationFrame(drawFrame);
```

### Phaser Example
```javascript
// In your game's preload method
function preload() {
    // Load the generated sprite sheet
    this.load.spritesheet('character', 
        'sprites/character_walk_spritesheet.png',
        { 
            frameWidth: 256, 
            frameHeight: 256 
        }
    );
}

// In create method
function create() {
    // Create the animation
    this.anims.create({
        key: 'walk',
        frames: this.anims.generateFrameNumbers('character', { start: 0, end: 15 }),
        frameRate: 24,
        repeat: -1
    });
    
    // Create a sprite and play the animation
    const player = this.add.sprite(400, 300, 'character');
    player.play('walk');
}
```

## License

MIT License - Feel free to use for personal or commercial projects.

## Credits

Developed as a tool for game developers to easily create sprite sheets from 3D models.
