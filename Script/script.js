// =====================================================================
//  EDIT HERE: all texts of the game are in this block
// =====================================================================
const TEXTS = {
    hearts: [
        {
            title: "🎀 1-ci Hədiyyə",
            message: "Ad günün mübarək, ay baş bəlası! Yaxşı ki, varsan, yoxsa kimi əsəbiləşdirəcəkdim? 😂 Həmişə gül, kef elə, pulun bol olsun. Səni sevirik, nə qədər çətin olsa da! ❤️"
        },
        {
            title: "🎈 2-ci Hədiyyə",
            message: "Daha bir yaş da qocaldın, amma ağıllanmaqdan hələ də əsər-əlamət yoxdur. 😂 Nə edək, səni belə qəbul etmişik. Həmişə xoşbəxt ol, cibin dolu, başın bəladan uzaq olsun!"
        },
        {
            title: "💌 3-cü Hədiyyə",
            message: "Bacı, Allah səni bizə çox görməsin, amma bəzən səbrimizi də yoxlama da! 😂 Yaxşı ki, doğulmusan. Həmişə sağlam, xoşbəxt və kefli ol. Səni çox istəyirəm, dəlisən! ❤️"
        }
    ],
    finalTitle: "Ad günün mübarək! 🎂",
    finalMessage: "Bütün hədiyyələri topladın! 🎉\nYeni yaşın sənə bol gülüş, sağlamlıq və sevinc gətirsin.\nGojo da təsdiqləyir: bu gün ən güclü sənsən! ∞",
    introTitle: "Xoş gəldin! 🎂",
    introSteps: [
        ["🎮", "Gojo-nu D-Pad və ya ox düymələri ilə gəzdir"],
        ["💗", "3 qəlbi tap və üstündə ∞ düyməsini bas"],
        ["🎂", "Sonra ortadakı tortun yanına gəl və yenə ∞ bas"]
    ],
    introHint: "Yalnız açıq rəngli yollarla gəzmək olar ✨",
    introButton: "Başlayaq ✨",
    cakeNotReady: (left) => `Tortun şamlarını yandırmaq üçün daha ${left} qəlb lazımdır... 🕯️`,
    nothingHere: "Burada heç nə yoxdur...\nQəlbin üstünə gəl və ∞ bas!",
    alreadyCollected: "Bu hədiyyəni artıq açmısan! 😄"
};

// =====================================================================
//  VOICES: put mp3 files with these names into the "voices" folder.
//  If a file is missing, the game just skips it (no error).
// =====================================================================
const VOICES = {
    // one voice per heart (1st, 2nd, 3rd)
    hearts: [
        'gojo-yowai-mo.mp3',
        'saikyo.mp3',
        'Tenjou Tenge Yuiga Dokuson .mp3'
    ],
    // cake: these play one after another, then the birthday song
    final: [
        'domain 1.mp3',
        'domain 2.mp3'
    ]
};
const voicePath = name => './voices/' + encodeURIComponent(name);

// =====================================================================
//  BACKGROUND MUSIC: put an mp3 named "bg.mp3" into the "music" folder.
// =====================================================================
const MUSIC = {
    file: './music/bg.mp3',
    volume: 0.25,      // normal volume while playing
    duckVolume: 0.06   // quieter while Gojo is talking
};
const VOICE_VOLUME = 0.9;

// =====================================================================
//  COLORS of the game world (pastel night theme)
// =====================================================================
const COLORS = {
    grass: '#3b3470',
    grassDots: ['#4a4290', '#2f295c'],
    stars: ['#ffffff', '#ffd1ea', '#cfe9ff'],
    path: '#f6e3f0',
    pathSpeck: '#e8cde2',
    pathEdge: '#d9b8d6',
    hearts: ['#ff9ecf', '#7ec8ff', '#b493ff'],
    cakeBase: '#fff3f8',
    cakeIcing: '#ff9ecf',
    cakeDark: '#d97aa9',
    plate: '#c9e7ff',
    candle: ['#7ec8ff', '#b493ff', '#ffd27e'],
    flame: '#ffcf5c',
    flameCore: '#fff6d0'
};

