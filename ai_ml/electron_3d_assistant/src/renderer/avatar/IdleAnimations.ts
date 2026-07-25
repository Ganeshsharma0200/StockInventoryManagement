/**
 * MadyAI – Idle Animations
 *
 * Organic full-body motion system. Uses multi-layered sine waves at
 * incommensurate frequencies to create natural-looking pseudo-random
 * movement. Includes auto-blink, breathing, eye-tracking, and full
 * skeletal animation.
 */

import * as THREE from 'three';
import { ExpressionManager } from './ExpressionManager';
import { BLINK_MIN_INTERVAL, BLINK_MAX_INTERVAL } from '../utils/constants';
import { clamp } from '../utils/helpers';

type BoneAccessor = (boneName: string) => THREE.Bone | null;

export class IdleAnimations {
  private expressionManager: ExpressionManager;
  private getBone: BoneAccessor;

  // Blink state
  private blinkTimer = 0;
  private nextBlinkIn: number;
  private blinkPhase = -1;
  private blinkStepTimer = 0;
  private readonly blinkStepDuration = 0.04;
  private readonly blinkWeights = [0, 0.3, 1.0, 0.3, 0];

  // Mouse tracking
  private mouseX = 0;
  private mouseY = 0;

  // VRM look-at
  private vrm: any = null;
  private format: 'glb' | 'vrm' = 'glb';
  private lookAtTarget: THREE.Object3D;

  // Random motion seeds (offset each bone's phase for variety)
  private seeds: number[] = [];

  constructor(expressionManager: ExpressionManager, getBone: BoneAccessor) {
    this.expressionManager = expressionManager;
    this.getBone = getBone;
    this.nextBlinkIn = this.randomBlinkInterval();
    this.lookAtTarget = new THREE.Object3D();

    // Generate 20 random seeds for organic motion variety
    for (let i = 0; i < 20; i++) {
      this.seeds.push(Math.random() * 100);
    }

    document.addEventListener('mousemove', (e: MouseEvent) => {
      this.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseY = -((e.clientY / window.innerHeight) * 2 - 1);
    });
  }

  setVRM(vrm: any): void {
    this.vrm = vrm;
    this.format = 'vrm';
  }

  setFormat(format: 'glb' | 'vrm'): void {
    this.format = format;
  }

  /* ═══════════════════════════════════════════════════════════════════
   * Organic Noise — multi-layered sine for pseudo-random motion
   * Combines 4 sine waves at non-harmonic frequencies so the pattern
   * never obviously repeats. Result is in range [-1, 1].
   * ═══════════════════════════════════════════════════════════════════ */

  private noise(t: number, seed: number): number {
    return (
      Math.sin(t * 0.3 + seed) * 0.5 +
      Math.sin(t * 0.7 + seed * 1.3) * 0.3 +
      Math.sin(t * 1.1 + seed * 0.7) * 0.15 +
      Math.sin(t * 2.3 + seed * 2.1) * 0.05
    );
  }

  /* ═══ Main Update ═══ */

  update(delta: number, elapsed: number): void {
    this.applyRestPose();           // Break T-pose → natural standing
    this.updateBlink(delta);
    this.updateOrganicBody(elapsed); // Full body organic motion
    this.updateEyeTracking();
  }

  /* ═══ Rest Pose (T-pose → Relaxed) ═══ */

  private applyRestPose(): void {
    // Left arm down
    const leftUpperArm = this.getBone('leftUpperArm');
    if (leftUpperArm) {
      leftUpperArm.rotation.z += -1.2;    // DOWN (flipped sign)
      leftUpperArm.rotation.x += 0.15;
    }
    const leftLowerArm = this.getBone('leftLowerArm');
    if (leftLowerArm) {
      leftLowerArm.rotation.z += -0.08;
      leftLowerArm.rotation.y += -0.1;
    }

    // Right arm down
    const rightUpperArm = this.getBone('rightUpperArm');
    if (rightUpperArm) {
      rightUpperArm.rotation.z += 1.2;     // DOWN (flipped sign)
      rightUpperArm.rotation.x += 0.15;
    }
    const rightLowerArm = this.getBone('rightLowerArm');
    if (rightLowerArm) {
      rightLowerArm.rotation.z += 0.08;
      rightLowerArm.rotation.y += 0.1;
    }

    // Hands relaxed
    const leftHand = this.getBone('leftHand');
    if (leftHand) leftHand.rotation.z += -0.1;
    const rightHand = this.getBone('rightHand');
    if (rightHand) rightHand.rotation.z += 0.1;
  }

