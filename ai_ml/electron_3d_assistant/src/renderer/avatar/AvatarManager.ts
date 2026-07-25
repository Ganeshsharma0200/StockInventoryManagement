/**
 * MadyAI – Avatar Manager
 *
 * Creates the Three.js scene with a transparent background and loads either
 * GLB (MetaHuman / ARKit) or VRM avatar models. Now also supports loading
 * FBX animation clips and playing them via AnimationMixer.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { VRMLoaderPlugin, VRM } from '@pixiv/three-vrm';
import { ExpressionManager } from './ExpressionManager';
import {
  CAMERA_FOV,
  CAMERA_NEAR,
  CAMERA_FAR,
  CAMERA_POSITION,
  CAMERA_LOOKAT,
  DIR_LIGHT_INTENSITY,
  AMBIENT_LIGHT_INTENSITY,
} from '../utils/constants';

/**
 * Mixamo bone names → VRM/standard bone names mapping.
 * Used to retarget FBX animations to VRM skeletons.
 */
const MIXAMO_TO_VRM_BONE_MAP: Record<string, string> = {
  'mixamorigHips': 'hips',
  'mixamorigSpine': 'spine',
  'mixamorigSpine1': 'chest',
  'mixamorigSpine2': 'upperChest',
  'mixamorigNeck': 'neck',
  'mixamorigHead': 'head',
  'mixamorigLeftShoulder': 'leftShoulder',
  'mixamorigLeftArm': 'leftUpperArm',
  'mixamorigLeftForeArm': 'leftLowerArm',
  'mixamorigLeftHand': 'leftHand',
  'mixamorigLeftHandThumb1': 'leftThumbMetacarpal',
  'mixamorigLeftHandThumb2': 'leftThumbProximal',
  'mixamorigLeftHandThumb3': 'leftThumbDistal',
  'mixamorigLeftHandIndex1': 'leftIndexProximal',
  'mixamorigLeftHandIndex2': 'leftIndexIntermediate',
  'mixamorigLeftHandIndex3': 'leftIndexDistal',
  'mixamorigLeftHandMiddle1': 'leftMiddleProximal',
  'mixamorigLeftHandMiddle2': 'leftMiddleIntermediate',
  'mixamorigLeftHandMiddle3': 'leftMiddleDistal',
  'mixamorigLeftHandRing1': 'leftRingProximal',
  'mixamorigLeftHandRing2': 'leftRingIntermediate',
  'mixamorigLeftHandRing3': 'leftRingDistal',
  'mixamorigLeftHandPinky1': 'leftLittleProximal',
  'mixamorigLeftHandPinky2': 'leftLittleIntermediate',
  'mixamorigLeftHandPinky3': 'leftLittleDistal',
  'mixamorigRightShoulder': 'rightShoulder',
  'mixamorigRightArm': 'rightUpperArm',
  'mixamorigRightForeArm': 'rightLowerArm',
  'mixamorigRightHand': 'rightHand',
  'mixamorigRightHandThumb1': 'rightThumbMetacarpal',
  'mixamorigRightHandThumb2': 'rightThumbProximal',
  'mixamorigRightHandThumb3': 'rightThumbDistal',
  'mixamorigRightHandIndex1': 'rightIndexProximal',
  'mixamorigRightHandIndex2': 'rightIndexIntermediate',
  'mixamorigRightHandIndex3': 'rightIndexDistal',
  'mixamorigRightHandMiddle1': 'rightMiddleProximal',
  'mixamorigRightHandMiddle2': 'rightMiddleIntermediate',
  'mixamorigRightHandMiddle3': 'rightMiddleDistal',
  'mixamorigRightHandRing1': 'rightRingProximal',
  'mixamorigRightHandRing2': 'rightRingIntermediate',
  'mixamorigRightHandRing3': 'rightRingDistal',
  'mixamorigRightHandPinky1': 'rightLittleProximal',
  'mixamorigRightHandPinky2': 'rightLittleIntermediate',
  'mixamorigRightHandPinky3': 'rightLittleDistal',
  'mixamorigLeftUpLeg': 'leftUpperLeg',
  'mixamorigLeftLeg': 'leftLowerLeg',
  'mixamorigLeftFoot': 'leftFoot',
  'mixamorigLeftToeBase': 'leftToes',
  'mixamorigRightUpLeg': 'rightUpperLeg',
  'mixamorigRightLeg': 'rightLowerLeg',
  'mixamorigRightFoot': 'rightFoot',
  'mixamorigRightToeBase': 'rightToes',
};

export class AvatarManager {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  public clock: THREE.Clock;