// ----- constants & tile definitions -----
const TILE_SIZE = 32;
const WORLD_W = 16;
const WORLD_H = 16;

const TILE_GRASS = 0;
const TILE_PATH = 1;
const TILE_CAKE = 2;

const CAKE_X = 8, CAKE_Y = 8;

// ----- MAP -----
const groundMap = Array(WORLD_H).fill().map(() => Array(WORLD_W).fill(TILE_GRASS));

for (let y = 2; y <= 8; y++) groundMap[y][2] = TILE_PATH;
for (let x = 2; x <= 8; x++) groundMap[8][x] = TILE_PATH;
groundMap[CAKE_Y][CAKE_X] = TILE_CAKE;

// path to heart 1 (3,3)
groundMap[2][3] = TILE_PATH;
groundMap[3][3] = TILE_PATH;

// path to heart 2 (12,5)
for (let x = 9; x <= 12; x++) groundMap[8][x] = TILE_PATH;
for (let y = 5; y <= 7; y++) groundMap[y][12] = TILE_PATH;

// path to heart 3 (5,12)
for (let y = 9; y <= 12; y++) groundMap[y][8] = TILE_PATH;
for (let x = 5; x <= 7; x++) groundMap[12][x] = TILE_PATH;
for (let y = 5; y <= 11; y++) groundMap[y][5] = TILE_PATH;

groundMap[2][2] = TILE_PATH;

// ----- HEARTS -----
const ingredients = [
    { x: 3,  y: 3,  image: "pink-heart" },
    { x: 12, y: 5,  image: "blue-heart" },
    { x: 5,  y: 12, image: "lilac-heart" }
].map((h, i) => ({ ...h, color: COLORS.hearts[i], collected: false, ...TEXTS.hearts[i] }));

let collectedCount = 0;
let player = { x: 2, y: 2 };
let facingLeft = false;
let celebrated = false;

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;
canvas.setAttribute('tabindex', '0');

// ----- Gojo sprite -----
const gojoImg = new Image();
gojoImg.src = './assets/gojo_sprite.png';

// ----- Stars on the grass (fixed random positions) -----
const stars = [];
for (let i = 0; i < 40; i++) {
    const x = Math.floor(Math.random() * WORLD_W);
    const y = Math.floor(Math.random() * WORLD_H);
    if (groundMap[y][x] !== TILE_GRASS) continue;
    stars.push({
        x: x * TILE_SIZE + 4 + Math.floor(Math.random() * 24),
        y: y * TILE_SIZE + 4 + Math.floor(Math.random() * 24),
        c: COLORS.stars[i % COLORS.stars.length],
        phase: Math.random() * Math.PI * 2
    });
}

// =====================================================================
//  AUDIO (Web Audio beeps)
// =====================================================================
let audioCtx = null;

function enableAudio() {
    if (audioCtx) return true;
    try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        return true;
    } catch (e) {
        return false;
    }
}

function playBeep(freq, duration, vol, type = 'square', delay = 0) {
    if (!enableAudio()) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.start(t);
    osc.stop(t + duration);
}

function playMoveSound()    { playBeep(240, 0.05, 0.06); }
function playErrorSound()   { playBeep(150, 0.1, 0.08); playBeep(110, 0.15, 0.08, 'square', 0.06); }
function playPopupSound()   { playBeep(520, 0.06, 0.06, 'triangle'); playBeep(780, 0.1, 0.06, 'triangle', 0.05); }
function playCollectSound() {
    [660, 880, 1320].forEach((f, i) => playBeep(f, 0.12, 0.08, 'triangle', i * 0.07));
}

// "Happy Birthday" melody, chiptune style
function playBirthdaySong() {
    const G4 = 392, A4 = 440, B4 = 494, C5 = 523, D5 = 587, E5 = 659, F5 = 698, G5 = 784;
    const notes = [
        [G4, .2], [G4, .2], [A4, .4], [G4, .4], [C5, .4], [B4, .7],
        [G4, .2], [G4, .2], [A4, .4], [G4, .4], [D5, .4], [C5, .7],
        [G4, .2], [G4, .2], [G5, .4], [E5, .4], [C5, .4], [B4, .4], [A4, .7],
        [F5, .2], [F5, .2], [E5, .4], [C5, .4], [D5, .4], [C5, .9]
    ];
    let t = 0;
    for (const [f, d] of notes) {
        playBeep(f, d * 0.95, 0.08, 'square', t);
        t += d;
    }
    return t; // length in seconds
}

