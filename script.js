// Image Editor Script - Enhanced
let canvas, ctx;
let originalImage = null;
let currentImage = null;
let cropMode = false;
let cropBox = null;
let cropAspectRatio = null;
let isDraggingCrop = false;
let dragStart = null;

// History management
let history = [];
let historyIndex = -1;
const MAX_HISTORY = 20;
const MAX_RECENT_UPLOADS = 10;
const STORAGE_KEY = 'proedit_recent_uploads';

// Filter state
let filters = {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    hue: 0,
    blur: 0,
    grayscale: 0,
    sepia: 0,
    invert: 0,
    opacity: 100,
    exposure: 100,
    vibrance: 100,
    warmth: 0,
    scale: 100,
    rotation: 0,
    flipH: false,
    flipV: false
};

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    canvas = document.getElementById('canvas');
    ctx = canvas.getContext('2d', { willReadFrequently: true });

    // Image input
    document.getElementById('imageInput').addEventListener('change', handleImageUpload);

    // Setup drag and drop
    setupDragDrop();

    // Load recent uploads
    loadRecentUploads();

    // Filter sliders
    const sliders = ['brightness', 'contrast', 'saturation', 'hue', 'blur', 'grayscale', 'sepia', 'invert', 'opacity', 'exposure', 'vibrance', 'warmth', 'scale', 'quality'];
    sliders.forEach(slider => {
        const el = document.getElementById(slider);
        if (el) {
            el.addEventListener('input', handleFilterChange);
        }
    });

    // Canvas mouse events for cropping
    canvas.addEventListener('mousedown', handleCanvasMouse);
    canvas.addEventListener('mousemove', handleCanvasMouse);
    canvas.addEventListener('mouseup', handleCanvasMouse);
    canvas.addEventListener('mouseleave', handleCanvasMouse);

    // Keyboard shortcuts for undo/redo
    document.addEventListener('keydown', function(e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
            e.preventDefault();
            if (e.shiftKey) {
                redoChange();
            } else {
                undoChange();
            }
        }
        if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
            e.preventDefault();
            redoChange();
        }
    });
});

// Setup drag and drop
function setupDragDrop() {
    const canvasContainer = document.querySelector('.canvas-container');
    
    canvasContainer.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
        canvasContainer.classList.add('drag-over');
    });

    canvasContainer.addEventListener('dragleave', (e) => {
        e.preventDefault();
        e.stopPropagation();
        canvasContainer.classList.remove('drag-over');
    });

    canvasContainer.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        canvasContainer.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            if (file.type.startsWith('image/')) {
                processImageFile(file);
            } else {
                alert('Please drop an image file');
            }
        }
    });
}

// Handle image upload
function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    processImageFile(file);
}

