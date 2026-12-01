// =====================================================================
//  ANIMATED PAGE BACKGROUND
//  twinkling stars · rising balloons & hearts · shooting stars
//  Change amounts/colors here.
// =====================================================================
const BG = {
    stars: 90,               // how many twinkling stars
    floaters: 18,            // balloons + hearts rising at the same time
    shootingStarEvery: 4000, // ms (roughly)
    colors: ['#ff9ecf', '#7ec8ff', '#b493ff', '#ffd27e', '#9ff0c9']
};

(function () {
    const cv = document.getElementById('bgCanvas');
    if (!cv) return;
    const g = cv.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, dpr = 1;

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth;
        H = window.innerHeight;
        cv.width = W * dpr;
        cv.height = H * dpr;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener('resize', resize);
    resize();

    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];

    // ----- stars -----
    const stars = Array.from({ length: BG.stars }, () => ({
        x: Math.random(), y: Math.random(),
        s: Math.random() < 0.15 ? 2 : 1,
        p: Math.random() * Math.PI * 2,
        sp: rand(0.6, 1.8),
        c: Math.random() < 0.7 ? '#ffffff' : pick(['#ffd6ee', '#cfe9ff', '#e6dbff'])
    }));

    // ----- rising balloons and hearts -----
    function newFloater(startBelow) {
        return {
            kind: Math.random() < 0.55 ? 'balloon' : 'heart',
            x: Math.random() * W,
            y: startBelow ? H + rand(20, 200) : Math.random() * H,
            size: rand(0.7, 1.3),
            speed: rand(0.25, 0.6),
            sway: rand(0.5, 1.5),
            phase: Math.random() * Math.PI * 2,
            color: pick(BG.colors),
            alpha: rand(0.6, 0.9)
        };
    }
    const floaters = Array.from({ length: BG.floaters }, () => newFloater(false));

    // ----- shooting stars -----
    const shooting = [];
    function spawnShootingStar() {
        shooting.push({
            x: rand(W * 0.1, W * 0.9), y: rand(0, H * 0.35),
            vx: rand(-9, -6) * (Math.random() < 0.5 ? 1 : -1), vy: rand(3, 5),
            life: 1
        });
        setTimeout(spawnShootingStar, BG.shootingStarEvery * rand(0.6, 1.4));
    }
    if (!reduceMotion) setTimeout(spawnShootingStar, 1500);

    // pixel heart 7x6
    const HEART = [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
    function drawHeart(x, y, px, color) {
        g.fillStyle = color;
        for (let r = 0; r < 6; r++)
            for (let c = 0; c < 7; c++)
                if (HEART[r][c] === 'X') g.fillRect(x + c * px, y + r * px, px, px);
    }

    function drawBalloon(x, y, s, color, t, phase) {
        const rw = 13 * s, rh = 16 * s;
        // string
        g.strokeStyle = 'rgba(255,255,255,0.35)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x, y + rh);
        for (let i = 1; i <= 6; i++) {
            g.lineTo(x + Math.sin(t / 400 + phase + i) * 2.5, y + rh + i * 6 * s);
        }
        g.stroke();
        // body
        g.fillStyle = color;
        g.beginPath();
        g.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2);
        g.fill();
        // knot
        g.beginPath();
        g.moveTo(x - 3 * s, y + rh + 3 * s);
        g.lineTo(x + 3 * s, y + rh + 3 * s);
        g.lineTo(x, y + rh - 1);
        g.fill();
        // shine
        g.fillStyle = 'rgba(255,255,255,0.55)';
        g.beginPath();
        g.ellipse(x - rw * 0.4, y - rh * 0.4, rw * 0.22, rh * 0.3, -0.5, 0, Math.PI * 2);
        g.fill();
    }

    function frame(t) {
        g.clearRect(0, 0, W, H);

        // stars
        for (const s of stars) {
            const a = 0.25 + 0.75 * (Math.sin(t / 1000 * s.sp + s.p) + 1) / 2;
            g.globalAlpha = a;
            g.fillStyle = s.c;
            const x = s.x * W, y = s.y * H;
            g.fillRect(x, y, s.s, s.s);
            if (s.s === 2 && a > 0.85) { // little cross sparkle
                g.fillRect(x - 2, y + 0.5, 6, 1);
                g.fillRect(x + 0.5, y - 2, 1, 6);
            }
        }

        // floaters
        for (let i = 0; i < floaters.length; i++) {
            const f = floaters[i];
            if (!reduceMotion) {
                f.y -= f.speed;
                f.x += Math.sin(t / 1200 * f.sway + f.phase) * 0.3;
            }
            if (f.y < -80) floaters[i] = newFloater(true);
            g.globalAlpha = f.alpha;
            if (f.kind === 'balloon') drawBalloon(f.x, f.y, f.size, f.color, t, f.phase);
            else drawHeart(f.x, f.y, Math.round(3 * f.size), f.color);
        }

        // shooting stars
        for (let i = shooting.length - 1; i >= 0; i--) {
            const s = shooting[i];
            s.x += s.vx; s.y += s.vy; s.life -= 0.012;
            if (s.life <= 0) { shooting.splice(i, 1); continue; }
            const grad = g.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
            grad.addColorStop(0, 'rgba(255,255,255,' + s.life + ')');
            grad.addColorStop(1, 'rgba(180,147,255,0)');
            g.globalAlpha = 1;
            g.strokeStyle = grad;
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(s.x, s.y);
            g.lineTo(s.x - s.vx * 12, s.y - s.vy * 12);
            g.stroke();
        }

        g.globalAlpha = 1;
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
