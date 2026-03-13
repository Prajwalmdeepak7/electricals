/* ═══════════════════════════════════════════════════
   GODOWN CIRCUIT — Accurate Simulation Logic
   ═══════════════════════════════════════════════════

   CIRCUIT TOPOLOGY:
   ─────────────────
   Phase (+) ──► SW1 (SPST: ON/OFF)
                    │
                    ├──► SW2 (SPDT)
                    │       ├── L1 ──► Bulb 1 ──► Neutral (−)
                    │       └── L2 ──► SW3 (SPDT)
                    │                    ├── L1 ──► Bulb 2 ──► Neutral (−)
                    │                    └── L2 ──► Bulb 3 ──► Neutral (−)
                    │
   Neutral (−) ────────────────────── connected to all bulbs at top
*/

// ═══════════════════════════════════════════════════
//  STATE
// ═══════════════════════════════════════════════════
let sw1On = false;        // SPST main switch: false = open (OFF)
let sw2Pos = 'L1';        // SPDT two-way: 'L1' or 'L2'
let sw3Pos = 'L1';        // SPDT two-way: 'L1' or 'L2'

// ═══════════════════════════════════════════════════
//  SWITCH HANDLERS
// ═══════════════════════════════════════════════════

function toggleMainSwitch() {
    sw1On = !sw1On;
    updateCircuit();
}

function toggleTwoWay(n) {
    if (n === 2) {
        sw2Pos = sw2Pos === 'L1' ? 'L2' : 'L1';
    } else if (n === 3) {
        sw3Pos = sw3Pos === 'L1' ? 'L2' : 'L1';
    }
    updateCircuit();
}

// ═══════════════════════════════════════════════════
//  CIRCUIT LOGIC
// ═══════════════════════════════════════════════════

function getActiveBulb() {
    if (!sw1On) return 0; // No bulb is on
    if (sw2Pos === 'L1') return 1; // Bulb 1
    // sw2Pos === 'L2' → goes to SW3
    if (sw3Pos === 'L1') return 2; // Bulb 2
    return 3; // Bulb 3
}

