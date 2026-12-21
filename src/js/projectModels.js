import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function createGrainTexture(baseHex, accentHex, lines = 500) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < lines; i++) {
        ctx.fillStyle = accentHex;
        ctx.globalAlpha = 0.05 + Math.random() * 0.08;
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 12 + Math.random() * 60, 1.5);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createBrickTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#5c261d';
    ctx.fillRect(0, 0, 256, 256);

    const rows = 16;
    const cols = 8;
    const h = 256 / rows;
    const w = 256 / cols;

    for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (w / 2);
        for (let c = -1; c <= cols; c++) {
            const shade = 75 + Math.floor(Math.random() * 35);
            ctx.fillStyle = `rgb(${shade + 25}, ${Math.floor(shade * 0.45)}, ${Math.floor(shade * 0.32)})`;
            ctx.fillRect(c * w + offset + 1.5, r * h + 1.5, w - 3, h - 3);
        }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1.2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createNoiseBumpTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
        const v = 112 + Math.floor(Math.random() * 32);
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createClockTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f5ecd7';
    ctx.beginPath();
    ctx.arc(64, 64, 60, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#3b2a08';
    ctx.lineWidth = 4;
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44);
        ctx.lineTo(64 + Math.cos(a) * 53, 64 + Math.sin(a) * 53);
        ctx.stroke();
    }

    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(64, 64); ctx.lineTo(64, 28);
    ctx.moveTo(64, 64); ctx.lineTo(92, 74);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createMaterials() {
    const brassMap = createGrainTexture('#c99e48', '#ffe3a3');
    const stoneMap = createGrainTexture('#b9b1a0', '#e8e2d5', 700);
    const brickMap = createBrickTexture();
    const bump = createNoiseBumpTexture();

    return {
        brass: new THREE.MeshStandardMaterial({
            map: brassMap,
            bumpMap: bump,
            bumpScale: 0.008,
            metalness: 0.85,
            roughness: 0.28
        }),
        chrome: new THREE.MeshStandardMaterial({
            color: 0xd9e2de,
            metalness: 0.94,
            roughness: 0.14
        }),
        bakelite: new THREE.MeshStandardMaterial({
            color: 0x161412,
            bumpMap: bump,
            bumpScale: 0.01,
            metalness: 0.15,
            roughness: 0.48
        }),
        asphalt: new THREE.MeshStandardMaterial({
            color: 0x1b201e,
            bumpMap: bump,
            bumpScale: 0.02,
            roughness: 0.85,
            metalness: 0.05
        }),
        busYellow: new THREE.MeshStandardMaterial({
            color: 0xe6a825,
            bumpMap: bump,
            bumpScale: 0.006,
            metalness: 0.35,
            roughness: 0.32
        }),
        rubber: new THREE.MeshStandardMaterial({
            color: 0x111212,
            bumpMap: bump,
            bumpScale: 0.018,
            roughness: 0.88,
            metalness: 0.05
        }),
        tintedGlass: new THREE.MeshPhysicalMaterial({
            color: 0x102822,
            roughness: 0.08,
            metalness: 0.25,
            reflectivity: 0.9
        }),
        brick: new THREE.MeshStandardMaterial({
            map: brickMap,
            bumpMap: bump,
            bumpScale: 0.02,
            roughness: 0.78,
            metalness: 0.04
        }),
        stone: new THREE.MeshStandardMaterial({
            map: stoneMap,
            bumpMap: bump,
            bumpScale: 0.015,
            roughness: 0.72,
            metalness: 0.05
        }),
        slateRoof: new THREE.MeshStandardMaterial({
            color: 0x1e2c28,
            bumpMap: bump,
            bumpScale: 0.015,
            roughness: 0.62,
            metalness: 0.18
        }),
        walnut: new THREE.MeshStandardMaterial({
            color: 0x3b2214,
            bumpMap: bump,
            bumpScale: 0.012,
            roughness: 0.5,
            metalness: 0.08
        }),
        lawn: new THREE.MeshStandardMaterial({
            color: 0x123828,
            bumpMap: bump,
            bumpScale: 0.02,
            roughness: 0.9,
            metalness: 0.02
        }),
        warmWindow: new THREE.MeshStandardMaterial({
            color: 0xffe4a0,
            emissive: 0xd6ad55,
            emissiveIntensity: 0.95,
            roughness: 0.2
        }),
        emeraldGlow: new THREE.MeshStandardMaterial({
            color: 0x6ee7b7,
            emissive: 0x10b981,
            emissiveIntensity: 1.7,
            roughness: 0.2
        }),
        crimsonVirus: new THREE.MeshStandardMaterial({
            color: 0x991b1b,
            emissive: 0xef4444,
            emissiveIntensity: 0.75,
            bumpMap: bump,
            bumpScale: 0.025,
            roughness: 0.45,
            metalness: 0.2
        }),
        virusTip: new THREE.MeshStandardMaterial({
            color: 0xfca5a5,
            emissive: 0xf97316,
            emissiveIntensity: 1.35,
            roughness: 0.25
        }),
        shieldDome: new THREE.MeshPhysicalMaterial({
            color: 0x34d399,
            transparent: true,
            opacity: 0.24,
            roughness: 0.12,
            metalness: 0.15
        }),
        shieldWire: new THREE.MeshBasicMaterial({
            color: 0x34d399,
            wireframe: true,
            transparent: true,
            opacity: 0.35
        }),
        skin: new THREE.MeshStandardMaterial({
            color: 0xd9a27b,
            roughness: 0.65,
            metalness: 0.05
        }),
        navyUniform: new THREE.MeshStandardMaterial({
            color: 0x172b45,
            roughness: 0.7
        }),
        backpack: new THREE.MeshStandardMaterial({
            color: 0x10b981,
            roughness: 0.55
        }),
        clockFace: new THREE.MeshStandardMaterial({
            map: createClockTexture(),
            roughness: 0.35
        })
    };
}