  private container: HTMLElement;
  private expressionManager: ExpressionManager;

  // Model references
  private model: THREE.Group | null = null;
  private vrm: VRM | null = null;
  private skeleton: THREE.Skeleton | null = null;
  private boneMap: Map<string, THREE.Bone> = new Map();
  private format: 'glb' | 'vrm' = 'glb';

  // Animation
  private mixer: THREE.AnimationMixer | null = null;
  private animationClips: Map<string, THREE.AnimationClip> = new Map();
  private currentAction: THREE.AnimationAction | null = null;
  private currentClipName: string = '';

  // Render loop
  private animationFrameId: number | null = null;
  private updateCallbacks: Array<(delta: number, elapsed: number) => void> = [];

  constructor(container: HTMLElement) {
    this.container = container;
    this.expressionManager = new ExpressionManager();

    // ---- Scene ----
    this.scene = new THREE.Scene();

    // ---- Camera ----
    const aspect = container.clientWidth / container.clientHeight || 1;
    this.camera = new THREE.PerspectiveCamera(CAMERA_FOV, aspect, CAMERA_NEAR, CAMERA_FAR);
    this.camera.position.set(...CAMERA_POSITION);
    this.camera.lookAt(new THREE.Vector3(...CAMERA_LOOKAT));

    // ---- Renderer (transparent) ----
    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // ---- Lights ----
    const dirLight = new THREE.DirectionalLight(0xffffff, DIR_LIGHT_INTENSITY);
    dirLight.position.set(2, 3, 2);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 0.1;
    dirLight.shadow.camera.far = 20;
    this.scene.add(dirLight);

    const ambientLight = new THREE.AmbientLight(0xffffff, AMBIENT_LIGHT_INTENSITY);
    this.scene.add(ambientLight);

    // Fill light from left for softer look
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
    fillLight.position.set(-1, 0.5, 0.5);
    this.scene.add(fillLight);

    // Rim light from behind for silhouette
    const rimLight = new THREE.DirectionalLight(0x8888ff, 0.2);
    rimLight.position.set(0, 1, -1);
    this.scene.add(rimLight);

    // ---- Clock ----
    this.clock = new THREE.Clock();

    // ---- Resize ----
    window.addEventListener('resize', this.onResize);

    // ---- Start render loop ----
    this.startRenderLoop();
  }

  /* ====== Model Loading ====== */

  async loadModel(url: string): Promise<void> {
    const ext = url.split('.').pop()?.toLowerCase();
    const isVRM = ext === 'vrm';

    const loader = new GLTFLoader();
    if (isVRM) {
      loader.register((parser) => new VRMLoaderPlugin(parser));
    }

    return new Promise((resolve, reject) => {
      loader.load(
        url,
        (gltf) => {
          // Remove previous model
          if (this.model) {
            this.scene.remove(this.model);
            this.model = null;
          }

          if (isVRM && gltf.userData.vrm) {
            this.setupVRM(gltf.userData.vrm as VRM, gltf.scene);
          } else {
            this.setupGLB(gltf.scene);
          }

          // Create animation mixer for this model
          this.mixer = new THREE.AnimationMixer(this.model!);

          // Auto-frame the camera to show full body
          this.frameCameraToModel();

          console.log(`[AvatarManager] Model loaded (${isVRM ? 'VRM' : 'GLB'})`);
          resolve();
        },
        (progress) => {
          const pct = progress.total > 0
            ? Math.round((progress.loaded / progress.total) * 100)
            : 0;
          console.log(`[AvatarManager] Loading model: ${pct}%`);
        },
        (err) => {
          console.error('[AvatarManager] Load error:', err);
          reject(err);
        }
      );
    });
  }

  /**
   * Load an FBX animation clip and retarget it to the current model's skeleton.
   */
  async loadFBXAnimation(url: string, clipName: string): Promise<void> {
    const fbxLoader = new FBXLoader();

    return new Promise((resolve, reject) => {
      fbxLoader.load(
        url,
        (fbxGroup) => {
          if (fbxGroup.animations.length === 0) {
            console.warn(`[AvatarManager] No animations in FBX: ${clipName}`);
            resolve();
            return;
          }

          const originalClip = fbxGroup.animations[0];

          // Retarget the clip: rename Mixamo bone tracks to match VRM bone names
          const retargetedClip = this.retargetClip(originalClip, clipName);

          this.animationClips.set(clipName, retargetedClip);
          console.log(`[AvatarManager] Animation loaded: ${clipName} (${retargetedClip.duration.toFixed(1)}s, ${retargetedClip.tracks.length} tracks)`);
          resolve();
        },
        undefined,
        (err) => {
          console.error(`[AvatarManager] FBX load error (${clipName}):`, err);
          reject(err);
        }
      );
    });
  }

