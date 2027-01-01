import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { Water } from "three/addons/objects/Water.js";
import { Sky } from "three/addons/objects/Sky.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import type { VesselDef } from "./vessels";

export type Quality = "low" | "medium" | "high";

export class ShipWorld {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly shipGroup = new THREE.Group();
  readonly water: Water;
  readonly sky: Sky;
  readonly sunLight: THREE.DirectionalLight;
  private readonly hemi: THREE.HemisphereLight;
  private readonly fill: THREE.DirectionalLight;
  private readonly rim: THREE.DirectionalLight;
  private readonly composer: EffectComposer;
  private readonly bloomPass: UnrealBloomPass;
  private readonly loader = new GLTFLoader();
  private readonly cache = new Map<string, THREE.Group>();
  private readonly pmrem: THREE.PMREMGenerator;
  private readonly outdoorEnv: THREE.WebGLRenderTarget;
  private readonly interiorEnv: THREE.WebGLRenderTarget;
  private quality: Quality = "medium";
  private interior = false;
  private readonly waterOnBeforeRender: THREE.Object3D["onBeforeRender"];
  private elapsed = 0;

  constructor(container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.74;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.transmissionResolutionScale = 0.2;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x9eb7c8, 0.00055);
    this.scene.background = new THREE.Color(0x9eb7c8);

    this.camera = new THREE.PerspectiveCamera(55, 1, 0.25, 12000);
    this.camera.position.set(150, 85, 165);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.maxPolarAngle = Math.PI * 0.492;
    this.controls.minDistance = 28;
    this.controls.maxDistance = 640;
    this.controls.target.set(0, 10, 0);

    const sunDir = new THREE.Vector3(-0.45, 0.62, -0.64).normalize();