// ---------- 1. SafeGuard Ride'n: Retro School Bus & Student ----------
function buildSafeGuardModel(m) {
    const root = new THREE.Group();
    root.position.y = -1.16;

    // Road base strip with dashed center line
    const road = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.85), m.asphalt);
    root.add(road);

    for (let i = -2; i <= 2; i++) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.01, 0.06), m.brass);
        dash.position.set(i * 0.5, 0.045, 0.15);
        root.add(dash);
    }

    // Retro classic school bus
    const bus = new THREE.Group();
    bus.position.set(-0.22, 0.04, -0.18);

    // Main cabin
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.78, 0.74), m.busYellow);
    cabin.position.set(-0.12, 0.55, 0);
    bus.add(cabin);

    // Rounded vintage roof cap
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.68), m.busYellow);
    roof.position.set(-0.12, 0.97, 0);
    bus.add(roof);

    // Classic long front engine hood (conventional retro nose)
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.68), m.busYellow);
    hood.position.set(0.86, 0.38, 0);
    bus.add(hood);

    // Chrome radiator grille & front/rear bumpers
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.46), m.chrome);
    grille.position.set(1.1, 0.36, 0);
    bus.add(grille);

    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.78), m.chrome);
    frontBumper.position.set(1.1, 0.18, 0);
    bus.add(frontBumper);

    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.78), m.chrome);
    rearBumper.position.set(-0.91, 0.18, 0);
    bus.add(rearBumper);

    // Black side safety rub-rail stripe
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.57, 0.055, 0.755), m.bakelite);
    stripe.position.set(-0.12, 0.42, 0);
    bus.add(stripe);

    // Windshield & side windows
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.64), m.tintedGlass);
    windshield.position.set(0.66, 0.72, 0);
    windshield.rotation.z = 0.16;
    bus.add(windshield);

    for (let i = 0; i < 4; i++) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.76), m.tintedGlass);
        win.position.set(-0.68 + i * 0.37, 0.7, 0);
        bus.add(win);
    }

    // Headlights + roof SafeGuard beacon
    [-0.24, 0.24].forEach((z) => {
        const light = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 14), m.warmWindow);
        light.rotation.z = Math.PI / 2;
        light.position.set(1.1, 0.34, z);
        bus.add(light);
    });

    const beaconBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.05, 16), m.bakelite);
    beaconBase.position.set(0.2, 1.04, 0);
    bus.add(beaconBase);

    const beaconLight = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), m.emeraldGlow);
    beaconLight.position.set(0.2, 1.09, 0);
    bus.add(beaconLight);

    // 4 rubber wheels with chrome hubcaps
    const wheels = [];
    [
        [-0.58, -0.38], [-0.58, 0.38],
        [0.72, -0.38], [0.72, 0.38]
    ].forEach(([x, z]) => {
        const wheelGroup = new THREE.Group();
        wheelGroup.position.set(x, 0.18, z);

        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 20), m.rubber);
        tire.rotation.x = Math.PI / 2;
        wheelGroup.add(tire);

        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.135, 14), m.chrome);
        hub.rotation.x = Math.PI / 2;
        wheelGroup.add(hub);

        bus.add(wheelGroup);
        wheels.push(wheelGroup);
    });

    root.add(bus);

    // 3D Student standing in the boarding zone beside the bus
    const student = new THREE.Group();
    student.position.set(0.88, 0.04, 0.56);
    student.rotation.y = -0.5;

    // Shoes & legs
    [-0.06, 0.06].forEach((x) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.28, 10), m.bakelite);
        leg.position.set(x, 0.15, 0);
        student.add(leg);

        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.11), m.rubber);
        shoe.position.set(x, 0.02, 0.02);
        student.add(shoe);
    });

    // Uniform torso & arms
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.32, 12), m.navyUniform);
    torso.position.y = 0.44;
    student.add(torso);

    [-0.14, 0.14].forEach((x) => {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.028, 0.26, 8), m.navyUniform);
        arm.position.set(x, 0.43, 0);
        arm.rotation.z = x < 0 ? 0.15 : -0.15;
        student.add(arm);
    });

    // Student backpack
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.11), m.backpack);
    pack.position.set(0, 0.45, -0.13);
    student.add(pack);

    // Head + hair cap
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 16), m.skin);
    head.position.y = 0.7;
    student.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), m.bakelite);
    hair.position.y = 0.72;
    student.add(hair);

    // Subtle SafeGuard GPS tracking ring around the student
    const gpsRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.014, 8, 36), m.emeraldGlow);
    gpsRing.rotation.x = Math.PI / 2;
    gpsRing.position.y = 0.03;
    student.add(gpsRing);

    root.add(student);

    return {
        group: root,
        update(time) {
            wheels.forEach((w) => { w.rotation.z = -time * 2.2; });
            bus.position.y = 0.04 + Math.sin(time * 9) * 0.004;
            beaconLight.material.emissiveIntensity = 1.2 + Math.sin(time * 5) * 0.7;
            gpsRing.scale.setScalar(1 + Math.sin(time * 3) * 0.08);
        }
    };
}