// ----- background music -----
const bgMusic = new Audio(MUSIC.file);
bgMusic.loop = true;
bgMusic.preload = 'auto';
bgMusic.volume = MUSIC.volume;
let musicMuted = localStorage.getItem('musicMuted') === '1';
let musicFadeTimer = null;

function fadeMusicTo(target, ms = 400) {
    clearInterval(musicFadeTimer);
    const start = bgMusic.volume, steps = 15;
    let n = 0;
    musicFadeTimer = setInterval(() => {
        n++;
        bgMusic.volume = Math.max(0, Math.min(1, start + (target - start) * n / steps));
        if (n >= steps) clearInterval(musicFadeTimer);
    }, ms / steps);
}

function startMusic() {
    if (musicMuted || !bgMusic.paused) return;
    bgMusic.play().catch(() => {}); // no file or blocked -> silently skip
}

function toggleMusic() {
    musicMuted = !musicMuted;
    localStorage.setItem('musicMuted', musicMuted ? '1' : '0');
    if (musicMuted) bgMusic.pause(); else startMusic();
    updateMuteButton();
}

function updateMuteButton() {
    const b = document.getElementById('muteBtn');
    if (!b) return;
    b.textContent = musicMuted ? '🔇' : '🎵';
    b.classList.toggle('muted', musicMuted);
}

// Plays a voice file; calls onDone when it ends (or right away if the file is missing)
let currentVoice = null;
function playVoice(src, onDone) {
    let done = false;
    const finish = () => {
        if (done) return;
        done = true;
        if (onDone) onDone(); else fadeMusicTo(MUSIC.volume, 600);
    };
    if (currentVoice) currentVoice.pause();
    fadeMusicTo(MUSIC.duckVolume, 250);
    const audio = new Audio(voicePath(src));
    audio.volume = VOICE_VOLUME;
    audio.addEventListener('ended', finish);
    audio.addEventListener('error', finish);
    audio.play().catch(finish);
    currentVoice = audio;
}

// Plays a list of voices one after another, then calls onDone
function playVoiceSequence(list, onDone) {
    if (!list.length) { if (onDone) onDone(); return; }
    playVoice(list[0], () => playVoiceSequence(list.slice(1), onDone));
}

// =====================================================================
//  POPUP
// =====================================================================
const popupContainer = document.getElementById('popupContainer');
const popupTitle = document.getElementById('popupTitle');
const popupText = document.getElementById('popupText');
const popupImage = document.getElementById('popupImage');

const popupOkBtn = document.getElementById('popupOk');

// message: plain text, or a DOM element (for the intro steps)
function showPopup(title, message, imageClass, buttonText = 'OK') {
    popupTitle.textContent = title;
    if (typeof message === 'string') {
        popupText.textContent = message;
    } else {
        popupText.replaceChildren(message);
    }
    popupText.scrollTop = 0;
    popupOkBtn.textContent = buttonText;
    popupImage.className = 'popup-image ' + imageClass;
    playPopupSound();
    popupContainer.classList.remove('hidden');
}

function buildIntro() {
    const wrap = document.createElement('div');
    const ul = document.createElement('ul');
    ul.className = 'popup-steps';
    for (const [icon, text] of TEXTS.introSteps) {
        const li = document.createElement('li');
        const i = document.createElement('span');
        i.className = 'step-icon';
        i.textContent = icon;
        const t = document.createElement('span');
        t.textContent = text;
        li.append(i, t);
        ul.append(li);
    }
    const hint = document.createElement('div');
    hint.className = 'popup-hint';
    hint.textContent = TEXTS.introHint;
    wrap.append(ul, hint);
    return wrap;
}

function hidePopup() { popupContainer.classList.add('hidden'); }
function popupOpen() { return !popupContainer.classList.contains('hidden'); }

