'use strict';

const CONFIG = {
    VIEW_W: 960, VIEW_H: 540, WORLD_WIDTH: 2400, GROUND_Y: 452,
    SPEED: 210, ACCEL: 1500, DECEL: 2200, MARGIN: 40,
    SPRITE_SCALE: 1.5, FRAME_W: 64, FRAME_H: 96,
    DEADZONE_W: 300, SMOOTH: 7, LOOKAHEAD: 0
};

const cvs = document.getElementById('game');
const ctx = cvs.getContext('2d');

function fitCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cvs.width = CONFIG.VIEW_W * dpr;
    cvs.height = CONFIG.VIEW_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

const keys = { left: false, right: false };
window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'KeyC') cam.follow = !cam.follow;
    if (e.code === 'F1') {
        const hud = document.getElementById('hud');
        hud.hidden = !hud.hidden;
    }
    if (['ArrowLeft', 'ArrowRight', 'F1'].includes(e.code)) e.preventDefault();
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
});

window.addEventListener('blur', () => {
    keys.left = false;
    keys.right = false;
});

function setTouch(e, down) {
    const rect = cvs.getBoundingClientRect();
    const side = (e.clientX - rect.left) / rect.width;
    keys.left = down && side < 0.5;
    keys.right = down && side >= 0.5;
}

cvs.addEventListener('pointerdown', (e) => setTouch(e, true));
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((name) => {
    cvs.addEventListener(name, () => { keys.left = false; keys.right = false; });
});

const sheet = new Image();
let sheetReady = false;
sheet.onload = () => { sheetReady = true; };
sheet.onerror = () => console.error('Gambar gagal dimuat. Jalankan lewat server, bukan file://.');
sheet.src = 'assets/gala-sheet.png';

const player = {
    x: 300, y: CONFIG.GROUND_Y, vx: 0, facing: 1,
    anim: 'idle', animTime: 0, frame: 0
};

const cam = { x: 0, follow: true };
const ANIMS = {
    idle: { start: 0, count: 2, fps: 3 },
    walk: { start: 2, count: 6, fps: 12 }
};

function approach(value, target, step) {
    if (value < target) return Math.min(value + step, target);
    if (value > target) return Math.max(value - step, target);
    return target;
}

function clamp(value, low, high) {
    return Math.max(low, Math.min(value, high));
}

function worldToScreen(x) {
    return x - cam.x;
}

const CAM_MIN = 0;
const CAM_MAX = Math.max(0, CONFIG.WORLD_WIDTH - CONFIG.VIEW_W);
const HALF_SPRITE = CONFIG.FRAME_W * CONFIG.SPRITE_SCALE / 2;
const LEFT_LIMIT = CONFIG.MARGIN + HALF_SPRITE;
const RIGHT_LIMIT = CONFIG.WORLD_WIDTH - CONFIG.MARGIN - HALF_SPRITE;

function update(dt) {
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const targetVx = dir * CONFIG.SPEED;
    const rate = dir === 0 ? CONFIG.DECEL : CONFIG.ACCEL;
    player.vx = approach(player.vx, targetVx, rate * dt);
    player.x += player.vx * dt;
    player.x = clamp(player.x, LEFT_LIMIT, RIGHT_LIMIT);
    if (player.x <= LEFT_LIMIT && player.vx < 0) player.vx = 0;
    if (player.x >= RIGHT_LIMIT && player.vx > 0) player.vx = 0;

    if (player.vx > 6) player.facing = 1;
    if (player.vx < -6) player.facing = -1;

    const moving = Math.abs(player.vx) > 6;
    const nextAnim = moving ? 'walk' : 'idle';
    if (player.anim !== nextAnim) {
        player.anim = nextAnim;
        player.animTime = 0;
    }

    player.animTime += dt;
    const anim = ANIMS[player.anim];
    const speedRatio = moving ? clamp(Math.abs(player.vx) / CONFIG.SPEED, 0.55, 1) : 1;
    player.frame = anim.start + Math.floor(player.animTime * anim.fps * speedRatio) % anim.count;

    if (!cam.follow) return;
    let desired = player.x - CONFIG.VIEW_W / 2;
    if (CONFIG.LOOKAHEAD > 0) desired += player.facing * CONFIG.LOOKAHEAD / 2;

    const dzCenter = cam.x + CONFIG.VIEW_W / 2;
    const dzHalf = CONFIG.DEADZONE_W / 2;
    if (player.x >= dzCenter - dzHalf && player.x <= dzCenter + dzHalf) desired = cam.x;

    desired = clamp(desired, CAM_MIN, CAM_MAX);
    const t = 1 - Math.exp(-CONFIG.SMOOTH * dt);
    cam.x = clamp(cam.x + (desired - cam.x) * t, CAM_MIN, CAM_MAX);
}