// ---------- 2. School Management System: Classic School Building Structure ----------
function buildSchoolModel(m) {
    const root = new THREE.Group();
    root.position.y = -1.16;

    // Campus courtyard plinth
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.08, 1.8), m.lawn);
    root.add(lawn);

    const walkway = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.75), m.stone);
    walkway.position.set(0, 0.045, 0.52);
    root.add(walkway);

    // Central brick school building + side classroom wings
    const mainHall = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.92, 0.95), m.brick);
    mainHall.position.set(0, 0.5, -0.05);
    root.add(mainHall);

    [-0.95, 0.95].forEach((x) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.68, 0.78), m.brick);
        wing.position.set(x, 0.38, -0.05);
        root.add(wing);

        // Wing pitched slate roof
        const wingRoof = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.36, 4), m.slateRoof);
        wingRoof.rotation.y = Math.PI / 4;
        wingRoof.position.set(x, 0.9, -0.05);
        root.add(wingRoof);

        // Wing glowing classroom windows (2 floors)
        [0.26, 0.52].forEach((wy) => {
            [-0.14, 0.14].forEach((wx) => {
                const win = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.04), m.warmWindow);
                win.position.set(x + wx, wy, 0.35);
                root.add(win);
            });
        });
    });

    // Main pitched slate roof
    const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(1.06, 0.48, 4), m.slateRoof);
    mainRoof.rotation.y = Math.PI / 4;
    mainRoof.scale.set(1.25, 1, 0.95);
    mainRoof.position.set(0, 1.18, -0.05);
    root.add(mainRoof);

    // Portico entrance columns + stone steps
    const steps = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.32), m.stone);
    steps.position.set(0, 0.08, 0.52);
    root.add(steps);

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.05), m.walnut);
    door.position.set(0, 0.31, 0.42);
    root.add(door);

    [-0.24, 0.24].forEach((cx) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.52, 12), m.stone);
        col.position.set(cx, 0.38, 0.56);
        root.add(col);
    });

    const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.28), m.stone);
    porticoRoof.position.set(0, 0.66, 0.52);
    root.add(porticoRoof);

    // Main facade windows
    [-0.44, 0.44].forEach((wx) => {
        [0.34, 0.66].forEach((wy) => {
            const win = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.04), m.warmWindow);
            win.position.set(wx, wy, 0.43);
            root.add(win);
        });
    });

    // Central clock tower & brass bell cupola
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.56, 0.44), m.stone);
    tower.position.set(0, 1.48, -0.05);
    root.add(tower);

    const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 24), m.clockFace);
    clock.rotation.x = Math.PI / 2;
    clock.position.set(0, 1.54, 0.18);
    root.add(clock);

    const cupola = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.38, 4), m.brass);
    cupola.rotation.y = Math.PI / 4;
    cupola.position.set(0, 1.94, -0.05);
    root.add(cupola);

    const spireTip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), m.emeraldGlow);
    spireTip.position.set(0, 2.16, -0.05);
    root.add(spireTip);

    // Courtyard flagpole
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.95, 8), m.chrome);
    pole.position.set(-0.98, 0.5, 0.62);
    root.add(pole);

    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.02), m.emeraldGlow);
    flag.position.set(-0.85, 0.88, 0.62);
    root.add(flag);

    return {
        group: root,
        update(time) {
            flag.rotation.y = Math.sin(time * 3) * 0.22;
            spireTip.material.emissiveIntensity = 1.2 + Math.sin(time * 2.5) * 0.5;
        }
    };
}

