import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import * as THREE from "three";
import emblemData from "./emblem-data.json";

export default function EmblemModel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const scene = new THREE.Scene();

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
    const studioRects: Array<[number, number, number, number, string]> = [
      [60, 80, 200, 60, "#ffffff"],
      [380, 50, 260, 36, "#ffffff"],
      [740, 90, 180, 70, "#ffffff"],
      [200, 300, 120, 24, "#9fc4ff"],
      [600, 320, 220, 22, "#ffd2b0"],
      [880, 240, 100, 40, "#c9b8ff"],
    ];
    studioRects.forEach(([x, y, w, h, color]) => {
      context.fillStyle = color;
      context.fillRect(x, y, w, h);
    });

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
      transparent: true,
    });
    const emblem = new THREE.Group();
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

    const knotMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xd2d4d7,
      metalness: 1,
      roughness: 0.28,
      roughnessMap: satinTexture,
      bumpMap: satinTexture,
      bumpScale: 0.35,
      envMapIntensity: 1.6,
      clearcoat: 0.3,
      clearcoatRoughness: 0.15,
    });
    const chromeMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xe6e9ed,
      metalness: 1,
      roughness: 0.06,
      envMapIntensity: 1.8,
    });
    const leadMaterial = new THREE.MeshStandardMaterial({
      color: 0x1b1d22,
      metalness: 0.6,
      roughness: 0.35,
    });
    const eraserMaterial = new THREE.MeshStandardMaterial({
      color: 0xd9aaa0,
      metalness: 0.25,
      roughness: 0.5,
    });

    const V = (x: number, y: number) => new THREE.Vector3(x, y, 0);
    const addSegment = (
      group: THREE.Group,
      start: THREE.Vector3,
      end: THREE.Vector3,
      radius: number,
      segMaterial: THREE.Material,
    ) => {
      const delta = new THREE.Vector3().subVectors(end, start);
      const length = delta.length();
      const cylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, length, 24),
        segMaterial,
      );
      cylinder.position.copy(start).add(end).multiplyScalar(0.5);
      cylinder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
      group.add(cylinder);
      [start, end].forEach((point) => {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), segMaterial);
        cap.position.copy(point);
        group.add(cap);
      });
    };

    // Model 1: the code mark, < / > (the developer)
    const codeMarkGroup = new THREE.Group();
    addSegment(codeMarkGroup, V(-0.45, 0.85), V(-1.25, 0), 0.17, knotMaterial);
    addSegment(codeMarkGroup, V(-1.25, 0), V(-0.45, -0.85), 0.17, knotMaterial);
    addSegment(codeMarkGroup, V(0.45, 0.85), V(1.25, 0), 0.17, knotMaterial);
    addSegment(codeMarkGroup, V(1.25, 0), V(0.45, -0.85), 0.17, knotMaterial);
    addSegment(codeMarkGroup, V(-0.28, -0.95), V(0.28, 0.95), 0.17, chromeMaterial);

    // Model 2: a hexagonal pencil (the illustrator)
    const pencilGroup = new THREE.Group();
    const addPencilPart = (
      geometry: THREE.BufferGeometry,
      partMaterial: THREE.Material,
      y: number,
      flip = false,
    ) => {
      const part = new THREE.Mesh(geometry, partMaterial);
      part.position.y = y - 0.2;
      if (flip) part.rotation.x = Math.PI;
      pencilGroup.add(part);
    };
    addPencilPart(new THREE.CylinderGeometry(0.35, 0.35, 2.4, 6), chromeMaterial, 0.2);
    addPencilPart(new THREE.ConeGeometry(0.35, 0.7, 6), knotMaterial, -1.35, true);
    addPencilPart(new THREE.ConeGeometry(0.11, 0.24, 16), leadMaterial, -1.64, true);
    addPencilPart(new THREE.CylinderGeometry(0.37, 0.37, 0.36, 28), knotMaterial, 1.58);
    addPencilPart(new THREE.CylinderGeometry(0.33, 0.33, 0.4, 28), eraserMaterial, 1.96);
    pencilGroup.rotation.order = "ZYX";

    codeMarkGroup.visible = false;
    pencilGroup.visible = false;
    scene.add(codeMarkGroup, pencilGroup);

    const pointLight = new THREE.PointLight(0xdfe9ff, 1.6, 0, 2);
    scene.add(pointLight);

    let rotationX = 0;
    let rotationY = 0;
    let zoomOffset = 0;
    let sway = true;
    let time = 0;
    let orbitAngle = 0;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let orbPresence = 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let introProgress = reduceMotion ? 1 : 0;
    let lastFrameTime = performance.now();
    let dragging = false;
    let dragPointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let frame = 0;
    const baseTintColor = new THREE.Color(0xd2d4d7);
    const currentTint = new THREE.Color(0xd2d4d7);
    const targetTint = new THREE.Color(0xd2d4d7);
    let currentSpinExtra = 0;
    let targetSpinExtra = 0;
    const scrollPose = { scale: 1, rotationX: 0, rotationY: 0, lift: 0 };
    const pagePose = {
      x: 0,
      y: 0,
      scale: 1,
      rotationX: 0,
      rotationY: 0,
      rotationZ: 0,
      opacity: 1,
    };
    const hero = document.getElementById("hero");
    let scrollAnimation: gsap.core.Tween | null = null;
    let gsapContext: gsap.Context | null = null;

    if (hero && !reduceMotion) {
      gsap.registerPlugin(ScrollTrigger);
      gsapContext = gsap.context(() => {
        scrollAnimation = gsap.to(scrollPose, {
          scale: 0.42,
          rotationX: 0.9,
          rotationY: Math.PI * 1.4,
          lift: 1.5,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 0.7,
          },
        });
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
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("a, button, input, textarea, select, [role='button'], .noise, .spotlight-card, .circular-text, .warp-text, .lanyard, .lanyard-canvas")) return;
      if (dragging) return;
      dragging = true;
      dragPointerId = event.pointerId;
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerId !== dragPointerId) return;
      dragging = false;
      dragPointerId = null;
    };
    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX / Math.max(1, window.innerWidth) - 0.5;
      pointerY = event.clientY / Math.max(1, window.innerHeight) - 0.5;
      if (!dragging || event.pointerId !== dragPointerId) return;
      rotationY += (event.clientX - lastX) * 0.008;
      rotationX = THREE.MathUtils.clamp(rotationX + (event.clientY - lastY) * 0.008, -1.4, 1.4);
      lastX = event.clientX;
      lastY = event.clientY;
      sway = false;
    };
    const onWheel = (event: WheelEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!event.ctrlKey || target?.closest("a, button, input, textarea, select")) return;
      event.preventDefault();
      zoomOffset = THREE.MathUtils.clamp(zoomOffset + event.deltaY * 0.01, -6, 16);
    };
    const onEmblemHover = (event: Event) => {
      const customEvent = event as CustomEvent<{ tint?: string | null; spin?: number }>;
      const nextTint = customEvent.detail?.tint;
      if (nextTint) {
        targetTint.set(nextTint);
      } else {
        targetTint.copy(baseTintColor);
      }
      targetSpinExtra = customEvent.detail?.spin ?? 0;
    };
    const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
    const ease = (value: number) => value * value * (3 - 2 * value);
    const clamp01 = (value: number) => THREE.MathUtils.clamp(value, 0, 1);
    const getEffectiveDistance = () => {
      const wide = camera.aspect > 1;
      const baseDistance =
        (8.2 / (wide ? 0.7 : 0.94)) /
        (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.max(0.35, camera.aspect));
      return Math.max(6, baseDistance + zoomOffset);
    };
    const updatePagePose = () => {
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const scrollY = ScrollSmoother.get()?.scrollTop() ?? window.scrollY;
      const progress = clamp01(
        scrollY / Math.max(1, document.documentElement.scrollHeight - viewportHeight),
      );
      const heroProgress = clamp01(scrollY / (viewportHeight * 0.9));
      const wide = camera.aspect > 1;
      const effectiveDistance = getEffectiveDistance();
      const visibleHeight = 2 * effectiveDistance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const visibleWidth = visibleHeight * camera.aspect;
      const aboutTop = document.getElementById("bio")?.getBoundingClientRect().top ?? viewportHeight;
      const skillsTop = document.getElementById("skills")?.getBoundingClientRect().top ?? viewportHeight * 2;
      const aboutProgress = ease(clamp01((viewportHeight * 0.85 - aboutTop) / (viewportHeight * 0.6)));
      const workProgress = ease(clamp01((viewportHeight * 0.85 - skillsTop) / (viewportHeight * 0.45)));
      const sectionProgress = aboutProgress * (1 - workProgress);
      orbPresence = reduceMotion ? 0 : sectionProgress;

      if (reduceMotion) {
        pagePose.x = 0;
        pagePose.y = 0;
        pagePose.scale = 1;
        pagePose.rotationX = 0;
        pagePose.rotationY = 0;
        pagePose.rotationZ = 0;
        pagePose.opacity = 1;
        return;
      }

      const targetX = wide
        ? mix(visibleWidth * (0.18 - 0.04 * heroProgress), visibleWidth * 0.1, sectionProgress) -
          visibleWidth * 0.18
        : 0;
      const targetY = wide
        ? 0
        : mix(visibleHeight * (0.2 - 0.12 * heroProgress), visibleHeight * 0.27, sectionProgress) -
          visibleHeight * 0.2;
      const targets = {
        x: targetX,
        y: targetY,
        scale: mix(1, wide ? 0.5 : 0.6, sectionProgress),
        rotationX: Math.sin(progress * Math.PI * 2) * 0.25 + pointerY * 0.3,
        rotationY: progress * Math.PI * 1.6 + pointerX * 0.5,
        rotationZ: heroProgress * 0.1,
        opacity: Math.min(1, 1 - heroProgress * 0.62 + sectionProgress * 0.4),
      };
      const smoothing = 0.07;
      pagePose.x += (targets.x - pagePose.x) * smoothing;
      pagePose.y += (targets.y - pagePose.y) * smoothing;
      pagePose.scale += (targets.scale - pagePose.scale) * smoothing;
      pagePose.rotationX += (targets.rotationX - pagePose.rotationX) * smoothing;
      pagePose.rotationY += (targets.rotationY - pagePose.rotationY) * smoothing;
      pagePose.rotationZ += (targets.rotationZ - pagePose.rotationZ) * smoothing;
      pagePose.opacity += (targets.opacity - pagePose.opacity) * smoothing;
    };

    const placeOrbitObject = (
      object: THREE.Object3D,
      angleOffset: number,
      presence: number,
      sizeRatio: number,
      visibleWidth: number,
      visibleHeight: number,
      wide: boolean,
    ) => {
      object.visible = presence > 0.003;
      if (!object.visible) return;
      const radius = visibleHeight * (wide ? 0.36 : 0.27);
      const orbitX = emblem.position.x + Math.cos(orbitAngle + angleOffset) * radius * (wide ? 1.35 : 1);
      const orbitY = emblem.position.y + Math.sin(orbitAngle + angleOffset) * radius * 0.6;
      object.position.set(
        mix(angleOffset ? -visibleWidth * 0.9 : visibleWidth * 0.9, orbitX, presence),
        mix(angleOffset ? -visibleHeight * 0.9 : visibleHeight * 0.6, orbitY, presence),
        1.4,
      );
      object.scale.setScalar(sizeRatio * visibleHeight);
    };

    const animate = () => {
      const now = performance.now();
      const deltaSeconds = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
      lastFrameTime = now;
      if (introProgress < 1) {
        introProgress = Math.min(1, introProgress + deltaSeconds * 0.65);
      }
      const introEase = ease(clamp01(introProgress));
      const introScale = mix(0.6, 1, introEase);
      const introRotationY = (1 - introEase) * Math.PI * 1.2;
      const introOpacity = introEase;

      time += 0.01;
      const tSec = now / 1000;
      updatePagePose();
      const scrollY = ScrollSmoother.get()?.scrollTop() ?? window.scrollY;
      const deltaY = scrollY - lastScrollY;
      lastScrollY = scrollY;
      scrollVelocity += (Math.min(Math.abs(deltaY), 90) - scrollVelocity) * 0.08;
      orbitAngle += 0.004 + scrollVelocity * 0.0006;

      const bioElement = document.getElementById("bio");
      const bioTop = bioElement?.getBoundingClientRect().top ?? window.innerHeight;
      const bioHeight = bioElement?.offsetHeight ?? window.innerHeight;
      const bioScrollProgress = clamp01(-bioTop / Math.max(1, bioHeight - window.innerHeight));

      const heroEnd = scrollAnimation?.scrollTrigger?.end ?? window.innerHeight;
      const introRelease = ease(clamp01((scrollY - heroEnd) / (window.innerHeight * 0.5)));
      const scrollScale = mix(scrollPose.scale, 1, introRelease);
      const scrollLift = mix(scrollPose.lift, 0, introRelease);
      currentTint.lerp(targetTint, reduceMotion ? 1 : 0.06);
      currentSpinExtra += (targetSpinExtra - currentSpinExtra) * (reduceMotion ? 1 : 0.07);
      material.color.copy(currentTint);
      knotMaterial.color.copy(currentTint);

      const wide = camera.aspect > 1;
      const effectiveDistance = getEffectiveDistance();
      const visibleHeight = 2 * effectiveDistance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const visibleWidth = visibleHeight * camera.aspect;

      emblem.rotation.set(
        rotationX + scrollPose.rotationX + pagePose.rotationX + (sway ? Math.sin(time * 0.7) * 0.12 : 0),
        rotationY + scrollPose.rotationY + pagePose.rotationY + introRotationY + currentSpinExtra + (sway ? Math.sin(time) * 0.45 : 0),
        pagePose.rotationZ,
      );
      emblem.scale.setScalar(scrollScale * pagePose.scale * introScale);
      emblem.position.set(
        pagePose.x,
        0.02 * visibleHeight * (1 - introRelease) + scrollLift + pagePose.y,
        0,
      );
      material.opacity = pagePose.opacity * introOpacity;

      pointLight.position.set(pointerX * visibleWidth, -pointerY * visibleHeight, 4);

      placeOrbitObject(
        codeMarkGroup,
        0,
        orbPresence,
        wide ? 0.085 : 0.06,
        visibleWidth,
        visibleHeight,
        wide,
      );
      placeOrbitObject(
        pencilGroup,
        Math.PI,
        ease(clamp01(orbPresence * 1.3 - 0.15)),
        wide ? 0.075 : 0.055,
        visibleWidth,
        visibleHeight,
        wide,
      );
      codeMarkGroup.rotation.set(
        pointerY * 0.5,
        Math.sin(tSec * 0.6 + bioScrollProgress * 6) * 0.7 + pointerX * 0.9,
        Math.sin(tSec * 0.4) * 0.12,
      );
      pencilGroup.rotation.set(
        pointerY * 0.3,
        tSec * 0.9 + bioScrollProgress * 8,
        0.75 + pointerX * 0.3,
      );

      camera.position.set(0, 0, effectiveDistance);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      frame = window.requestAnimationFrame(animate);
    };

    if (reduceMotion) sway = false;
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("emblem-hover", onEmblemHover);
    frame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frame);
      gsapContext?.revert();
      scrollAnimation = null;
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("emblem-hover", onEmblemHover);
      emblem.children.forEach((child) => {
        if (child instanceof THREE.Mesh) child.geometry.dispose();
      });
      codeMarkGroup.children.forEach((child) => {
        if (child instanceof THREE.Mesh) child.geometry.dispose();
      });
      pencilGroup.children.forEach((child) => {
        if (child instanceof THREE.Mesh) child.geometry.dispose();
      });
      leadMaterial.dispose();
      eraserMaterial.dispose();
      knotMaterial.dispose();
      chromeMaterial.dispose();
      material.dispose();
      satinTexture.dispose();
      scene.environment?.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 block h-full w-full"
      aria-label="Interactive 3D chrome oval emblem"
    />
  );
}
