import React, { useEffect, useRef } from "react";
import {
  ACESFilmicToneMapping,
  AmbientLight,
  Color,
  InstancedMesh,
  MathUtils,
  MeshPhysicalMaterial,
  Object3D,
  PerspectiveCamera,
  Plane,
  PMREMGenerator,
  PointLight,
  Raycaster,
  Scene,
  ShaderChunk,
  SphereGeometry,
  SRGBColorSpace,
  Timer,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

class ThreeRuntime {
  #options;
  #postprocessing;
  #intersectionObserver;
  #resizeObserver;
  #resizeTimeout;
  #animationFrame;
  #timer = new Timer();
  #time = { elapsed: 0, delta: 0 };
  #boundResize = this.#handleResize.bind(this);
  #boundVisibilityChange = this.#handleVisibilityChange.bind(this);
  #isIntersecting = false;
  #isAnimating = false;

  canvas;
  camera;
  cameraMinAspect;
  cameraMaxAspect;
  cameraFov;
  maxPixelRatio;
  minPixelRatio;
  scene;
  renderer;
  size = { width: 0, height: 0, wWidth: 0, wHeight: 0, ratio: 0, pixelRatio: 0 };
  render = this.#render;
  onBeforeRender = () => {};
  onAfterRender = () => {};
  onAfterResize = () => {};
  isDisposed = false;

  constructor(options) {
    this.#options = { ...options };
    this.#makeCamera();
    this.#makeScene();
    this.#makeRenderer();
    this.resize();
    this.#listen();
  }

  #makeCamera() {
    this.camera = new PerspectiveCamera();
    this.cameraFov = this.camera.fov;
  }

  #makeScene() {
    this.scene = new Scene();
  }

  #makeRenderer() {
    if (this.#options.canvas) {
      this.canvas = this.#options.canvas;
    } else if (this.#options.id) {
      this.canvas = document.getElementById(this.#options.id);
    } else {
      console.error("Three: Missing canvas or id parameter");
    }

    this.canvas.style.display = "block";
    this.renderer = new WebGLRenderer({
      canvas: this.canvas,
      powerPreference: "high-performance",
      ...(this.#options.rendererOptions ?? {}),
    });
    this.renderer.outputColorSpace = SRGBColorSpace;
  }

  #listen() {
    if (!(this.#options.size instanceof Object)) {
      window.addEventListener("resize", this.#boundResize);

      if (this.#options.size === "parent" && this.canvas.parentNode) {
        this.#resizeObserver = new ResizeObserver(this.#boundResize);
        this.#resizeObserver.observe(this.canvas.parentNode);
      }
    }

    this.#intersectionObserver = new IntersectionObserver(this.#handleIntersection.bind(this), {
      root: null,
      rootMargin: "0px",
      threshold: 0,
    });
    this.#intersectionObserver.observe(this.canvas);
    document.addEventListener("visibilitychange", this.#boundVisibilityChange);
  }

  #removeListeners() {
    window.removeEventListener("resize", this.#boundResize);
    this.#resizeObserver?.disconnect();
    this.#intersectionObserver?.disconnect();
    document.removeEventListener("visibilitychange", this.#boundVisibilityChange);
  }

  #handleIntersection(entries) {
    this.#isIntersecting = entries[0].isIntersecting;
    this.#isIntersecting ? this.#start() : this.#stop();
  }

  #handleVisibilityChange() {
    if (this.#isIntersecting) {
      document.hidden ? this.#stop() : this.#start();
    }
  }

  #handleResize() {
    if (this.#resizeTimeout) clearTimeout(this.#resizeTimeout);
    this.#resizeTimeout = setTimeout(this.resize.bind(this), 100);
  }

  resize() {
    let width;
    let height;

    if (this.#options.size instanceof Object) {
      width = this.#options.size.width;
      height = this.#options.size.height;
    } else if (this.#options.size === "parent" && this.canvas.parentNode) {
      width = this.canvas.parentNode.offsetWidth;
      height = this.canvas.parentNode.offsetHeight;
    } else {
      width = window.innerWidth;
      height = window.innerHeight;
    }

    this.size.width = width;
    this.size.height = height;
    this.size.ratio = width / height;
    this.#updateCamera();
    this.#updateRenderer();
    this.onAfterResize(this.size);
  }

  #updateCamera() {
    this.camera.aspect = this.size.width / this.size.height;

    if (this.camera.isPerspectiveCamera && this.cameraFov) {
      if (this.cameraMinAspect && this.camera.aspect < this.cameraMinAspect) {
        this.#setCameraFov(this.cameraMinAspect);
      } else if (this.cameraMaxAspect && this.camera.aspect > this.cameraMaxAspect) {
        this.#setCameraFov(this.cameraMaxAspect);
      } else {
        this.camera.fov = this.cameraFov;
      }
    }

    this.camera.updateProjectionMatrix();
    this.updateWorldSize();
  }

  #setCameraFov(aspect) {
    const tan = Math.tan(MathUtils.degToRad(this.cameraFov / 2)) / (this.camera.aspect / aspect);
    this.camera.fov = 2 * MathUtils.radToDeg(Math.atan(tan));
  }

  updateWorldSize() {
    if (this.camera.isPerspectiveCamera) {
      const fov = (this.camera.fov * Math.PI) / 180;
      this.size.wHeight = 2 * Math.tan(fov / 2) * this.camera.position.length();
      this.size.wWidth = this.size.wHeight * this.camera.aspect;
    } else if (this.camera.isOrthographicCamera) {
      this.size.wHeight = this.camera.top - this.camera.bottom;
      this.size.wWidth = this.camera.right - this.camera.left;
    }
  }

  #updateRenderer() {
    this.renderer.setSize(this.size.width, this.size.height);
    this.#postprocessing?.setSize(this.size.width, this.size.height);

    let pixelRatio = window.devicePixelRatio;
    if (this.maxPixelRatio && pixelRatio > this.maxPixelRatio) {
      pixelRatio = this.maxPixelRatio;
    } else if (this.minPixelRatio && pixelRatio < this.minPixelRatio) {
      pixelRatio = this.minPixelRatio;
    }

    this.renderer.setPixelRatio(pixelRatio);
    this.size.pixelRatio = pixelRatio;
  }

  get postprocessing() {
    return this.#postprocessing;
  }

  set postprocessing(value) {
    this.#postprocessing = value;
    this.render = value.render.bind(value);
  }

  #start() {
    if (this.#isAnimating) return;

    const animate = () => {
      this.#animationFrame = requestAnimationFrame(animate);
      this.#timer.update();
      this.#time.delta = this.#timer.getDelta();
      this.#time.elapsed += this.#time.delta;
      this.onBeforeRender(this.#time);
      this.render();
      this.onAfterRender(this.#time);
    };

    this.#isAnimating = true;
    this.#timer.reset();
    animate();
  }

  #stop() {
    if (this.#isAnimating) {
      cancelAnimationFrame(this.#animationFrame);
      this.#isAnimating = false;
    }
  }

  #render() {
    this.renderer.render(this.scene, this.camera);
  }

  clear() {
    this.scene.traverse((child) => {
      if (child.isMesh && typeof child.material === "object" && child.material !== null) {
        Object.keys(child.material).forEach((key) => {
          const value = child.material[key];
          if (value !== null && typeof value === "object" && typeof value.dispose === "function") {
            value.dispose();
          }
        });
        child.material.dispose();
        child.geometry.dispose();
      }
    });
    this.scene.clear();
  }

  dispose() {
    this.#removeListeners();
    this.#stop();
    this.#timer.dispose();
    this.clear();
    this.#postprocessing?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.isDisposed = true;
  }
}