// ---------- 3. AI Powered Legal Advisor: Classical Law Firm Building & Scales ----------
function buildLegalModel(m) {
    const root = new THREE.Group();
    root.position.y = -1.16;

    // Tiered marble courthouse steps
    for (let i = 0; i < 3; i++) {
        const step = new THREE.Mesh(
            new THREE.BoxGeometry(2.5 - i * 0.18, 0.08, 1.85 - i * 0.16),
            m.stone
        );
        step.position.y = i * 0.08;
        root.add(step);
    }

    // Neoclassical law firm hall behind the colonnade
    const hall = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.05, 0.92), m.stone);
    hall.position.set(0, 0.72, -0.22);
    root.add(hall);

    // Heavy walnut courthouse double doors + brass transom
    const doors = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.06), m.walnut);
    doors.position.set(0, 0.51, 0.25);
    root.add(doors);

    const doorLight = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.05), m.warmWindow);
    doorLight.position.set(0, 0.9, 0.25);
    root.add(doorLight);

    // Tall arched-style side windows
    [-0.64, 0.64].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.05), m.warmWindow);
        win.position.set(wx, 0.68, 0.25);
        root.add(win);
    });

    // Front row of 6 classical marble columns
    [-0.92, -0.56, -0.22, 0.22, 0.56, 0.92].forEach((cx) => {
        const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.16), m.stone);
        colBase.position.set(cx, 0.24, 0.52);
        root.add(colBase);

        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.92, 16), m.stone);
        shaft.position.set(cx, 0.74, 0.52);
        root.add(shaft);

        const capital = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.16), m.brass);
        capital.position.set(cx, 1.22, 0.52);
        root.add(capital);
    });

    // Classical entablature & triangular pediment
    const entablature = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 1.32), m.stone);
    entablature.position.set(0, 1.32, 0.0);
    root.add(entablature);

    const pedShape = new THREE.Shape();
    pedShape.moveTo(-1.1, 0);
    pedShape.lineTo(1.1, 0);
    pedShape.lineTo(0, 0.46);
    pedShape.closePath();

    const pediment = new THREE.Mesh(
        new THREE.ExtrudeGeometry(pedShape, { depth: 1.32, bevelEnabled: false }),
        m.stone
    );
    pediment.position.set(0, 1.39, -0.66);
    root.add(pediment);

    // Brass Scales of Justice monument in the law firm forecourt
    const scales = new THREE.Group();
    scales.position.set(0, 0.22, 0.78);

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 16), m.walnut);
    scales.add(plinth);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.46, 12), m.brass);
    stem.position.y = 0.26;
    scales.add(stem);

    const beamGroup = new THREE.Group();
    beamGroup.position.y = 0.48;

    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.46, 10), m.brass);
    beam.rotation.z = Math.PI / 2;
    beamGroup.add(beam);

    function createMiniPan(sx) {
        const pan = new THREE.Group();
        pan.position.x = sx;
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.18, 6), m.brass);
        wire.position.y = -0.09;
        pan.add(wire);
        const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.05, 0.03, 14), m.brass);
        dish.position.y = -0.19;
        pan.add(dish);
        return pan;
    }

    const leftPan = createMiniPan(-0.21);
    const rightPan = createMiniPan(0.21);
    beamGroup.add(leftPan, rightPan);
    scales.add(beamGroup);
    root.add(scales);

    return {
        group: root,
        update(time) {
            const tilt = Math.sin(time * 1.4) * 0.1;
            beamGroup.rotation.z = tilt;
            leftPan.rotation.z = -tilt;
            rightPan.rotation.z = -tilt;
        }
    };
}