// Process image file
function processImageFile(file) {
    const reader = new FileReader();
    reader.onload = function(event) {
        const img = new Image();
        img.onload = function() {
            originalImage = img;
            currentImage = img;
            
            // Set canvas dimensions
            canvas.width = img.width;
            canvas.height = img.height;
            
            // Show canvas, hide placeholder
            canvas.style.display = 'block';
            document.getElementById('placeholder').style.display = 'none';
            
            // Reset filters
            resetFilterState();
            
            // Clear history
            history = [];
            historyIndex = -1;
            
            // Save to recent uploads
            saveRecentUpload(event.target.result);
            
            // Update UI buttons
            document.getElementById('downloadBtn').disabled = false;
            document.getElementById('resetBtn').disabled = false;
            document.getElementById('cropBtn').disabled = false;
            document.getElementById('uploadBtn').textContent = '📁 Upload More';
            
            // Draw image
            applyFilters();
            updateImageInfo();
            addToHistory('Image Loaded');
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

// Handle filter changes
function handleFilterChange(e) {
    const id = e.target.id;
    const value = e.target.value;
    filters[id] = parseInt(value);
    
    // Update display values
    updateSliderDisplay(id, value);
    
    // Apply filters
    applyFilters();
    
    // Add to history with debouncing (prevent too many entries)
    clearTimeout(historyTimeout);
    historyTimeout = setTimeout(() => {
        const labels = {
            brightness: 'Brightness',
            contrast: 'Contrast',
            saturation: 'Saturation',
            hue: 'Hue',
            blur: 'Blur',
            grayscale: 'Grayscale',
            sepia: 'Sepia',
            invert: 'Invert',
            opacity: 'Opacity',
            exposure: 'Exposure',
            vibrance: 'Vibrance',
            warmth: 'Warmth',
            scale: 'Scale',
            quality: 'Quality'
        };
        addToHistory(`${labels[id] || id}: ${value}`);
    }, 500);
}

// History timeout for debouncing
let historyTimeout;

// Update slider display values
function updateSliderDisplay(id, value) {
    const valueElement = document.getElementById(id + 'Value');
    if (!valueElement) return;

    let displayValue = value;
    if (id === 'hue') displayValue = value + '°';
    else if (id === 'blur') displayValue = value + 'px';
    else displayValue = value + '%';

    valueElement.textContent = displayValue;
}

// Apply all filters to canvas
function applyFilters() {
    if (!currentImage || !originalImage) return;

    // Set canvas dimensions to match original image
    canvas.width = originalImage.width;
    canvas.height = originalImage.height;

    ctx.save();
    
    // Apply transformations
    ctx.translate(canvas.width / 2, canvas.height / 2);
    
    // Apply rotation
    if (filters.rotation !== 0) {
        ctx.rotate((filters.rotation * Math.PI) / 180);
    }
    
    // Apply flips
    if (filters.flipH) ctx.scale(-1, 1);
    if (filters.flipV) ctx.scale(1, -1);
    
    // Apply scale
    const scale = filters.scale / 100;
    ctx.scale(scale, scale);
    
    ctx.translate(-originalImage.width / 2, -originalImage.height / 2);
    
    // Draw image
    ctx.drawImage(originalImage, 0, 0);
    
    ctx.restore();

    // Apply CSS filters
    const filterString = getFilterString();
    canvas.style.filter = filterString;
    canvas.style.display = 'block';

    updateImageInfo();
}

// Build CSS filter string
function getFilterString() {
    const brightness = filters.brightness + '%';
    const contrast = filters.contrast + '%';
    const saturation = filters.saturation + '%';
    const hue = filters.hue + 'deg';
    const blur = filters.blur + 'px';
    const grayscale = filters.grayscale + '%';
    const sepia = filters.sepia + '%';
    const invert = filters.invert + '%';

    return `brightness(${brightness}) contrast(${contrast}) saturate(${saturation}) hue-rotate(${hue}) blur(${blur}) grayscale(${grayscale}) sepia(${sepia}) invert(${invert})`;
}
function rotateImage(degrees) {
    filters.rotation = (filters.rotation + degrees) % 360;
    applyFilters();
    addToHistory(`Rotated ${degrees}°`);
}

// Flip image horizontally
function flipImageH() {
    filters.flipH = !filters.flipH;
    applyFilters();
    addToHistory('Flipped Horizontally');
}

// Flip image vertically
function flipImageV() {
    filters.flipV = !filters.flipV;
    applyFilters();
    addToHistory('Flipped Vertically');
}

// Resize image
function resizeImage() {
    if (!originalImage) {
        alert('Please upload an image first');
        return;
    }

    const width = parseInt(document.getElementById('resizeWidth').value);
    const height = parseInt(document.getElementById('resizeHeight').value);

    if (!width || !height) {
        alert('Please enter both width and height');
        return;
    }

    // Create a temporary canvas for resizing
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = width;
    tempCanvas.height = height;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.drawImage(originalImage, 0, 0, width, height);

    // Update the original image
    tempCanvas.toBlob(function(blob) {
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = function() {
            originalImage = img;
            canvas.width = width;
            canvas.height = height;
            applyFilters();
            addToHistory(`Resized to ${width}×${height}px`);
            alert('Image resized successfully!');
        };
        img.src = url;
    });
}

// Crop Mode
function toggleCropMode() {
    if (!originalImage) {
        alert('Please upload an image first');
        return;
    }

    cropMode = !cropMode;
    const overlay = document.getElementById('cropOverlay');
    const applyCropBtn = document.getElementById('applyCropBtn');
    const cancelCropBtn = document.getElementById('cancelCropBtn');
    const cropBtn = document.getElementById('cropBtn');

    if (cropMode) {
        overlay.style.display = 'block';
        applyCropBtn.style.display = 'inline-block';
        cancelCropBtn.style.display = 'inline-block';
        cropBtn.style.display = 'none';
        canvas.style.opacity = '0.5';
        
        // Initialize crop box
        cropBox = {
            x: canvas.offsetLeft + 50,
            y: canvas.offsetTop + 50,
            width: canvas.width * 0.7,
            height: canvas.height * 0.7
        };
        drawCropBox();
    } else {
        exitCropMode();
    }
}

function cancelCrop() {
    exitCropMode();
}

function exitCropMode() {
    cropMode = false;
    const overlay = document.getElementById('cropOverlay');
    const applyCropBtn = document.getElementById('applyCropBtn');
    const cancelCropBtn = document.getElementById('cancelCropBtn');
    const cropBtn = document.getElementById('cropBtn');

    overlay.style.display = 'none';
    applyCropBtn.style.display = 'none';
    cancelCropBtn.style.display = 'none';
    cropBtn.style.display = 'inline-block';
    canvas.style.opacity = '1';
    cropBox = null;
}

function drawCropBox() {
    const cropBoxEl = document.getElementById('cropBox');
    if (!cropBox) return;

    cropBoxEl.style.left = cropBox.x + 'px';
    cropBoxEl.style.top = cropBox.y + 'px';
    cropBoxEl.style.width = cropBox.width + 'px';
    cropBoxEl.style.height = cropBox.height + 'px';
}

function handleCanvasMouse(e) {
    if (!cropMode || !cropBox) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (e.type === 'mousedown') {
        isDraggingCrop = true;
        dragStart = { x, y };
    } else if (e.type === 'mousemove' && isDraggingCrop) {
        const dx = x - dragStart.x;
        const dy = y - dragStart.y;

        cropBox.x += dx;
        cropBox.y += dy;

        dragStart = { x, y };
        drawCropBox();
    } else if (e.type === 'mouseup' || e.type === 'mouseleave') {
        isDraggingCrop = false;
    }
}

function setCropAspect(ratio, label) {
    if (!originalImage) return;
    cropAspectRatio = ratio;
    alert(`Crop aspect ratio set to ${label}`);
}

function applyCrop() {
    if (!cropBox || !originalImage) return;

    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');

    const rect = canvas.getBoundingClientRect();
    const scale = originalImage.width / rect.width;

    const cropX = (cropBox.x - rect.left) * scale;
    const cropY = (cropBox.y - rect.top) * scale;
    const cropWidth = cropBox.width * scale;
    const cropHeight = cropBox.height * scale;

    tempCanvas.width = cropWidth;
    tempCanvas.height = cropHeight;

    tempCtx.drawImage(
        originalImage,
        cropX, cropY, cropWidth, cropHeight,
        0, 0, cropWidth, cropHeight
    );

    tempCanvas.toBlob(function(blob) {
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = function() {
            originalImage = img;
            currentImage = img;
            canvas.width = cropWidth;
            canvas.height = cropHeight;
            
            resetFilterState();
            exitCropMode();
            applyFilters();
            addToHistory(`Cropped to ${Math.round(cropWidth)}×${Math.round(cropHeight)}px`);
        };
        img.src = url;
    });
}

// Download image
function downloadImage() {
    if (!originalImage) {
        alert('Please upload an image first');
        return;
    }

    // Create export canvas with original dimensions
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = originalImage.width;
    exportCanvas.height = originalImage.height;
    const exportCtx = exportCanvas.getContext('2d');

    // Apply filters directly to canvas context
    exportCtx.filter = getFilterString();

    // Apply transformations
    exportCtx.save();
    exportCtx.translate(exportCanvas.width / 2, exportCanvas.height / 2);
    
    if (filters.rotation !== 0) {
        exportCtx.rotate((filters.rotation * Math.PI) / 180);
    }
    
    if (filters.flipH) exportCtx.scale(-1, 1);
    if (filters.flipV) exportCtx.scale(1, -1);
    
    const scale = filters.scale / 100;
    exportCtx.scale(scale, scale);
    exportCtx.translate(-originalImage.width / 2, -originalImage.height / 2);
    
    // Draw the original image with all filters applied
    exportCtx.drawImage(originalImage, 0, 0);
    exportCtx.restore();

    // Get export format and quality
    const format = document.getElementById('exportFormat').value || 'png';
    const quality = parseFloat(document.getElementById('quality').value) || 0.95;
    const mimeType = format === 'png' ? 'image/png' : format === 'jpg' ? 'image/jpeg' : 'image/webp';

    // Download
    exportCanvas.toBlob(function(blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'edited-image-' + new Date().getTime() + '.' + format;
        link.click();
        URL.revokeObjectURL(url);
        alert('Image downloaded successfully!');
    }, mimeType, quality);
}

// Reset image
function resetImage() {
    if (!originalImage) return;

    resetFilterState();
    document.getElementById('imageInput').value = '';
    
    // Hide canvas, show placeholder
    canvas.style.display = 'none';
    document.getElementById('placeholder').style.display = 'flex';
    
    document.getElementById('downloadBtn').disabled = true;
    document.getElementById('resetBtn').disabled = true;
    document.getElementById('cropBtn').disabled = true;
    document.getElementById('uploadBtn').textContent = '📁 Upload Image';
    
    originalImage = null;
    currentImage = null;
    cropMode = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    updateImageInfo();
}

// Reset filter state
function resetFilterState() {
    filters = {
        brightness: 100,
        contrast: 100,
        saturation: 100,
        hue: 0,
        blur: 0,
        grayscale: 0,
        sepia: 0,
        invert: 0,
        opacity: 100,
        exposure: 100,
        vibrance: 100,
        warmth: 0,
        scale: 100,
        rotation: 0,
        flipH: false,
        flipV: false
    };

    // Update UI sliders
    const sliderIds = ['brightness', 'contrast', 'saturation', 'hue', 'blur', 'grayscale', 'sepia', 'invert', 'opacity', 'exposure', 'vibrance', 'warmth', 'scale'];
    const defaults = {
        brightness: 100, contrast: 100, saturation: 100, hue: 0, blur: 0,
        grayscale: 0, sepia: 0, invert: 0, opacity: 100, exposure: 100, vibrance: 100, warmth: 0, scale: 100
    };

    sliderIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.value = defaults[id];
            updateSliderDisplay(id, defaults[id]);
        }
    });
}

