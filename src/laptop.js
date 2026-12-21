import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

// Works with Vite (BASE_URL) and falls back to '/' if import.meta.env is missing
const BASE = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
const MODEL_URL = `${BASE}models/cyber.glb`;

const LOAD_TIMEOUT_MS = 20000;
const TUNNEL_LENGTH_SCALE = 0.6; // shorten the 60-unit tunnel along Z to 36 units

// Turn the model if needed: 0 = unchanged, Math.PI = turn around
const FACING_ROTATION_Y = 0;

const TUNNEL_MATERIALS = {
    'Matte obsidian': {
        color: 0x040d0a
    },
    'Emissive gold': {
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 1.4
    },
    'Hot gold light': {
        color: 0x6ee7b7,
        emissive: 0x34d399,
        emissiveIntensity: 1.8
    },
    'Hologram dark glass': {
        color: 0x062018,
        emissive: 0x064e3b,
        emissiveIntensity: 0.9
    }
};

function cloneMaterialWithFadeDefaults(material) {
    if (!material) return material;
    const cloned = material.clone();

    const override = TUNNEL_MATERIALS[cloned.name];
    if (override) {
        if (cloned.color && override.color !== undefined) {
            cloned.color.setHex(override.color);
        }
        if (cloned.emissive && override.emissive !== undefined) {
            cloned.emissive.setHex(override.emissive);
        }
        if (override.emissiveIntensity !== undefined) {
            cloned.emissiveIntensity = override.emissiveIntensity;
        }
    }

    cloned.userData.origTransparent = cloned.transparent;
    cloned.userData.origOpacity = cloned.opacity ?? 1;
    return cloned;
}

export function loadLaptop(scene, onProgress) {
    const loader = new GLTFLoader();

    // Lets the loader read Draco-compressed .glb files (harmless if yours isn't)
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(draco);

    return new Promise((resolve, reject) => {
        let finished = false;

        const finish = (fn, value) => {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            draco.dispose();
            fn(value);
        };

        // never wait forever on a stalled download
        const timer = setTimeout(() => {
            finish(reject, new Error(`3D model timed out after ${LOAD_TIMEOUT_MS / 1000}s (${MODEL_URL})`));
        }, LOAD_TIMEOUT_MS);

        loader.load(
            MODEL_URL,

            // ---- loaded ----
            (gltf) => {
                try {
                    const model = gltf.scene;
                    model.scale.z = TUNNEL_LENGTH_SCALE;
                    const bounds = new THREE.Box3().setFromObject(model);

                    // Clone materials so fading never mutates shared materials or loses original transparency
                    model.traverse((child) => {
                        if (!child.isMesh || !child.material) return;
                        child.material = Array.isArray(child.material)
                            ? child.material.map(cloneMaterialWithFadeDefaults)
                            : cloneMaterialWithFadeDefaults(child.material);
                    });

                    // Wrap in a group so rotating/animating never disturbs the model's origin
                    const group = new THREE.Group();
                    group.add(model);
                    group.rotation.y = FACING_ROTATION_Y;
                    group.userData.size = bounds.getSize(new THREE.Vector3());

                    scene.add(group);
                    onProgress?.(100);
                    finish(resolve, group);
                } catch (err) {
                    console.error('3D model setup failed:', err);
                    finish(reject, err);
                }
            },

            // ---- download progress ----
            (xhr) => {
                if (onProgress && xhr.lengthComputable && xhr.total > 0) {
                    onProgress(Math.min(99, Math.round((xhr.loaded / xhr.total) * 100)));
                }
            },

            // ---- error ----
            (error) => {
                console.error(`3D model loading failed (${MODEL_URL}):`, error);
                finish(reject, error);
            }
        );
    });
}