document.getElementById('popupClose').addEventListener('click', hidePopup);
document.getElementById('popupOk').addEventListener('click', hidePopup);
popupContainer.addEventListener('click', e => { if (e.target === popupContainer) hidePopup(); });

// =====================================================================
//  CONFETTI
// =====================================================================
const confettiCanvas = document.getElementById('confettiCanvas');
const cctx = confettiCanvas.getContext('2d');
const CONFETTI_COLORS = ['#ff9ecf', '#7ec8ff', '#b493ff', '#ffd27e', '#9ff0c9', '#ffffff'];
let confetti = [];

function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeConfetti);
resizeConfetti();

function burstConfetti(cx, cy, count, power) {
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = power * (0.4 + Math.random() * 0.8);
        confetti.push({
            x: cx, y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - power * 0.6,
            size: 5 + Math.random() * 6,
            color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 0.3,
            life: 180 + Math.random() * 80
        });
    }
}

function rainConfetti(count) {
    for (let i = 0; i < count; i++) {
        confetti.push({
            x: Math.random() * confettiCanvas.width,
            y: -20 - Math.random() * confettiCanvas.height * 0.8,
            vx: (Math.random() - 0.5) * 2,
            vy: 2 + Math.random() * 2,
            size: 5 + Math.random() * 6,
            color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 0.3,
            life: 400
        });
    }
}

// screen position of a tile (for bursts that start from the game screen)
function tileToScreen(tx, ty) {
    const r = canvas.getBoundingClientRect();
    const s = r.width / 512;
    return { x: r.left + (tx * TILE_SIZE + 16) * s, y: r.top + (ty * TILE_SIZE + 16) * s };
}

function updateConfetti() {
    cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confetti = confetti.filter(p => p.life > 0 && p.y < confettiCanvas.height + 30);
    for (const p of confetti) {
        p.vy += 0.15;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        p.life--;
        cctx.save();
        cctx.translate(p.x, p.y);
        cctx.rotate(p.rot);
        cctx.globalAlpha = Math.min(1, p.life / 40);
        cctx.fillStyle = p.color;
        cctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        cctx.restore();
    }
}

function celebrate() {
    const c = tileToScreen(CAKE_X, CAKE_Y);
    burstConfetti(c.x, c.y, 160, 11);
    setTimeout(() => burstConfetti(window.innerWidth * 0.2, window.innerHeight * 0.4, 80, 9), 300);
    setTimeout(() => burstConfetti(window.innerWidth * 0.8, window.innerHeight * 0.4, 80, 9), 550);
    setTimeout(() => rainConfetti(150), 800);
    setTimeout(startEndlessConfetti, 1200);
}

// After the final message: keep bursting forever (like fireworks)
let endlessConfettiTimer = null;
function startEndlessConfetti() {
    if (endlessConfettiTimer) return;
    endlessConfettiTimer = setInterval(() => {
        if (confetti.length > 700) return; // keep phones smooth
        const x = window.innerWidth * (0.1 + Math.random() * 0.8);
        const y = window.innerHeight * (0.15 + Math.random() * 0.5);
        burstConfetti(x, y, 50 + Math.floor(Math.random() * 40), 7 + Math.random() * 4);    }, 650);
}

// =====================================================================
//  GAME LOGIC
// =====================================================================
function animateButtonPress(button) {
    if (!button) return;
    button.classList.add('pressed');
    setTimeout(() => button.classList.remove('pressed'), 100);
}

function isWalkable(tile) { return tile === TILE_PATH || tile === TILE_CAKE; }

function tryMove(dx, dy) {
    const nx = player.x + dx, ny = player.y + dy;
    if (nx < 0 || nx >= WORLD_W || ny < 0 || ny >= WORLD_H || !isWalkable(groundMap[ny][nx])) {
        playErrorSound();
        return false;
    }
    if (dx) facingLeft = dx < 0;
    player.x = nx;
    player.y = ny;
    return true;
}

function nearCake() {
    return Math.abs(player.x - CAKE_X) + Math.abs(player.y - CAKE_Y) <= 1;
}