function updateCircuit() {
    const activeBulb = getActiveBulb();

    // ── Update Bulb SVGs ─────────────────────────
    for (let i = 1; i <= 3; i++) {
        const group = document.getElementById(`bulb-group-${i}`);
        if (i === activeBulb) {
            group.classList.add('on');
        } else {
            group.classList.remove('on');
        }
    }

    // ── Update SW1 (SPST) visuals ────────────────
    const sw1Arm = document.getElementById('sw1-arm');
    const ctrlSw1 = document.getElementById('ctrl-sw1');
    const sw1Badge = document.getElementById('sw1-state-badge');

    if (sw1On) {
        sw1Arm.setAttribute('x2', '15');
        sw1Arm.setAttribute('y2', '0'); // Arm connects → closed
        sw1Arm.setAttribute('stroke', '#22c55e');
        ctrlSw1.classList.add('active');
        sw1Badge.textContent = 'ON';
        sw1Badge.classList.add('on-badge');
    } else {
        sw1Arm.setAttribute('x2', '15');
        sw1Arm.setAttribute('y2', '-12'); // Arm up → open
        sw1Arm.setAttribute('stroke', '#94a3b8');
        ctrlSw1.classList.remove('active');
        sw1Badge.textContent = 'OFF';
        sw1Badge.classList.remove('on-badge');
    }

    // ── Update SW2 (SPDT) visuals ────────────────
    const sw2Arm = document.getElementById('sw2-arm');
    const ctrlSw2 = document.getElementById('ctrl-sw2');
    const sw2Badge = document.getElementById('sw2-state-badge');
    const sw2RockerL1 = ctrlSw2.querySelector('.rocker-l1');
    const sw2RockerL2 = ctrlSw2.querySelector('.rocker-l2');

    if (sw2Pos === 'L1') {
        sw2Arm.setAttribute('x2', '20');
        sw2Arm.setAttribute('y2', '-8');
        sw2Arm.setAttribute('stroke', '#60a5fa');
        ctrlSw2.classList.remove('at-l2');
        sw2Badge.textContent = 'L1';
        sw2Badge.className = 'switch-state-badge twoway-badge l1-badge';
        sw2RockerL1.classList.add('active');
        sw2RockerL2.classList.remove('active');
    } else {
        sw2Arm.setAttribute('x2', '20');
        sw2Arm.setAttribute('y2', '28');
        sw2Arm.setAttribute('stroke', '#a855f7');
        ctrlSw2.classList.add('at-l2');
        sw2Badge.textContent = 'L2';
        sw2Badge.className = 'switch-state-badge twoway-badge l2-badge';
        sw2RockerL1.classList.remove('active');
        sw2RockerL2.classList.add('active');
    }

    // ── Update SW3 (SPDT) visuals ────────────────
    const sw3Arm = document.getElementById('sw3-arm');
    const ctrlSw3 = document.getElementById('ctrl-sw3');
    const sw3Badge = document.getElementById('sw3-state-badge');
    const sw3RockerL1 = ctrlSw3.querySelector('.rocker-l1');
    const sw3RockerL2 = ctrlSw3.querySelector('.rocker-l2');

    if (sw3Pos === 'L1') {
        sw3Arm.setAttribute('x2', '20');
        sw3Arm.setAttribute('y2', '-8');
        sw3Arm.setAttribute('stroke', '#60a5fa');
        ctrlSw3.classList.remove('at-l2');
        sw3Badge.textContent = 'L1';
        sw3Badge.className = 'switch-state-badge twoway-badge l1-badge';
        sw3RockerL1.classList.add('active');
        sw3RockerL2.classList.remove('active');
    } else {
        sw3Arm.setAttribute('x2', '20');
        sw3Arm.setAttribute('y2', '28');
        sw3Arm.setAttribute('stroke', '#a855f7');
        ctrlSw3.classList.add('at-l2');
        sw3Badge.textContent = 'L2';
        sw3Badge.className = 'switch-state-badge twoway-badge l2-badge';
        sw3RockerL1.classList.remove('active');
        sw3RockerL2.classList.add('active');
    }

    // ── Update Wire Highlights ───────────────────
    updateWires(activeBulb);

    // ── Update Status Panel ──────────────────────
    updateStatusPanel(activeBulb);

    // ── Electron Animation ───────────────────────
    animateElectrons(activeBulb);
}

// ═══════════════════════════════════════════════════
//  WIRE HIGHLIGHTING
// ═══════════════════════════════════════════════════

function updateWires(activeBulb) {
    // Reset all wires
    const allWires = document.querySelectorAll('.wire');
    allWires.forEach(w => {
        w.classList.remove('active-wire', 'active-neutral');
    });

    if (activeBulb === 0) return; // No current

    // Phase main in always active when sw1 is on
    addClass('.phase-main-in', 'active-wire');

    // SW1 to SW2 wire
    addClass('.phase-sw1-to-sw2', 'active-wire');

    if (activeBulb === 1) {
        // SW2 L1 → Bulb 1
        addClass('.sw2-l1-to-bulb1', 'active-wire');
        addClass('.phase-to-bulb-1', 'active-wire');
        addClass('.neutral-drop-1', 'active-neutral');
        addClass('.neutral-main', 'active-neutral');
    } else if (activeBulb === 2) {
        // SW2 L2 → SW3, SW3 L1 → Bulb 2
        addClass('.sw2-l2-to-sw3', 'active-wire');
        addClass('.sw3-l1-to-bulb2', 'active-wire');
        addClass('.phase-to-bulb-2', 'active-wire');
        addClass('.neutral-drop-2', 'active-neutral');
        addClass('.neutral-main', 'active-neutral');
    } else if (activeBulb === 3) {
        // SW2 L2 → SW3, SW3 L2 → Bulb 3
        addClass('.sw2-l2-to-sw3', 'active-wire');
        addClass('.sw3-l2-to-bulb3', 'active-wire');
        addClass('.phase-to-bulb-3', 'active-wire');
        addClass('.neutral-drop-3', 'active-neutral');
        addClass('.neutral-main', 'active-neutral');
    }
}

function addClass(selector, cls) {
    const el = document.querySelector(selector);
    if (el) el.classList.add(cls);
}

