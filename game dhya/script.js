(() => {
  "use strict";

  // Edit konten personal di sini. Logika game membaca data dari objek ini.
  const GAME_CONTENT = {
    name: "Dhya",
    letter: `Hai Dhya,

Selamat datang di dunia kecil yang aku bikin khusus buat kamu dhyaaa.

Di sini ada bunga, langit yang berubah warna, lagu pelan, dan beberapa kenangan kecil yang sengaja aku sembunyiin biar kamu nemuin satu satu.

Mungkin dunia ini simple, tapi tiap sudutnya punya satu maksud yaituu semoga kamu ngerasa ditemenin, dihargai, dan diinget dengan cara yang manis.

makasii yaa udah jadi bagian dari cerita aku (bukan kalimat perpisahan yg buruk).`,
    photos: [
      {
        src: "1.jpeg",
        caption: "foto kita pertama kali main ke lokaa. lucu bangett"
      },
      {
        src: "2.jpeg",
        caption: "pertama kali kehujanan with uuu"
      },
      {
        src: "3.jpeg",
        caption: "foto terbaru dan terlucuu kitaa menurutkuu"
      }
    ],
    songs: [
      { title: "Opening Theme", src: "01. Opening Theme.flac" },
      { title: "Hazelwood", src: "Hazelwood - Coming Of Age (freetouse.com).mp3" },
      { title: "Lofi Piano 1", src: "assets/audio/lofi-piano-1.wav" }
    ],
    npcs: [
      {
        id: "cat",
        face: "🐈",
        title: "Kucing Penjaga",
        text: "Aku disuruh aksa jagain dhyaaa nihh.",
        x: 560,
        y: 615
      },
      {
        id: "bird",
        face: "🐥",
        title: "Burung Kecil",
        text: "Terbangnya jauh ya, kayak cerita kita nanti :v.",
        x: 1375,
        y: 620
      },
      {
        id: "teddy",
        face: "🧸",
        title: "Boneka",
        text: "aku bakal nemenin dhya juga disiniii",
        x: 860,
        y: 620
      }
    ],
    quiz: [
      {
        question: "dunia kecil ini punya warna utama, warnanya apa?",
        options: ["Pink pastel yang hangat", "Abu-abu hujan badai", "Hijau neon menyala"],
        answer: 0
      },
      {
        question: "Apa yang harus dicari Dhya sebelum surat terakhir?",
        options: ["Semua kenangan kecil", "Password Wi-Fi", "Remote TV"],
        answer: 0
      },
      {
        question: "Kalau tombol bertuliskan 'Jangan Dipencet' muncul, kemungkinan besar...",
        options: ["Tetap dipencet juga", "Ditinggal selamanya", "Diberi surat resmi"],
        answer: 0
      }
    ]
  };

  const STORAGE_KEY = "little-world-of-dhya-progress-v1";
  const WORLD = { width: 2200, height: 1600 };
  const START = { x: 1045, y: 780 };
  const HEARTS = [
    { id: "heart-1", x: 520, y: 690 },
    { id: "heart-2", x: 790, y: 350 },
    { id: "heart-3", x: 1340, y: 505 },
    { id: "heart-4", x: 1605, y: 865 },
    { id: "heart-5", x: 1900, y: 1330 }
  ];
  const QUESTS = [
    { id: "hearts", label: "Temukan 5 hati", done: (p) => p.foundHearts.length >= 5 },
    { id: "photoFirst", label: "Foto pertama", done: (p) => p.photoFirst },
    { id: "memory", label: "Memory Card selesai", done: (p) => p.memory },
    { id: "puzzle", label: "Puzzle foto selesai", done: (p) => p.puzzle },
    { id: "quiz", label: "Jawab quiz", done: (p) => p.quiz },
    { id: "hidden", label: "Hidden object taman", done: (p) => p.hidden },
    { id: "rhythm", label: "Rhythm Game", done: (p) => p.rhythm },
    { id: "mystery", label: "Mystery Room", done: (p) => p.mystery },
    { id: "letter", label: "Temukan surat", done: (p) => p.letter }
  ];

  const INTERACTABLES = [
    { id: "house", label: "Rumah", x: 435, y: 550, radius: 150, action: "house" },
    { id: "gallery", label: "Galeri", x: 435, y: 1140, radius: 150, action: "gallery" },
    { id: "music", label: "Music Room", x: 1015, y: 1190, radius: 150, action: "music" },
    { id: "mystery", label: "Mystery Room", x: 1875, y: 465, radius: 155, action: "mystery" },
    { id: "playground", label: "Playground", x: 870, y: 535, radius: 145, action: "playground" },
    { id: "mailbox", label: "Kotak Surat", x: 1255, y: 735, radius: 110, action: "mailbox" },
    { id: "lake", label: "Danau", x: 1760, y: 1095, radius: 245, action: "lake" },
    { id: "hill", label: "Bukit Malam", x: 1660, y: 325, radius: 250, action: "ending" },
    { id: "garden", label: "Taman", x: 670, y: 940, radius: 155, action: "hidden" },
    { id: "forest", label: "Hutan Kecil", x: 1800, y: 735, radius: 170, action: "forest" },
    { id: "secret", label: "Jangan Dipencet", x: 2095, y: 1440, radius: 120, action: "secret" }
  ];

  const $ = (selector) => document.querySelector(selector);
  const elements = {
    app: $("#app"),
    loading: $("#loadingScreen"),
    opening: $("#opening"),
    enter: $("#enterWorld"),
    game: $("#game"),
    sky: $("#sky"),
    viewport: $("#viewport"),
    world: $("#world"),
    player: $("#player"),
    questList: $("#questList"),
    hint: $("#hint"),
    timeBadge: $("#timeBadge"),
    toastStack: $("#toastStack"),
    achievementStack: $("#achievementStack"),
    mobileControls: $("#mobileControls"),
    dialog: $("#dialog"),
    dialogClose: $("#dialogClose"),
    dialogAvatar: $("#dialogAvatar"),
    dialogTitle: $("#dialogTitle"),
    dialogText: $("#dialogText"),
    dialogActions: $("#dialogActions"),
    modal: $("#modal"),
    modalClose: $("#modalClose"),
    modalContent: $("#modalContent"),
    fxCanvas: $("#fxCanvas"),
    bgm: $("#bgm"),
    sfx: $("#sfx"),
    decorLayer: $("#decorLayer"),
    npcLayer: $("#npcLayer"),
    pickupLayer: $("#pickupLayer"),
    hiddenObjectsLayer: $("#hiddenObjectsLayer"),
    secretButton: $("#secretButton")
  };

  const defaultProgress = () => ({
    foundHearts: [],
    photoFirst: false,
    memory: false,
    puzzle: false,
    quiz: false,
    hidden: false,
    rhythm: false,
    mystery: false,
    letter: false,
    secret: false,
    catchHearts: false,
    playedSongs: [],
    achievements: [],
    interactions: 0
  });

  const state = {
    ready: false,
    entered: false,
    keys: new Set(),
    touch: { up: false, down: false, left: false, right: false, run: false },
    player: { x: START.x, y: START.y, dir: "down", moving: false },
    camera: { x: 0, y: 0, scale: 0.92, introScale: 1.18, endingZoom: null },
    progress: defaultProgress(),
    lastFrame: performance.now(),
    nearest: null,
    songIndex: 0,
    audioReady: false,
    startedAt: Date.now(),
    timeName: "Pagi"
  };

  let activeMiniGame = null;
  let audioContext = null;
  let particles = [];
  let fxRunning = false;

  function init() {
    loadProgress();
    setupCanvas();
    setupDecor();
    setupPickups();
    setupNpcs();
    setupEvents();
    renderQuests();
    resize();
    requestAnimationFrame(gameLoop);
    setInterval(spawnAmbientHeart, 5200);
    setInterval(spawnWeather, 9000);
    setTimeout(finishLoading, 900);
  }

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      state.progress = { ...defaultProgress(), ...(saved.progress || {}) };
      state.progress.foundHearts = Array.isArray(state.progress.foundHearts) ? state.progress.foundHearts : [];
      state.progress.playedSongs = Array.isArray(state.progress.playedSongs) ? state.progress.playedSongs : [];
      state.progress.achievements = Array.isArray(state.progress.achievements) ? state.progress.achievements : [];
      if (saved.player && Number.isFinite(saved.player.x) && Number.isFinite(saved.player.y)) {
        state.player.x = clamp(saved.player.x, 60, WORLD.width - 60);
        state.player.y = clamp(saved.player.y, 80, WORLD.height - 50);
      }
      if (Number.isInteger(saved.songIndex)) {
        state.songIndex = clamp(saved.songIndex, 0, GAME_CONTENT.songs.length - 1);
      }
    } catch {
      state.progress = defaultProgress();
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          progress: state.progress,
          player: { x: state.player.x, y: state.player.y },
          songIndex: state.songIndex
        })
      );
    } catch {
      // LocalStorage bisa gagal di mode browser tertentu; game tetap bisa dimainkan.
    }
  }

  function finishLoading() {
    state.ready = true;
    elements.loading.classList.add("is-hidden");
    elements.app.classList.remove("is-loading");
  }

  function enterWorld() {
    state.entered = true;
    elements.opening.classList.add("is-entering");
    state.camera.introScale = 1.28;
    ensureAudio();
    playSong(state.songIndex, true);
    showToast("Gunakan WASD/Arrow Keys. Di HP pakai joystick virtual.");
  }

  function setupEvents() {
    elements.enter.addEventListener("click", enterWorld);
    elements.dialogClose.addEventListener("click", closeDialog);
    elements.modalClose.addEventListener("click", closeModal);
    elements.secretButton.addEventListener("click", (event) => {
      event.stopPropagation();
      tryAction("secret", true);
    });

    document.querySelectorAll(".interactable-zone").forEach((zone) => {
      zone.addEventListener("click", (event) => {
        const action = zone.dataset.action;
        if (!action || action === "secret") return;
        event.stopPropagation();
        tryAction(action, true);
      });
    });

    window.addEventListener("keydown", (event) => {
      if (handleMiniGameKey(event.key)) {
        event.preventDefault();
        return;
      }

      const key = normalizeKey(event.key);
      if (key) {
        state.keys.add(key);
        event.preventDefault();
      }

      if ((event.key === "e" || event.key === "E" || event.key === "Enter") && !isUIOpen()) {
        if (state.nearest) {
          tryAction(state.nearest.action);
          event.preventDefault();
        }
      }

      if (event.key === "Escape") {
        if (elements.modal.classList.contains("is-open")) closeModal();
        if (elements.dialog.classList.contains("is-open")) closeDialog();
      }
    });

    window.addEventListener("keyup", (event) => {
      const key = normalizeKey(event.key);
      if (key) state.keys.delete(key);
    });

    elements.mobileControls.querySelectorAll("button").forEach((button) => {
      const dir = button.dataset.dir;
      const setPressed = (value) => {
        if (dir === "act" && value) {
          if (state.nearest && !isUIOpen()) tryAction(state.nearest.action);
          return;
        }
        if (dir in state.touch) state.touch[dir] = value;
      };
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        setPressed(true);
      });
      button.addEventListener("pointerup", () => setPressed(false));
      button.addEventListener("pointercancel", () => setPressed(false));
      button.addEventListener("pointerleave", () => setPressed(false));
    });

    window.addEventListener("resize", resize);
    window.addEventListener("beforeunload", saveProgress);
  }

  function normalizeKey(key) {
    const map = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
      w: "up",
      W: "up",
      s: "down",
      S: "down",
      a: "left",
      A: "left",
      d: "right",
      D: "right",
      Shift: "run"
    };
    return map[key] || null;
  }

  function setupCanvas() {
    const ctx = elements.fxCanvas.getContext("2d");
    elements.fxCanvas._ctx = ctx;
    resize();
  }

  function resize() {
    elements.fxCanvas.width = window.innerWidth * devicePixelRatio;
    elements.fxCanvas.height = window.innerHeight * devicePixelRatio;
    elements.fxCanvas.style.width = `${window.innerWidth}px`;
    elements.fxCanvas.style.height = `${window.innerHeight}px`;
    const ctx = elements.fxCanvas._ctx;
    if (ctx) ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    updateCamera();
  }

  function setupDecor() {
    const rnd = seededRandom(42);

    const trees = [
      [245, 260, "pink"], [335, 240, ""], [475, 250, "pink"], [1640, 560, ""],
      [1730, 590, "pink"], [1845, 565, ""], [1955, 620, ""], [2030, 725, "pink"],
      [1550, 700, ""], [1660, 780, ""], [1820, 825, "pink"], [1980, 870, ""],
      [260, 1210, ""], [170, 1350, "pink"], [1280, 1295, ""], [1395, 1330, "pink"]
    ];
    trees.forEach(([x, y, variant]) => addWorldNode("tree" + (variant ? ` ${variant}` : ""), x, y));

    for (let i = 0; i < 90; i += 1) {
      const inGarden = i < 44;
      const x = inGarden ? 500 + rnd() * 430 : 90 + rnd() * (WORLD.width - 180);
      const y = inGarden ? 850 + rnd() * 285 : 140 + rnd() * (WORLD.height - 260);
      const flower = addWorldNode("flower" + (rnd() > 0.58 ? " blue" : ""), x, y);
      flower.style.animationDelay = `${rnd() * 2}s`;
    }

    for (let i = 0; i < 130; i += 1) {
      const grass = addWorldNode("grass", 70 + rnd() * (WORLD.width - 140), 130 + rnd() * (WORLD.height - 230));
      grass.style.animationDelay = `${rnd() * 1.8}s`;
    }

    [
      [680, 705], [930, 705], [1180, 705], [1430, 705], [650, 1030],
      [1165, 990], [1455, 495], [1760, 520], [455, 740]
    ].forEach(([x, y]) => addWorldNode("lamp", x, y));

    [
      [180, 150, 0], [760, 110, 8], [1420, 155, 16], [1900, 105, 23]
    ].forEach(([x, y, delay]) => {
      const cloud = addWorldNode("cloud", x, y);
      cloud.style.animationDelay = `${delay}s`;
    });

    [
      [300, 185, 0], [980, 230, 4], [1530, 190, 8]
    ].forEach(([x, y, delay]) => {
      const bird = addWorldNode("bird", x, y);
      bird.style.animationDelay = `${delay}s`;
    });

    for (let i = 0; i < 18; i += 1) {
      const fly = addWorldNode("firefly", 1430 + rnd() * 540, 220 + rnd() * 300);
      fly.style.animationDelay = `${rnd() * 5}s`;
    }
  }

  function setupPickups() {
    HEARTS.forEach((heart) => {
      const node = addWorldNode("pickup-heart", heart.x, heart.y, elements.pickupLayer);
      node.dataset.id = heart.id;
      node.style.animationDelay = `${Math.random() * 1.2}s`;
      if (state.progress.foundHearts.includes(heart.id)) node.classList.add("is-found");
      node.addEventListener("click", (event) => {
        event.stopPropagation();
        collectHeart(heart.id, true);
      });
    });
  }

  function setupNpcs() {
    GAME_CONTENT.npcs.forEach((npc) => {
      const node = addWorldNode("npc", npc.x, npc.y, elements.npcLayer);
      node.dataset.face = npc.face;
      node.dataset.id = npc.id;
      node.addEventListener("click", (event) => {
        event.stopPropagation();
        const closeEnough = distance(state.player.x, state.player.y, npc.x, npc.y) < 150;
        if (closeEnough) speakNpc(npc);
        else showToast(`Dekati ${npc.title} dulu.`);
      });
      INTERACTABLES.push({
        id: npc.id,
        label: npc.title,
        x: npc.x,
        y: npc.y,
        radius: 135,
        action: `npc:${npc.id}`
      });
    });
  }

  function addWorldNode(className, x, y, parent = elements.decorLayer) {
    const node = document.createElement("span");
    node.className = className;
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    parent.appendChild(node);
    return node;
  }

  function seededRandom(seed) {
    let value = seed;
    return () => {
      value = (value * 1664525 + 1013904223) % 4294967296;
      return value / 4294967296;
    };
  }

  function gameLoop(now) {
    const dt = Math.min((now - state.lastFrame) / 1000, 0.05);
    state.lastFrame = now;

    if (state.ready) {
      updateTimeOfDay();
      if (state.entered && !isUIOpen()) updatePlayer(dt);
      updateNearest();
      checkHeartProximity();
      updateCamera();
      renderPlayer();
    }

    requestAnimationFrame(gameLoop);
  }

  function updatePlayer(dt) {
    let dx = 0;
    let dy = 0;
    if (state.keys.has("left") || state.touch.left) dx -= 1;
    if (state.keys.has("right") || state.touch.right) dx += 1;
    if (state.keys.has("up") || state.touch.up) dy -= 1;
    if (state.keys.has("down") || state.touch.down) dy += 1;

    if (dx || dy) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      const running = state.keys.has("run") || state.touch.run;
      const speed = running ? 345 : 225;
      state.player.x = clamp(state.player.x + dx * speed * dt, 45, WORLD.width - 45);
      state.player.y = clamp(state.player.y + dy * speed * dt, 78, WORLD.height - 34);
      state.player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
      state.player.moving = true;
    } else {
      state.player.moving = false;
    }
  }

  function renderPlayer() {
    elements.player.style.transform = `translate3d(${state.player.x - 22}px, ${state.player.y - 56}px, 0)`;
    elements.player.classList.toggle("is-moving", state.player.moving);
    elements.player.classList.remove("facing-up", "facing-down", "facing-left", "facing-right");
    elements.player.classList.add(`facing-${state.player.dir}`);
  }

  function updateCamera() {
    const baseScale = window.innerWidth < 700 ? 0.78 : 0.92;
    if (state.camera.introScale > baseScale) {
      state.camera.introScale += (baseScale - state.camera.introScale) * 0.035;
    }
    const targetScale = state.camera.endingZoom || Math.max(baseScale, state.camera.introScale);
    state.camera.scale += (targetScale - state.camera.scale) * 0.08;

    const scaledW = WORLD.width * state.camera.scale;
    const scaledH = WORLD.height * state.camera.scale;
    const targetX = window.innerWidth / 2 - state.player.x * state.camera.scale;
    const targetY = window.innerHeight / 2 - state.player.y * state.camera.scale;
    const minX = Math.min(0, window.innerWidth - scaledW);
    const minY = Math.min(0, window.innerHeight - scaledH);

    state.camera.x += (clamp(targetX, minX, 0) - state.camera.x) * 0.1;
    state.camera.y += (clamp(targetY, minY, 0) - state.camera.y) * 0.1;
    elements.world.style.transform = `translate3d(${state.camera.x}px, ${state.camera.y}px, 0) scale(${state.camera.scale})`;
  }

  function updateNearest() {
    let best = null;
    let bestDistance = Infinity;
    for (const item of INTERACTABLES) {
      const d = distance(state.player.x, state.player.y, item.x, item.y);
      if (d < item.radius && d < bestDistance) {
        best = item;
        bestDistance = d;
      }
    }
    state.nearest = best;
    if (best) {
      elements.hint.innerHTML = `Tekan <b>E</b> untuk ${best.label}.`;
    } else {
      elements.hint.innerHTML = "Jelajahi dunia. Dekati sesuatu, lalu tekan <b>E</b>.";
    }
  }

  function tryAction(action, fromClick = false) {
    if (!state.entered || isUIOpen()) return;
    const item = INTERACTABLES.find((candidate) => candidate.action === action);
    if (fromClick && item && distance(state.player.x, state.player.y, item.x, item.y) > item.radius + 40) {
      showToast(`Dekati ${item.label} dulu.`);
      return;
    }
    runAction(action);
  }

  function runAction(action) {
    state.progress.interactions += 1;
    saveProgress();
    checkAchievements();

    if (action.startsWith("npc:")) {
      const npc = GAME_CONTENT.npcs.find((item) => item.id === action.split(":")[1]);
      if (npc) speakNpc(npc);
      return;
    }

    const actions = {
      house: openHouse,
      gallery: openGallery,
      music: openMusicRoom,
      mystery: openMysteryRoom,
      playground: openPlayground,
      mailbox: openMailbox,
      lake: openLake,
      ending: startEnding,
      hidden: openHiddenObject,
      forest: openForest,
      secret: activateSecret
    };
    if (actions[action]) actions[action]();
  }

  function speakNpc(npc) {
    showDialog({
      title: npc.title,
      text: npc.text,
      avatar: npc.face,
      actions: [{ label: "Makasih", onClick: closeDialog }]
    });
  }

  function openHouse() {
    showDialog({
      title: "Rumah Kecil",
      text: "Rumah ini nyimpen dua permainan kecil. Satu buat nangkap hati, satu lagi buat cocok cocokin kartu kenangan.",
      avatar: "🏠",
      actions: [
        { label: "Catch Hearts", onClick: () => { closeDialog(); openCatchHearts(); } },
        { label: "Memory Card", onClick: () => { closeDialog(); openMemoryCard(); } },
        { label: "Quiz", onClick: () => { closeDialog(); openQuiz(); } },
        { label: "Nanti dulu", onClick: closeDialog }
      ]
    });
  }

  function openLake() {
    showDialog({
      title: "Danau Kecil",
      text: "airnya bisa kamu injek wkwk.",
      avatar: "🌊",
      actions: [{ label: "Lanjut jalan", onClick: closeDialog }]
    });
  }

  function openForest() {
    showDialog({
      title: "Hutan Kecil",
      text: "Daunnya sengaja dibuat gampang gugur biar selalu ada daun baru yang jatuh",
      avatar: "🌳",
      actions: [{ label: "Manis juga", onClick: closeDialog }]
    });
  }

  function openPlayground() {
    const wrap = createModalShell("Playground", "Coba sentuh mainannya. Dunia kecil ini suka bereaksi kalau Dhya penasaran.");
    const actions = document.createElement("div");
    actions.className = "playground-actions";
    [
      ["Ayunan", "Ayunannya jalan sendiri sebentar, kayak lagi nyapa."],
      ["Perosotan", "Whoosh. Perosotannya terlalu semangat."],
      ["Balon", "Balonnya naik pelan sambil bawa satu doa kecil."]
    ].forEach(([label, message]) => {
      actions.appendChild(makeButton(label, "text-btn", () => {
        showToast(message);
        spawnConfetti(45);
        spawnHeartRain(16);
        beep(720, 0.08, "triangle");
      }));
    });
    wrap.appendChild(actions);
    openModal(wrap);
  }

  function openMailbox() {
    if (!allMemoriesDone()) {
      showDialog({
        title: "Kotak Surat",
        text: `Suratnya masih dikunci oleh kenangan. Selesaikan dulu:\n${missingQuestText()}`,
        avatar: "📮",
        actions: [{ label: "Oke", onClick: closeDialog }]
      });
      return;
    }

    if (!state.progress.letter) {
      state.progress.letter = true;
      saveProgress();
      renderQuests();
      showAchievement("letter", "🏆 Penemu Surat");
      spawnConfetti(70);
    }

    showDialog({
      title: "Kotak Surat",
      text: "Kamu nemu surat terakhir. Sekarang bukit malam sudah nunggu.",
      avatar: "📮",
      actions: [
        { label: "Ke Bukit Malam", onClick: () => { closeDialog(); guideToHill(); } },
        { label: "Jalan sendiri", onClick: closeDialog }
      ]
    });
  }

  function guideToHill() {
    showToast("Bukit Malam ada di kanan atas map.");
  }

  function openGallery() {
    const wrap = createModalShell("Galeri", "Foto-foto kecil digantung di sini. Klik satu buat diperbesar.");
    const grid = document.createElement("div");
    grid.className = "gallery-grid";

    GAME_CONTENT.photos.forEach((photo, index) => {
      const tile = document.createElement("button");
      tile.className = "photo-tile";
      tile.type = "button";
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = `Foto ${index + 1}`;
      const caption = document.createElement("span");
      caption.textContent = photo.caption;
      tile.append(img, caption);
      tile.addEventListener("click", () => openPhoto(photo, index));
      grid.appendChild(tile);
    });

    const puzzleButton = makeButton("Main Puzzle Foto", "primary-btn", openPuzzle);
    wrap.append(grid, puzzleButton);
    openModal(wrap);
  }

  function openPhoto(photo, index) {
    if (index === 0 && !state.progress.photoFirst) {
      state.progress.photoFirst = true;
      saveProgress();
      renderQuests();
      showAchievement("photo", "🏆 Pembuka Album");
    }

    const wrap = document.createElement("div");
    wrap.className = "photo-large";
    const title = document.createElement("h2");
    title.textContent = `Foto ${index + 1}`;
    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = `Foto ${index + 1}`;
    const caption = document.createElement("p");
    caption.textContent = photo.caption;
    const back = makeButton("Kembali ke Galeri", "text-btn", openGallery);
    wrap.append(title, img, caption, back);
    openModal(wrap);
  }

  function openMusicRoom() {
    const wrap = createModalShell("Music Room", "Gramofonnya bisa muter lagu offline. Pilih lagu, lalu coba rhythm game kecilnya.");
    const gramophone = document.createElement("div");
    gramophone.className = "gramophone";
    gramophone.textContent = "♬";
    const controls = document.createElement("div");
    controls.className = "music-controls";

    GAME_CONTENT.songs.forEach((song, index) => {
      controls.appendChild(makeButton(song.title, index === state.songIndex ? "primary-btn" : "text-btn", () => {
        playSong(index);
        openMusicRoom();
      }));
    });
    controls.appendChild(makeButton("Rhythm Game", "primary-btn", openRhythmGame));
    wrap.append(gramophone, controls);
    openModal(wrap);
  }

  function playSong(index, quiet = false) {
    const song = GAME_CONTENT.songs[index];
    if (!song) return;
    state.songIndex = index;
    elements.bgm.src = song.src;
    elements.bgm.volume = 0.34;
    elements.bgm.loop = true;
    elements.bgm.play().catch(() => {
      if (!quiet) showToast("Klik tombol lagu sekali lagi kalau browser menahan autoplay.");
    });
    if (!state.progress.playedSongs.includes(song.title)) {
      state.progress.playedSongs.push(song.title);
      saveProgress();
    }
    if (!quiet) showToast(`Memutar: ${song.title}`);
  }

  function openCatchHearts() {
    closeMiniGame();
    const wrap = createModalShell("Catch Hearts", "Gerakkan keranjang dengan mouse/sentuh layar. Tangkap 8 hati sebelum waktunya habis.");
    const stats = document.createElement("div");
    stats.className = "game-stats";
    stats.innerHTML = "<span>Hati: <b id='catchScore'>0</b>/8</span><span>Waktu: <b id='catchTime'>25</b>s</span>";
    const area = document.createElement("div");
    area.className = "catch-area";
    const basket = document.createElement("div");
    basket.className = "catch-basket";
    area.appendChild(basket);
    wrap.append(stats, area);
    openModal(wrap);

    const game = {
      type: "catch",
      area,
      basket,
      score: 0,
      time: 25,
      basketX: 50,
      hearts: [],
      running: true,
      lastSpawn: 0,
      raf: 0
    };
    activeMiniGame = game;

    const moveBasket = (clientX) => {
      const rect = area.getBoundingClientRect();
      const x = clamp(clientX - rect.left, 46, rect.width - 46);
      game.basketX = x;
      basket.style.left = `${x}px`;
    };
    area.addEventListener("pointermove", (event) => moveBasket(event.clientX));
    area.addEventListener("pointerdown", (event) => moveBasket(event.clientX));

    const started = performance.now();
    const tick = (now) => {
      if (!game.running) return;
      game.time = Math.max(0, 25 - Math.floor((now - started) / 1000));
      const timeNode = $("#catchTime");
      const scoreNode = $("#catchScore");
      if (timeNode) timeNode.textContent = String(game.time);
      if (scoreNode) scoreNode.textContent = String(game.score);

      if (now - game.lastSpawn > 570) {
        spawnCatchHeart(game);
        game.lastSpawn = now;
      }
      moveCatchHearts(game);

      if (game.score >= 8) {
        finishCatchHearts(true);
        return;
      }
      if (game.time <= 0) {
        finishCatchHearts(false);
        return;
      }
      game.raf = requestAnimationFrame(tick);
    };
    game.raf = requestAnimationFrame(tick);
  }

  function spawnCatchHeart(game) {
    const heart = document.createElement("div");
    heart.className = "catch-heart";
    heart.textContent = "❤";
    heart.style.left = `${20 + Math.random() * (game.area.clientWidth - 50)}px`;
    heart.style.top = "-34px";
    game.area.appendChild(heart);
    game.hearts.push({ node: heart, y: -34, speed: 120 + Math.random() * 90 });
  }

  function moveCatchHearts(game) {
    const areaRect = game.area.getBoundingClientRect();
    const basketRect = game.basket.getBoundingClientRect();
    game.hearts = game.hearts.filter((heart) => {
      heart.y += heart.speed / 60;
      heart.node.style.top = `${heart.y}px`;
      const rect = heart.node.getBoundingClientRect();
      const caught = rect.bottom > basketRect.top && rect.left < basketRect.right && rect.right > basketRect.left;
      if (caught) {
        heart.node.remove();
        game.score += 1;
        beep(660, 0.05, "sine");
        return false;
      }
      if (rect.top > areaRect.bottom) {
        heart.node.remove();
        return false;
      }
      return true;
    });
  }

  function finishCatchHearts(won) {
    if (!activeMiniGame || activeMiniGame.type !== "catch") return;
    activeMiniGame.running = false;
    cancelAnimationFrame(activeMiniGame.raf);
    if (won) {
      state.progress.catchHearts = true;
      saveProgress();
      showAchievement("catch", "🏆 Penangkap Hati");
      spawnHeartRain(35);
      showToast("Catch Hearts selesai!");
    } else {
      showToast("Belum berhasil. coba lagiii.");
    }
    activeMiniGame = null;
  }

  function openMemoryCard() {
    closeMiniGame();
    const wrap = createModalShell("Memory Card", "Cocokkan semua kartu yang sama.");
    const grid = document.createElement("div");
    grid.className = "memory-grid";
    const symbols = shuffle(["🌸", "⭐", "📷", "🎵", "🎁", "🤍", "🌸", "⭐", "📷", "🎵", "🎁", "🤍"]);
    const game = { type: "memory", first: null, lock: false, matched: 0 };
    activeMiniGame = game;

    symbols.forEach((symbol, index) => {
      const card = document.createElement("button");
      card.className = "memory-card";
      card.type = "button";
      card.dataset.symbol = symbol;
      card.dataset.index = String(index);
      card.textContent = "?";
      card.addEventListener("click", () => flipMemoryCard(card, game));
      grid.appendChild(card);
    });

    wrap.appendChild(grid);
    openModal(wrap);
  }

  function flipMemoryCard(card, game) {
    if (game.lock || card.classList.contains("is-open") || card.classList.contains("is-matched")) return;
    card.classList.add("is-open");
    card.textContent = card.dataset.symbol;
    beep(520, 0.045, "triangle");

    if (!game.first) {
      game.first = card;
      return;
    }

    if (game.first.dataset.symbol === card.dataset.symbol) {
      game.first.classList.add("is-matched");
      card.classList.add("is-matched");
      game.first = null;
      game.matched += 2;
      if (game.matched >= 12) {
        completeFlag("memory", "Memory Card selesai!");
        showAchievement("memory", "ingatann Maniss, kaya dhyaa");
        activeMiniGame = null;
      }
      return;
    }

    game.lock = true;
    setTimeout(() => {
      game.first.classList.remove("is-open");
      card.classList.remove("is-open");
      game.first.textContent = "?";
      card.textContent = "?";
      game.first = null;
      game.lock = false;
    }, 650);
  }

  function openPuzzle() {
    closeMiniGame();
    const wrap = createModalShell("Puzzle Foto", "Susun potongan foto sampai urut. Klik dua potongan untuk menukar");
    const board = document.createElement("div");
    board.className = "puzzle-board";
    const image = GAME_CONTENT.photos[0].src;
    let order = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    if (order.every((value, index) => value === index)) order = shuffle(order);
    const game = { type: "puzzle", selected: null, order, image };
    activeMiniGame = game;

    const render = () => {
      board.innerHTML = "";
      game.order.forEach((tileIndex, position) => {
        const tile = document.createElement("button");
        tile.className = "puzzle-tile";
        tile.type = "button";
        tile.draggable = true;
        tile.dataset.position = String(position);
        tile.dataset.tile = String(tileIndex);
        tile.textContent = String(tileIndex + 1);
        tile.style.setProperty("--puzzle-image", `url("${image}")`);
        const x = tileIndex % 3;
        const y = Math.floor(tileIndex / 3);
        tile.style.backgroundPosition = `${x * -100}% ${y * -100}%`;
        tile.addEventListener("click", () => clickPuzzleTile(tile, game, render));
        tile.addEventListener("dragstart", (event) => event.dataTransfer.setData("text/plain", tile.dataset.position));
        tile.addEventListener("dragover", (event) => event.preventDefault());
        tile.addEventListener("drop", (event) => {
          event.preventDefault();
          const from = Number(event.dataTransfer.getData("text/plain"));
          const to = Number(tile.dataset.position);
          swapPuzzle(game, from, to, render);
        });
        board.appendChild(tile);
      });
    };

    render();
    wrap.appendChild(board);
    openModal(wrap);
  }

  function clickPuzzleTile(tile, game, render) {
    const position = Number(tile.dataset.position);
    if (game.selected === null) {
      game.selected = position;
      tile.classList.add("is-selected");
      return;
    }
    if (game.selected === position) {
      game.selected = null;
      tile.classList.remove("is-selected");
      return;
    }
    swapPuzzle(game, game.selected, position, render);
    game.selected = null;
  }

  function swapPuzzle(game, from, to, render) {
    [game.order[from], game.order[to]] = [game.order[to], game.order[from]];
    beep(420, 0.04, "triangle");
    render();
    if (game.order.every((value, index) => value === index)) {
      completeFlag("puzzle", "Puzzle foto selesai!");
      showAchievement("puzzle", "🏆 Raja Puzzle");
      spawnConfetti(80);
      activeMiniGame = null;
    }
  }

  function openHiddenObject() {
    closeMiniGame();
    const wrap = createModalShell("Hidden Object", "Cari lima benda tersembunyi di taman mini ini.");
    const stats = document.createElement("div");
    stats.className = "game-stats";
    stats.innerHTML = "<span>Ditemukan: <b id='hiddenFound'>0</b>/5</span>";
    const panel = document.createElement("div");
    panel.className = "hidden-panel";
    const objects = [
      ["📷", 18, 22], ["🎵", 72, 18], ["🔑", 44, 62], ["⭐", 78, 70], ["🤍", 24, 76]
    ];
    let found = 0;

    objects.forEach(([icon, left, top]) => {
      const item = document.createElement("button");
      item.className = "hidden-search-item";
      item.type = "button";
      item.textContent = icon;
      item.style.left = `${left}%`;
      item.style.top = `${top}%`;
      item.addEventListener("click", () => {
        item.remove();
        found += 1;
        $("#hiddenFound").textContent = String(found);
        beep(640, 0.05, "sine");
        if (found >= objects.length) {
          completeFlag("hidden", "Semua benda taman ditemukan!");
          showAchievement("hidden", "🏆 Mata Jeli");
          activeMiniGame = null;
        }
      });
      panel.appendChild(item);
    });

    wrap.append(stats, panel);
    activeMiniGame = { type: "hidden" };
    openModal(wrap);
  }

  function openQuiz() {
    closeMiniGame();
    const game = { type: "quiz", index: 0, correct: 0 };
    activeMiniGame = game;
    renderQuiz(game);
  }

  function renderQuiz(game) {
    const item = GAME_CONTENT.quiz[game.index];
    const wrap = createModalShell(`Quiz ${game.index + 1}/${GAME_CONTENT.quiz.length}`, item.question);
    const options = document.createElement("div");
    options.className = "quiz-options";
    item.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.className = "quiz-option";
      button.type = "button";
      button.textContent = option;
      button.addEventListener("click", () => {
        const correct = index === item.answer;
        button.classList.add(correct ? "is-correct" : "is-wrong");
        if (correct) game.correct += 1;
        setTimeout(() => {
          game.index += 1;
          if (game.index >= GAME_CONTENT.quiz.length) {
            completeFlag("quiz", "Quiz selesai!");
            showAchievement("quiz", "🏆 Jawaban selesaii");
            activeMiniGame = null;
            closeModal();
            return;
          }
          renderQuiz(game);
        }, 520);
      });
      options.appendChild(button);
    });
    wrap.appendChild(options);
    openModal(wrap);
  }

  function openRhythmGame() {
    closeMiniGame();
    const wrap = createModalShell("Rhythm Game", "Tekan tombol yang menyala mengikuti urutan.");
    const stage = document.createElement("div");
    stage.className = "rhythm-stage";
    const stats = document.createElement("div");
    stats.className = "game-stats";
    stats.innerHTML = "<span>Combo: <b id='rhythmCombo'>0</b>/12</span>";
    const lanes = document.createElement("div");
    lanes.className = "rhythm-lanes";
    const keys = [
      ["ArrowLeft", "←"], ["ArrowUp", "↑"], ["ArrowDown", "↓"], ["ArrowRight", "→"]
    ];
    const sequence = ["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight", "ArrowUp", "ArrowRight", "ArrowLeft", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
    const game = { type: "rhythm", index: 0, sequence, buttons: new Map() };
    activeMiniGame = game;

    keys.forEach(([key, label]) => {
      const button = document.createElement("button");
      button.className = "rhythm-key";
      button.type = "button";
      button.textContent = label;
      button.addEventListener("click", () => rhythmInput(key));
      lanes.appendChild(button);
      game.buttons.set(key, button);
    });

    stage.append(stats, lanes);
    wrap.appendChild(stage);
    openModal(wrap);
    updateRhythmActive(game);
  }

  function rhythmInput(key) {
    if (!activeMiniGame || activeMiniGame.type !== "rhythm") return false;
    const game = activeMiniGame;
    const expected = game.sequence[game.index];
    const button = game.buttons.get(key);
    if (!button) return false;

    if (key === expected) {
      button.classList.add("is-hit");
      setTimeout(() => button.classList.remove("is-hit"), 150);
      game.index += 1;
      $("#rhythmCombo").textContent = String(game.index);
      beep(520 + game.index * 32, 0.055, "sine");
      if (game.index >= game.sequence.length) {
        completeFlag("rhythm", "Rhythm Game selesai!");
        showAchievement("rhythm", "🏆 Irama Passs");
        spawnConfetti(65);
        activeMiniGame = null;
        return true;
      }
      updateRhythmActive(game);
    } else {
      game.index = Math.max(0, game.index - 1);
      $("#rhythmCombo").textContent = String(game.index);
      beep(180, 0.08, "sawtooth");
      updateRhythmActive(game);
    }
    return true;
  }

  function updateRhythmActive(game) {
    game.buttons.forEach((button) => button.classList.remove("is-active"));
    const active = game.buttons.get(game.sequence[game.index]);
    if (active) active.classList.add("is-active");
  }

  function handleMiniGameKey(key) {
    if (!activeMiniGame) return false;
    if (activeMiniGame.type === "rhythm") {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(key)) return rhythmInput(key);
    }
    if (activeMiniGame.type === "catch") {
      if (key === "ArrowLeft" || key === "a" || key === "A") {
        activeMiniGame.basketX = clamp(activeMiniGame.basketX - 36, 46, activeMiniGame.area.clientWidth - 46);
        activeMiniGame.basket.style.left = `${activeMiniGame.basketX}px`;
        return true;
      }
      if (key === "ArrowRight" || key === "d" || key === "D") {
        activeMiniGame.basketX = clamp(activeMiniGame.basketX + 36, 46, activeMiniGame.area.clientWidth - 46);
        activeMiniGame.basket.style.left = `${activeMiniGame.basketX}px`;
        return true;
      }
    }
    return false;
  }

  function openMysteryRoom() {
    closeMiniGame();
    const wrap = createModalShell("Mystery Room", "Ruangan gelap. Cari kunci, lalu buka kotak hadiah.");
    const stage = document.createElement("div");
    stage.className = "mystery-stage";
    const key = document.createElement("button");
    key.className = "mystery-key";
    key.type = "button";
    key.textContent = "🔑";
    const gift = document.createElement("button");
    gift.className = "mystery-gift";
    gift.type = "button";
    gift.textContent = "🎁";
    let hasKey = false;

    key.addEventListener("click", () => {
      hasKey = true;
      key.remove();
      gift.classList.add("is-ready");
      showToast("Kunci ditemukan!");
      beep(780, 0.07, "triangle");
    });
    gift.addEventListener("click", () => {
      if (!hasKey) {
        showToast("Cari kuncinya dulu.");
        return;
      }
      completeFlag("mystery", "Kotak hadiah terbuka!");
      showAchievement("mystery", "🏆 Penemu Rahasia");
      spawnConfetti(90);
      spawnHeartRain(22);
      activeMiniGame = null;
    });

    stage.append(key, gift);
    wrap.appendChild(stage);
    activeMiniGame = { type: "mystery" };
    openModal(wrap);
  }

  function activateSecret() {
    if (!state.progress.secret) {
      state.progress.secret = true;
      saveProgress();
      showAchievement("secret", "🏆 Si Penasaran");
    }
    const blackout = document.createElement("div");
    blackout.className = "lights-out";
    document.body.appendChild(blackout);
    document.body.classList.add("screen-shake");
    setTimeout(() => document.body.classList.remove("screen-shake"), 750);
    setTimeout(() => blackout.remove(), 2500);
    spawnConfetti(120);
    spawnHeartRain(60);
    beep(140, 0.08, "sawtooth");
    setTimeout(() => {
      showDialog({
        title: "Jangan Dipencet",
        text: "Hahaha...\nAku tau kamu bakal pencet.",
        avatar: "✨",
        actions: [{ label: "Ketahuan", onClick: closeDialog }]
      });
    }, 680);
  }

  function startEnding() {
    if (!allQuestsDone()) {
      showDialog({
        title: "Bukit Malam",
        text: `Bukitnya indah, tapi ending belum kebuka.\n${state.progress.letter ? "Masih ada quest yang belum selesai." : "Cari surat di kotak surat setelah semua kenangan terbuka."}`,
        avatar: "⭐",
        actions: [
          { label: "Lihat quest", onClick: closeDialog },
          { label: "Buka Quiz", onClick: () => { closeDialog(); openQuiz(); } }
        ]
      });
      return;
    }

    state.timeName = "Sore";
    elements.game.classList.remove("time-night", "time-morning");
    elements.game.classList.add("time-evening");
    elements.timeBadge.textContent = "Sore";
    state.player.x = 1660;
    state.player.y = 390;
    state.player.dir = "down";
    state.camera.endingZoom = window.innerWidth < 700 ? 0.68 : 0.74;
    renderPlayer();
    showToast("Dhya duduk di bukit. Langit pelan-pelan jadi hangat.");
    setTimeout(openEndingLetter, 1100);
  }

  function openEndingLetter() {
    const wrap = document.createElement("div");
    wrap.className = "ending-scene";
    const title = document.createElement("h2");
    title.className = "ending-title";
    title.textContent = "Surat Untuk Dhya";
    const intro = document.createElement("p");
    intro.textContent = "Matahari turun pelan. Dunia kecil ini jadi tenang.";
    const letter = document.createElement("div");
    letter.className = "letter";
    const actions = document.createElement("div");
    actions.className = "modal-actions";
    actions.style.justifyContent = "center";
    actions.style.marginTop = "14px";
    wrap.append(title, intro, letter, actions);
    openModal(wrap);

    typeText(letter, GAME_CONTENT.letter, 18, () => {
      const hug = makeButton("Hug Virtual, karna gabole hug beneran", "primary-btn", () => {
        spawnHeartRain(90);
        spawnConfetti(130);
        showEndingThanks(actions);
      });
      actions.appendChild(hug);
    });
  }

  function showEndingThanks(actions) {
    actions.innerHTML = "";
    const thanks = document.createElement("div");
    thanks.innerHTML = "<h3>Thank you for being part of my story.</h3><p>See You Again, Dhya 🤍</p>";
    actions.appendChild(thanks);
    beep(880, 0.08, "sine");
  }

  function typeText(target, text, speed, done) {
    target.textContent = "";
    let index = 0;
    const timer = setInterval(() => {
      target.textContent += text[index] || "";
      index += 1;
      if (index >= text.length) {
        clearInterval(timer);
        if (done) done();
      }
    }, speed);
  }

  function collectHeart(id, fromClick = false) {
    const heart = HEARTS.find((item) => item.id === id);
    if (!heart || state.progress.foundHearts.includes(id)) return;
    const closeEnough = distance(state.player.x, state.player.y, heart.x, heart.y) < 74;
    if (fromClick && !closeEnough) {
      showToast("Dekati hatinya dulu.");
      return;
    }
    state.progress.foundHearts.push(id);
    saveProgress();
    const node = elements.pickupLayer.querySelector(`[data-id="${id}"]`);
    if (node) node.classList.add("is-found");
    renderQuests();
    spawnHeartRain(12);
    beep(760, 0.07, "sine");
    showToast(`Hati ditemukan (${state.progress.foundHearts.length}/5).`);
    if (state.progress.foundHearts.length >= 5) {
      showAchievement("hearts", "🏆 Kolektor Hati");
    }
  }

  function checkHeartProximity() {
    HEARTS.forEach((heart) => {
      if (!state.progress.foundHearts.includes(heart.id) && distance(state.player.x, state.player.y, heart.x, heart.y) < 38) {
        collectHeart(heart.id);
      }
    });
  }

  function completeFlag(flag, message) {
    if (!state.progress[flag]) {
      state.progress[flag] = true;
      saveProgress();
      renderQuests();
      showToast(message);
      checkAchievements();
    }
  }

  function renderQuests() {
    elements.questList.innerHTML = "";
    QUESTS.forEach((quest) => {
      const done = quest.done(state.progress);
      const li = document.createElement("li");
      li.className = done ? "done" : "";
      li.innerHTML = `<span>${done ? "✅" : "⬜"}</span><span>${quest.label}</span>`;
      elements.questList.appendChild(li);
    });
  }

  function allMemoriesDone() {
    return QUESTS.filter((quest) => quest.id !== "letter").every((quest) => quest.done(state.progress));
  }

  function allQuestsDone() {
    return QUESTS.every((quest) => quest.done(state.progress));
  }

  function missingQuestText() {
    const missing = QUESTS
      .filter((quest) => quest.id !== "letter" && !quest.done(state.progress))
      .map((quest) => `- ${quest.label}`);
    return missing.length ? missing.join("\n") : "- Ambil suratnya di kotak ini.";
  }

  function checkAchievements() {
    if (state.progress.interactions >= 8) showAchievement("explorer", "🏆 Penjelajah Hebat", true);
    if (state.progress.memory && state.progress.puzzle) showAchievement("puzzle-king", "🏆 Raja Puzzle", true);
    if (allMemoriesDone()) showAchievement("memories", "🏆 Semua Kenangan Terbuka", true);
  }

  function showAchievement(id, title, quiet = false) {
    if (state.progress.achievements.includes(id)) return;
    state.progress.achievements.push(id);
    saveProgress();
    if (!quiet) spawnConfetti(40);
    const node = document.createElement("div");
    node.className = "achievement";
    node.textContent = title;
    elements.achievementStack.appendChild(node);
    setTimeout(() => node.remove(), 4200);
  }

  function showToast(message) {
    const node = document.createElement("div");
    node.className = "toast";
    node.textContent = message;
    elements.toastStack.appendChild(node);
    setTimeout(() => node.remove(), 4200);
  }

  function showDialog({ title, text, avatar, actions }) {
    elements.dialogTitle.textContent = title;
    elements.dialogText.textContent = text;
    elements.dialogAvatar.textContent = avatar || "✦";
    elements.dialogActions.innerHTML = "";
    (actions || [{ label: "Oke", onClick: closeDialog }]).forEach((action) => {
      elements.dialogActions.appendChild(makeButton(action.label, "text-btn", action.onClick));
    });
    elements.dialog.setAttribute("aria-hidden", "false");
    elements.dialog.classList.add("is-open");
  }

  function closeDialog() {
    elements.dialog.classList.remove("is-open");
    elements.dialog.setAttribute("aria-hidden", "true");
  }

  function openModal(content) {
    elements.modalContent.innerHTML = "";
    elements.modalContent.appendChild(content);
    elements.modal.setAttribute("aria-hidden", "false");
    elements.modal.classList.add("is-open");
  }

  function closeModal() {
    closeMiniGame();
    elements.modal.classList.remove("is-open");
    elements.modal.setAttribute("aria-hidden", "true");
    elements.modalContent.innerHTML = "";
  }

  function closeMiniGame(clear = true) {
    if (!activeMiniGame) return;
    if (activeMiniGame.raf) cancelAnimationFrame(activeMiniGame.raf);
    if (activeMiniGame.running !== undefined) activeMiniGame.running = false;
    if (clear) activeMiniGame = null;
  }

  function createModalShell(titleText, bodyText) {
    const wrap = document.createElement("div");
    const title = document.createElement("h2");
    title.textContent = titleText;
    const body = document.createElement("p");
    body.textContent = bodyText;
    wrap.append(title, body);
    return wrap;
  }

  function makeButton(label, className, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.addEventListener("click", onClick);
    return button;
  }

  function isUIOpen() {
    return elements.dialog.classList.contains("is-open") || elements.modal.classList.contains("is-open");
  }

  function updateTimeOfDay() {
    if (state.camera.endingZoom) return;
    const cycle = ((Date.now() - state.startedAt) % 105000) / 105000;
    let name = "Pagi";
    let className = "time-morning";
    if (cycle > 0.48 && cycle <= 0.72) {
      name = "Sore";
      className = "time-evening";
    } else if (cycle > 0.72) {
      name = "Malam";
      className = "time-night";
    }
    if (name !== state.timeName) {
      state.timeName = name;
      elements.game.classList.remove("time-morning", "time-evening", "time-night");
      elements.game.classList.add(className);
      elements.timeBadge.textContent = name;
      if (name === "Malam") spawnFireflyBurst();
    }
  }

  function spawnWeather() {
    if (!state.entered || isUIOpen()) return;
    const type = state.timeName === "Malam"
      ? (Math.random() > 0.45 ? "meteor" : "sakura")
      : (Math.random() > 0.55 ? "sakura" : Math.random() > 0.5 ? "leaf" : "rain");

    if (type === "meteor") {
      const meteor = addWorldNode("weather-particle meteor", state.player.x + 500, Math.max(70, state.player.y - 420));
      setTimeout(() => meteor.remove(), 1900);
      return;
    }

    const count = type === "rain" ? 42 : 18;
    for (let i = 0; i < count; i += 1) {
      const className = type === "rain" ? "weather-particle rain" : type === "leaf" ? "leaf" : "weather-particle sakura";
      const node = addWorldNode(className, state.player.x - 520 + Math.random() * 1040, state.player.y - 500 + Math.random() * 140);
      node.style.animationDelay = `${Math.random() * 1.2}s`;
      node.style.animationDuration = `${type === "rain" ? 0.75 + Math.random() * 0.3 : 5 + Math.random() * 3}s`;
      setTimeout(() => node.remove(), type === "rain" ? 1800 : 8500);
    }
  }

  function spawnAmbientHeart() {
    if (!state.entered || isUIOpen()) return;
    const node = addWorldNode("heart-float", state.player.x - 260 + Math.random() * 520, state.player.y - 20 + Math.random() * 80);
    setTimeout(() => node.remove(), 6200);
  }

  function spawnFireflyBurst() {
    for (let i = 0; i < 16; i += 1) {
      const fly = addWorldNode("firefly", state.player.x - 320 + Math.random() * 640, state.player.y - 240 + Math.random() * 420);
      fly.style.animationDelay = `${Math.random() * 2}s`;
      setTimeout(() => fly.remove(), 9000);
    }
  }

  function ensureAudio() {
    if (state.audioReady) return;
    state.audioReady = true;
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      audioContext.resume();
    } catch {
      audioContext = null;
    }
  }

  function beep(frequency, duration, type = "sine") {
    ensureAudio();
    if (!audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045, audioContext.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration + 0.02);
  }

  function spawnConfetti(count = 80) {
    for (let i = 0; i < count; i += 1) {
      particles.push({
        type: "confetti",
        x: window.innerWidth / 2 + (Math.random() - 0.5) * 120,
        y: window.innerHeight * 0.25 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 520,
        vy: -120 - Math.random() * 240,
        gravity: 720,
        life: 1.6 + Math.random() * 0.9,
        age: 0,
        size: 5 + Math.random() * 7,
        color: ["#ff8bb7", "#fff08a", "#8ed6f7", "#8ddf9b", "#ffffff"][Math.floor(Math.random() * 5)],
        spin: Math.random() * Math.PI
      });
    }
    runFx();
  }

  function spawnHeartRain(count = 40) {
    for (let i = 0; i < count; i += 1) {
      particles.push({
        type: "heart",
        x: Math.random() * window.innerWidth,
        y: -30 - Math.random() * window.innerHeight * 0.4,
        vx: (Math.random() - 0.5) * 80,
        vy: 80 + Math.random() * 180,
        gravity: 80,
        life: 3.2 + Math.random() * 1.6,
        age: 0,
        size: 16 + Math.random() * 18,
        color: ["#ff6d9f", "#ff9fc5", "#fff08a"][Math.floor(Math.random() * 3)]
      });
    }
    runFx();
  }

  function runFx() {
    if (fxRunning) return;
    fxRunning = true;
    let last = performance.now();
    const ctx = elements.fxCanvas._ctx;
    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particles = particles.filter((particle) => {
        particle.age += dt;
        particle.vy += particle.gravity * dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        const alpha = Math.max(0, 1 - particle.age / particle.life);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = particle.color;
        if (particle.type === "heart") {
          ctx.font = `${particle.size}px Arial`;
          ctx.fillText("❤", particle.x, particle.y);
        } else {
          ctx.translate(particle.x, particle.y);
          ctx.rotate(particle.spin + particle.age * 6);
          ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.62);
        }
        ctx.restore();
        return particle.age < particle.life;
      });
      if (particles.length) {
        requestAnimationFrame(draw);
      } else {
        fxRunning = false;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };
    requestAnimationFrame(draw);
  }

  function shuffle(array) {
    const copy = array.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function distance(x1, y1, x2, y2) {
    return Math.hypot(x1 - x2, y1 - y2);
  }

  init();
})();