function actionPressed() {
    if (popupOpen()) { hidePopup(); return; }

    // Cake in the middle
    if (nearCake()) {
        if (collectedCount === ingredients.length) {
            celebrated = true;
            // domain 1 -> domain 2 -> birthday song
            // music goes silent, then comes back after the song
            playVoiceSequence(VOICES.final, () => {
                fadeMusicTo(0, 300);
                const songLength = playBirthdaySong();
                setTimeout(() => fadeMusicTo(MUSIC.volume, 1500), songLength * 1000 + 500);
            });
            celebrate();
            showPopup(TEXTS.finalTitle, TEXTS.finalMessage, 'cake-image');
        } else {
            showPopup("Tort hələ hazır deyil 🕯️", TEXTS.cakeNotReady(ingredients.length - collectedCount), 'gojo-image');
        }
        return;
    }

    // Hearts
    const ing = ingredients.find(h => h.x === player.x && h.y === player.y);
    if (ing) {
        if (ing.collected) {
            playErrorSound();
            showPopup("Artıq açılıb 😄", TEXTS.alreadyCollected, 'heart ' + ing.image);
        } else {
            ing.collected = true;
            collectedCount++;
            playCollectSound();
            playVoice(VOICES.hearts[ingredients.indexOf(ing)]);
            const p = tileToScreen(ing.x, ing.y);
            burstConfetti(p.x, p.y, 40, 6);
            showPopup(ing.title, ing.message, 'heart ' + ing.image);
        }
        return;
    }

    playErrorSound();
    showPopup("Heç nə yoxdur 🔍", TEXTS.nothingHere, 'gojo-image');
}

// =====================================================================
//  DRAWING
// =====================================================================
const HEART_PIXELS = [
    ".XX.XX.",
    "XXXXXXX",
    "XXXXXXX",
    ".XXXXX.",
    "..XXX..",
    "...X..."
];

function drawHeart(x, y, color, scale) {
    for (let r = 0; r < HEART_PIXELS.length; r++) {
        for (let c = 0; c < HEART_PIXELS[r].length; c++) {
            if (HEART_PIXELS[r][c] === 'X') {
                ctx.fillStyle = color;
                ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
            }
        }
    }
    ctx.fillStyle = '#ffffffcc';
    ctx.fillRect(x + scale, y + scale, scale, scale);
}

// spots (inside the tile) where sparkles appear around each heart
const SPARKLE_SPOTS = [[-3, 1], [35, 5], [31, 32], [-2, 25]];

// small 4-point pixel star; "a" (0..1) = how bright/big it is
function drawSparkle(x, y, a, color) {
    ctx.globalAlpha = Math.min(1, a * 1.3);
    ctx.fillStyle = color;
    ctx.fillRect(x - 1, y - 1, 2, 2);
    if (a > 0.45) {
        const r = a > 0.8 ? 5 : 3;
        ctx.fillRect(x - 1, y - r, 2, r - 1);
        ctx.fillRect(x - 1, y + 1, 2, r - 1);
        ctx.fillRect(x - r, y - 1, r - 1, 2);
        ctx.fillRect(x + 1, y - 1, r - 1, 2);
    }
    ctx.globalAlpha = 1;
}

function drawCake(x, y, t) {
    // plate
    ctx.fillStyle = COLORS.plate;
    ctx.fillRect(x + 2, y + 27, 28, 3);
    // body
    ctx.fillStyle = COLORS.cakeBase;
    ctx.fillRect(x + 5, y + 15, 22, 12);
    // icing + drips
    ctx.fillStyle = COLORS.cakeIcing;
    ctx.fillRect(x + 5, y + 13, 22, 4);
    ctx.fillRect(x + 8, y + 17, 2, 3);
    ctx.fillRect(x + 15, y + 17, 2, 4);
    ctx.fillRect(x + 22, y + 17, 2, 2);
    // stripe
    ctx.fillStyle = COLORS.cakeDark;
    ctx.fillRect(x + 5, y + 22, 22, 2);
    // candles (lit one per collected heart)
    const cx = [9, 15, 21];
    for (let i = 0; i < 3; i++) {
        ctx.fillStyle = COLORS.candle[i];
        ctx.fillRect(x + cx[i], y + 6, 2, 7);
        if (i < collectedCount) {
            const flick = Math.sin(t / 120 + i) > 0 ? 0 : 1;
            ctx.fillStyle = COLORS.flame;
            ctx.fillRect(x + cx[i] - 1 + flick, y + 1, 3, 4);
            ctx.fillStyle = COLORS.flameCore;
            ctx.fillRect(x + cx[i], y + 3, 1, 2);
        }
    }
}