  /* ═══ Organic Full-Body Motion ═══ */

  private updateOrganicBody(elapsed: number): void {
    const n = (idx: number) => this.noise(elapsed, this.seeds[idx] || 0);

    // ── HIPS — weight shifting, sway ──
    const hips = this.getBone('hips');
    if (hips) {
      hips.rotation.y += n(0) * 0.04;        // Rotate left/right
      hips.rotation.z += n(1) * 0.025;       // Tilt side to side (weight shift)
      hips.rotation.x += n(2) * 0.015;       // Slight forward/back rock
    }

    // ── SPINE — breathing + organic twist ──
    const spine = this.getBone('spine');
    if (spine) {
      spine.rotation.x += Math.sin(elapsed * 1.5) * 0.02 + n(3) * 0.015;
      spine.rotation.y += n(4) * 0.035;      // Torso twist
      spine.rotation.z += n(5) * 0.018;      // Side lean
    }

    // ── CHEST — breathing layer 2 ──
    const chest = this.getBone('chest');
    if (chest) {
      chest.rotation.x += Math.sin(elapsed * 1.5 + 0.3) * 0.022 + n(6) * 0.012;
      chest.rotation.y += n(7) * 0.025;
      chest.rotation.z += n(8) * 0.01;
    }

    // ── NECK — secondary head motion ──
    const neck = this.getBone('neck');
    if (neck) {
      neck.rotation.y += n(12) * 0.035;
      neck.rotation.x += n(13) * 0.025;
    }

    // ── HEAD — look around, tilt, nod ──
    const head = this.getBone('head');
    if (head) {
      head.rotation.y += n(9) * 0.1;         // Look left/right (biggest range)
      head.rotation.x += n(10) * 0.06;       // Nod up/down
      head.rotation.z += n(11) * 0.04;       // Head tilt
    }

    // ── LEFT ARM — organic sway ──
    const leftUpperArm = this.getBone('leftUpperArm');
    if (leftUpperArm) {
      leftUpperArm.rotation.z += n(14) * -0.06;   // Flipped sign, reduced
      leftUpperArm.rotation.x += n(15) * 0.05;
    }
    const leftLowerArm = this.getBone('leftLowerArm');
    if (leftLowerArm) {
      leftLowerArm.rotation.x += n(14) * 0.04;
      leftLowerArm.rotation.z += n(15) * -0.02;
    }

    // ── RIGHT ARM — organic sway (different seed = different timing) ──
    const rightUpperArm = this.getBone('rightUpperArm');
    if (rightUpperArm) {
      rightUpperArm.rotation.z += n(16) * 0.06;    // Flipped sign, reduced
      rightUpperArm.rotation.x += n(17) * 0.05;
    }
    const rightLowerArm = this.getBone('rightLowerArm');
    if (rightLowerArm) {
      rightLowerArm.rotation.x += n(16) * 0.04;
      rightLowerArm.rotation.z += n(17) * 0.02;
    }

    // ── SHOULDERS — subtle roll ──
    const leftShoulder = this.getBone('leftShoulder');
    if (leftShoulder) {
      leftShoulder.rotation.z += n(18) * 0.025;
      leftShoulder.rotation.y += n(19) * 0.015;
    }
    const rightShoulder = this.getBone('rightShoulder');
    if (rightShoulder) {
      rightShoulder.rotation.z += n(19) * -0.025;
      rightShoulder.rotation.y += n(18) * -0.015;
    }

    // ── UPPER LEGS — weight shift ──
    const leftUpperLeg = this.getBone('leftUpperLeg');
    if (leftUpperLeg) {
      leftUpperLeg.rotation.z += n(0) * 0.018;
      leftUpperLeg.rotation.x += n(1) * 0.01;
    }
    const rightUpperLeg = this.getBone('rightUpperLeg');
    if (rightUpperLeg) {
      rightUpperLeg.rotation.z += n(1) * -0.018;
      rightUpperLeg.rotation.x += n(0) * 0.01;
    }

    // ── FINGERS — subtle curl animation ──
    const leftHand = this.getBone('leftHand');
    if (leftHand) {
      leftHand.rotation.x += n(2) * 0.06;
    }
    const rightHand = this.getBone('rightHand');
    if (rightHand) {
      rightHand.rotation.x += n(3) * 0.06;
    }
  }