// ═══════════════════════════════════════════════════
//  STATUS PANEL
// ═══════════════════════════════════════════════════

function updateStatusPanel(activeBulb) {
    const circuitStatus = document.getElementById('circuit-status');
    const activeBulbStatus = document.getElementById('active-bulb-status');
    const currentStatus = document.getElementById('current-status');

    if (!sw1On) {
        circuitStatus.textContent = 'OPEN';
        circuitStatus.classList.remove('active');
        activeBulbStatus.textContent = 'NONE';
        activeBulbStatus.classList.remove('active');
        currentStatus.textContent = '0 mA';
        currentStatus.classList.remove('active');
    } else {
        circuitStatus.textContent = 'CLOSED';
        circuitStatus.classList.add('active');
        activeBulbStatus.textContent = `BULB ${activeBulb}`;
        activeBulbStatus.classList.add('active');
        currentStatus.textContent = '250 mA';
        currentStatus.classList.add('active');
    }
}

// ═══════════════════════════════════════════════════
//  ELECTRON ANIMATION (flowing dots along wires)
// ═══════════════════════════════════════════════════

let electronAnimId = null;

function animateElectrons(activeBulb) {
    // Cancel any existing animation
    if (electronAnimId) {
        cancelAnimationFrame(electronAnimId);
        electronAnimId = null;
    }

    const electrons = [
        document.getElementById('electron-1'),
        document.getElementById('electron-2'),
        document.getElementById('electron-3')
    ];

    // Hide all electrons if no bulb is active
    if (activeBulb === 0) {
        electrons.forEach(e => e.setAttribute('opacity', '0'));
        return;
    }

    // Build a path of points for electrons to follow
    let path = [];
    const phaseY = 380;

    // Always: Phase source → SW1 → SW2
    path.push({ x: 50, y: phaseY });
    path.push({ x: 140, y: phaseY });
    path.push({ x: 300, y: phaseY });

    if (activeBulb === 1) {
        // SW2 L1 → up → left to Bulb 1 → up
        path.push({ x: 360, y: 352 });
        path.push({ x: 380, y: 352 });
        path.push({ x: 380, y: 310 });
        path.push({ x: 220, y: 310 });
        path.push({ x: 220, y: 168 });
        path.push({ x: 220, y: 90 });
        path.push({ x: 220, y: 40 });
    } else if (activeBulb === 2) {
        path.push({ x: 340, y: 370 });
        path.push({ x: 360, y: 388 });
        path.push({ x: 530, y: 388 });
        path.push({ x: 560, y: 378 });
        path.push({ x: 600, y: 360 });
        path.push({ x: 620, y: 360 });
        path.push({ x: 620, y: 310 });
        path.push({ x: 450, y: 310 });
        path.push({ x: 450, y: 168 });
        path.push({ x: 450, y: 90 });
        path.push({ x: 450, y: 40 });
    } else if (activeBulb === 3) {
        path.push({ x: 340, y: 370 });
        path.push({ x: 360, y: 388 });
        path.push({ x: 530, y: 388 });
        path.push({ x: 560, y: 378 });
        path.push({ x: 600, y: 396 });
        path.push({ x: 700, y: 396 });
        path.push({ x: 700, y: 310 });
        path.push({ x: 700, y: 168 });
        path.push({ x: 700, y: 90 });
        path.push({ x: 700, y: 40 });
    }

    // Calculate total path length and segment lengths
    let totalLength = 0;
    const segLengths = [];
    for (let i = 1; i < path.length; i++) {
        const dx = path[i].x - path[i - 1].x;
        const dy = path[i].y - path[i - 1].y;
        const len = Math.sqrt(dx * dx + dy * dy);
        segLengths.push(len);
        totalLength += len;
    }

    // Animate 3 electrons spaced along the path
    const speed = 120; // pixels per second
    const offsets = [0, totalLength / 3, (2 * totalLength) / 3];
    let startTime = null;

    function step(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = (timestamp - startTime) / 1000;

        electrons.forEach((el, idx) => {
            const dist = ((elapsed * speed + offsets[idx]) % totalLength);
            const pos = getPointAtDistance(path, segLengths, dist);
            el.setAttribute('cx', pos.x);
            el.setAttribute('cy', pos.y);
            el.setAttribute('opacity', '0.9');
        });

        electronAnimId = requestAnimationFrame(step);
    }

    electronAnimId = requestAnimationFrame(step);
}

