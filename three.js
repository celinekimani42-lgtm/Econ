ECON — Interactive Three.js for GitHub

Option 1: Single-File index.html (Recommended — Works Immediately on GitHub Pages)

Copy this entire block into a file named index.html in your GitHub repository. It includes Three.js, the full UI, and all interactive 3D controls (3D Brush, 3D Shapes, Eraser, Rotate 3D, 18 colours, Undo/Redo, Save & PNG Download):

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>ECON — Three.js 3D Studio</title>
  <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
  <script>
    globalThis.tailwind = globalThis.tailwind || {};
    globalThis.tailwind.config = {
      theme: {
        extend: {
          colors: {
            'success': '#15803D',
            'on-success': '#FFFFFF',
            'light-primary': '#004BC3',
            'light-on-primary': '#FFFFFF',
            'light-primary-container': '#1D63ED',
            'light-secondary-container': '#A8BCFD',
            'light-on-secondary-container': '#364A83',
            'light-error': '#BA1A1A',
            'light-on-error': '#FFFFFF',
            'light-error-container': '#FFDAD6',
            'light-on-error-container': '#93000A',
            'light-surface': '#FAF8FF',
            'light-surface-container-lowest': '#FFFFFF',
            'light-surface-container-low': '#F2F3FF',
            'light-surface-container': '#EDEDF9',
            'light-surface-container-high': '#E7E7F3',
            'light-on-surface': '#191B23',
            'light-on-surface-variant': '#424655',
            'light-outline-variant': '#C3C6D7',
            'light-scrim': '#000000'
          },
          fontFamily: {
            'headline': ['"Boogaloo"', 'sans-serif'],
            'title': ['"Capriola"', 'sans-serif'],
            'body': ['"Capriola"', 'sans-serif'],
            'label': ['"Capriola"', 'sans-serif'],
            'mono': ['"Space Mono"', 'monospace']
          }
        }
      }
    };
  </script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js"></script>
  <link href="https://fonts.googleapis.com/css2?family=Boogaloo&family=Capriola&family=Space+Mono&display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet">
  <style>
    .material-symbols-outlined { display: inline-block; width: 1em; height: 1em; line-height: 1 !important; box-sizing: content-box; overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle; }
    #threeContainer canvas { touch-action: none; -webkit-user-select: none; user-select: none; display: block; width: 100%; height: 100%; }
  </style>