const trackedElements = new Map();
const pointer = new Vector2();
let hasPointerListeners = false;

function trackPointer(renderer, options) {
  const state = {
    position: new Vector2(),
    nPosition: new Vector2(),
    hover: false,
    touching: false,
    onEnter() {},
    onMove() {},
    onClick() {},
    onLeave() {},
    ...options,
  };

  if (!trackedElements.has(renderer.domElement)) {
    trackedElements.set(renderer.domElement, state);

    if (!hasPointerListeners) {
      document.body.addEventListener("pointermove", handlePointerMove);
      document.body.addEventListener("pointerleave", handlePointerLeave);
      document.body.addEventListener("click", handleClick);
      document.body.addEventListener("touchstart", handleTouchStart, { passive: false });
      document.body.addEventListener("touchmove", handleTouchMove, { passive: false });
      document.body.addEventListener("touchend", handleTouchEnd, { passive: false });
      document.body.addEventListener("touchcancel", handleTouchEnd, { passive: false });
      hasPointerListeners = true;
    }
  }

  state.dispose = () => {
    const element = renderer.domElement;
    trackedElements.delete(element);

    if (trackedElements.size === 0) {
      document.body.removeEventListener("pointermove", handlePointerMove);
      document.body.removeEventListener("pointerleave", handlePointerLeave);
      document.body.removeEventListener("click", handleClick);
      document.body.removeEventListener("touchstart", handleTouchStart);
      document.body.removeEventListener("touchmove", handleTouchMove);
      document.body.removeEventListener("touchend", handleTouchEnd);
      document.body.removeEventListener("touchcancel", handleTouchEnd);
      hasPointerListeners = false;
    }
  };

  return state;
}