    this.sky = new Sky();
    this.sky.scale.setScalar(10000);
    const skyU = this.sky.material.uniforms;
    skyU["turbidity"].value = 5.2;
    skyU["rayleigh"].value = 2.8;
    skyU["mieCoefficient"].value = 0.0025;
    skyU["mieDirectionalG"].value = 0.86;
    skyU["sunPosition"].value.copy(sunDir);

    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(8000, 24, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        top: { value: new THREE.Color(0x3c5a72) },
        mid: { value: new THREE.Color(0xa8c2d2) },
        bottom: { value: new THREE.Color(0xe0c49a) },
        sunDir: { value: sunDir.clone() },
      },
      vertexShader: "varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: "varying vec3 vP; uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; uniform vec3 sunDir; void main(){ vec3 d=normalize(vP); float h=d.y; vec3 c=h>0.0?mix(mid,top,pow(h,0.6)):mix(mid,bottom,pow(-h,0.5)); float s=pow(max(dot(d,sunDir),0.0),48.0); c+=vec3(1.0,0.86,0.62)*s*0.65; gl_FragColor=vec4(c,1.0); }",
    }));
    this.scene.add(skyDome);

    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    const skyScene = new THREE.Scene();
    skyScene.add(this.sky.clone());
    this.outdoorEnv = this.pmrem.fromScene(skyScene, 0.04);
    this.interiorEnv = this.pmrem.fromScene(this.makeOvercastEnvScene(), 0.06);
    this.scene.environment = this.outdoorEnv.texture;

    const normals = new THREE.TextureLoader().load("/ship-3d/textures/waternormals.jpg");
    normals.wrapS = normals.wrapT = THREE.RepeatWrapping;
    normals.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    this.water = new Water(new THREE.PlaneGeometry(12000, 12000), {
      textureWidth: 512,
      textureHeight: 512,
      waterNormals: normals,
      sunDirection: sunDir,
      sunColor: 0xfff3d8,
      waterColor: 0x0b5570,
      distortionScale: 3.2,
      fog: this.scene.fog !== undefined,
    });
    this.water.rotation.x = -Math.PI / 2;
    this.water.position.y = 0;
    this.water.material.uniforms["size"].value = 2.8;
    this.water.material.uniforms["alpha"].value = 0.98;
    this.waterOnBeforeRender = this.water.onBeforeRender.bind(this.water);
    this.scene.add(this.water);

    this.hemi = new THREE.HemisphereLight(0xe8f6ff, 0x234b5e, 1.0);
    this.scene.add(this.hemi);

    this.sunLight = new THREE.DirectionalLight(0xfff4dc, 3.8);
    this.sunLight.position.copy(sunDir).multiplyScalar(420);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 900;
    this.sunLight.shadow.camera.left = -220;
    this.sunLight.shadow.camera.right = 220;
    this.sunLight.shadow.camera.top = 220;
    this.sunLight.shadow.camera.bottom = -220;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    this.fill = new THREE.DirectionalLight(0xbfd8ea, 0.75);
    this.fill.position.set(180, 90, 140);
    this.scene.add(this.fill);

    this.rim = new THREE.DirectionalLight(0x8fb7c8, 0.45);
    this.rim.position.set(-220, 70, -180);
    this.scene.add(this.rim);

    this.scene.add(this.shipGroup);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.34, 0.42, 0.88);
    this.bloomPass.enabled = false;
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    this.setQuality("medium");
    this.resize();
  }

  private makeOvercastEnvScene(): THREE.Scene {
    const envScene = new THREE.Scene();
    const geo = new THREE.SphereGeometry(200, 24, 16);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        top: { value: new THREE.Color(0x38546b) },
        mid: { value: new THREE.Color(0x7d9bad) },
        bottom: { value: new THREE.Color(0x162b38) },
      },
      vertexShader: "varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: "varying vec3 vP; uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; void main(){ float h=normalize(vP).y; vec3 c=h>0.0?mix(mid,top,pow(h,0.65)):mix(mid,bottom,pow(-h,0.6)); gl_FragColor=vec4(c,1.0); }",
    });
    envScene.add(new THREE.Mesh(geo, mat));
    const glowGeo = new THREE.PlaneGeometry(90, 45);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xdcecf4, side: THREE.DoubleSide });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.set(-40, 25, -120);
    glow.lookAt(0, 0, 0);
    envScene.add(glow);
    return envScene;
  }

  setQuality(q: Quality) {
    this.quality = q;
    const dpr = window.devicePixelRatio || 1;
    const cap = q === "low" ? 1 : q === "medium" ? 1.25 : 1.5;
    const pixelRatio = Math.min(dpr, this.interior ? 1 : cap);
    this.renderer.setPixelRatio(pixelRatio);
    this.composer.setPixelRatio(pixelRatio);
    this.renderer.shadowMap.enabled = q !== "low";
    this.sunLight.castShadow = !this.interior && q !== "low";
    this.sunLight.shadow.mapSize.set(q === "high" ? 2048 : 1024, q === "high" ? 2048 : 1024);
    this.sunLight.shadow.map?.dispose();
    this.sunLight.shadow.map = null;
    this.water.material.uniforms["distortionScale"].value = q === "low" ? 1.6 : q === "medium" ? 3.0 : 3.8;
    this.water.material.uniforms["size"].value = q === "low" ? 4.8 : 2.8;
    this.bloomPass.strength = q === "low" ? 0.22 : 0.34;
    this.resize();
  }

  setInteriorMode(active: boolean) {
    if (this.interior === active) return;
    this.interior = active;
    this.water.onBeforeRender = active ? () => {} : this.waterOnBeforeRender;
    this.scene.environment = active ? this.interiorEnv.texture : this.outdoorEnv.texture;
    this.renderer.toneMappingExposure = active ? 0.72 : 0.74;
    this.hemi.intensity = active ? 0.25 : 1.0;
    this.sunLight.intensity = active ? 1.5 : 3.8;
    this.fill.intensity = active ? 0.18 : 0.75;
    this.rim.intensity = active ? 0.12 : 0.45;
    this.bloomPass.enabled = active && this.quality !== "low";
    this.setQuality(this.quality);
  }

  getQuality(): Quality {
    return this.quality;
  }

  resize() {
    const parent = this.renderer.domElement.parentElement;
    if (!parent) return;
    const w = Math.max(1, parent.clientWidth);
    const h = Math.max(1, parent.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w * 0.25, h * 0.25);
  }

  localToWorld(vessel: VesselDef, local: [number, number, number]): THREE.Vector3 {
    const s = vessel.scale;
    return new THREE.Vector3(local[0] * s, (local[1] - vessel.waterlineNorm) * s, local[2] * s);
  }

  deckWorldY(vessel: VesselDef): number {
    return (vessel.deckNorm - vessel.waterlineNorm) * vessel.scale;
  }

  async loadVessel(vessel: VesselDef): Promise<THREE.Group> {
    const cached = this.cache.get(vessel.id);
    if (cached) {
      for (const child of this.shipGroup.children) {
        if (child.userData.role === "vessel") child.visible = false;
      }
      cached.visible = true;
      return cached;
    }
    const gltf = await this.loader.loadAsync(vessel.model);
    const root = gltf.scene;
    root.userData.role = "vessel";
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const factor = vessel.scale / size.z;
    root.scale.setScalar(factor);
    root.position.set(-center.x * factor, -vessel.waterlineNorm * vessel.scale - center.y * factor, -center.z * factor);
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          if (mat instanceof THREE.MeshStandardMaterial) {
            mat.envMapIntensity = 1.2;
            mat.needsUpdate = true;
            for (const tex of [mat.map, mat.normalMap, mat.roughnessMap, mat.metalnessMap, mat.aoMap]) {
              if (tex) tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
            }
          }
        }
      }
    });
    for (const child of this.shipGroup.children) {
      if (child.userData.role === "vessel") child.visible = false;
    }
    this.shipGroup.add(root);
    this.cache.set(vessel.id, root);
    return root;
  }

  hideVesselMeshes(hide: boolean) {
    for (const child of this.shipGroup.children) {
      if (child.userData.role === "vessel") child.visible = !hide;
    }
  }

  update(delta: number) {
    this.elapsed += delta;
    this.water.material.uniforms["time"].value += delta * 0.35;
    const roll = Math.sin(this.elapsed * 0.55) * 0.006;
    const pitch = Math.sin(this.elapsed * 0.37 + 1.2) * 0.003;
    const heave = Math.sin(this.elapsed * 0.7) * 0.16;
    this.shipGroup.rotation.z = roll;
    this.shipGroup.rotation.x = pitch;
    this.shipGroup.position.y = heave;
    this.controls.update();
  }

  render() {
    if (this.bloomPass.enabled) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  focusCamera(vessel: VesselDef, local: [number, number, number], distance = 45) {
    const target = this.localToWorld(vessel, local);
    const offset = new THREE.Vector3(distance * 0.75, distance * 0.42, distance * 0.85);
    this.controls.target.copy(target);
    this.camera.position.copy(target).add(offset);
    this.controls.update();
  }

  overviewCamera(vessel: VesselDef) {
    const half = vessel.lengthM * 0.5;
    this.controls.target.set(0, this.deckWorldY(vessel) * 0.5, 0);
    this.camera.position.set(half * 0.85, half * 0.42, half * 0.95);
    this.controls.update();
  }

  dispose() {
    this.outdoorEnv.dispose();
    this.interiorEnv.dispose();
    this.composer.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
  }
}
