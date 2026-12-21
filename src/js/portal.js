
import * as THREE from 'three';

export function createPortal(scene) {

    const portal = new THREE.Group();

    // Position the portal in front of the camera's journey
    portal.position.set(0, 0, -12);

    // Gold materials
    const goldMaterial = new THREE.MeshBasicMaterial({
        color: 0xd6ad55,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending
    });

    const brightGold = new THREE.MeshBasicMaterial({
        color: 0xffd88a,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending
    });

    // Main outer portal ring
    const outerRing = new THREE.Mesh(
        new THREE.TorusGeometry(3.5, 0.055, 16, 160),
        goldMaterial
    );

    portal.add(outerRing);

    // Second ring
    const middleRing = new THREE.Mesh(
        new THREE.TorusGeometry(3.15, 0.035, 16, 160),
        brightGold
    );

    portal.add(middleRing);

    // Inner ring
    const innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.75, 0.025, 16, 160),
        goldMaterial
    );

    portal.add(innerRing);

    // Inner portal glow
    const glow = new THREE.Mesh(
        new THREE.CircleGeometry(2.72, 96),
        new THREE.MeshBasicMaterial({
            color: 0x8c5c1c,
            transparent: true,
            opacity: 0.10,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        })
    );

    glow.position.z = -0.08;
    portal.add(glow);

    // Decorative rotating rings
    const rotatingRing = new THREE.Group();

    const rotatingGeometry = new THREE.TorusGeometry(
        3.3, 0.018, 8, 120
    );

    for (let i = 0; i < 3; i++) {

        const ring = new THREE.Mesh(
            rotatingGeometry,
            new THREE.MeshBasicMaterial({
                color: 0xffc766,
                transparent: true,
                opacity: 0.55
            })
        );

        ring.rotation.z = (Math.PI / 3) * i;
        rotatingRing.add(ring);
    }

    portal.add(rotatingRing);

    // Portal particles
    const particleCount = 500;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {

        const angle = Math.random() * Math.PI * 2;

        const radius = 2.7 + Math.random() * 1.1;

        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = Math.sin(angle) * radius;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 0.25;
    }

    const particleGeometry = new THREE.BufferGeometry();

    particleGeometry.setAttribute(
        'position',
        new THREE.BufferAttribute(positions, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({
        color: 0xffc766,
        size: 0.035,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const particles = new THREE.Points(
        particleGeometry,
        particleMaterial
    );

    portal.add(particles);

    // Add everything to the scene
    scene.add(portal);

    // Animation update
    function update(time) {

        rotatingRing.rotation.z = time * 0.12;

        outerRing.rotation.z = Math.sin(time * 0.3) * 0.08;

        middleRing.rotation.z = -time * 0.08;

        particles.rotation.z = time * 0.025;

        const pulse = 0.08 + Math.sin(time * 2) * 0.025;

        glow.material.opacity = pulse;
    }

    return {
        group: portal,
        update
    };
}