// Update image info
function updateImageInfo() {
    const info = document.getElementById('imageInfo');
    if (!originalImage) {
        info.textContent = 'No image loaded';
    } else {
        info.textContent = `Image: ${originalImage.width} × ${originalImage.height}px | Filters: Brightness(${filters.brightness}%) • Contrast(${filters.contrast}%) • Saturation(${filters.saturation}%)`;
    }
}

// History Management
function addToHistory(action) {
    historyIndex++;
    if (historyIndex < history.length) {
        history = history.slice(0, historyIndex);
    }
    history.push({
        action: action,
        filters: JSON.parse(JSON.stringify(filters)),
        timestamp: new Date().toLocaleTimeString()
    });
    if (history.length > MAX_HISTORY) {
        history.shift();
    } else {
        historyIndex = history.length - 1;
    }
    updateHistoryUI();
    updateHistoryButtons();
}

function undoChange() {
    if (historyIndex > 0) {
        historyIndex--;
        restoreFromHistory(historyIndex);
    }
}

function redoChange() {
    if (historyIndex < history.length - 1) {
        historyIndex++;
        restoreFromHistory(historyIndex);
    }
}

function restoreFromHistory(index) {
    if (index >= 0 && index < history.length) {
        filters = JSON.parse(JSON.stringify(history[index].filters));
        updateAllSliders();
        applyFilters();
        updateHistoryButtons();
    }
}