  /* ═══ Auto Blink ═══ */

  private updateBlink(delta: number): void {
    if (this.blinkPhase < 0) {
      this.blinkTimer += delta;
      if (this.blinkTimer >= this.nextBlinkIn) {
        this.blinkPhase = 0;
        this.blinkStepTimer = 0;
        this.blinkTimer = 0;
        this.nextBlinkIn = this.randomBlinkInterval();
      }
    } else {
      this.blinkStepTimer += delta;
      if (this.blinkStepTimer >= this.blinkStepDuration) {
        this.blinkStepTimer = 0;
        this.blinkPhase++;
        if (this.blinkPhase >= this.blinkWeights.length) {
          this.blinkPhase = -1;
          this.expressionManager.setExpression('blink', 0);
          return;
        }
      }
      if (this.blinkPhase >= 0 && this.blinkPhase < this.blinkWeights.length) {
        this.expressionManager.setExpression('blink', this.blinkWeights[this.blinkPhase]);
      }
    }
  }

  private randomBlinkInterval(): number {
    return (
      BLINK_MIN_INTERVAL / 1000 +
      Math.random() * ((BLINK_MAX_INTERVAL - BLINK_MIN_INTERVAL) / 1000)
    );
  }

  /* ═══ Eye Tracking (Mouse Follow) ═══ */

  private updateEyeTracking(): void {
    const mx = clamp(this.mouseX, -1, 1);
    const my = clamp(this.mouseY, -1, 1);

    if (this.format === 'vrm' && this.vrm?.lookAt) {
      this.lookAtTarget.position.set(mx * 2, my * 1.5 + 1.3, 3);
      this.vrm.lookAt.target = this.lookAtTarget;
    } else {
      if (mx > 0) {
        this.expressionManager.setBlendShape('eyeLookOutLeft', mx * 0.5);
        this.expressionManager.setBlendShape('eyeLookInRight', mx * 0.5);
        this.expressionManager.setBlendShape('eyeLookInLeft', 0);
        this.expressionManager.setBlendShape('eyeLookOutRight', 0);
      } else {
        this.expressionManager.setBlendShape('eyeLookInLeft', -mx * 0.5);
        this.expressionManager.setBlendShape('eyeLookOutRight', -mx * 0.5);
        this.expressionManager.setBlendShape('eyeLookOutLeft', 0);
        this.expressionManager.setBlendShape('eyeLookInRight', 0);
      }
      if (my > 0) {
        this.expressionManager.setBlendShape('eyeLookUpLeft', my * 0.4);
        this.expressionManager.setBlendShape('eyeLookUpRight', my * 0.4);
        this.expressionManager.setBlendShape('eyeLookDownLeft', 0);
        this.expressionManager.setBlendShape('eyeLookDownRight', 0);
      } else {
        this.expressionManager.setBlendShape('eyeLookDownLeft', -my * 0.4);
        this.expressionManager.setBlendShape('eyeLookDownRight', -my * 0.4);
        this.expressionManager.setBlendShape('eyeLookUpLeft', 0);
        this.expressionManager.setBlendShape('eyeLookUpRight', 0);
      }
    }
  }
}