function handlePointerMove(event) {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  processInteraction();
}

function processInteraction() {
  for (const [element, state] of trackedElements) {
    const rect = element.getBoundingClientRect();
    if (isInside(rect)) {
      updatePointerState(state, rect);
      if (!state.hover) {
        state.hover = true;
        state.onEnter(state);
      }
      state.onMove(state);
    } else if (state.hover && !state.touching) {
      state.hover = false;
      state.onLeave(state);
    }
  }
}

function handleClick(event) {
  pointer.x = event.clientX;
  pointer.y = event.clientY;

  for (const [element, state] of trackedElements) {
    const rect = element.getBoundingClientRect();
    updatePointerState(state, rect);
    if (isInside(rect)) state.onClick(state);
  }
}

function handlePointerLeave() {
  for (const state of trackedElements.values()) {
    if (state.hover) {
      state.hover = false;
      state.onLeave(state);
    }
  }
}

function handleTouchStart(event) {
  if (event.touches.length > 0) {
    event.preventDefault();
    pointer.x = event.touches[0].clientX;
    pointer.y = event.touches[0].clientY;

    for (const [element, state] of trackedElements) {
      const rect = element.getBoundingClientRect();
      if (isInside(rect)) {
        state.touching = true;
        updatePointerState(state, rect);
        if (!state.hover) {
          state.hover = true;
          state.onEnter(state);
        }
        state.onMove(state);
      }
    }
  }
}

function handleTouchMove(event) {
  if (event.touches.length > 0) {
    event.preventDefault();
    pointer.x = event.touches[0].clientX;
    pointer.y = event.touches[0].clientY;

    for (const [element, state] of trackedElements) {
      const rect = element.getBoundingClientRect();
      updatePointerState(state, rect);

      if (isInside(rect)) {
        if (!state.hover) {
          state.hover = true;
          state.touching = true;
          state.onEnter(state);
        }
        state.onMove(state);
      } else if (state.hover && state.touching) {
        state.onMove(state);
      }
    }
  }
}

function handleTouchEnd() {
  for (const state of trackedElements.values()) {
    if (state.touching) {
      state.touching = false;
      if (state.hover) {
        state.hover = false;
        state.onLeave(state);
      }
    }
  }
}

function updatePointerState(state, rect) {
  const { position, nPosition } = state;
  position.x = pointer.x - rect.left;
  position.y = pointer.y - rect.top;
  nPosition.x = (position.x / rect.width) * 2 - 1;
  nPosition.y = (-position.y / rect.height) * 2 + 1;
}

function isInside(rect) {
  const { x, y } = pointer;
  const { left, top, width, height } = rect;
  return x >= left && x <= left + width && y >= top && y <= top + height;
}

const { randFloat, randFloatSpread } = MathUtils;
const positionA = new Vector3();
const positionB = new Vector3();
const positionC = new Vector3();
const velocityA = new Vector3();
const velocityB = new Vector3();
const direction = new Vector3();
const correction = new Vector3();
const impulseA = new Vector3();
const impulseB = new Vector3();
const cursorPosition = new Vector3();

class BallPhysics {
  constructor(config) {
    this.config = config;
    this.positionData = new Float32Array(3 * config.count).fill(0);
    this.velocityData = new Float32Array(3 * config.count).fill(0);
    this.sizeData = new Float32Array(config.count).fill(1);
    this.center = new Vector3();
    this.#randomizePositions();
    this.setSizes();
  }

  #randomizePositions() {
    const { config, positionData } = this;
    this.center.toArray(positionData, 0);

