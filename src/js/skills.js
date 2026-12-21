import * as THREE from 'three';

// EDIT THIS LIST: name = label under the icon, short = symbol inside the ring
export const SKILLS = [
    { name: 'Python',     short: 'Py',   color: '#34d399' },
    { name: 'Java',       short: 'Java', color: '#d6ad55' },
    { name: 'JavaScript', short: 'JS',   color: '#6ee7b7' },
    { name: 'Flask',      short: 'Flk',  color: '#ffd88a' },
    { name: 'Flutter',    short: 'Flt',  color: '#10b981' },
    { name: 'AI & ML',    short: 'AI',   color: '#a7f3d0' },
    { name: 'Security',   short: 'Sec',  color: '#34d399' },
    { name: 'Three.js',   short: '3D',   color: '#ffd88a' },
    { name: 'GSAP',       short: 'GS',   color: '#6ee7b7' },
    { name: 'Git',        short: 'Git',  color: '#d6ad55' },
    { name: 'VS Code',    short: 'VS',   color: '#34d399' },
    { name: 'Linux',      short: 'Tux',  color: '#ffd88a' }
];

const ICON_WORLD_SIZE = 2.6;

// Draw the icon on a hidden canvas and turn its pixels into particle positions
function sampleSkill(skill, size = 256, step = 3) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // futuristic HUD segmented targeting reticle
    const cx = size / 2;
    const cy = size * 0.4;
    const r = size * 0.3;

    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 4;
    for (let q = 0; q < 4; q++) {
        const a0 = q * (Math.PI / 2) + 0.18;
        const a1 = (q + 1) * (Math.PI / 2) - 0.18;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 1.18, a0, a1);
        ctx.stroke();
    }

    // cardinal reticle ticks
    ctx.lineWidth = 5;
    [
        [cx, cy - r * 1.32, cx, cy - r * 1.05],
        [cx, cy + r * 1.05, cx, cy + r * 1.32],
        [cx - r * 1.32, cy, cx - r * 1.05, cy],
        [cx + r * 1.05, cy, cx + r * 1.32, cy]
    ].forEach(([x1, y1, x2, y2]) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    });

    // symbol inside the ring
    const symbolSize = skill.short.length > 3 ? 0.13 : skill.short.length > 2 ? 0.16 : 0.22;
    ctx.font = `bold ${size * symbolSize}px 'Space Grotesk', 'Segoe UI', system-ui, sans-serif`;
    ctx.fillText(skill.short, size / 2, size * 0.4);

    // name under the ring
    ctx.font = `bold ${size * 0.12}px 'Space Grotesk', 'Segoe UI', system-ui, sans-serif`;
    ctx.fillText(skill.name, size / 2, size * 0.86);

    const data = ctx.getImageData(0, 0, size, size).data;
    const pts = [];

    for (let y = 0; y < size; y += step) {
        for (let x = 0; x < size; x += step) {
            if (data[(y * size + x) * 4 + 3] > 128) {
                const jx = (Math.random() - 0.5) * step * 0.8;
                const jy = (Math.random() - 0.5) * step * 0.8;
                pts.push(
                    ((x + jx) / size - 0.5) * ICON_WORLD_SIZE,
                    -((y + jy) / size - 0.5) * ICON_WORLD_SIZE,
                    (Math.random() - 0.5) * 0.12
                );
            }
        }
    }
    return new Float32Array(pts);
}

export function createSkills(skills = SKILLS, { startZ = -5, spacing = 2.0 } = {}) {
    const group = new THREE.Group();
    const materials = [];

    skills.forEach((skill, i) => {
        const positions = sampleSkill(skill);
        const count = positions.length / 3;

        const scatter = new Float32Array(positions.length);
        const seeds = new Float32Array(count);
        for (let p = 0; p < count; p++) {
            const dir = new THREE.Vector3(
                Math.random() - 0.5,
                Math.random() - 0.5,
                Math.random() - 0.5
            ).normalize().multiplyScalar(3 + Math.random() * 6);
            scatter[p * 3]     = positions[p * 3]     + dir.x;
            scatter[p * 3 + 1] = positions[p * 3 + 1] + dir.y;
            scatter[p * 3 + 2] = positions[p * 3 + 2] + dir.z;
            seeds[p] = Math.random();
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('aScatter', new THREE.BufferAttribute(scatter, 3));
        geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

        const side = i % 2 === 0 ? -1 : 1;
        const x = side * (2.2 + (i % 3) * 0.4);
        const y = ((i * 3) % 5 - 2) * 0.35;
        const z = startZ - i * spacing;

        const material = new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            uniforms: {
                uTime: { value: 0 },
                uOpacity: { value: 0 },
                uCamZ: { value: 10 },
                uZ: { value: z },
                uColor: { value: new THREE.Color(skill.color) },
                uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
            },
            vertexShader: /* glsl */`
                attribute vec3 aScatter;
                attribute float aSeed;
                uniform float uTime;
                uniform float uCamZ;
                uniform float uZ;
                uniform float uPixelRatio;
                varying float vTwinkle;
                varying float vDepthFade;

                void main() {
                    // particles gather into the symbol as the camera gets close
                    float dist = uCamZ - uZ;
                    float t = 1.0 - smoothstep(5.0, 18.0, dist);

                    vec3 pos = mix(aScatter, position, t);
                    // gentle floating shimmer
                    pos += 0.03 * vec3(
                        sin(uTime * 1.3 + aSeed * 40.0),
                        cos(uTime * 1.1 + aSeed * 30.0),
                        sin(uTime * 0.9 + aSeed * 20.0)
                    );

                    vTwinkle = 0.6 + 0.4 * sin(uTime * (1.0 + aSeed * 2.0) + aSeed * 50.0);

                    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
                    vDepthFade = smoothstep(0.2, 2.0, -mv.z) * (1.0 - smoothstep(30.0, 45.0, -mv.z));

                    float size = (1.4 + aSeed * 1.2) * uPixelRatio * (14.0 / max(-mv.z, 0.5));
                    gl_PointSize = clamp(size, 1.0, 5.0 * uPixelRatio);
                    gl_Position = projectionMatrix * mv;
                }
            `,
            fragmentShader: /* glsl */`
                uniform vec3 uColor;
                uniform float uOpacity;
                varying float vTwinkle;
                varying float vDepthFade;

                void main() {
                    float d = length(gl_PointCoord - 0.5);
                    float a = smoothstep(0.5, 0.0, d);
                    gl_FragColor = vec4(uColor, a * vTwinkle * vDepthFade * uOpacity);
                }
            `
        });

        const points = new THREE.Points(geometry, material);
        points.frustumCulled = false;
        points.position.set(x, y, z);
        points.rotation.y = -side * 0.3; // turn slightly toward the camera path

        group.add(points);
        materials.push(material);
    });

    const lastZ = startZ - (skills.length - 1) * spacing;

    return {
        group,
        startZ,
        lastZ,
        endZ: lastZ - 6, // where the camera should stop
        setOpacity(v) {
            materials.forEach((m) => { m.uniforms.uOpacity.value = v; });
            group.visible = v > 0.01;
        },
        setPixelRatio(pr) {
            materials.forEach((m) => { m.uniforms.uPixelRatio.value = pr; });
        },
        update(time, camZ) {
            materials.forEach((m) => {
                m.uniforms.uTime.value = time;
                m.uniforms.uCamZ.value = camZ;
            });
        }
    };
}