function updateHistoryButtons() {
    document.getElementById('undoBtn').disabled = historyIndex <= 0;
    document.getElementById('redoBtn').disabled = historyIndex >= history.length - 1;
}

function updateHistoryUI() {
    const historyList = document.getElementById('historyList');
    historyList.innerHTML = '';
    history.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'history-list-item' + (index === historyIndex ? ' active' : '');
        div.textContent = `${index + 1}. ${item.action}`;
        div.onclick = () => restoreFromHistory(index);
        historyList.appendChild(div);
    });
}

function updateAllSliders() {
    const sliderIds = ['brightness', 'contrast', 'saturation', 'hue', 'blur', 'grayscale', 'sepia', 'invert', 'opacity', 'exposure', 'vibrance', 'warmth', 'scale'];
    sliderIds.forEach(id => {
        const el = document.getElementById(id);
        if (el && filters[id] !== undefined) {
            el.value = filters[id];
            updateSliderDisplay(id, filters[id]);
        }
    });
}

// Filter Presets
function applyPreset(preset) {
    switch(preset) {
        case 'vintage':
            filters = { ...filters, saturation: 70, warmth: 15, sepia: 30, contrast: 110 };
            break;
        case 'cool':
            filters = { ...filters, warmth: -20, contrast: 105, saturation: 95 };
            break;
        case 'warm':
            filters = { ...filters, warmth: 30, saturation: 110, brightness: 105 };
            break;
        case 'bw':
            filters = { ...filters, grayscale: 100, contrast: 120 };
            break;
        case 'vivid':
            filters = { ...filters, saturation: 150, contrast: 130, brightness: 105 };
            break;
        case 'fade':
            filters = { ...filters, contrast: 80, saturation: 70, brightness: 110, opacity: 90 };
            break;
    }
    updateAllSliders();
    applyFilters();
    addToHistory('Preset: ' + preset.toUpperCase());
}

