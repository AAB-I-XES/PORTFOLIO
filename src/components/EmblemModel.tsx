import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import emblemData from "./emblem-data.json";

export default function EmblemModel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#000000");

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const environmentCanvas = document.createElement("canvas");
    environmentCanvas.width = 1024;
    environmentCanvas.height = 512;
    const context = environmentCanvas.getContext("2d");
    if (!context) {
      renderer.dispose();
      throw new Error("Unable to create the emblem environment texture.");
    }

    const gradient = context.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, "#f2f6fb");
    gradient.addColorStop(0.42, "#8e9bb0");
    gradient.addColorStop(0.52, "#1d2531");
    gradient.addColorStop(0.7, "#4a5668");
    gradient.addColorStop(1, "#0c1018");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 1024, 512);
    context.fillStyle = "#fff";
    [
      [60, 80, 200, 60],
      [380, 50, 260, 36],
      [740, 90, 180, 70],
      [200, 300, 120, 24],
      [600, 320, 220, 22],
      [880, 240, 100, 40],
    ].forEach((rect) => context.fillRect(rect[0], rect[1], rect[2], rect[3]));

    const environmentTexture = new THREE.CanvasTexture(environmentCanvas);
    environmentTexture.mapping = THREE.EquirectangularReflectionMapping;
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromEquirectangular(environmentTexture).texture;
    pmremGenerator.dispose();
    environmentTexture.dispose();

    const satinCanvas = document.createElement("canvas");
    satinCanvas.width = 512;
    satinCanvas.height = 512;
    const satinContext = satinCanvas.getContext("2d");
    if (!satinContext) {
      scene.environment.dispose();
      renderer.dispose();
      throw new Error("Unable to create the satin finish texture.");
    }
    satinContext.fillStyle = "#808080";
    satinContext.fillRect(0, 0, 512, 512);
    const satinPixels = satinContext.getImageData(0, 0, 512, 512);
    for (let index = 0; index < satinPixels.data.length; index += 4) {
      const grain = (Math.random() - 0.5) * 40;
      satinPixels.data[index] += grain;
      satinPixels.data[index + 1] += grain;
      satinPixels.data[index + 2] += grain;
    }
    satinContext.putImageData(satinPixels, 0, 0);
    const satinTexture = new THREE.CanvasTexture(satinCanvas);
    satinTexture.wrapS = THREE.RepeatWrapping;
    satinTexture.wrapT = THREE.RepeatWrapping;
    satinTexture.repeat.set(0.3, 0.3);
    satinTexture.anisotropy = 8;

    const material = new THREE.MeshPhysicalMaterial({
      color: 0xd2d4d7,
      metalness: 1,
      roughness: 0.3,
      roughnessMap: satinTexture,
      bumpMap: satinTexture,
      bumpScale: 0.8,
      envMapIntensity: 1.5,
      clearcoat: 0.35,
      clearcoatRoughness: 0.15,
    });
    const emblem = new THREE.Group();
    emblem.position.y = -1.5;
    scene.add(emblem);

    emblemData.forEach((shapeData) => {
      const shape = new THREE.Shape(shapeData.o.map(([x, y]) => new THREE.Vector2(x, y)));
      shapeData.h.forEach((hole) => {
        shape.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y))));
      });

      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.07,
        bevelSize: 0.06,
        bevelOffset: -0.06,
        bevelSegments: 6,
      });
      geometry.translate(0, 0, -0.11);
      geometry.computeVertexNormals();
      emblem.add(new THREE.Mesh(geometry, material));
    });

    let rotationX = 0;
    let rotationY = 0;
    let distance = 15.5;
    let sway = true;
    let time = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let frame = 0;
    const scrollPose = { scale: 1, rotationX: 0, rotationY: 0, lift: 0 };
    const hero = canvas.closest<HTMLElement>("#hero");
    let scrollAnimation: gsap.core.Tween | null = null;

    if (hero && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.registerPlugin(ScrollTrigger);
      scrollAnimation = gsap.to(scrollPose, {
        scale: 0.42,
        rotationX: 0.9,
        rotationY: Math.PI * 1.4,
        lift: 1.5,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "+=100%",
          scrub: 0.7,
          pin: true,
          pinSpacing: true,
        },
      });
    }

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const onPointerDown = (event: PointerEvent) => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    };
    const onPointerUp = () => {
      dragging = false;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      rotationY += (event.clientX - lastX) * 0.008;
      rotationX = THREE.MathUtils.clamp(rotationX + (event.clientY - lastY) * 0.008, -1.4, 1.4);
      lastX = event.clientX;
      lastY = event.clientY;
      sway = false;
    };
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      distance = THREE.MathUtils.clamp(distance + event.deltaY * 0.01, 7, 30);
    };
    const animate = () => {
      time += 0.01;
      emblem.rotation.set(
        rotationX + scrollPose.rotationX + (sway ? Math.sin(time * 0.7) * 0.12 : 0),
        rotationY + scrollPose.rotationY + (sway ? Math.sin(time) * 0.45 : 0),
        0,
      );
      emblem.scale.setScalar(scrollPose.scale);
      emblem.position.y = -1.5 + scrollPose.lift;
      camera.position.set(0, 0, distance);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      frame = window.requestAnimationFrame(animate);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) sway = false;
    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    frame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frame);
      scrollAnimation?.scrollTrigger?.kill();
      scrollAnimation?.kill();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("wheel", onWheel);
      emblem.children.forEach((child) => {
        if (child instanceof THREE.Mesh) child.geometry.dispose();
      });
      material.dispose();
      satinTexture.dispose();
      scene.environment?.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="block h-full w-full touch-none cursor-grab active:cursor-grabbing" aria-label="Interactive 3D chrome oval emblem" />;
}
