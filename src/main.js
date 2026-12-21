import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { loadLaptop } from './laptop.js';
import { createTunnel } from './js/tunnel.js';
import { createSkills } from './js/skills.js';
import { initProjectsModal } from './js/projectsModal.js';

gsap.registerPlugin(ScrollTrigger);

// always start from the top so the journey begins at the tunnel entrance
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

const IS_MOBILE = window.innerWidth < 768;
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Loader ----------
const loaderEl = document.getElementById('loader');
const loaderFill = document.getElementById('loader-fill');
const loaderPercent = document.getElementById('loader-percent');
let loaderHidden = false;

function setLoaderProgress(pct) {
    if (loaderFill) loaderFill.style.width = pct + '%';
    if (loaderPercent) loaderPercent.textContent = pct + '%';
}

function hideLoader() {
    if (loaderHidden || !loaderEl) return;
    loaderHidden = true;
    setLoaderProgress(100);
    loaderEl.style.opacity = '0';
    loaderEl.style.pointerEvents = 'none';
    setTimeout(() => { loaderEl.style.display = 'none'; }, 600);
}

window.addEventListener('error', (e) => {
    console.error('Runtime error:', e.message);
    hideLoader();
});
window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise error:', e.reason);
    hideLoader();
});

// failsafe: never stay on the loader screen for more than 12 seconds
setTimeout(hideLoader, 12000);