// localStorage Functions
function saveRecentUpload(imageDataUrl) {
    try {
        let recent = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        
        // Create thumbnail
        const img = new Image();
        img.onload = function() {
            const thumbCanvas = document.createElement('canvas');
            const maxSize = 100;
            let width = img.width;
            let height = img.height;
            
            if (width > height) {
                height = (height * maxSize) / width;
                width = maxSize;
            } else {
                width = (width * maxSize) / height;
                height = maxSize;
            }
            
            thumbCanvas.width = width;
            thumbCanvas.height = height;
            const thumbCtx = thumbCanvas.getContext('2d');
            thumbCtx.drawImage(img, 0, 0, width, height);
            
            const thumbnail = thumbCanvas.toDataURL('image/jpeg', 0.6);
            
            const uploadEntry = {
                id: Date.now(),
                thumbnail: thumbnail,
                fullImage: imageDataUrl,
                timestamp: new Date().toLocaleString(),
                size: (imageDataUrl.length / 1024 / 1024).toFixed(2)
            };
            
            recent.unshift(uploadEntry);
            if (recent.length > MAX_RECENT_UPLOADS) {
                recent = recent.slice(0, MAX_RECENT_UPLOADS);
            }
            
            localStorage.setItem(STORAGE_KEY, JSON.stringify(recent));
            loadRecentUploads();
        };
        img.src = imageDataUrl;
    } catch (e) {
        console.error('Error saving to localStorage:', e);
    }
}

function loadRecentUploads() {
    try {
        const recent = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        const recentList = document.getElementById('recentList');
        const recentSection = document.getElementById('recentSection');
        
        if (recent.length === 0) {
            recentSection.style.display = 'none';
            return;
        }
        
        recentSection.style.display = 'block';
        recentList.innerHTML = '';
        
        recent.forEach((item) => {
            const recentItem = document.createElement('div');
            recentItem.className = 'recent-item';
            recentItem.title = `Uploaded: ${item.timestamp}\nSize: ${item.size}MB`;
            
            const img = document.createElement('img');
            img.src = item.thumbnail;
            img.style.cursor = 'pointer';
            img.onclick = () => loadFromRecent(item.fullImage);
            
            const removeBtn = document.createElement('button');
            removeBtn.className = 'recent-item-remove';
            removeBtn.innerHTML = '✕';
            removeBtn.onclick = (e) => {
                e.stopPropagation();
                removeRecentUpload(item.id);
            };
            
            recentItem.appendChild(img);
            recentItem.appendChild(removeBtn);
            recentList.appendChild(recentItem);
        });
    } catch (e) {
        console.error('Error loading recent uploads:', e);
    }
}

function loadFromRecent(imageDataUrl) {
    const img = new Image();
    img.onload = function() {
        originalImage = img;
        currentImage = img;
        
        // Set canvas dimensions
        canvas.width = img.width;
        canvas.height = img.height;
        
        // Show canvas, hide placeholder
        canvas.style.display = 'block';
        document.getElementById('placeholder').style.display = 'none';
        
        resetFilterState();
        history = [];
        historyIndex = -1;
        
        document.getElementById('downloadBtn').disabled = false;
        document.getElementById('resetBtn').disabled = false;
        document.getElementById('cropBtn').disabled = false;
        document.getElementById('uploadBtn').textContent = '📁 Upload More';
        
        applyFilters();
        updateImageInfo();
        addToHistory('Recent Image Loaded');
    };
    img.src = imageDataUrl;
}

function removeRecentUpload(id) {
    try {
        let recent = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        recent = recent.filter(item => item.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(recent));
        loadRecentUploads();
    } catch (e) {
        console.error('Error removing recent upload:', e);
    }
}