function drawGame(t = 0) {
    // tiles
    for (let row = 0; row < WORLD_H; row++) {
        for (let col = 0; col < WORLD_W; col++) {
            const tile = groundMap[row][col];
            const x = col * TILE_SIZE, y = row * TILE_SIZE;

            if (tile === TILE_GRASS) {
                ctx.fillStyle = COLORS.grass;
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                ctx.fillStyle = COLORS.grassDots[(row + col) % 2];
                ctx.fillRect(x + 4, y + 20, 4, 4);
                ctx.fillRect(x + 22, y + 8, 4, 4);
            } else {
                ctx.fillStyle = COLORS.path;
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                ctx.fillStyle = COLORS.pathSpeck;
                ctx.fillRect(x + 6, y + 6, 4, 4);
                ctx.fillRect(x + 20, y + 20, 4, 4);
                // soft edge next to grass
                ctx.fillStyle = COLORS.pathEdge;
                if (row > 0 && groundMap[row - 1][col] === TILE_GRASS) ctx.fillRect(x, y, TILE_SIZE, 2);
                if (row < WORLD_H - 1 && groundMap[row + 1][col] === TILE_GRASS) ctx.fillRect(x, y + 30, TILE_SIZE, 2);
                if (col > 0 && groundMap[row][col - 1] === TILE_GRASS) ctx.fillRect(x, y, 2, TILE_SIZE);
                if (col < WORLD_W - 1 && groundMap[row][col + 1] === TILE_GRASS) ctx.fillRect(x + 30, y, 2, TILE_SIZE);
            }
        }
    }

    // twinkling stars
    for (const s of stars) {
        const a = (Math.sin(t / 500 + s.phase) + 1) / 2;
        if (a < 0.3) continue;
        ctx.globalAlpha = a;
        ctx.fillStyle = s.c;
        ctx.fillRect(s.x, s.y, 2, 2);
        if (a > 0.8) {
            ctx.fillRect(s.x - 2, s.y, 1, 2);
            ctx.fillRect(s.x + 3, s.y, 1, 2);
            ctx.fillRect(s.x, s.y - 2, 2, 1);
            ctx.fillRect(s.x, s.y + 3, 2, 1);
        }
    }
    ctx.globalAlpha = 1;

    // cake (with a glow when ready)
    const cxp = CAKE_X * TILE_SIZE, cyp = CAKE_Y * TILE_SIZE;
    if (collectedCount === ingredients.length && !celebrated) {
        ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t / 200);
        ctx.fillStyle = '#ffd27e';
        ctx.fillRect(cxp - 4, cyp - 4, TILE_SIZE + 8, TILE_SIZE + 8);
        ctx.globalAlpha = 1;
    }
    drawCake(cxp, cyp, t);

    // hearts (bobbing)
    ingredients.forEach((ing, i) => {
        if (ing.collected) return;
        const bob = Math.round(Math.sin(t / 300 + i) * 2);
        const x = ing.x * TILE_SIZE + 5, y = ing.y * TILE_SIZE + 7 + bob;
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = ing.color;
        ctx.fillRect(ing.x * TILE_SIZE + 8, ing.y * TILE_SIZE + 28, 16, 2);
        ctx.globalAlpha = 1;

        // soft pulsing glow behind the heart
        const cx = ing.x * TILE_SIZE + 16, cy = ing.y * TILE_SIZE + 15 + bob;
        const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24);
        glow.addColorStop(0, ing.color);
        glow.addColorStop(1, 'transparent');
        ctx.globalAlpha = 0.5 + 0.25 * Math.sin(t / 250 + i);
        ctx.fillStyle = glow;
        ctx.fillRect(cx - 24, cy - 24, 48, 48);
        ctx.globalAlpha = 1;

        drawHeart(x, y, ing.color, 3);

        // twinkling sparkles around the heart
        SPARKLE_SPOTS.forEach(([sx, sy], k) => {
            const a = Math.sin(t / 220 + i * 2 + k * 2.1);
            if (a > 0) drawSparkle(ing.x * TILE_SIZE + sx, ing.y * TILE_SIZE + sy + bob, a, k === 0 ? '#ffffff' : ing.color);
        });
    });

    // Gojo
    const px = player.x * TILE_SIZE, py = player.y * TILE_SIZE;
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#000';
    ctx.fillRect(px + 6, py + 29, 20, 3);
    ctx.globalAlpha = 1;
    if (gojoImg.complete && gojoImg.naturalWidth) {
        ctx.save();
        if (facingLeft) {
            ctx.translate(px + 16, 0);
            ctx.scale(-1, 1);
            ctx.translate(-(px + 16), 0);
        }
        // drawn 1:1 so every pixel stays a crisp pixel
        const w = gojoImg.naturalWidth, h = gojoImg.naturalHeight;
        ctx.drawImage(gojoImg, px + 16 - Math.floor(w / 2), py + 31 - h, w, h);
        ctx.restore();
    } else {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px + 6, py + 4, 20, 24);
    }
}