function initApp() {
    // ---------- Renderer (with WebGL fallback) ----------
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ antialias: !IS_MOBILE, alpha: false });
    } catch (err) {
        console.error('WebGL not available:', err);
        if (loaderEl) loaderEl.style.display = 'none';
        const fb = document.getElementById('fallback');
        if (fb) fb.style.display = 'flex';
        return;
    }

    const sceneContainer = document.getElementById('scene');
    if (!sceneContainer) {
        hideLoader();
        return;
    }

    const getPixelRatio = () => Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.5 : 2);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(getPixelRatio());
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    sceneContainer.appendChild(renderer.domElement);

    // ---------- Scene / camera ----------
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040d0a);

    let baseFov = window.innerWidth / window.innerHeight < 1 ? 60 : 45;

    const camera = new THREE.PerspectiveCamera(
        baseFov,
        window.innerWidth / window.innerHeight,
        0.05,
        140
    );
    camera.position.set(0, 1, 9);
    camera.lookAt(0, 0, 0);

    // ---------- Lighting ----------
    scene.add(new THREE.AmbientLight(0xffffff, 1.2));

    const goldLight = new THREE.PointLight(0x10b981, 100);
    goldLight.position.set(-3, 4, 4);
    scene.add(goldLight);

    const whiteLight = new THREE.PointLight(0xa7f3d0, 60);
    whiteLight.position.set(4, 3, 5);
    scene.add(whiteLight);

    const camLight = new THREE.PointLight(0x34d399, 22, 26, 1.5);
    scene.add(camLight);

    // environment map so the GLB's PBR materials don't look flat or black
    import('three/addons/environments/RoomEnvironment.js')
        .then(({ RoomEnvironment }) => {
            const pmrem = new THREE.PMREMGenerator(renderer);
            scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
            if ('environmentIntensity' in scene) scene.environmentIntensity = 0.6;
            pmrem.dispose();
        })
        .catch((err) => console.warn('Environment map skipped:', err));

    // ---------- Tunnel stars + skill symbols (all particles) ----------
    const tunnel = createTunnel(scene);
    tunnel.position.z = -6;
    tunnel.userData.setPixelRatio?.(getPixelRatio());
    tunnel.userData.setOpacity?.(0);

    let skills;
    try {
        skills = createSkills();
    } catch (err) {
        console.error('Skills failed:', err);
        skills = {
            group: new THREE.Group(),
            startZ: -5,
            lastZ: -26.6,
            setOpacity() {},
            setPixelRatio() {},
            update() {}
        };
    }
    skills.setPixelRatio?.(getPixelRatio());
    skills.setOpacity(0);
    scene.add(skills.group);

    const tunnelFade = { value: 0 };
    function applyTunnelFade() {
        tunnel.userData.setOpacity?.(tunnelFade.value);
        skills.setOpacity(tunnelFade.value / 0.9);
    }
    applyTunnelFade();

    // ending effects (0 = off, 1 = full)
    const endFx = { value: 0 };   // rainbow particles
    const travel = { value: 0 };  // time-travel warp streaks

    // ---------- Cyber tunnel GLB fade ----------
    let laptop = null;
    const laptopFade = { value: 1 };
    let lastFade = -1;

    function setLaptopOpacity(v) {
        if (!laptop || Math.abs(v - lastFade) < 0.001) return;
        lastFade = v;
        laptop.visible = v > 0.01;
        laptop.traverse((child) => {
            if (!child.isMesh || !child.material) return;
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach((m) => {
                const origTransparent = m.userData.origTransparent ?? false;
                const origOpacity = m.userData.origOpacity ?? 1;
                const nextTransparent = origTransparent || v < 1;
                if (m.transparent !== nextTransparent) {
                    m.transparent = nextTransparent;
                    m.needsUpdate = true;
                }
                m.opacity = origOpacity * v;
            });
        });
    }

    // ---------- Smooth scroll (Lenis) ----------
    let lenis = null;
    if (!REDUCED_MOTION) {
        lenis = new Lenis({
            smoothWheel: true,
            lerp: 0.1
        });
        lenis.on('scroll', ScrollTrigger.update);
    }

    // ---------- Progress bar + section dots ----------
    const progressFill = document.getElementById('progress-fill');
    const dots = document.querySelectorAll('.dot');
    let activeStep = '';
    let journey = null;

    function updateDots() {
        if (!journey || journey.labels.tunnel === undefined) return;

        const t = journey.time();
        const T0 = journey.labels.tunnel;
        let step = 'hero';
        if (t >= T0 + 0.2)  step = 'about';
        if (t >= T0 + 2.6)  step = 'skills';
        if (t >= T0 + 8.6)  step = 'projects';
        if (t >= T0 + 10.6) step = 'contact';

        if (step === activeStep) return;
        activeStep = step;
        dots.forEach((d) => {
            const isActive = d.dataset.step === step;
            d.classList.toggle('active', isActive);
            if (isActive) {
                d.setAttribute('aria-current', 'true');
            } else {
                d.removeAttribute('aria-current');
            }
        });
    }

    // ---------- Scroll journey ----------
    const cam = { y: 1, z: 9, lookY: 0, lookZ: 0 };

    journey = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
            trigger: 'main',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1,
            onUpdate: (self) => {
                if (progressFill) progressFill.style.transform = `scaleX(${self.progress})`;
                updateDots();
            }
        }
    });

    // hero text fades out as scrolling starts
    journey.to('.hero-content', { autoAlpha: 0, y: -40, duration: 1.0 }, 0);

    // 1. Approach the cyber tunnel entrance
    journey.to(cam, { y: 0.4, z: 3.5, lookY: 0.3, lookZ: 0, duration: 2.2, ease: 'power1.inOut' }, 0);

    // 2. Dive into the tunnel: starfield & skill particles fade in
    journey.addLabel('dive', 2.2);
    journey.to(cam, { y: 0.3, z: 0.8, lookY: 0.3, lookZ: -2, duration: 1.0, ease: 'power2.in' }, 'dive');
    journey.to(tunnelFade, { value: 0.9, duration: 0.7, onUpdate: applyTunnelFade }, 'dive+=0.3');

    // 3. Inside the tunnel
    journey.addLabel('tunnel', 3.2);
    const T = 3.2;

    const skillsLastZ = skills.lastZ ?? skills.endZ ?? -26.6;
    const afterAbout  = -3;
    const afterSkills = skillsLastZ - 2.5;
    const afterAll    = afterSkills - 7;

    // A: About Me
    journey.to(cam, { y: 0.15, z: afterAbout, lookY: 0.15, lookZ: afterAbout - 8, duration: 2.5 }, T);
    // B: fly past every skill symbol
    journey.to(cam, { z: afterSkills, lookZ: afterSkills - 8, duration: 6.0 }, T + 2.5);
    // C: Projects, then Contact (approaching end portal)
    journey.to(cam, { z: afterAll, lookZ: afterAll - 8, duration: 3.0 }, T + 8.5);

    function showText(selector, inAt, outAt = null) {
        if (!document.querySelector(selector)) {
            console.warn('Missing element in index.html:', selector);
            return;
        }
        journey.fromTo(selector,
            { autoAlpha: 0, y: 40 },
            { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out' },
            inAt
        );
        if (outAt !== null) {
            journey.to(selector, { autoAlpha: 0, y: -40, duration: 0.8, ease: 'power2.in' }, outAt);
        }
    }

    showText('#t-about',    T + 0.2,  T + 1.8);
    showText('#t-skills',   T + 2.6,  T + 7.6);
    showText('#t-projects', T + 8.6,  T + 10.0);
    showText('#t-contact',  T + 10.6);

    // rainbow particles bloom as you approach Projects and Contact
    journey.to(endFx, { value: 1, duration: 2.5, ease: 'power1.inOut' }, T + 8.2);

    // 4. TIME TRAVEL at the end: fade out tunnel shell as we exit end portal, streaks rush past
    journey.to(travel, { value: 1, duration: 1.8, ease: 'power2.in' }, T + 9.5);
    journey.to(laptopFade, { value: 0, duration: 1.4, ease: 'power1.in' }, T + 10.8);
    journey.to(cam, {
        z: afterAll - 16,
        lookZ: afterAll - 26,
        duration: 2.0,
        ease: 'power1.in'
    }, T + 11.5);

    // Clickable section dots
    const stepTimes = {
        hero: 0,
        about: T + 1.0,
        skills: T + 3.8,
        projects: T + 9.4,
        contact: T + 11.8
    };

    dots.forEach((dot) => {
        dot.addEventListener('click', () => {
            const st = journey?.scrollTrigger;
            const targetTime = stepTimes[dot.dataset.step];
            if (!st || targetTime === undefined) return;
            const progress = Math.min(Math.max(targetTime / journey.duration(), 0), 1);
            const targetY = st.start + (st.end - st.start) * progress;
            if (lenis) {
                lenis.scrollTo(targetY, { duration: 1.2 });
            } else {
                window.scrollTo({ top: targetY, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
            }
        });
    });

    updateDots();

    initProjectsModal({
        onOpen: () => lenis?.stop(),
        onClose: () => lenis?.start()
    });

    // ---------- Load cyber.glb, then hide loader ----------
    loadLaptop(scene, setLoaderProgress)
        .then((model) => {
            laptop = model;
            setLaptopOpacity(laptopFade.value);
        })
        .catch((err) => console.error('3D model failed to load:', err))
        .finally(() => {
            hideLoader();
            ScrollTrigger.refresh();
        });

    // ---------- Single render loop ----------
    const clock = new THREE.Clock();
    let elapsed = 0;
    let lastCamZ = cam.z;
    let warp = 0;

    function animate(now) {
        requestAnimationFrame(animate);
        lenis?.raf(now);

        const dt = Math.min(clock.getDelta(), 0.05);
        elapsed += dt;

        camera.position.set(0, cam.y, cam.z);
        camera.lookAt(0, cam.lookY, cam.lookZ);
        camLight.position.set(0, cam.y + 0.5, cam.z - 2);
        setLaptopOpacity(laptopFade.value);

        // stars grow and brighten while scrolling fast, and stay boosted during the time travel
        const scrollSpeed = dt > 0 ? Math.min(Math.abs(cam.z - lastCamZ) / (dt * 6), 1) : 0;
        const targetWarp = REDUCED_MOTION ? 0 : Math.max(scrollSpeed, travel.value);
        const warpAlpha = 1 - Math.exp(-5 * dt);
        warp += (targetWarp - warp) * warpAlpha;
        lastCamZ = cam.z;

        // warp-speed field of view stretch
        const targetFov = baseFov + (REDUCED_MOTION ? 0 : travel.value * 22);
        if (Math.abs(camera.fov - targetFov) > 0.01) {
            const fovAlpha = 1 - Math.exp(-6 * dt);
            camera.fov += (targetFov - camera.fov) * fovAlpha;
            camera.updateProjectionMatrix();
        }

        tunnel.userData.setWarp?.(warp);
        tunnel.userData.setCamZ?.(cam.z - tunnel.position.z);
        tunnel.userData.setEnd?.(endFx.value);
        tunnel.userData.setTravel?.(REDUCED_MOTION ? 0 : travel.value);

        tunnel.userData.update?.(elapsed);
        skills.update(elapsed, cam.z);

        renderer.render(scene, camera);
    }
    requestAnimationFrame(animate);

    // ---------- Resize ----------
    window.addEventListener('resize', () => {
        const aspect = window.innerWidth / window.innerHeight;
        const pr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
        baseFov = aspect < 1 ? 60 : 45;
        camera.aspect = aspect;
        camera.fov = baseFov + (REDUCED_MOTION ? 0 : travel.value * 22);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(pr);
        renderer.setSize(window.innerWidth, window.innerHeight);
        tunnel.userData.setPixelRatio?.(pr);
        skills.setPixelRatio?.(pr);
        ScrollTrigger.refresh();
    });
}

initApp();