</head>
<body class="bg-light-surface text-light-on-surface font-body antialiased">
  <div class="min-h-screen w-full max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between">

    <!-- Top App Header -->
    <header class="px-4 pt-3 pb-2 bg-light-surface-container-lowest border-b border-light-outline-variant flex items-center justify-between gap-2 sticky top-0 z-20">
      <div class="flex items-center gap-2">
        <div class="w-10 h-10 rounded-xl bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
          <span class="material-symbols-outlined text-[24px]" style="font-variation-settings: 'FILL' 1;" aria-hidden="true">view_in_ar</span>
        </div>
        <div>
          <h1 class="font-headline text-[24px] text-light-primary leading-none">ECON 3D</h1>
          <p id="headerSubtitle" class="font-label text-[12px] text-light-on-surface-variant">Three.js Studio</p>
        </div>
      </div>

      <div id="studioHeaderActions" class="flex items-center gap-1">
        <button id="undoBtn" type="button" aria-label="Undo" disabled class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary border border-light-outline-variant disabled:opacity-40 active:scale-95 transition-transform">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">undo</span>
        </button>
        <button id="redoBtn" type="button" aria-label="Redo" disabled class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary border border-light-outline-variant disabled:opacity-40 active:scale-95 transition-transform">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">redo</span>
        </button>
        <button id="clearBtn" type="button" aria-label="Clear 3D canvas" class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-error-container text-light-on-error-container active:scale-95 transition-transform">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">delete_sweep</span>
        </button>
        <button id="saveBtn" type="button" class="inline-flex items-center justify-center gap-1 min-h-10 px-3 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] shadow-sm active:scale-95 transition-transform">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">save</span>
          <span>Save</span>
        </button>
      </div>
    </header>

    <!-- Main Workspace -->
    <main class="flex-1 flex flex-col px-3 py-2 gap-2">

      <!-- VIEW 1: 3D STUDIO -->
      <section id="studioView" class="flex-1 flex flex-col gap-2" aria-label="Three.js 3D Studio">
        <div class="relative flex-1 min-h-[384px] rounded-2xl bg-light-surface-container-lowest border-2 border-light-outline-variant shadow-sm overflow-hidden">
          <div id="threeContainer" class="w-full h-full min-h-[384px]"></div>
          <div id="modeBadge" class="absolute top-2 left-2 px-3 py-1 rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant text-[12px] text-light-primary font-label pointer-events-none">
            3D Brush Ready
          </div>
          <button id="resetViewBtn" type="button" class="absolute top-2 right-2 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-[12px] text-light-on-surface font-label shadow-sm active:scale-95">
            Reset View
          </button>
        </div>

        <!-- 3D Shape Picker Tray -->
        <div id="shapeTray" class="hidden rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-2">
          <div class="grid grid-cols-5 gap-1">
            <button type="button" data-shape="sphere" class="shape-btn flex flex-col items-center justify-center py-1 rounded-xl bg-light-primary text-light-on-primary active:scale-95">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">circle</span>
              <span class="text-[11px]">Ball</span>
            </button>
            <button type="button" data-shape="cube" class="shape-btn flex flex-col items-center justify-center py-1 rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant active:scale-95">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">deployed_code</span>
              <span class="text-[11px]">Cube</span>
            </button>
            <button type="button" data-shape="cone" class="shape-btn flex flex-col items-center justify-center py-1 rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant active:scale-95">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">change_history</span>
              <span class="text-[11px]">Cone</span>
            </button>
            <button type="button" data-shape="torus" class="shape-btn flex flex-col items-center justify-center py-1 rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant active:scale-95">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">donut_large</span>
              <span class="text-[11px]">Donut</span>
            </button>
            <button type="button" data-shape="star" class="shape-btn flex flex-col items-center justify-center py-1 rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant active:scale-95">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">star</span>
              <span class="text-[11px]">Gem</span>
            </button>
          </div>
        </div>

        <!-- Controls Dock -->
        <div class="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-3 shadow-sm flex flex-col gap-3">
          <!-- Row 1: 3D Tools -->
          <div class="grid grid-cols-4 gap-1.5">
            <button type="button" data-tool="brush" class="tool-btn flex flex-col items-center justify-center gap-0.5 min-h-12 py-1 rounded-xl bg-light-primary text-light-on-primary text-[12px] shadow-sm active:scale-95">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">brush</span>
              <span>3D Brush</span>
            </button>
            <button type="button" data-tool="shape" class="tool-btn flex flex-col items-center justify-center gap-0.5 min-h-12 py-1 rounded-xl bg-light-surface-container-low text-light-on-surface border border-light-outline-variant text-[12px] active:scale-95">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">category</span>
              <span>3D Shapes</span>
            </button>
            <button type="button" data-tool="eraser" class="tool-btn flex flex-col items-center justify-center gap-0.5 min-h-12 py-1 rounded-xl bg-light-surface-container-low text-light-on-surface border border-light-outline-variant text-[12px] active:scale-95">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">ink_eraser</span>
              <span>Eraser</span>
            </button>
            <button type="button" data-tool="orbit" class="tool-btn flex flex-col items-center justify-center gap-0.5 min-h-12 py-1 rounded-xl bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant text-[12px] active:scale-95">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">3d_rotation</span>
              <span>Rotate 3D</span>
            </button>
          </div>

          <!-- Row 2: Brush Size -->
          <div class="flex items-center justify-between gap-2 px-1">
            <span class="text-[12px] text-light-on-surface-variant">3D Size</span>
            <div class="flex items-center gap-2 bg-light-surface-container-low px-2 py-1 rounded-full border border-light-outline-variant">
              <button type="button" data-size="0.06" aria-label="Small 3D brush" class="size-btn w-8 h-8 rounded-full flex items-center justify-center">
                <span class="w-1.5 h-1.5 rounded-full bg-light-on-surface"></span>
              </button>
              <button type="button" data-size="0.12" aria-label="Medium 3D brush" class="size-btn w-8 h-8 rounded-full bg-light-primary flex items-center justify-center">
                <span class="w-2.5 h-2.5 rounded-full bg-light-on-primary"></span>
              </button>
              <button type="button" data-size="0.20" aria-label="Large 3D brush" class="size-btn w-8 h-8 rounded-full flex items-center justify-center">
                <span class="w-3.5 h-3.5 rounded-full bg-light-on-surface"></span>
              </button>
              <button type="button" data-size="0.30" aria-label="Jumbo 3D brush" class="size-btn w-8 h-8 rounded-full flex items-center justify-center">
                <span class="w-4 h-4 rounded-full bg-light-on-surface"></span>
              </button>
            </div>
          </div>

          <!-- Row 3: 18 Colours -->
          <div class="grid grid-cols-6 gap-2 justify-items-center" aria-label="Colour palette">
            <button type="button" data-color="#EF4444" aria-label="Red" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #EF4444;"></button>
            <button type="button" data-color="#FB7185" aria-label="Coral" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #FB7185;"></button>
            <button type="button" data-color="#F97316" aria-label="Orange" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #F97316;"></button>
            <button type="button" data-color="#FACC15" aria-label="Yellow" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #FACC15;"></button>
            <button type="button" data-color="#84CC16" aria-label="Lime" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #84CC16;"></button>
            <button type="button" data-color="#22C55E" aria-label="Green" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #22C55E;"></button>

            <button type="button" data-color="#14B8A6" aria-label="Teal" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #14B8A6;"></button>
            <button type="button" data-color="#38BDF8" aria-label="Sky Blue" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #38BDF8;"></button>
            <button type="button" data-color="#1D63ED" aria-label="ECON Blue" class="color-btn w-9 h-9 rounded-full ring-4 ring-light-primary ring-offset-2" style="background-color: #1D63ED;"></button>
            <button type="button" data-color="#4F46E5" aria-label="Indigo" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #4F46E5;"></button>
            <button type="button" data-color="#A855F7" aria-label="Purple" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #A855F7;"></button>
            <button type="button" data-color="#EC4899" aria-label="Pink" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #EC4899;"></button>

            <button type="button" data-color="#FDBA74" aria-label="Peach" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #FDBA74;"></button>
            <button type="button" data-color="#C4B5FD" aria-label="Lavender" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #C4B5FD;"></button>
            <button type="button" data-color="#92400E" aria-label="Brown" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #92400E;"></button>
            <button type="button" data-color="#94A3B8" aria-label="Grey" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #94A3B8;"></button>
            <button type="button" data-color="#191B23" aria-label="Black" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #191B23;"></button>
            <button type="button" data-color="#FFFFFF" aria-label="White" class="color-btn w-9 h-9 rounded-full border border-light-outline-variant" style="background-color: #FFFFFF;"></button>
          </div>
        </div>
      </section>

      <!-- VIEW 2: PERSONAL 3D ARTWORK GALLERY -->
      <section id="galleryView" class="hidden flex-1 flex flex-col gap-4 py-2" aria-label="3D Artwork Gallery">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="font-headline text-[26px] text-light-on-surface">My 3D Artworks</h2>
            <p class="text-[14px] text-light-on-surface-variant">Tap any 3D creation to view or download.</p>
          </div>
          <span id="galleryCountPill" class="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-[12px]">0 saved</span>
        </div>
        <div id="galleryGrid" class="grid grid-cols-2 gap-3 items-stretch"></div>
      </section>
    </main>

    <!-- Bottom Navigation -->
    <nav class="px-4 py-2 bg-light-surface-container-lowest border-t border-light-outline-variant sticky bottom-0 z-20" aria-label="Main navigation">
      <div class="grid grid-cols-2 p-1 rounded-full bg-light-surface-container border border-light-outline-variant gap-1">
        <button id="navDrawTab" type="button" class="inline-flex items-center justify-center gap-2 min-h-12 px-4 rounded-full bg-light-primary text-light-on-primary text-[14px] shadow-sm">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">view_in_ar</span>
          <span>Draw 3D</span>
        </button>
        <button id="navGalleryTab" type="button" class="inline-flex items-center justify-center gap-2 min-h-12 px-4 rounded-full text-light-on-surface-variant text-[14px]">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">photo_library</span>
          <span>Gallery</span>
        </button>
      </div>
    </nav>
  </div>

  <!-- Clear Confirmation Modal -->
  <dialog id="clearModal" class="w-[90vw] max-w-sm rounded-3xl bg-light-surface-container-lowest text-light-on-surface p-6 shadow-xl border border-light-outline-variant backdrop:bg-light-scrim/50">
    <h2 class="font-headline text-[24px] mb-2">Clear 3D Canvas?</h2>
    <p class="text-[14px] text-light-on-surface-variant mb-5">This removes all 3D strokes and shapes so you can start fresh.</p>
    <div class="flex justify-end gap-2">
      <button id="cancelClearBtn" type="button" class="min-h-12 px-4 rounded-full bg-light-surface-container-low text-light-primary text-[14px]">Keep Drawing</button>
      <button id="confirmClearBtn" type="button" class="min-h-12 px-4 rounded-full bg-light-error text-light-on-error text-[14px]">Clear 3D</button>
    </div>
  </dialog>

  <!-- Preview Modal -->
  <dialog id="previewModal" class="w-[92vw] max-w-sm rounded-3xl bg-light-surface-container-lowest text-light-on-surface p-5 shadow-xl border border-light-outline-variant backdrop:bg-light-scrim/50">
    <header class="flex items-center justify-between mb-3">
      <h2 id="previewModalTitle" class="font-headline text-[24px] text-light-primary">My 3D Art</h2>
      <button id="closePreviewBtn" type="button" aria-label="Close" class="w-10 h-10 rounded-full bg-light-surface-container-low inline-flex items-center justify-center">
        <span class="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
      </button>
    </header>
    <div class="rounded-2xl bg-light-surface-container-low border border-light-outline-variant overflow-hidden mb-4">
      <img id="previewModalImg" src="" alt="Saved 3D drawing" class="w-full h-auto block" />
    </div>
    <footer class="flex gap-2">
      <button id="modalDownloadBtn" type="button" class="inline-flex items-center justify-center gap-2 min-h-12 px-4 rounded-full bg-light-primary text-light-on-primary text-[14px] flex-1">
        <span class="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
        <span>Download PNG</span>
      </button>
    </footer>
  </dialog>

  <!-- Toast -->
  <div id="toast" class="hidden fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-success text-on-success shadow-lg flex items-center gap-1 whitespace-nowrap text-[14px]">
    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">check_circle</span>
    <span id="toastText">Saved!</span>
  </div>

  <script>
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

      // Starter 3D Smiley Sun so the 3D scene looks alive immediately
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
        const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex), roughness: 0.3, metalness: 0.1 });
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
          const labels = { brush: '3D Brush Ready', shape: 'Tap to Stamp 3D Shape', eraser: 'Tap 3D Object to Erase', orbit: 'Drag to Rotate 3D' };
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
  </script>
</body>
</html>



Option 2: Separate econ-threejs.js File

If you prefer keeping the Three.js logic in its own econ-threejs.js file, load it in your index.html right after Three.js:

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