function drawSky() {
    const sky = ctx.createLinearGradient(0, 0, 0, CONFIG.GROUND_Y);
    sky.addColorStop(0, '#79b7dc');
    sky.addColorStop(1, '#d6edf7');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CONFIG.VIEW_W, CONFIG.GROUND_Y);

    ctx.fillStyle = '#fff4b5';
    ctx.beginPath();
    ctx.arc(720 - cam.x * 0.08, 115, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#71849a';
    for (let i = 0; i < 8; i++) {
        const x = i * 360 - cam.x * 0.3;
        const h = 100 + (i % 3) * 45;
        ctx.fillRect(x, CONFIG.GROUND_Y - h - 12, 220, h);
    }

    ctx.fillStyle = '#f3a44a';
    for (let i = 0; i < 5; i++) {
        const x = 260 + i * 460 - cam.x * 0.62;
        ctx.fillRect(x, 330, 180, 75);
        ctx.beginPath();
        ctx.moveTo(x - 20, 330);
        ctx.lineTo(x + 90, 275);
        ctx.lineTo(x + 200, 330);
        ctx.fill();
    }
}

function drawGround() {
    const ground = ctx.createLinearGradient(0, CONFIG.GROUND_Y, 0, CONFIG.VIEW_H);
    ground.addColorStop(0, '#7b5a3a');
    ground.addColorStop(1, '#4a3527');
    ctx.fillStyle = ground;
    ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.VIEW_W, CONFIG.VIEW_H - CONFIG.GROUND_Y);

    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let wx = 0; wx <= CONFIG.WORLD_WIDTH; wx += 80) {
        ctx.fillRect(wx - cam.x, CONFIG.GROUND_Y + 18, 3, CONFIG.VIEW_H - CONFIG.GROUND_Y - 18);
    }
}

function drawProperties() {
    for (let i = 0; i < 7; i++) {
        const sx = 520 + i * 310 - cam.x;
        ctx.fillStyle = i % 2 ? '#4f6d7a' : '#6b7d55';
        ctx.fillRect(sx - 24, 410, 48, 42);
    }
}

function drawPlayer() {
    const screenX = worldToScreen(player.x);
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(screenX, CONFIG.GROUND_Y + 3, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (!sheetReady) return;
    const drawW = CONFIG.FRAME_W * CONFIG.SPRITE_SCALE;
    const drawH = CONFIG.FRAME_H * CONFIG.SPRITE_SCALE;
    ctx.save();
    ctx.translate(screenX, player.y);
    ctx.scale(player.facing, 1);
    ctx.drawImage(
        sheet,
        player.frame * CONFIG.FRAME_W, 0, CONFIG.FRAME_W, CONFIG.FRAME_H,
        -drawW / 2, -drawH, drawW, drawH
    );

    ctx.restore();

    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(player.anim.toUpperCase(), screenX, player.y - drawH - 10);
}

function render() {
    ctx.clearRect(0, 0, CONFIG.VIEW_W, CONFIG.VIEW_H);
    drawSky();
    drawGround();
    drawProperties();
    drawPlayer();
}

const hudWorld = document.getElementById('hud-world');
const hudCam = document.getElementById('hud-cam');
const hudScreen = document.getElementById('hud-screen');
const hudFollow = document.getElementById('hud-follow');
const hudFps = document.getElementById('hud-fps');
const edgeLeft = document.getElementById('edge-l');
const edgeRight = document.getElementById('edge-r');

let last = 0;
let hudTime = 0;
let fpsTime = 0;
let fpsFrames = 0;
function loop(now) {
    if (!last) last = now;
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    update(dt);
    render();

    fpsFrames++;
    fpsTime += dt;
    hudTime += dt;
    if (hudTime >= 0.2) {
        hudWorld.textContent = String(Math.round(player.x));
        hudCam.textContent = String(Math.round(cam.x));
        hudScreen.textContent = String(Math.round(player.x - cam.x));
        hudFollow.textContent = cam.follow ? 'AKTIF' : 'DIAM';
        hudFollow.classList.toggle('off', !cam.follow);
        edgeLeft.classList.toggle('on', cam.x <= CAM_MIN + 1);
        edgeRight.classList.toggle('on', cam.x >= CAM_MAX - 1);
        hudFps.textContent = fpsTime > 0 ? String(Math.round(fpsFrames / fpsTime)) : '0';
        hudTime = 0;
        fpsTime = 0;
        fpsFrames = 0;
    }
    requestAnimationFrame(loop);
}

requestAnimationFrame(loop);