// ---------- 4. AI Phishing URL Detector: 3D Virus & Cybersecurity Shield ----------
function buildPhishingModel(m) {
    const root = new THREE.Group();

    // Central 3D Virus cell (crimson icosahedron + radial protein spikes)
    const virus = new THREE.Group();
    const virusCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 1), m.crimsonVirus);
    virus.add(virusCore);

    const dir = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const spikePositions = [];
    const phi = Math.PI * (3 - Math.sqrt(5));
    const totalSpikes = 22;

    for (let i = 0; i < totalSpikes; i++) {
        const y = 1 - (i / (totalSpikes - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const theta = phi * i;
        spikePositions.push([Math.cos(theta) * r, y, Math.sin(theta) * r]);
    }

    spikePositions.forEach(([x, y, z]) => {
        dir.set(x, y, z).normalize();
        const spikeGroup = new THREE.Group();
        spikeGroup.quaternion.setFromUnitVectors(up, dir);

        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.34, 8), m.crimsonVirus);
        stalk.position.y = 0.56;
        spikeGroup.add(stalk);

        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), m.virusTip);
        bulb.position.y = 0.74;
        spikeGroup.add(bulb);

        virus.add(spikeGroup);
    });
    root.add(virus);

    // Translucent emerald cyber-quarantine barrier dome + geodesic mesh
    const barrierDome = new THREE.Mesh(new THREE.IcosahedronGeometry(1.06, 2), m.shieldDome);
    root.add(barrierDome);

    const barrierGrid = new THREE.Mesh(new THREE.IcosahedronGeometry(1.08, 1), m.shieldWire);
    root.add(barrierGrid);

    // Front armored brass & emerald security shield crest blocking the virus
    const shieldShape = new THREE.Shape();
    shieldShape.moveTo(0, 0.52);
    shieldShape.quadraticCurveTo(0.44, 0.44, 0.44, 0.14);
    shieldShape.quadraticCurveTo(0.44, -0.32, 0, -0.58);
    shieldShape.quadraticCurveTo(-0.44, -0.32, -0.44, 0.14);
    shieldShape.quadraticCurveTo(-0.44, 0.44, 0, 0.52);

    const shieldGeo = new THREE.ExtrudeGeometry(shieldShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 2
    });
    shieldGeo.center();

    const shieldCrest = new THREE.Group();
    shieldCrest.position.set(0, -0.05, 1.18);

    const shieldPlate = new THREE.Mesh(shieldGeo, m.bakelite);
    shieldCrest.add(shieldPlate);

    const shieldRim = new THREE.Mesh(shieldGeo, m.brass);
    shieldRim.scale.set(1.08, 1.07, 0.65);
    shieldCrest.add(shieldRim);

    const lockCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), m.emeraldGlow);
    lockCore.position.z = 0.08;
    shieldCrest.add(lockCore);
    root.add(shieldCrest);

    // Orbiting radar scanner ring
    const scannerRing = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.025, 10, 72), m.emeraldGlow);
    scannerRing.rotation.x = Math.PI / 2.4;
    root.add(scannerRing);

    return {
        group: root,
        update(time) {
            virus.rotation.y = time * 0.65;
            virus.rotation.x = Math.sin(time * 0.8) * 0.25;
            barrierGrid.rotation.y = -time * 0.25;
            scannerRing.rotation.z = time * 1.1;
            scannerRing.rotation.y = Math.sin(time * 0.7) * 0.35;
            lockCore.rotation.y = time * 1.6;
        }
    };
}

