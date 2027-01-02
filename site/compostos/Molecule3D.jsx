import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { moleculeGroup } from '../../packages/render/src/index.js';

// Rotatable impostor rendering of a generated conformer (phase 2 + 3).
export default function Molecule3D({ conformer }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    if (!conformer) return undefined;
    const canvas = canvasRef.current;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#10141c');
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    const extent = Math.max(
      ...conformer.atoms.map((a) => Math.hypot(...a.position) + a.radius),
      2,
    );
    camera.position.z = extent * 2.6;
    const group = moleculeGroup(conformer.atoms, conformer.bonds);
    scene.add(group);
    let rotation = { x: 0.4, y: 0.6 };
    let dragging = null;
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    let frame;
    const draw = () => {
      group.rotation.set(rotation.x, rotation.y, 0);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(draw);
    };
    draw();
    const down = (e) => { dragging = { x: e.clientX, y: e.clientY }; };
    const move = (e) => {
      if (!dragging) return;
      rotation = {
        x: rotation.x + (e.clientY - dragging.y) * 0.01,
        y: rotation.y + (e.clientX - dragging.x) * 0.01,
      };
      dragging = { x: e.clientX, y: e.clientY };
    };
    const up = () => { dragging = null; };
    canvas.addEventListener('pointerdown', down);
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown', down);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('resize', resize);
      renderer.dispose();
    };
  }, [conformer]);
  if (!conformer) return null;
  return (
    <figure>
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '420px', touchAction: 'none', cursor: 'grab' }}
        aria-label={`Modelo 3D com ${conformer.atoms.length} átomos. Arraste para girar.`}
      />
      <figcaption>
        Conformero plausível (OpenChemLib + MMFF94, energia{' '}
        {conformer.energy.toFixed(1)} kcal/mol) — calculado, não medido.
        Arraste para girar.
      </figcaption>
    </figure>
  );
}