    for (let index = 1; index < config.count; index++) {
      const base = 3 * index;
      positionData[base] = randFloatSpread(2 * config.maxX);
      positionData[base + 1] = randFloatSpread(2 * config.maxY);
      positionData[base + 2] = randFloatSpread(2 * config.maxZ);
    }
  }

  setSizes() {
    const { config, sizeData } = this;
    sizeData[0] = config.size0;

    for (let index = 1; index < config.count; index++) {
      sizeData[index] = randFloat(config.minSize, config.maxSize);
    }
  }

  update(time) {
    const { config, center, positionData, sizeData, velocityData } = this;
    let start = 0;

    if (config.controlSphere0) {
      start = 1;
      positionA.fromArray(positionData, 0);
      positionA.lerp(center, 0.1).toArray(positionData, 0);
      velocityA.set(0, 0, 0).toArray(velocityData, 0);
    }

    for (let index = start; index < config.count; index++) {
      const base = 3 * index;
      positionB.fromArray(positionData, base);
      velocityA.fromArray(velocityData, base);
      velocityA.y -= time.delta * config.gravity * sizeData[index];
      velocityA.multiplyScalar(config.friction);
      velocityA.clampLength(0, config.maxVelocity);
      positionB.add(velocityA);
      positionB.toArray(positionData, base);
      velocityA.toArray(velocityData, base);
    }

    for (let index = start; index < config.count; index++) {
      const base = 3 * index;
      positionB.fromArray(positionData, base);
      velocityA.fromArray(velocityData, base);
      const radius = sizeData[index];

      for (let otherIndex = index + 1; otherIndex < config.count; otherIndex++) {
        const otherBase = 3 * otherIndex;
        positionC.fromArray(positionData, otherBase);
        velocityB.fromArray(velocityData, otherBase);
        const otherRadius = sizeData[otherIndex];
        direction.copy(positionC).sub(positionB);
        const distance = direction.length();
        const sumRadius = radius + otherRadius;

        if (distance < sumRadius) {
          const overlap = sumRadius - distance;
          correction.copy(direction).normalize().multiplyScalar(0.5 * overlap);
          impulseA.copy(correction).multiplyScalar(Math.max(velocityA.length(), 1));
          impulseB.copy(correction).multiplyScalar(Math.max(velocityB.length(), 1));
          positionB.sub(correction);
          velocityA.sub(impulseA);
          positionB.toArray(positionData, base);
          velocityA.toArray(velocityData, base);
          positionC.add(correction);
          velocityB.add(impulseB);
          positionC.toArray(positionData, otherBase);
          velocityB.toArray(velocityData, otherBase);
        }
      }

      if (config.controlSphere0) {
        direction.copy(positionA).sub(positionB);
        const distance = direction.length();
        const sumRadius0 = radius + sizeData[0];

        if (distance < sumRadius0) {
          const diff = sumRadius0 - distance;
          correction.copy(direction.normalize()).multiplyScalar(diff);
          impulseA.copy(correction).multiplyScalar(Math.max(velocityA.length(), 2));
          positionB.sub(correction);
          velocityA.sub(impulseA);
        }
      }

      if (Math.abs(positionB.x) + radius > config.maxX) {
        positionB.x = Math.sign(positionB.x) * (config.maxX - radius);
        velocityA.x = -velocityA.x * config.wallBounce;
      }

      if (config.gravity === 0) {
        if (Math.abs(positionB.y) + radius > config.maxY) {
          positionB.y = Math.sign(positionB.y) * (config.maxY - radius);
          velocityA.y = -velocityA.y * config.wallBounce;
        }
      } else if (positionB.y - radius < -config.maxY) {
        positionB.y = -config.maxY + radius;
        velocityA.y = -velocityA.y * config.wallBounce;
      }

      const maxBoundary = Math.max(config.maxZ, config.maxSize);
      if (Math.abs(positionB.z) + radius > maxBoundary) {
        positionB.z = Math.sign(positionB.z) * (config.maxZ - radius);
        velocityA.z = -velocityA.z * config.wallBounce;
      }

      positionB.toArray(positionData, base);
      velocityA.toArray(velocityData, base);
    }
  }
}

