/**
 * MadyAI – Expression Manager
 *
 * Unified facade for controlling facial expressions on both GLB (ARKit
 * blend shapes) and VRM models. Consumers call `setExpression(name, weight)`
 * and the manager forwards to the correct backend.
 */

import * as THREE from 'three';
import { VRM } from '@pixiv/three-vrm';



/**
 * Mapping from high-level expression names to ARKit morph target names.
 */
const ARKIT_EXPRESSION_MAP: Record<string, string[]> = {
  blink: ['eyeBlinkLeft', 'eyeBlinkRight'],
  blinkLeft: ['eyeBlinkLeft'],
  blinkRight: ['eyeBlinkRight'],
  happy: ['mouthSmileLeft', 'mouthSmileRight', 'cheekSquintLeft', 'cheekSquintRight'],
  sad: ['mouthFrownLeft', 'mouthFrownRight', 'browDownLeft', 'browDownRight'],
  angry: ['browDownLeft', 'browDownRight', 'noseSneerLeft', 'noseSneerRight'],
  surprised: ['eyeWideLeft', 'eyeWideRight', 'browOuterUpLeft', 'browOuterUpRight', 'jawOpen'],
  aa: ['jawOpen', 'mouthOpen'],
  oh: ['mouthPucker', 'mouthFunnel'],
  ih: ['mouthStretchLeft', 'mouthStretchRight'],
  ee: ['mouthSmileLeft', 'mouthSmileRight'],
  ou: ['mouthPucker'],
};

/**
 * Map from VRM standardized expression names (used by @pixiv/three-vrm) to
 * ARKit high-level names so we can share a common API.
 */
const VRM_EXPRESSION_MAP: Record<string, string> = {
  blink: 'blink',
  blinkLeft: 'blinkLeft',
  blinkRight: 'blinkRight',
  happy: 'happy',
  sad: 'sad',
  angry: 'angry',
  surprised: 'surprised',
  aa: 'aa',
  oh: 'oh',
  ih: 'ih',
  ee: 'ee',
  ou: 'ou',
  relaxed: 'relaxed',
  neutral: 'neutral',
  lookUp: 'lookUp',
  lookDown: 'lookDown',
  lookLeft: 'lookLeft',
  lookRight: 'lookRight',
};

export class ExpressionManager {
  private format: 'glb' | 'vrm' = 'glb';
  private vrm: VRM | null = null;

  /** GLB morph target meshes discovered during model load. */
  private morphMeshes: THREE.Mesh[] = [];

  constructor() {}

  /* ---- Configuration ---- */

  setFormat(format: 'glb' | 'vrm'): void {
    this.format = format;
  }

  /** Called after loading a VRM model. */
  setVRM(vrm: VRM): void {
    this.vrm = vrm;
    this.format = 'vrm';
  }

  /** Called after loading a GLB model – pass meshes that have morph targets. */
  setMorphMeshes(meshes: THREE.Mesh[]): void {
    this.morphMeshes = meshes;
    this.format = 'glb';
  }

  /* ---- Expression API ---- */

  /**
   * Set an expression by name. Weight is 0–1.
   * Names correspond to the keys of ARKIT_EXPRESSION_MAP / VRM expressions.
   */
  setExpression(name: string, weight: number): void {
    weight = Math.max(0, Math.min(1, weight));

    if (this.format === 'vrm') {
      this.setVRMExpression(name, weight);
    } else {
      this.setGLBExpression(name, weight);
    }
  }

  /**
   * Directly set an individual ARKit blend shape (GLB only).
   * e.g. `setBlendShape('jawOpen', 0.4)`
   */
  setBlendShape(shapeName: string, weight: number): void {
    weight = Math.max(0, Math.min(1, weight));
    for (const mesh of this.morphMeshes) {
      const dict = mesh.morphTargetDictionary;
      const influences = mesh.morphTargetInfluences;
      if (dict && influences && shapeName in dict) {
        influences[dict[shapeName]] = weight;
      }
    }
  }

  /** Reset all expressions / blend shapes to zero. */
  resetAll(): void {
    if (this.format === 'vrm' && this.vrm?.expressionManager) {
      this.vrm.expressionManager.resetValues();
    } else {
      for (const mesh of this.morphMeshes) {
        if (mesh.morphTargetInfluences) {
          mesh.morphTargetInfluences.fill(0);
        }
      }
    }
  }

  /* ---- Internals ---- */

  private setVRMExpression(name: string, weight: number): void {
    if (!this.vrm?.expressionManager) return;
    // VRM expressions may have different naming; try as-is first, then mapped.
    const vrmName = VRM_EXPRESSION_MAP[name] ?? name;
    try {
      this.vrm.expressionManager.setValue(vrmName, weight);
    } catch {
      // Expression name not found – silently ignore.
    }
  }

  private setGLBExpression(name: string, weight: number): void {
    const targets = ARKIT_EXPRESSION_MAP[name];
    if (targets) {
      for (const shapeName of targets) {
        this.setBlendShape(shapeName, weight);
      }
    } else {
      // If name isn't a high-level name, try it as a raw blend shape.
      this.setBlendShape(name, weight);
    }
  }
}
