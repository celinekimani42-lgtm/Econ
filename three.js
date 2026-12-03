ECON — econ-threejs.js (GitHub Ready)

Copy this JavaScript file into your GitHub repository as econ-threejs.js, and load it in your HTML right after Three.js:

<script src="https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js"></script>
<script src="econ-threejs.js"></script>



econ-threejs.js

(function () {
  const container = document.getElementById('threeContainer');
  const modeBadge = document.getElementById('modeBadge');
  const resetViewBtn = document.getElementById('resetViewBtn');
  const undoBtn = document.getElementById('undoBtn');
  const redoBtn = document.getElementById('redoBtn');
  const clearBtn = document.getElementById('clearBtn');
  const saveBtn = document.getElementById('saveBtn');
  const shapeTray = document.getElementById('shapeTray');
  const clearModal = document.getElementById('clearModal');
  const previewModal = document.getElementById('previewModal');
  const previewModalImg = document.getElementById('previewModalImg');
  const previewModalTitle = document.getElementById('previewModalTitle');
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');

  let currentTool = 'brush';
  let currentShape = 'sphere';
  let currentColor = '#1D63ED';
  let currentSize = 0.12;
  let isPointerDown = false;
  let lastOrbit = { x: 0, y: 0 };
  let currentStrokeGroup = null;
  let lastPoint3D = null;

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

  // Three.js Scene Setup
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xF2F3FF);

  const width = Math.max(320, container.clientWidth || 360);
  const height = Math.max(384, container.clientHeight || 420);
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 0.4, 7.2);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);
  } catch (err) {
    container.innerHTML = '<div class="p-6 text-center text-[14px] text-light-on-surface-variant">3D WebGL preview is unavailable in this browser.</div>';
    return;
  }

  // Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
  dirLight.position.set(3, 5, 6);
  scene.add(dirLight);

  // 3D Easel Board Group (rotates in Orbit mode)
  const boardGroup = new THREE.Group();
  scene.add(boardGroup);

  // White 3D Canvas Plane + Blue Frame
  const paperGeo = new THREE.BoxGeometry(4.8, 5.6, 0.14);
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
  const paperMesh = new THREE.Mesh(paperGeo, paperMat);
  boardGroup.add(paperMesh);

  const frameGeo = new THREE.BoxGeometry(5.05, 5.85, 0.08);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1D63ED, roughness: 0.4 });
  const frameMesh = new THREE.Mesh(frameGeo, frameMat);
  frameMesh.position.z = -0.06;
  boardGroup.add(frameMesh);

  const artLayer = new THREE.Group();
  boardGroup.add(artLayer);

  // Starter 3D Sun
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.35 })
  );
  sunMesh.position.set(-1.3, 1.7, 0.25);
  artLayer.add(sunMesh);
  undoStack.push(sunMesh);
  updateHistoryBtns();

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function updateHistoryBtns() {
    undoBtn.disabled = undoStack.length === 0;
    redoBtn.disabled = redoStack.length === 0;
  }

  function getBoardHit(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(paperMesh);
    if (hits.length > 0) {
      return boardGroup.worldToLocal(hits[0].point.clone());
    }
    return null;
  }

  function createShapeMesh(type, colorHex, size) {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      roughness: 0.3,
      metalness: 0.1
    });
    let geo;
    const r = size * 1.9;
    if (type === 'cube') geo = new THREE.BoxGeometry(r * 1.6, r * 1.6, r * 1.6);
    else if (type === 'cone') geo = new THREE.ConeGeometry(r, r * 2, 24);
    else if (type === 'torus') geo = new THREE.TorusGeometry(r * 0.9, r * 0.35, 16, 32);
    else if (type === 'star') geo = new THREE.OctahedronGeometry(r * 1.1, 0);
    else geo = new THREE.SphereGeometry(r, 24, 24);
    return new THREE.Mesh(geo, mat);
  }

  const domEl = renderer.domElement;

  domEl.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    domEl.setPointerCapture(e.pointerId);
    isPointerDown = true;

    if (currentTool === 'orbit') {
      lastOrbit = { x: e.clientX, y: e.clientY };
      return;
    }

    const localPt = getBoardHit(e);
    if (!localPt) return;

    if (currentTool === 'eraser') {
      const hitObjs = raycaster.intersectObjects(artLayer.children, true);
      if (hitObjs.length > 0) {
        let target = hitObjs[0].object;
        while (target.parent && target.parent !== artLayer) target = target.parent;
        artLayer.remove(target);
        showToast('Erased 3D object!');
      }
      return;
    }

    if (currentTool === 'shape') {
      const mesh = createShapeMesh(currentShape, currentColor, currentSize);
      mesh.position.set(localPt.x, localPt.y, 0.12 + currentSize * 0.8);
      artLayer.add(mesh);
      undoStack.push(mesh);
      redoStack = [];
      updateHistoryBtns();
      return;
    }

    // 3D Brush stroke
    currentStrokeGroup = new THREE.Group();
    artLayer.add(currentStrokeGroup);
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(currentSize, 16, 16),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(currentColor), roughness: 0.3 })
    );
    bead.position.set(localPt.x, localPt.y, 0.12 + currentSize * 0.6);
    currentStrokeGroup.add(bead);
    lastPoint3D = bead.position.clone();
  });

  domEl.addEventListener('pointermove', (e) => {
    if (!isPointerDown) return;
    e.preventDefault();

    if (currentTool === 'orbit') {
      const dx = e.clientX - lastOrbit.x;
      const dy = e.clientY - lastOrbit.y;
      boardGroup.rotation.y += dx * 0.01;
      boardGroup.rotation.x += dy * 0.01;
      lastOrbit = { x: e.clientX, y: e.clientY };
      return;
    }

    if (currentTool === 'brush' && currentStrokeGroup) {
      const localPt = getBoardHit(e);
      if (!localPt) return;
      const nextPos = new THREE.Vector3(localPt.x, localPt.y, 0.12 + currentSize * 0.6);
      if (lastPoint3D && nextPos.distanceTo(lastPoint3D) > currentSize * 0.45) {
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(currentSize, 14, 14),
          new THREE.MeshStandardMaterial({ color: new THREE.Color(currentColor), roughness: 0.3 })
        );
        bead.position.copy(nextPos);
        currentStrokeGroup.add(bead);
        lastPoint3D = nextPos;
      }
    }
  });

  function endPointer() {
    if (!isPointerDown) return;
    isPointerDown = false;
    if (currentStrokeGroup) {
      undoStack.push(currentStrokeGroup);
      redoStack = [];
      updateHistoryBtns();
      currentStrokeGroup = null;
      lastPoint3D = null;
    }
  }
  domEl.addEventListener('pointerup', endPointer);
  domEl.addEventListener('pointercancel', endPointer);

  resetViewBtn.addEventListener('click', () => {
    boardGroup.rotation.set(0, 0, 0);
  });

  undoBtn.addEventListener('click', () => {
    if (undoStack.length === 0) return;
    const obj = undoStack.pop();
    artLayer.remove(obj);
    redoStack.push(obj);
    updateHistoryBtns();
  });

  redoBtn.addEventListener('click', () => {
    if (redoStack.length === 0) return;
    const obj = redoStack.pop();
    artLayer.add(obj);
    undoStack.push(obj);
    updateHistoryBtns();
  });

  clearBtn.addEventListener('click', () => clearModal.showModal());
  document.getElementById('cancelClearBtn').addEventListener('click', () => clearModal.close());
  document.getElementById('confirmClearBtn').addEventListener('click', () => {
    while (artLayer.children.length > 0) artLayer.remove(artLayer.children[0]);
    undoStack = [];
    redoStack = [];
    updateHistoryBtns();
    clearModal.close();
    showToast('Fresh 3D canvas!');
  });

  // Tool switching
  document.querySelectorAll('.tool-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentTool = btn.dataset.tool;
      document.querySelectorAll('.tool-btn').forEach((b) => {
        const active = b.dataset.tool === currentTool;
        b.className = active
          ? 'tool-btn flex flex-col items-center justify-center gap-0.5 min-h-12 py-1 rounded-xl bg-light-primary text-light-on-primary text-[12px] shadow-sm active:scale-95'
          : 'tool-btn flex flex-col items-center justify-center gap-0.5 min-h-12 py-1 rounded-xl bg-light-surface-container-low text-light-on-surface border border-light-outline-variant text-[12px] active:scale-95';
      });
      shapeTray.classList.toggle('hidden', currentTool !== 'shape');
      const labels = {
        brush: '3D Brush Ready',
        shape: 'Tap to Stamp 3D Shape',
        eraser: 'Tap 3D Object to Erase',
        orbit: 'Drag to Rotate 3D'
      };
      modeBadge.textContent = labels[currentTool];
    });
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
    });
  });

  document.querySelectorAll('.size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentSize = Number(btn.dataset.size);
      document.querySelectorAll('.size-btn').forEach((b) => {
        const active = Number(b.dataset.size) === currentSize;
        const dot = b.querySelector('span');
        b.className = active
          ? 'size-btn w-8 h-8 rounded-full bg-light-primary flex items-center justify-center'
          : 'size-btn w-8 h-8 rounded-full flex items-center justify-center';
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
          ? 'color-btn w-9 h-9 rounded-full ring-4 ring-light-primary ring-offset-2'
          : 'color-btn w-9 h-9 rounded-full border border-light-outline-variant';
      });
    });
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
    artworks.unshift({ id: Date.now(), title: '3D Art #' + (artworks.length + 1), dataUrl });
    renderGallery();
    showToast('Saved 3D Art!');
  });

  document.getElementById('closePreviewBtn').addEventListener('click', () => previewModal.close());
  document.getElementById('modalDownloadBtn').addEventListener('click', () => {
    if (!activeArt) return;
    const a = document.createElement('a');
    a.href = activeArt.dataUrl;
    a.setAttribute('download', 'econ-3d-art.png');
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
    headerSubtitle.textContent = isDraw ? 'Three.js Studio' : 'My 3D Gallery';
    navDrawTab.className = isDraw
      ? 'inline-flex items-center justify-center gap-2 min-h-12 px-4 rounded-full bg-light-primary text-light-on-primary text-[14px] shadow-sm'
      : 'inline-flex items-center justify-center gap-2 min-h-12 px-4 rounded-full text-light-on-surface-variant text-[14px]';
    navGalleryTab.className = !isDraw
      ? 'inline-flex items-center justify-center gap-2 min-h-12 px-4 rounded-full bg-light-primary text-light-on-primary text-[14px] shadow-sm'
      : 'inline-flex items-center justify-center gap-2 min-h-12 px-4 rounded-full text-light-on-surface-variant text-[14px]';
  }
  navDrawTab.addEventListener('click', () => switchTab('draw'));
  navGalleryTab.addEventListener('click', () => switchTab('gallery'));

  function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
  }
  animate();
})();