const MODEL_BUILDERS = {
    safeguard: buildSafeGuardModel,
    school: buildSchoolModel,
    legal: buildLegalModel,
    phishing: buildPhishingModel
};

export function createProjectViewer(container) {
    if (!container) return null;

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (err) {
        console.warn('Modal 3D viewer disabled (WebGL unavailable):', err);
        return null;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.8;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.set(0, 0.48, 4.7);
    camera.lookAt(0, -0.1, 0);

    scene.add(new THREE.AmbientLight(0xfff4e0, 0.6));

    const keyLight = new THREE.PointLight(0xffdca8, 30, 18, 1.4);
    keyLight.position.set(2.8, 2.8, 3.6);
    scene.add(keyLight);

    const emeraldFill = new THREE.PointLight(0x10b981, 18, 16, 1.4);
    emeraldFill.position.set(-2.8, 1.2, 2.8);
    scene.add(emeraldFill);

    const rimLight = new THREE.PointLight(0xa7f3d0, 16, 16, 1.4);
    rimLight.position.set(0, 2.2, -3.2);
    scene.add(rimLight);

    // Vintage bakelite & brass turntable plinth
    const palette = createMaterials();
    const turntable = new THREE.Mesh(
        new THREE.CylinderGeometry(1.52, 1.6, 0.08, 48),
        palette.bakelite
    );
    turntable.position.y = -1.25;
    scene.add(turntable);

    const turntableRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.54, 0.02, 10, 64),
        palette.brass
    );
    turntableRing.rotation.x = Math.PI / 2;
    turntableRing.position.y = -1.21;
    scene.add(turntableRing);

    const holder = new THREE.Group();
    scene.add(holder);

    const cache = {};
    let activeModel = null;
    let rafId = 0;
    let running = false;
    const clock = new THREE.Clock();
    let elapsed = 0;

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let rotY = -0.35;
    let rotX = 0.12;
    let velY = 0;
    let velX = 0;

    function resize() {
        const w = Math.max(container.clientWidth, 1);
        const h = Math.max(container.clientHeight, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    container.addEventListener('pointerdown', (e) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        container.setPointerCapture?.(e.pointerId);
    });

    container.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        velY = dx * 0.01;
        velX = dy * 0.01;
        rotY += velY;
        rotX = Math.max(-0.55, Math.min(0.65, rotX + velX));
    });

    const endDrag = () => { dragging = false; };
    container.addEventListener('pointerup', endDrag);
    container.addEventListener('pointercancel', endDrag);

    function renderLoop() {
        if (!running) return;
        rafId = requestAnimationFrame(renderLoop);

        const dt = Math.min(clock.getDelta(), 0.05);
        elapsed += dt;

        if (!dragging) {
            rotY += velY + dt * 0.42;
            rotX = Math.max(-0.55, Math.min(0.65, rotX + velX));
            velY *= 0.92;
            velX *= 0.92;
        }

        holder.rotation.y = rotY;
        holder.rotation.x = rotX;
        activeModel?.update(elapsed);

        renderer.render(scene, camera);
    }

    return {
        show(key) {
            const builder = MODEL_BUILDERS[key];
            if (!builder) return;

            if (!cache[key]) {
                cache[key] = builder(palette);
            }

            if (activeModel) {
                holder.remove(activeModel.group);
            }
            activeModel = cache[key];
            holder.add(activeModel.group);

            rotY = -0.45;
            rotX = 0.14;
            velY = 0;
            velX = 0;
            resize();
        },
        start() {
            if (running) return;
            running = true;
            clock.getDelta();
            resize();
            renderLoop();
        },
        stop() {
            running = false;
            cancelAnimationFrame(rafId);
        }
    };
}
