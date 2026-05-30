"use client";

import { useRef, useEffect, useCallback } from "react";
import * as THREE from "three";
import type { KeyframeData } from "@/lib/signAnimations";

const SKIN = "#E8B89A";
const SKIN_DARK = "#D4956A";

function buildScene(renderer: THREE.WebGLRenderer, width: number, height: number) {
  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.01, 100);
  camera.position.set(0, 0.25, 1.4);
  camera.lookAt(0, 0.1, 0);

  // Lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambient);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(4, 8, 6);
  scene.add(dirLight);

  const purpleLight = new THREE.PointLight(0x8b5cf6, 0.8, 5);
  purpleLight.position.set(-3, 3, -2);
  scene.add(purpleLight);

  const cyanLight = new THREE.PointLight(0x06b6d4, 0.6, 5);
  cyanLight.position.set(3, 2, 3);
  scene.add(cyanLight);

  // Materials
  const skinMat = new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.35, metalness: 0.05 });
  const skinDarkMat = new THREE.MeshStandardMaterial({ color: SKIN_DARK, roughness: 0.45, metalness: 0.02 });

  // Hand group
  const handGroup = new THREE.Group();
  scene.add(handGroup);

  // Palm
  const palmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.04), skinMat);
  handGroup.add(palmMesh);

  // Wrist
  const wristMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 12), skinMat);
  wristMesh.position.y = -0.16;
  handGroup.add(wristMesh);

  // Forearm
  const forearmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.4, 12), skinMat);
  forearmMesh.position.y = -0.42;
  handGroup.add(forearmMesh);

  // Build fingers
  interface FingerSegments { seg1: THREE.Group; seg2: THREE.Group; seg3: THREE.Group }
  type FingerGroup = THREE.Group & { segments: FingerSegments };

  const fingerDefs = [
    { x: -0.065, y: 0.12, rx: -0.3, rz: 0.4, len: 0.08, r: 0.025, isThumb: true },
    { x: -0.03, y: 0.14, rx: 0, rz: 0.1, len: 0.1, r: 0.02, isThumb: false },
    { x: 0.01, y: 0.14, rx: 0, rz: 0, len: 0.1, r: 0.02, isThumb: false },
    { x: 0.05, y: 0.13, rx: 0, rz: -0.1, len: 0.095, r: 0.019, isThumb: false },
    { x: 0.09, y: 0.12, rx: 0, rz: -0.2, len: 0.085, r: 0.018, isThumb: false },
  ];

  const fingers: FingerGroup[] = [];

  for (const def of fingerDefs) {
    const fingerRoot = new THREE.Group() as FingerGroup;
    fingerRoot.position.set(def.x, def.y, 0);
    fingerRoot.rotation.set(def.rx, 0, def.rz);
    handGroup.add(fingerRoot);

    const seg1 = new THREE.Group();
    const cyl1 = new THREE.Mesh(new THREE.CylinderGeometry(def.r, def.r * 1.1, def.len, 8), skinMat);
    cyl1.position.y = def.len / 2;
    seg1.add(cyl1);
    const knuckle1 = new THREE.Mesh(new THREE.SphereGeometry(def.r * 1.05, 8, 8), skinMat);
    knuckle1.position.y = def.len;
    seg1.add(knuckle1);
    fingerRoot.add(seg1);

    const seg2 = new THREE.Group();
    seg2.position.y = def.len;
    const cyl2 = new THREE.Mesh(new THREE.CylinderGeometry(def.r * 0.95, def.r, def.len * 0.9, 8), skinMat);
    cyl2.position.y = def.len * 0.45;
    seg2.add(cyl2);
    const knuckle2 = new THREE.Mesh(new THREE.SphereGeometry(def.r * 0.95, 8, 8), skinMat);
    knuckle2.position.y = def.len * 0.9;
    seg2.add(knuckle2);
    seg1.add(seg2);

    const seg3 = new THREE.Group();
    seg3.position.y = def.len * 0.9;
    const cyl3 = new THREE.Mesh(new THREE.CylinderGeometry(def.r * 0.85, def.r * 0.9, def.len * 0.8, 8), skinMat);
    cyl3.position.y = def.len * 0.4;
    seg3.add(cyl3);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(def.r * 0.8, 8, 8), skinMat);
    tip.position.y = def.len * 0.8;
    seg3.add(tip);
    seg2.add(seg3);

    fingerRoot.segments = { seg1, seg2, seg3 };
    fingers.push(fingerRoot);
  }

  // Ground
  const groundMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 4),
    new THREE.MeshStandardMaterial({ color: 0x0a0a0f, roughness: 0.9, metalness: 0.1, transparent: true, opacity: 0.4 })
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.75;
  scene.add(groundMesh);

  return { scene, camera, handGroup, fingers, skinMat, skinDarkMat };
}