class SubsurfaceMaterial extends MeshPhysicalMaterial {
  constructor(options) {
    super(options);
    this.uniforms = {
      thicknessDistortion: { value: 0.1 },
      thicknessAmbient: { value: 0 },
      thicknessAttenuation: { value: 0.1 },
      thicknessPower: { value: 2 },
      thicknessScale: { value: 10 },
    };
    this.defines.USE_UV = "";
    this.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.fragmentShader =
        `
        uniform float thicknessPower;
        uniform float thicknessScale;
        uniform float thicknessDistortion;
        uniform float thicknessAmbient;
        uniform float thicknessAttenuation;
      ` + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        "void main() {",
        `
        void RE_Direct_Scattering(const in IncidentLight directLight, const in vec2 uv, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, inout ReflectedLight reflectedLight) {
          vec3 scatteringHalf = normalize(directLight.direction + (geometryNormal * thicknessDistortion));
          float scatteringDot = pow(saturate(dot(geometryViewDir, -scatteringHalf)), thicknessPower) * thicknessScale;
          #ifdef USE_COLOR
            vec3 scatteringIllu = (scatteringDot + thicknessAmbient) * vColor;
          #else
            vec3 scatteringIllu = (scatteringDot + thicknessAmbient) * diffuse;
          #endif
          reflectedLight.directDiffuse += scatteringIllu * thicknessAttenuation * directLight.color;
        }

        void main() {
      `,
      );
      const lightsFragment = ShaderChunk.lights_fragment_begin.replaceAll(
        "RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );",
        `
          RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
          RE_Direct_Scattering(directLight, vUv, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, reflectedLight);
        `,
      );
      shader.fragmentShader = shader.fragmentShader.replace("#include <lights_fragment_begin>", lightsFragment);
      if (this.onBeforeCompile2) this.onBeforeCompile2(shader);
    };
  }
}

const defaultConfig = {
  count: 200,
  colors: [0, 0, 0],
  ambientColor: 0xffffff,
  ambientIntensity: 1,
  lightIntensity: 200,
  materialParams: {
    metalness: 0.5,
    roughness: 0.5,
    clearcoat: 1,
    clearcoatRoughness: 0.15,
  },
  minSize: 0.5,
  maxSize: 1,
  size0: 1,
  gravity: 0.5,
  friction: 0.9975,
  wallBounce: 0.95,
  maxVelocity: 0.15,
  maxX: 5,
  maxY: 5,
  maxZ: 2,
  controlSphere0: false,
  followCursor: true,
};

const sphereObject = new Object3D();

class BallInstances extends InstancedMesh {
  constructor(renderer, options = {}) {
    const config = { ...defaultConfig, ...options };
    const environment = new RoomEnvironment();
    const envMap = new PMREMGenerator(renderer, 0.04).fromScene(environment).texture;
    const geometry = new SphereGeometry();
    const material = new SubsurfaceMaterial({ envMap, ...config.materialParams });
    material.envMapRotation.x = -Math.PI / 2;

    super(geometry, material, config.count);

    this.config = config;
    this.physics = new BallPhysics(config);
    this.#setupLights();
    this.setColors(config.colors);
  }

  #setupLights() {
    this.ambientLight = new AmbientLight(this.config.ambientColor, this.config.ambientIntensity);
    this.add(this.ambientLight);
    this.light = new PointLight(this.config.colors[0], this.config.lightIntensity);
    this.add(this.light);
  }

  setColors(colors) {
    if (Array.isArray(colors) && colors.length > 1) {
      const palette = makeColorPalette(colors);

      for (let index = 0; index < this.count; index++) {
        this.setColorAt(index, palette.getColorAt(index / this.count));

        if (index === 0) {
          this.light.color.copy(palette.getColorAt(index / this.count));
        }
      }

      this.instanceColor.needsUpdate = true;
    }
  }

  update(time) {
    this.physics.update(time);

    for (let index = 0; index < this.config.count; index++) {
      sphereObject.position.fromArray(this.physics.positionData, 3 * index);

      if (index === 0 && this.config.followCursor === false) {
        sphereObject.scale.setScalar(0);
      } else {
        sphereObject.scale.setScalar(this.physics.sizeData[index]);
      }

      sphereObject.updateMatrix();
      this.setMatrixAt(index, sphereObject.matrix);

      if (index === 0) this.light.position.copy(sphereObject.position);
    }

    this.instanceMatrix.needsUpdate = true;
  }
}