function getPointAtDistance(path, segLengths, dist) {
    let accumulated = 0;
    for (let i = 0; i < segLengths.length; i++) {
        if (accumulated + segLengths[i] >= dist) {
            const t = (dist - accumulated) / segLengths[i];
            return {
                x: path[i].x + t * (path[i + 1].x - path[i].x),
                y: path[i].y + t * (path[i + 1].y - path[i].y),
            };
        }
        accumulated += segLengths[i];
    }
    return path[path.length - 1];
}



// ═══════════════════════════════════════════════════
//  ANIMATED BACKGROUND (Circuit-Board Traces)
// ═══════════════════════════════════════════════════

function initBackground() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width, height;
    const nodes = [];
    const NODE_COUNT = 60;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    function createNode() {
        return {
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.2,
            vy: (Math.random() - 0.5) * 0.2,
            radius: Math.random() * 1.5 + 0.5,
            pulse: Math.random() * Math.PI * 2,
        };
    }

    function init() {
        resize();
        nodes.length = 0;
        for (let i = 0; i < NODE_COUNT; i++) {
            nodes.push(createNode());
        }
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        // Draw circuit-board style connections
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x;
                const dy = nodes[i].y - nodes[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 180) {
                    const opacity = (1 - dist / 180) * 0.06;

                    // Draw right-angle "circuit trace" lines
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(37, 99, 235, ${opacity})`;
                    ctx.lineWidth = 0.5;

                    // 50% horizontal-first, 50% vertical-first
                    if ((i + j) % 2 === 0) {
                        ctx.moveTo(nodes[i].x, nodes[i].y);
                        ctx.lineTo(nodes[j].x, nodes[i].y); // horizontal
                        ctx.lineTo(nodes[j].x, nodes[j].y); // vertical
                    } else {
                        ctx.moveTo(nodes[i].x, nodes[i].y);
                        ctx.lineTo(nodes[i].x, nodes[j].y); // vertical
                        ctx.lineTo(nodes[j].x, nodes[j].y); // horizontal
                    }
                    ctx.stroke();
                }
            }
        }

        // Draw node dots
        const time = Date.now() / 1000;
        for (const n of nodes) {
            const pulseFactor = 0.5 + 0.5 * Math.sin(time * 1.5 + n.pulse);
            const alpha = 0.05 + pulseFactor * 0.08;

            ctx.beginPath();
            ctx.arc(n.x, n.y, n.radius + pulseFactor, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(37, 99, 235, ${alpha})`;
            ctx.fill();

            // Move
            n.x += n.vx;
            n.y += n.vy;

            // Wrap
            if (n.x < -10) n.x = width + 10;
            if (n.x > width + 10) n.x = -10;
            if (n.y < -10) n.y = height + 10;
            if (n.y > height + 10) n.y = -10;
        }

        requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    init();
    draw();
}

// ═══════════════════════════════════════════════════
//  SCROLL REVEAL
// ═══════════════════════════════════════════════════

function initScrollReveal() {
    const sections = document.querySelectorAll('.content-section');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    sections.forEach(sec => observer.observe(sec));
}

// ═══════════════════════════════════════════════════
//  CLICKABLE SVG SWITCHES
// ═══════════════════════════════════════════════════

function initSVGSwitchClicks() {
    // Make the SVG switch groups clickable too
    const sw1Group = document.getElementById('switch-1-group');
    const sw2Group = document.getElementById('switch-2-group');
    const sw3Group = document.getElementById('switch-3-group');

    if (sw1Group) sw1Group.addEventListener('click', toggleMainSwitch);
    if (sw2Group) sw2Group.addEventListener('click', () => toggleTwoWay(2));
    if (sw3Group) sw3Group.addEventListener('click', () => toggleTwoWay(3));
}

// ═══════════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
    initBackground();
    initScrollReveal();
    initSVGSwitchClicks();
    updateCircuit(); // Set initial state
});