export interface SignAvatarProps {
  keyframe: KeyframeData;
  isAnimating: boolean;
  currentSign?: string;
  className?: string;
}

export default function SignAvatar({ keyframe, isAnimating, currentSign, className = "" }: SignAvatarProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    handGroup: THREE.Group;
    fingers: (THREE.Group & { segments: { seg1: THREE.Group; seg2: THREE.Group; seg3: THREE.Group } })[];
    animId: number | null;
  } | null>(null);

  const keyframeRef = useRef(keyframe);
  keyframeRef.current = keyframe;

  const initScene = useCallback(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth || 600;
    const height = mount.clientHeight || 500;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const { scene, camera, handGroup, fingers } = buildScene(renderer, width, height);

    const clock = new THREE.Clock();
    let animId: number | null = null;

    function animate() {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const kf = keyframeRef.current;

      // Smooth hand group position and rotation
      handGroup.rotation.x = THREE.MathUtils.lerp(handGroup.rotation.x, kf.wristRotationX * (Math.PI / 180), delta * 10);
      handGroup.rotation.y = THREE.MathUtils.lerp(handGroup.rotation.y, kf.wristRotationY * (Math.PI / 180), delta * 10);
      handGroup.rotation.z = THREE.MathUtils.lerp(handGroup.rotation.z, kf.wristRotationZ * (Math.PI / 180), delta * 10);
      handGroup.position.x = THREE.MathUtils.lerp(handGroup.position.x, kf.posX * 0.5, delta * 10);
      handGroup.position.y = THREE.MathUtils.lerp(handGroup.position.y, kf.posY * 0.5, delta * 10);
      handGroup.position.z = THREE.MathUtils.lerp(handGroup.position.z, kf.posZ * 0.3, delta * 10);

      const extensions = [kf.thumb, kf.index, kf.middle, kf.ring, kf.pinky];
      const spreadValues = [kf.spread * -2, kf.spread * -0.5, 0, kf.spread * 0.5, kf.spread * 2];

      for (let i = 0; i < fingers.length; i++) {
        const ext = extensions[i];
        const isThumb = i === 0;
        const maxBend = isThumb ? 1.2 : 1.6;
        const bend = (1 - ext) * maxBend;

        const { seg1, seg2, seg3 } = fingers[i].segments;
        const spreadOffset = spreadValues[i] * 0.08;

        fingers[i].rotation.z = THREE.MathUtils.lerp(
          fingers[i].rotation.z,
          (i === 0 ? 0.4 : (i - 2) * -0.1) + spreadOffset,
          delta * 12
        );

        seg1.rotation.x = THREE.MathUtils.lerp(seg1.rotation.x, -bend * 0.35, delta * 12);
        seg2.rotation.x = THREE.MathUtils.lerp(seg2.rotation.x, -bend * 0.35, delta * 12);
        seg3.rotation.x = THREE.MathUtils.lerp(seg3.rotation.x, -bend * 0.3, delta * 12);
      }

      renderer.render(scene, camera);
    }

    animate();
    stateRef.current = { renderer, scene, camera, handGroup, fingers, animId };
  }, []);

  useEffect(() => {
    initScene();
    return () => {
      if (stateRef.current) {
        if (stateRef.current.animId !== null) cancelAnimationFrame(stateRef.current.animId);
        stateRef.current.renderer.dispose();
        const canvas = stateRef.current.renderer.domElement;
        canvas.parentNode?.removeChild(canvas);
      }
    };
  }, [initScene]);

  useEffect(() => {
    const handleResize = () => {
      if (!stateRef.current || !mountRef.current) return;
      const { renderer, camera } = stateRef.current;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className={`relative w-full h-full ${className}`}>
      <div ref={mountRef} className="w-full h-full" />

      {currentSign && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-2xl glass border border-violet-500/30 text-center pointer-events-none">
          <div className="text-[10px] text-violet-400 uppercase tracking-widest mb-0.5">Now signing</div>
          <div className="text-3xl font-black text-white tracking-wider">{currentSign}</div>
        </div>
      )}

      {isAnimating && (
        <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-lg glass border border-emerald-500/30 pointer-events-none">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-emerald-400 font-medium">Animating</span>
        </div>
      )}

      {!isAnimating && !currentSign && (
        <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-lg glass border border-white/10 pointer-events-none">
          <div className="w-2 h-2 rounded-full bg-white/30" />
          <span className="text-xs text-white/40">Ready</span>
        </div>
      )}
    </div>
  );
}