  /**
   * Retarget a Mixamo FBX AnimationClip to work with a VRM skeleton.
   * Renames track names from Mixamo bone names to VRM bone names.
   */
  private retargetClip(clip: THREE.AnimationClip, name: string): THREE.AnimationClip {
    const tracks: THREE.KeyframeTrack[] = [];

    for (const track of clip.tracks) {
      // Track name format: "boneName.property" (e.g. "mixamorigHips.quaternion")
      const dotIndex = track.name.indexOf('.');
      if (dotIndex < 0) continue;

      const boneName = track.name.substring(0, dotIndex);
      const property = track.name.substring(dotIndex);

      // VRM models only work with quaternion (rotation) tracks from Mixamo
      // Position and scale tracks cause skeleton distortion and model disappearing
      if (property !== '.quaternion') continue;

      // Look up VRM bone name
      const vrmBoneName = MIXAMO_TO_VRM_BONE_MAP[boneName];

      if (vrmBoneName) {
        // Check if this bone exists in our model
        const bone = this.findBoneByVRMName(vrmBoneName);
        if (bone) {
          // Create new track with the correct bone name
          const newTrackName = bone.name + property;
          const newTrack = track.clone();
          newTrack.name = newTrackName;
          tracks.push(newTrack);
        }
      } else {
        // Try using the original bone name directly (might match some rigs)
        const bone = this.boneMap.get(boneName);
        if (bone) {
          tracks.push(track.clone());
        }
      }
    }

    return new THREE.AnimationClip(name, clip.duration, tracks);
  }

  /**
   * Find a bone in the model by its VRM standardized name.
   * Uses RAW bone nodes (actual scene graph bones) — needed for AnimationMixer.
   * Normalized bones are virtual and cause animation mismatches.
   */
  private findBoneByVRMName(vrmBoneName: string): THREE.Object3D | null {
    if (this.vrm) {
      // Use raw bone node — these are the actual bones in the scene graph
      // that AnimationMixer can target
      const rawBone = this.vrm.humanoid?.getRawBoneNode(vrmBoneName);
      if (rawBone) return rawBone;
    }

    // Fallback: search by name in boneMap
    return this.boneMap.get(vrmBoneName) ?? null;
  }

  /* ====== Animation Playback ====== */

  /**
   * Play a loaded animation clip by name with crossfade transition.
   */
  playAnimation(clipName: string, fadeDuration: number = 0.5, loop: boolean = true): void {
    if (!this.mixer) return;

    const clip = this.animationClips.get(clipName);
    if (!clip) {
      console.warn(`[AvatarManager] Animation not found: ${clipName}`);
      return;
    }

    // Don't restart the same animation
    if (this.currentClipName === clipName && this.currentAction?.isRunning()) return;

    const newAction = this.mixer.clipAction(clip);
    newAction.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    newAction.clampWhenFinished = !loop;

    if (this.currentAction) {
      // Crossfade from current to new
      newAction.reset().fadeIn(fadeDuration).play();
      this.currentAction.fadeOut(fadeDuration);
    } else {
      newAction.reset().play();
    }

    this.currentAction = newAction;
    this.currentClipName = clipName;
  }

  /**
   * Stop all animations.
   */
  stopAnimation(fadeDuration: number = 0.3): void {
    if (this.currentAction) {
      this.currentAction.fadeOut(fadeDuration);
      this.currentAction = null;
      this.currentClipName = '';
    }
  }

  /**
   * Check if an animation clip exists.
   */
  hasAnimation(clipName: string): boolean {
    return this.animationClips.has(clipName);
  }

  /**
   * Get list of loaded animation names.
   */
  getAnimationNames(): string[] {
    return Array.from(this.animationClips.keys());
  }

  private setupVRM(vrm: VRM, scene: THREE.Group): void {
    this.format = 'vrm';
    this.vrm = vrm;
    this.model = scene;
    // VRM models already face -Z (towards camera), no rotation needed
    this.scene.add(this.model);

    // Build bone map
    this.buildBoneMap(scene);

    // Expression manager
    this.expressionManager.setVRM(vrm);

    console.log(`[AvatarManager] VRM bones found: ${this.boneMap.size}`);

    // Debug: show some raw bone names for retargeting verification
    const debugBones = ['hips', 'spine', 'chest', 'head', 'leftUpperArm', 'rightUpperArm'];
    for (const bn of debugBones) {
      const raw = vrm.humanoid?.getRawBoneNode(bn);
      console.log(`[AvatarManager] VRM bone '${bn}' → raw: ${raw?.name ?? 'NOT FOUND'}`);
    }
    // Print first 10 actual bone names from scene
    const boneNames = Array.from(this.boneMap.keys()).slice(0, 15);
    console.log(`[AvatarManager] Scene bone names: ${boneNames.join(', ')}`);
  }