function loop(t) {
    drawGame(t);
    updateConfetti();
    requestAnimationFrame(loop);
}

// =====================================================================
//  CONTROLS
// =====================================================================
function move(dx, dy, btnId) {
    animateButtonPress(document.getElementById(btnId));
    if (popupOpen()) return;
    if (tryMove(dx, dy)) playMoveSound();
}

const moveUp    = () => move(0, -1, 'dpadUp');
const moveDown  = () => move(0, 1, 'dpadDown');
const moveLeft  = () => move(-1, 0, 'dpadLeft');
const moveRight = () => move(1, 0, 'dpadRight');

function bindButton(id, fn) {
    const el = document.getElementById(id);
    if (!el) return;
    let lastTouch = 0;
    el.addEventListener('touchstart', e => {
        e.preventDefault();
        lastTouch = Date.now();
        fn();
    }, { passive: false });
    el.addEventListener('click', e => {
        e.preventDefault();
        if (Date.now() - lastTouch < 500) return; // avoid double fire on phones
        fn();
    });
}

document.addEventListener('DOMContentLoaded', () => {
    // Try to start music right away. Browsers usually block sound until the
    // first tap, so we also keep trying on every tap/key until it plays.
    startMusic();
    const unlock = (e) => {
        enableAudio();
        if (e.target && e.target.id === 'muteBtn') return; // the button handles itself
        startMusic();
        if (!bgMusic.paused || musicMuted) {
            ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(ev =>
                document.removeEventListener(ev, unlock, true));
        }
    };
    ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(ev =>
        document.addEventListener(ev, unlock, true));

    updateMuteButton();
    const muteBtn = document.getElementById('muteBtn');
    muteBtn.addEventListener('click', e => { e.stopPropagation(); toggleMusic(); });

    bindButton('dpadUp', moveUp);
    bindButton('dpadDown', moveDown);
    bindButton('dpadLeft', moveLeft);
    bindButton('dpadRight', moveRight);
    bindButton('btnA', () => { animateButtonPress(document.getElementById('btnA')); actionPressed(); });

    window.addEventListener('keydown', e => {
        switch (e.key) {
            case 'ArrowUp':    e.preventDefault(); moveUp(); break;
            case 'ArrowDown':  e.preventDefault(); moveDown(); break;
            case 'ArrowLeft':  e.preventDefault(); moveLeft(); break;
            case 'ArrowRight': e.preventDefault(); moveRight(); break;
            case 'a': case 'A': case ' ': case 'Enter':
                e.preventDefault();
                animateButtonPress(document.getElementById('btnA'));
                actionPressed();
                break;
            case 'Escape': hidePopup(); break;
            case 'm': case 'M': toggleMusic(); break;
        }
    });

    canvas.addEventListener('touchstart', e => e.preventDefault(), { passive: false });

    requestAnimationFrame(loop);
    setTimeout(() => showPopup(TEXTS.introTitle, buildIntro(), 'gojo-image', TEXTS.introButton), 400);
});