function makeColorPalette(colors) {
  let rawColors;
  let parsedColors;

  function setColors(value) {
    rawColors = value;
    parsedColors = [];
    rawColors.forEach((color) => {
      parsedColors.push(new Color(color));
    });
  }

  setColors(colors);

  return {
    setColors,
    getColorAt(ratio, out = new Color()) {
      const scaled = Math.max(0, Math.min(1, ratio)) * (rawColors.length - 1);
      const index = Math.floor(scaled);
      const start = parsedColors[index];
      if (index >= rawColors.length - 1) return start.clone();

      const alpha = scaled - index;
      const end = parsedColors[index + 1];
      out.r = start.r + alpha * (end.r - start.r);
      out.g = start.g + alpha * (end.g - start.g);
      out.b = start.b + alpha * (end.b - start.b);
      return out;
    },
  };
}

function createBallpit(canvas, options = {}) {
  const runtime = new ThreeRuntime({
    canvas,
    size: "parent",
    rendererOptions: { antialias: true, alpha: true },
  });

  let spheres;
  runtime.renderer.toneMapping = ACESFilmicToneMapping;
  runtime.camera.position.set(0, 0, 20);
  runtime.camera.lookAt(0, 0, 0);
  runtime.cameraMaxAspect = 1.5;
  runtime.resize();
  initialize(options);

  const raycaster = new Raycaster();
  const plane = new Plane(new Vector3(0, 0, 1), 0);
  const intersection = new Vector3();
  let isPaused = false;

  canvas.style.touchAction = "none";
  canvas.style.userSelect = "none";
  canvas.style.webkitUserSelect = "none";

  const pointerTracker = trackPointer(runtime.renderer, {
    domElement: canvas,
    onMove() {
      raycaster.setFromCamera(pointerTracker.nPosition, runtime.camera);
      runtime.camera.getWorldDirection(plane.normal);
      raycaster.ray.intersectPlane(plane, intersection);
      spheres.physics.center.copy(intersection);
      spheres.config.controlSphere0 = true;
    },
    onLeave() {
      spheres.config.controlSphere0 = false;
    },
  });

  function initialize(config) {
    if (spheres) {
      runtime.clear();
      runtime.scene.remove(spheres);
    }

    spheres = new BallInstances(runtime.renderer, config);
    runtime.scene.add(spheres);
  }

  runtime.onBeforeRender = (time) => {
    if (!isPaused) spheres.update(time);
  };

  runtime.onAfterResize = (size) => {
    spheres.config.maxX = size.wWidth / 2;
    spheres.config.maxY = size.wHeight / 2;
  };

  return {
    three: runtime,
    get spheres() {
      return spheres;
    },
    setCount(count) {
      initialize({ ...spheres.config, count });
    },
    updateConfig(newProps) {
      if (newProps.count !== undefined && newProps.count !== spheres.config.count) {
        initialize({ ...spheres.config, ...newProps });
      } else {
        Object.assign(spheres.config, newProps);

        if (newProps.colors) {
          spheres.setColors(spheres.config.colors);
        }

        if (
          newProps.minSize !== undefined ||
          newProps.maxSize !== undefined ||
          newProps.size0 !== undefined
        ) {
          spheres.physics.setSizes();
        }
      }
    },
    togglePause() {
      isPaused = !isPaused;
    },
    dispose() {
      pointerTracker.dispose();
      runtime.dispose();
    },
  };
}

const Ballpit = ({ className = "", followCursor = true, ...props }) => {
  const canvasRef = useRef(null);
  const spheresInstanceRef = useRef(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    try {
      const testCanvas = document.createElement("canvas");
      const context = testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
      if (!context) {
        canvas.dataset.webglUnavailable = "true";
        return undefined;
      }

      spheresInstanceRef.current = createBallpit(canvas, { followCursor, ...props });
    } catch (error) {
      canvas.dataset.webglUnavailable = "true";
      console.warn("Ballpit disabled because WebGL is unavailable.", error);
      return undefined;
    }

    return () => {
      if (spheresInstanceRef.current) {
        spheresInstanceRef.current.dispose();
        spheresInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (spheresInstanceRef.current) {
      spheresInstanceRef.current.updateConfig({ followCursor, ...props });
    }
  }, [props, followCursor]);

  return <canvas className={className} ref={canvasRef} style={{ width: "100%", height: "100%" }} />;
};

export default Ballpit;