  private setupGLB(scene: THREE.Group): void {
    this.format = 'glb';
    this.vrm = null;
    this.model = scene;
    this.model.rotation.y = Math.PI; // GLB models need rotation to face camera
    this.scene.add(this.model);

    // Find morph target meshes
    const morphMeshes: THREE.Mesh[] = [];
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
          morphMeshes.push(mesh);
        }
      }
    });

    this.expressionManager.setMorphMeshes(morphMeshes);

    // Build bone map
    this.buildBoneMap(scene);
  }

  private buildBoneMap(root: THREE.Object3D): void {
    this.boneMap.clear();
    root.traverse((child) => {
      if ((child as THREE.Bone).isBone) {
        const bone = child as THREE.Bone;
        this.boneMap.set(bone.name, bone);
      }
    });

    // Also grab skeleton from SkinnedMesh
    root.traverse((child) => {
      if ((child as THREE.SkinnedMesh).isSkinnedMesh) {
        const sm = child as THREE.SkinnedMesh;
        if (sm.skeleton && !this.skeleton) {
          this.skeleton = sm.skeleton;
        }
      }
    });
  }

  /**
   * Compute bounding box of the loaded model and position the camera
   * so the full body (head to toe) is visible with padding.
   */
  private frameCameraToModel(): void {
    if (!this.model) return;

    const box = new THREE.Box3().setFromObject(this.model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    if (size.y === 0) return; // degenerate model

    // Vertical field of view in radians
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);

    // Distance needed to fit the full height with 20% padding
    const fitHeight = size.y * 1.2;
    const distance = (fitHeight / 2) / Math.tan(vFov / 2);

    // Position camera at model center height, pulled back on Z
    this.camera.position.set(center.x, center.y, center.z + distance);
    this.camera.lookAt(center);

    // Update stored look-at for any future resets
    this.camera.updateProjectionMatrix();

    console.log(
      `[AvatarManager] Camera framed: model height=${size.y.toFixed(2)}, ` +
      `center=(${center.x.toFixed(2)}, ${center.y.toFixed(2)}, ${center.z.toFixed(2)}), ` +
      `distance=${distance.toFixed(2)}`
    );
  }

  /* ====== Accessors ====== */

  getExpressionManager(): ExpressionManager {
    return this.expressionManager;
  }

  getBoneNode(boneName: string): THREE.Bone | null {
    // 1. Direct name match in scene graph
    const direct = this.boneMap.get(boneName);
    if (direct) return direct;

    // 2. VRM humanoid bone lookup (maps standard names like 'head' → 'J_Bip_C_Head')
    if (this.vrm) {
      const raw = this.vrm.humanoid?.getRawBoneNode(boneName) as THREE.Bone | undefined;
      if (raw) return raw;
    }

    return null;
  }

  getFormat(): 'glb' | 'vrm' {
    return this.format;
  }

  getVRM(): VRM | null {
    return this.vrm;
  }

  getMixer(): THREE.AnimationMixer | null {
    return this.mixer;
  }

  /* ====== Update Hooks ====== */

  onUpdate(callback: (delta: number, elapsed: number) => void): void {
    this.updateCallbacks.push(callback);
  }

  /* ====== Render Loop ====== */

  private startRenderLoop = (): void => {
    const tick = () => {
      this.animationFrameId = requestAnimationFrame(tick);
      const delta = this.clock.getDelta();
      const elapsed = this.clock.elapsedTime;

      // Update animation mixer (FBX animations)
      if (this.mixer) {
        this.mixer.update(delta);
      }

      // VRM needs per-frame update
      if (this.vrm) {
        this.vrm.update(delta);
      }

      // External update callbacks (AnimationEngine, etc.)
      for (const cb of this.updateCallbacks) {
        cb(delta, elapsed);
      }

      this.renderer.render(this.scene, this.camera);
    };
    tick();
  };

  /* ====== Resize ====== */

  private onResize = (): void => {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  /* ====== Cleanup ====== */

  dispose(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    if (this.mixer) {
      this.mixer.stopAllAction();
    }
    window.removeEventListener('resize', this.onResize);
    this.renderer.dispose();
  }
}
