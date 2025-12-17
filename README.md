# 📸 ProEdit - Professional Image Editor

A modern, feature-rich web-based image editor built with vanilla JavaScript, HTML, and CSS. Edit images directly in your browser with powerful tools and real-time previews.

## ✨ Features

### Core Editing Tools
- 🎨 **Light & Exposure Control**
  - Brightness, Contrast, Saturation
  - Hue Rotation
  - Opacity & Exposure Adjustment
  - Vibrance & Warmth Control

- 🎭 **Effects & Filters**
  - Blur, Grayscale, Sepia
  - Color Invert
  - 6 Professional Presets (Vintage, Cool, Warm, B&W, Vivid, Fade)

- 🔄 **Transform Operations**
  - Rotate 90° increments
  - Flip Horizontally & Vertically
  - Scale images (10-200%)

- ✂️ **Crop Tool**
  - Interactive crop box
  - Aspect ratio presets (1:1, 16:9, 4:3, 3:2)
  - Drag to reposition

- 📐 **Resize**
  - Custom width and height
  - Direct pixel-perfect resizing

### Advanced Features
- 📜 **Full Undo/Redo System**
  - Track up to 20 editing steps
  - Click history items to jump to any state
  - Keyboard shortcuts: `Ctrl+Z` (Undo), `Ctrl+Y` (Redo)

- 💾 **Smart Downloads**
  - Multiple formats: PNG, JPG, WebP
  - Quality adjustment (10-100%)
  - All edits included in export

- 📱 **Recent Uploads**
  - Browser-based storage (localStorage)
  - Up to 10 recent images
  - One-click load previous edits
  - Remove unwanted uploads

- 📱 **Responsive Design**
  - Works on desktop, tablet, and mobile
  - Touch-friendly controls
  - Optimized layouts for all screen sizes

- 🎯 **Professional UI**
  - Dark theme with cyan accents
  - Smooth animations
  - Real-time preview
  - Intuitive controls

## 🚀 Quick Start

### Option 1: Local File
1. Download all files to a folder
2. Open `index.html` in your web browser
3. No installation required!

### Option 2: Web Server
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx http-server

# Using PHP
php -S localhost:8000
```

Then visit `http://localhost:8000` in your browser.

## 💻 Usage

### Basic Workflow
1. **Upload Image**
   - Click "Upload Image" button or drag & drop
   - Image displays in main canvas area

2. **Edit Image**
   - Use slider controls for adjustments
   - Apply filters and effects
   - Transform with rotation/flip
   - Crop as needed

3. **Undo/Redo**
   - Use Undo button or `Ctrl+Z`
   - Use Redo button or `Ctrl+Y`
   - Click history items to jump to any state

4. **Download**
   - Select format (PNG, JPG, WebP)
   - Adjust quality
   - Click Download button
   - All edits are preserved!

### Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `Ctrl+Z` | Undo last change |
| `Ctrl+Y` | Redo change |
| `Ctrl+Shift+Z` | Redo change (alternative) |

## 🏗️ Project Structure

```
Image editor project/
├── index.html          # Main HTML file
├── theme.css          # All styling
├── script.js          # Core functionality
├── README.md          # This file
└── .gitignore         # Git ignore rules
```

## 🎨 Technical Details

### Technologies Used
- **HTML5** - Canvas API for image manipulation
- **CSS3** - Gradients, animations, responsive design
- **Vanilla JavaScript** - No dependencies, lightweight
- **Browser LocalStorage** - Client-side data persistence

### Browser Support
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

### File Size
- Minimal footprint (~100KB total)
- No external dependencies
- Fast loading and performance

## 💡 Tips & Tricks

### For Best Results
1. **Start with high-quality images** for better export quality
2. **Use Presets** for quick professional looks
3. **Check History** to compare different edits
4. **Experiment freely** - Undo makes it safe!

### Advanced Editing
- **Layer effects**: Apply multiple effects by adjusting different sliders
- **Precise cropping**: Use crop presets for consistent aspect ratios
- **Batch edits**: Edit similar images using recent uploads feature
- **Export optimization**: Adjust quality slider for file size

## 🐛 Known Limitations

- Filters may have slight performance impact on very large images (>4000px)
- Some browsers may have limited support for WebP format
- LocalStorage limited to ~5-10MB per domain

## 📋 Feature Roadmap

Future enhancements planned:
- [ ] Image filters (Sharpen, Blur, Glow)
- [ ] Text overlay
- [ ] Drawing tools (Brush, Pencil)
- [ ] Batch processing
- [ ] Cloud sync
- [ ] Before/After comparison

## 🤝 Contributing

Found a bug? Have a feature request? 
1. Check existing issues
2. Create detailed bug report or feature request
3. Submit pull request with improvements

## 📄 License

This project is open source and available under the MIT License.

## 👤 Author

**Rahul**
- GitHub: [@Rahul90-lab](https://github.com/Rahul90-lab)

## 🙏 Acknowledgments

- Built with pure HTML5, CSS3, and JavaScript
- Inspired by professional image editing tools
- Community feedback and suggestions

## 📞 Support

For issues, questions, or suggestions:
- Check the [GitHub repository](https://github.com/Rahul90-lab/Image-Editor)
- Open an issue on GitHub
- Visit project page

---

**ProEdit** - Your Professional Image Editor ✨

*Edit images anywhere, anytime, no installation needed!*
