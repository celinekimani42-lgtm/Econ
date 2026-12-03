ECON — econ-threejs.js (2D Three.js for GitHub)

Copy this file into your GitHub repository as econ-threejs.js and load it in your index.html right after Three.js:

<script src="https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js"></script>
<script src="econ-threejs.js"></script>



econ-threejs.js

(function () {
  const container = document.getElementById('threeContainer');
  const shapeHint = document.getElementById('shapeHint');
  const undoBtn = document.getElementById('undoBtn');
  const redoBtn = document.getElementById('redoBtn');
  const clearBtn = document.getElementById('clearBtn');
  const saveBtn = document.getElementById('saveBtn');
  const shapeTray = document.getElementById('shapeTray');
  const smartShapeToggle = document.getElementById('smartShapeToggle');
  const clearModal = document.getElementById('clearModal');
  const previewModal = document.getElementById('previewModal');
  const previewModalImg = document.getElementById('previewModalImg');
  const previewModalTitle = document.getElementById('previewModalTitle');
  const aiMagicModal = document.getElementById('aiMagicModal');
  const aiPromptInput = document.getElementById('aiPromptInput');
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');

  let currentTool = 'brush';
  let currentShape = 'circle';
  let currentColor = '#1D63ED';
  let currentSize = 10;
  let smartShapeEnabled = false;
  let isDrawing = false;
  let currentStrokeGroup = null;
  let strokePoints = [];
  let lastPt = null;
  let layerZ = 0.01;

  let undoStack = [];
  let redoStack = [];
  let artworks = [];
  let activeArt = null;

  function showToast(msg) {
    toastText.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.add('hidden'), 2000);
  }

  // Flat 2D Orthographic Three.js Setup
  const width = Math.max(320, container.clientWidth || 360);
  const height = Math.max(360, container.clientHeight || 360);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xffffff);

  const camera = new THREE.OrthographicCamera(0, width, height, 0, -100, 100);
  camera.position.z = 10;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);
  } catch (err) {
    container.innerHTML = '<div class="p-6 text-center text-[14px] text-light-on-surface-variant">WebGL canvas is unavailable in this browser.</div>';
    return;
  }

  const artLayer = new THREE.Group();
  scene.add(artLayer);

  function nextZ() {
    layerZ += 0.001;
    return layerZ;
  }

  function updateHistoryBtns() {
    undoBtn.disabled = undoStack.length === 0;
    redoBtn.disabled = redoStack.length === 0;
  }

  function getCanvasPoint(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * width,
      y: height - ((e.clientY - rect.top) / rect.height) * height
    };
  }

  function makeFlatCircle(x, y, radius, colorHex, z) {
    const mesh = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex) })
    );
    mesh.position.set(x, y, z);
    return mesh;
  }

  function makeFlatShape(type, x, y, r, colorHex, z) {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex) });
    let geo;
    if (type === 'square') {
      geo = new THREE.PlaneGeometry(r * 2, r * 2);
    } else if (type === 'triangle') {
      const s = new THREE.Shape();
      s.moveTo(0, r);
      s.lineTo(-r, -r);
      s.lineTo(r, -r);
      s.closePath();
      geo = new THREE.ShapeGeometry(s);
    } else if (type === 'star') {
      const s = new THREE.Shape();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : r * 0.45;
        const a = (i * Math.PI) / 5 + Math.PI / 2;
        if (i === 0) s.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else s.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      s.closePath();
      geo = new THREE.ShapeGeometry(s);
    } else if (type === 'heart') {
      const s = new THREE.Shape();
      s.moveTo(0, -r * 0.8);
      s.bezierCurveTo(r * 1.2, -r * 0.1, r * 1.1, r * 0.9, 0, r * 0.35);
      s.bezierCurveTo(-r * 1.1, r * 0.9, -r * 1.2, -r * 0.1, 0, -r * 0.8);
      geo = new THREE.ShapeGeometry(s);
    } else {
      geo = new THREE.CircleGeometry(r, 32);
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    return mesh;
  }

  function fillCanvas(hex) {
    const prevColor = scene.background.getHex();
    scene.background = new THREE.Color(hex);
    undoStack.push({ type: 'fill', prevColor, nextColor: scene.background.getHex() });
    redoStack = [];
    updateHistoryBtns();
    showToast('Filled whole space!');
  }

  const domEl = renderer.domElement;

  domEl.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    domEl.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);

    if (currentTool === 'fill') {
      fillCanvas(currentColor);
      return;
    }

    if (currentTool === 'shape') {
      const mesh = makeFlatShape(currentShape, pt.x, pt.y, currentSize * 2.6, currentColor, nextZ());
      artLayer.add(mesh);
      undoStack.push({ type: 'obj', obj: mesh });
      redoStack = [];
      updateHistoryBtns();
      return;
    }

    isDrawing = true;
    currentStrokeGroup = new THREE.Group();
    artLayer.add(currentStrokeGroup);
    strokePoints = [pt];
    lastPt = pt;
    const strokeColor = currentTool === 'eraser' ? '#FFFFFF' : currentColor;
    const z = nextZ();
    currentStrokeGroup._z = z;
    currentStrokeGroup.add(makeFlatCircle(pt.x, pt.y, currentSize, strokeColor, z));
  });

  domEl.addEventListener('pointermove', (e) => {
    if (!isDrawing || !currentStrokeGroup) return;
    e.preventDefault();
    const pt = getCanvasPoint(e);
    strokePoints.push(pt);
    const strokeColor = currentTool === 'eraser' ? '#FFFFFF' : currentColor;
    const dx = pt.x - lastPt.x;
    const dy = pt.y - lastPt.y;
    const dist = Math.hypot(dx, dy);
    const step = Math.max(2, currentSize * 0.4);
    if (dist >= step) {
      const steps = Math.ceil(dist / step);
      for (let i = 1; i <= steps; i++) {
        const ix = lastPt.x + (dx * i) / steps;
        const iy = lastPt.y + (dy * i) / steps;
        currentStrokeGroup.add(makeFlatCircle(ix, iy, currentSize, strokeColor, currentStrokeGroup._z));
      }
      lastPt = pt;
    }
  });

  function endDraw() {
    if (!isDrawing) return;
    isDrawing = false;
    if (currentStrokeGroup) {
      if (smartShapeEnabled && currentTool === 'brush' && strokePoints.length > 8) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        strokePoints.forEach((p) => {
          minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
          minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
        });
        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;
        const r = Math.max(16, Math.max(maxX - minX, maxY - minY) / 2);
        const first = strokePoints[0];
        const last = strokePoints[strokePoints.length - 1];
        if (Math.hypot(first.x - last.x, first.y - last.y) < r * 0.9) {
          artLayer.remove(currentStrokeGroup);
          const smartMesh = makeFlatShape('circle', cx, cy, r, currentColor, nextZ());
          artLayer.add(smartMesh);
          undoStack.push({ type: 'obj', obj: smartMesh });
          showToast('Smart Circle!');
        } else {
          undoStack.push({ type: 'obj', obj: currentStrokeGroup });
        }
      } else {
        undoStack.push({ type: 'obj', obj: currentStrokeGroup });
      }
      redoStack = [];
      updateHistoryBtns();
      currentStrokeGroup = null;
      strokePoints = [];
      lastPt = null;
    }
  }
  domEl.addEventListener('pointerup', endDraw);
  domEl.addEventListener('pointercancel', endDraw);

  undoBtn.addEventListener('click', () => {
    if (undoStack.length === 0) return;
    const item = undoStack.pop();
    if (item.type === 'fill') scene.background = new THREE.Color(item.prevColor);
    else artLayer.remove(item.obj);
    redoStack.push(item);
    updateHistoryBtns();
  });

  redoBtn.addEventListener('click', () => {
    if (redoStack.length === 0) return;
    const item = redoStack.pop();
    if (item.type === 'fill') scene.background = new THREE.Color(item.nextColor);
    else artLayer.add(item.obj);
    undoStack.push(item);
    updateHistoryBtns();
  });

  clearBtn.addEventListener('click', () => clearModal.showModal());
  document.getElementById('cancelClearBtn').addEventListener('click', () => clearModal.close());
  document.getElementById('confirmClearBtn').addEventListener('click', () => {
    while (artLayer.children.length > 0) artLayer.remove(artLayer.children[0]);
    scene.background = new THREE.Color(0xffffff);
    undoStack = [];
    redoStack = [];
    updateHistoryBtns();
    clearModal.close();
    showToast('Fresh canvas!');
  });

  document.querySelectorAll('.tool-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentTool = btn.dataset.tool;
      document.querySelectorAll('.tool-btn').forEach((b) => {
        const active = b.dataset.tool === currentTool;
        b.className = active
          ? 'tool-btn flex flex-col items-center justify-center gap-0.5 min-h-12 py-1 rounded-xl bg-light-primary text-light-on-primary text-[11px] shadow-sm active:scale-95'
          : 'tool-btn flex flex-col items-center justify-center gap-0.5 min-h-12 py-1 rounded-xl bg-light-surface-container-low text-light-on-surface border border-light-outline-variant text-[11px] active:scale-95';
      });
      shapeTray.classList.toggle('hidden', currentTool !== 'shape');
      shapeHint.classList.toggle('hidden', currentTool !== 'shape');
    });
  });

  smartShapeToggle.addEventListener('click', () => {
    smartShapeEnabled = !smartShapeEnabled;
    smartShapeToggle.setAttribute('aria-pressed', String(smartShapeEnabled));
    smartShapeToggle.className = smartShapeEnabled
      ? 'inline-flex items-center gap-1 min-h-9 px-3 rounded-full bg-light-primary text-light-on-primary text-[12px] shadow-sm active:scale-95'
      : 'inline-flex items-center gap-1 min-h-9 px-3 rounded-full bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant text-[12px] active:scale-95';
    showToast(smartShapeEnabled ? 'Smart Shapes ON!' : 'Smart Shapes OFF');
  });

  document.querySelectorAll('.shape-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentShape = btn.dataset.shape;
      document.querySelectorAll('.shape-btn').forEach((b) => {
        const active = b.dataset.shape === currentShape;
        b.className = active
          ? 'shape-btn flex flex-col items-center justify-center py-1 rounded-xl bg-light-primary text-light-on-primary active:scale-95'
          : 'shape-btn flex flex-col items-center justify-center py-1 rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant active:scale-95';
      });
      shapeHint.textContent = 'Tap canvas to stamp a ' + currentShape;
    });
  });

  document.querySelectorAll('.size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentSize = Number(btn.dataset.size);
      document.querySelectorAll('.size-btn').forEach((b) => {
        const active = Number(b.dataset.size) === currentSize;
        const dot = b.querySelector('span');
        b.className = active
          ? 'size-btn w-7 h-7 rounded-full bg-light-primary flex items-center justify-center'
          : 'size-btn w-7 h-7 rounded-full flex items-center justify-center';
        dot.classList.toggle('bg-light-on-primary', active);
        dot.classList.toggle('bg-light-on-surface', !active);
      });
    });
  });

  document.querySelectorAll('.color-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentColor = btn.dataset.color;
      document.querySelectorAll('.color-btn').forEach((b) => {
        const active = b.dataset.color === currentColor;
        b.className = active
          ? 'color-btn w-8 h-8 rounded-full ring-4 ring-light-primary ring-offset-2'
          : 'color-btn w-8 h-8 rounded-full border border-light-outline-variant';
      });
    });
  });

  // AI Magic (Flat 2D Three.js shapes)
  function build2DScene(promptText) {
    const q = (promptText || '').toLowerCase();
    const group = new THREE.Group();
    const z = nextZ();
    const cx = width / 2;
    const cy = height / 2;
    if (q.includes('rocket')) {
      const body = new THREE.Mesh(new THREE.PlaneGeometry(54, 110), new THREE.MeshBasicMaterial({ color: 0x1D63ED }));
      body.position.set(cx, cy, z);
      const nose = makeFlatShape('triangle', cx, cy + 80, 32, '#EF4444', z + 0.001);
      const flame = makeFlatShape('triangle', cx, cy - 75, 22, '#FACC15', z + 0.001);
      flame.rotation.z = Math.PI;
      group.add(body, nose, flame);
    } else if (q.includes('cat')) {
      group.add(makeFlatShape('circle', cx, cy, 48, '#F97316', z));
      group.add(makeFlatShape('triangle', cx - 32, cy + 44, 20, '#F97316', z + 0.001));
      group.add(makeFlatShape('triangle', cx + 32, cy + 44, 20, '#F97316', z + 0.001));
    } else if (q.includes('rainbow')) {
      ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#38BDF8', '#A855F7'].forEach((c, i) => {
        const arc = new THREE.Mesh(
          new THREE.RingGeometry(110 - i * 14, 124 - i * 14, 32, 1, 0, Math.PI),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(c) })
        );
        arc.position.set(cx, cy - 40, z + i * 0.001);
        group.add(arc);
      });
    } else {
      group.add(makeFlatShape('circle', cx, cy + 20, 46, '#FACC15', z));
    }
    artLayer.add(group);
    undoStack.push({ type: 'obj', obj: group });
    redoStack = [];
    updateHistoryBtns();
    aiMagicModal.close();
    showToast('Created ' + (promptText || 'Sun') + '!');
  }

  document.getElementById('openAiMagicBtn').addEventListener('click', () => aiMagicModal.showModal());
  document.getElementById('closeAiMagicBtn').addEventListener('click', () => aiMagicModal.close());
  document.getElementById('aiCreateBtn').addEventListener('click', () => build2DScene(aiPromptInput.value.trim() || 'Blue rocket'));
  document.querySelectorAll('.ai-prompt-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      aiPromptInput.value = chip.dataset.aiPrompt;
      build2DScene(chip.dataset.aiPrompt);
    });
  });

  document.getElementById('aiCompleteBtn').addEventListener('click', () => {
    const stars = new THREE.Group();
    const z = nextZ();
    [[60, height - 60], [width - 60, height - 60], [width - 70, 70], [70, 70]].forEach(([x, y]) => {
      stars.add(makeFlatShape('star', x, y, 16, '#FACC15', z));
    });
    artLayer.add(stars);
    undoStack.push({ type: 'obj', obj: stars });
    redoStack = [];
    updateHistoryBtns();
    aiMagicModal.close();
    showToast('Added Sparkles!');
  });

  document.getElementById('aiColoringBtn').addEventListener('click', () => {
    fillCanvas('#E0F2FE');
    aiMagicModal.close();
  });

  // Save & Gallery
  function renderGallery() {
    const grid = document.getElementById('galleryGrid');
    document.getElementById('galleryCountPill').textContent = artworks.length + ' saved';
    grid.innerHTML = '';
    artworks.forEach((art) => {
      const card = document.createElement('article');
      card.className = 'rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-2 shadow-sm flex flex-col gap-2';
      card.innerHTML = `
        <img src="${art.dataUrl}" alt="${art.title}" class="w-full aspect-[4/3] object-cover rounded-xl border border-light-outline-variant cursor-pointer" />
        <h3 class="text-[14px] font-title">${art.title}</h3>
        <button type="button" class="view-btn min-h-10 rounded-full bg-light-primary text-light-on-primary text-[12px]">View &amp; Download</button>
      `;
      const open = () => {
        activeArt = art;
        previewModalTitle.textContent = art.title;
        previewModalImg.src = art.dataUrl;
        previewModal.showModal();
      };
      card.querySelector('img').addEventListener('click', open);
      card.querySelector('.view-btn').addEventListener('click', open);
      grid.appendChild(card);
    });
  }

  saveBtn.addEventListener('click', () => {
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    artworks.unshift({ id: Date.now(), title: 'Artwork #' + (artworks.length + 1), dataUrl });
    renderGallery();
    showToast('Saved to Gallery!');
  });

  document.getElementById('closePreviewBtn').addEventListener('click', () => previewModal.close());
  document.getElementById('modalDownloadBtn').addEventListener('click', () => {
    if (!activeArt) return;
    const a = document.createElement('a');
    a.href = activeArt.dataUrl;
    a.setAttribute('download', 'econ-artwork.png');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Downloaded PNG!');
  });

  // Navigation tabs
  const studioView = document.getElementById('studioView');
  const galleryView = document.getElementById('galleryView');
  const navDrawTab = document.getElementById('navDrawTab');
  const navGalleryTab = document.getElementById('navGalleryTab');
  const studioHeaderActions = document.getElementById('studioHeaderActions');
  const headerSubtitle = document.getElementById('headerSubtitle');

  function switchTab(tab) {
    const isDraw = tab === 'draw';
    studioView.classList.toggle('hidden', !isDraw);
    galleryView.classList.toggle('hidden', isDraw);
    studioHeaderActions.classList.toggle('hidden', !isDraw);
    headerSubtitle.textContent = isDraw ? 'Art Studio' : 'My Gallery';
    navDrawTab.className = isDraw
      ? 'inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-full bg-light-primary text-light-on-primary text-[14px] shadow-sm'
      : 'inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-full text-light-on-surface-variant text-[14px]';
    navGalleryTab.className = !isDraw
      ? 'inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-full bg-light-primary text-light-on-primary text-[14px] shadow-sm'
      : 'inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-full text-light-on-surface-variant text-[14px]';
  }
  navDrawTab.addEventListener('click', () => switchTab('draw'));
  navGalleryTab.addEventListener('click', () => switchTab('gallery'));

  function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
  }
  animate();
})();


