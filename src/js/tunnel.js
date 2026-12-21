import * as THREE from 'three';

const THEME_PALETTE = [
    new THREE.Color('#10b981'),
    new THREE.Color('#34d399'),
    new THREE.Color('#6ee7b7'),
    new THREE.Color('#a7f3d0'),
    new THREE.Color('#059669')
];

export function createTunnel(scene) {
    const tunnel = new THREE.Group();
    const span = 60;
    const ahead = 48;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    // ---------- 1. Infinite wrapping starfield ----------
    const starCount = 1800;
    const starPos = new Float32Array(starCount * 3);
    const starSeed = new Float32Array(starCount);
    const starRainbow = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = 1.6 + Math.random() * 3.1; // inside the 5-unit cyber tunnel
        starPos[i * 3]     = Math.cos(angle) * r;
        starPos[i * 3 + 1] = Math.sin(angle) * r;
        starPos[i * 3 + 2] = -Math.random() * span;
        starSeed[i] = Math.random();

        const c = THEME_PALETTE[i % THEME_PALETTE.length];
        starRainbow[i * 3]     = c.r;
        starRainbow[i * 3 + 1] = c.g;
        starRainbow[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('aSeed', new THREE.BufferAttribute(starSeed, 1));
    starGeo.setAttribute('aRainbow', new THREE.BufferAttribute(starRainbow, 3));

    const starMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
            uTime:       { value: 0 },
            uCamZ:       { value: 0 },
            uWarp:       { value: 0 },
            uEnd:        { value: 0 },
            uTravel:     { value: 0 },
            uOpacity:    { value: 0 },
            uPixelRatio: { value: pixelRatio },
            uGold:       { value: new THREE.Color(0x10b981) }
        },
        vertexShader: /* glsl */`
            attribute float aSeed;
            attribute vec3 aRainbow;
            uniform float uTime;
            uniform float uCamZ;
            uniform float uWarp;
            uniform float uEnd;
            uniform float uTravel;
            uniform float uPixelRatio;
            varying float vAlpha;
            varying vec3 vColor;

            void main() {
                float relZ = mod(position.z - uCamZ + ${ahead.toFixed(1)}, ${span.toFixed(1)}) - ${ahead.toFixed(1)};
                vec3 pos = vec3(position.x, position.y, uCamZ + relZ);

                // subtle spiral drift
                float drift = uTime * (0.06 + aSeed * 0.08);
                pos.x += sin(drift + aSeed * 20.0) * 0.08;
                pos.y += cos(drift + aSeed * 15.0) * 0.08;

                vec4 mv = modelViewMatrix * vec4(pos, 1.0);
                float dist = -mv.z;

                float depthFade = smoothstep(0.3, 3.0, dist) * (1.0 - smoothstep(26.0, 48.0, dist));
                float twinkle = 0.65 + 0.35 * sin(uTime * (1.5 + aSeed * 2.5) + aSeed * 40.0);
                vAlpha = depthFade * twinkle * (0.65 + 0.35 * max(uWarp, uTravel));
                vColor = mix(uGold, aRainbow, clamp(uEnd, 0.0, 1.0));

                float baseSize = (1.5 + aSeed * 1.8) * (1.0 + uWarp * 0.8 + uTravel * 0.6);
                gl_PointSize = clamp(baseSize * uPixelRatio * (18.0 / max(dist, 0.5)), 1.0, 7.0 * uPixelRatio);
                gl_Position = projectionMatrix * mv;
            }
        `,
        fragmentShader: /* glsl */`
            uniform float uOpacity;
            varying float vAlpha;
            varying vec3 vColor;

            void main() {
                float d = length(gl_PointCoord - 0.5);
                float glow = smoothstep(0.5, 0.0, d);
                gl_FragColor = vec4(vColor, glow * vAlpha * uOpacity);
            }
        `
    });

    const stars = new THREE.Points(starGeo, starMat);
    stars.frustumCulled = false;
    tunnel.add(stars);

    // ---------- 2. Time-travel warp streaks ----------
    const streakCount = 260;
    const streakPos = new Float32Array(streakCount * 2 * 3);
    const streakEnd = new Float32Array(streakCount * 2);
    const streakSeed = new Float32Array(streakCount * 2);
    const streakColor = new Float32Array(streakCount * 2 * 3);

    for (let i = 0; i < streakCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = 1.4 + Math.random() * 3.4;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        const z = -Math.random() * span;
        const seed = Math.random();
        const c = THEME_PALETTE[i % THEME_PALETTE.length];

        for (let v = 0; v < 2; v++) {
            const idx = i * 2 + v;
            streakPos[idx * 3]     = x;
            streakPos[idx * 3 + 1] = y;
            streakPos[idx * 3 + 2] = z;
            streakEnd[idx] = v;
            streakSeed[idx] = seed;
            streakColor[idx * 3]     = c.r;
            streakColor[idx * 3 + 1] = c.g;
            streakColor[idx * 3 + 2] = c.b;
        }
    }

    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPos, 3));
    streakGeo.setAttribute('aEnd', new THREE.BufferAttribute(streakEnd, 1));
    streakGeo.setAttribute('aSeed', new THREE.BufferAttribute(streakSeed, 1));
    streakGeo.setAttribute('aColor', new THREE.BufferAttribute(streakColor, 3));

    const streakMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
            uCamZ:    { value: 0 },
            uTravel:  { value: 0 },
            uWarp:    { value: 0 },
            uOpacity: { value: 0 }
        },
        vertexShader: /* glsl */`
            attribute float aEnd;
            attribute float aSeed;
            attribute vec3 aColor;
            uniform float uCamZ;
            uniform float uTravel;
            uniform float uWarp;
            varying float vAlpha;
            varying vec3 vColor;

            void main() {
                float relZ = mod(position.z - uCamZ + ${ahead.toFixed(1)}, ${span.toFixed(1)}) - ${ahead.toFixed(1)};
                float strength = max(uTravel, uWarp * 0.35);
                float len = 0.6 + strength * (8.0 + aSeed * 8.0);
                vec3 pos = vec3(position.x, position.y, uCamZ + relZ + aEnd * len);

                vec4 mv = modelViewMatrix * vec4(pos, 1.0);
                float dist = -mv.z;
                float depthFade = smoothstep(0.2, 3.0, dist) * (1.0 - smoothstep(26.0, 48.0, dist));

                vAlpha = depthFade * strength * (1.0 - aEnd * 0.7);
                vColor = aColor;
                gl_Position = projectionMatrix * mv;
            }
        `,
        fragmentShader: /* glsl */`
            uniform float uOpacity;
            varying float vAlpha;
            varying vec3 vColor;

            void main() {
                gl_FragColor = vec4(vColor, vAlpha * uOpacity);
            }
        `
    });

    const streaks = new THREE.LineSegments(streakGeo, streakMat);
    streaks.frustumCulled = false;
    tunnel.add(streaks);

    // ---------- Public control hooks on tunnel.userData ----------
    tunnel.userData = {
        setOpacity(v) {
            starMat.uniforms.uOpacity.value = v;
            streakMat.uniforms.uOpacity.value = v;
            tunnel.visible = v > 0.01;
        },
        setWarp(v) {
            starMat.uniforms.uWarp.value = v;
            streakMat.uniforms.uWarp.value = v;
        },
        setCamZ(z) {
            starMat.uniforms.uCamZ.value = z;
            streakMat.uniforms.uCamZ.value = z;
        },
        setEnd(v) {
            starMat.uniforms.uEnd.value = v;
        },
        setTravel(v) {
            starMat.uniforms.uTravel.value = v;
            streakMat.uniforms.uTravel.value = v;
        },
        setPixelRatio(pr) {
            starMat.uniforms.uPixelRatio.value = pr;
        },
        update(time) {
            starMat.uniforms.uTime.value = time;
        }
    };

    scene.add(tunnel);
    return tunnel;
}
