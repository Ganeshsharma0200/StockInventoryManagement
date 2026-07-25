/**
 * MadyAI – Animation Engine
 *
 * State machine that drives both FBX clip-based and procedural bone-based
 * animations. Supports smooth transitions between states, and coordinates
 * with ExpressionManager and IdleAnimations.
 */

import * as THREE from 'three';
import { AvatarManager } from './AvatarManager';
import { IdleAnimations } from './IdleAnimations';
import { LipSync } from './LipSync';
import { AvatarState, STATE_TRANSITION_DURATION } from '../utils/constants';
import { lerp, clamp } from '../utils/helpers';

type StateName = AvatarState | string;

/**
 * Map avatar states → FBX animation clip names.
 */
const STATE_TO_ANIMATION: Record<string, string> = {
  [AvatarState.IDLE]: 'idle',
  [AvatarState.TALK]: 'talking',
  [AvatarState.THINK]: 'thinking',
  [AvatarState.LISTEN]: 'idle',         // Use idle for listening
  [AvatarState.SEARCH]: 'walking',      // Use walking for searching
  [AvatarState.HAPPY]: 'waving',        // Use waving for happy
  [AvatarState.SAD]: 'sitting_idle',    // Use sitting idle for sad
  [AvatarState.SLEEP]: 'sitting_idle',  // Use sitting idle for sleep
  [AvatarState.WORKING]: 'talking',     // Use talking for working
  [AvatarState.ERROR]: 'idle',
};

export class AnimationEngine {
  private avatarManager: AvatarManager;
  private idleAnimations: IdleAnimations;
  private lipSync: LipSync;

  private currentState: StateName = AvatarState.IDLE;
  private previousState: StateName = AvatarState.IDLE;
  private transitionProgress = 1; // 0 = start, 1 = complete
  private transitionDuration = STATE_TRANSITION_DURATION;

  // Whether FBX clip animations are loaded and should be used
  private useFBXAnimations = false;

  constructor(avatarManager: AvatarManager, lipSync: LipSync) {
    this.avatarManager = avatarManager;
    this.lipSync = lipSync;

    const exprMgr = avatarManager.getExpressionManager();
    this.idleAnimations = new IdleAnimations(
      exprMgr,
      (name) => avatarManager.getBoneNode(name)
    );

    // Hook into render loop
    avatarManager.onUpdate((delta, elapsed) => this.update(delta, elapsed));
  }

  /** Call after loading FBX animations to enable clip-based playback. */
  enableFBXAnimations(): void {
    this.useFBXAnimations = true;
    console.log('[AnimationEngine] FBX clip animations enabled');
  }

  /** Notify IdleAnimations about the VRM instance (for eye tracking). */
  initVRM(): void {
    const vrm = this.avatarManager.getVRM();
    if (vrm) {
      this.idleAnimations.setVRM(vrm);
      this.idleAnimations.setFormat('vrm');
    }
  }

  /* ---- State Machine ---- */

  setState(newState: StateName): void {
    if (newState === this.currentState && this.transitionProgress >= 1) return;
    this.previousState = this.currentState;
    this.currentState = newState;
    this.transitionProgress = 0;

    // If FBX animations are loaded, play the matching clip
    if (this.useFBXAnimations) {
      const clipName = STATE_TO_ANIMATION[newState] || 'idle';
      if (this.avatarManager.hasAnimation(clipName)) {
        this.avatarManager.playAnimation(clipName, 0.5, true);
      }
    }
  }

  getState(): StateName {
    return this.currentState;
  }

  /* ---- Per-Frame Update ---- */

  update(delta: number, elapsed: number): void {
    // Advance transition
    if (this.transitionProgress < 1) {
      this.transitionProgress = clamp(
        this.transitionProgress + delta / this.transitionDuration,
        0,
        1
      );
    }

    // Always run idle animations base layer (blink, breathing, eye tracking)
    this.idleAnimations.update(delta, elapsed);

    // If NOT using FBX animations, apply procedural state animations
    if (!this.useFBXAnimations) {
      const t = this.smoothStep(this.transitionProgress);
      this.applyState(this.currentState, elapsed, t);
    }

    // Apply expression-based state effects (works with both FBX and procedural)
    this.applyExpressions(this.currentState, this.transitionProgress);

    // Lip sync (applies regardless of state when active)
    this.applyLipSync();
  }

  /* ---- Expression-based State Effects ---- */

  private applyExpressions(state: StateName, progress: number): void {
    const weight = this.smoothStep(Math.min(progress, 1));
    const exprMgr = this.avatarManager.getExpressionManager();

    // Reset all emotion expressions first to prevent leaking from previous state
    exprMgr.setExpression('happy', 0);
    exprMgr.setExpression('sad', 0);
    exprMgr.setExpression('angry', 0);
    exprMgr.setExpression('surprised', 0);

    // Apply current state's expressions
    switch (state) {
      case AvatarState.HAPPY:
        exprMgr.setExpression('happy', weight * 0.7);
        break;
      case AvatarState.SAD:
        exprMgr.setExpression('sad', weight * 0.5);
        break;
      case AvatarState.ANGRY:
        exprMgr.setExpression('angry', weight * 0.5);
        break;
      case AvatarState.SLEEP:
        exprMgr.setExpression('blink', weight * 0.95);
        break;
      case AvatarState.ERROR:
        exprMgr.setExpression('surprised', weight * 0.4);
        break;
    }
  }

  /* ---- Procedural State Animations (fallback when no FBX) ---- */

  private applyState(state: StateName, elapsed: number, weight: number): void {
    switch (state) {
      case AvatarState.IDLE:
        break; // Base idle from IdleAnimations

      case AvatarState.TALK:
        this.applyTalk(elapsed, weight);
        break;

      case AvatarState.THINK:
        this.applyThink(elapsed, weight);
        break;

      case AvatarState.LISTEN:
        this.applyListen(elapsed, weight);
        break;

      case AvatarState.SEARCH:
        this.applySearch(elapsed, weight);
        break;

      case AvatarState.SAD:
        this.applySad(elapsed, weight);
        break;

      case AvatarState.SLEEP:
        this.applySleep(elapsed, weight);
        break;

      case AvatarState.WORKING:
        this.applyWorking(elapsed, weight);
        break;

      default:
        break;
    }
  }

  /* ---- Individual Procedural State Implementations ---- */

  private applyTalk(elapsed: number, weight: number): void {
    const head = this.avatarManager.getBoneNode('head');
    if (head) {
      head.rotation.x += Math.sin(elapsed * 3.0) * 0.05 * weight;
      head.rotation.z += Math.sin(elapsed * 1.8) * 0.03 * weight;
    }

    const rightUpperArm = this.avatarManager.getBoneNode('rightUpperArm');
    if (rightUpperArm) {
      rightUpperArm.rotation.z += Math.sin(elapsed * 2.0) * 0.12 * weight;
      rightUpperArm.rotation.x += Math.sin(elapsed * 1.5) * 0.08 * weight;
    }

    const leftUpperArm = this.avatarManager.getBoneNode('leftUpperArm');
    if (leftUpperArm) {
      leftUpperArm.rotation.z += Math.sin(elapsed * 2.5 + 1.0) * 0.06 * weight;
    }

    const spine = this.avatarManager.getBoneNode('spine');
    if (spine) {
      spine.rotation.y += Math.sin(elapsed * 1.2) * 0.02 * weight;
    }

    const chest = this.avatarManager.getBoneNode('chest');
    if (chest) {
      chest.rotation.x += Math.sin(elapsed * 2.0) * 0.015 * weight;
    }
  }

  private applyThink(elapsed: number, weight: number): void {
    const head = this.avatarManager.getBoneNode('head');
    if (head) {
      head.rotation.z += lerp(0, -0.12, weight);
      head.rotation.y += lerp(0, 0.18, weight);
      head.rotation.x += Math.sin(elapsed * 0.5) * 0.02 * weight;
    }

    const rightUpperArm = this.avatarManager.getBoneNode('rightUpperArm');
    if (rightUpperArm) {
      rightUpperArm.rotation.x += lerp(0, -0.6, weight);
      rightUpperArm.rotation.z += lerp(0, 0.4, weight);
    }

    const rightLowerArm = this.avatarManager.getBoneNode('rightLowerArm');
    if (rightLowerArm) {
      rightLowerArm.rotation.x += lerp(0, -0.8, weight);
    }

    const spine = this.avatarManager.getBoneNode('spine');
    if (spine) {
      spine.rotation.x += lerp(0, 0.03, weight);
    }
  }

  private applyListen(elapsed: number, weight: number): void {
    const spine = this.avatarManager.getBoneNode('spine');
    if (spine) {
      spine.rotation.x += lerp(0, 0.05, weight);
    }

    const head = this.avatarManager.getBoneNode('head');
    if (head) {
      head.rotation.x += Math.sin(elapsed * 0.8) * 0.04 * weight;
      head.rotation.z += Math.sin(elapsed * 1.5) * 0.02 * weight;
    }
  }

  private applySearch(elapsed: number, weight: number): void {
    const head = this.avatarManager.getBoneNode('head');
    if (head) {
      head.rotation.y += Math.sin(elapsed * 1.0) * 0.2 * weight;
      head.rotation.x += Math.sin(elapsed * 0.7) * 0.05 * weight;
    }

    const spine = this.avatarManager.getBoneNode('spine');
    if (spine) {
      spine.rotation.y += Math.sin(elapsed * 0.6) * 0.04 * weight;
    }
  }

  private applySad(_elapsed: number, weight: number): void {
    const head = this.avatarManager.getBoneNode('head');
    if (head) {
      head.rotation.x += lerp(0, 0.15, weight);
    }

    const spine = this.avatarManager.getBoneNode('spine');
    if (spine) {
      spine.rotation.x += lerp(0, 0.06, weight);
    }

    const leftUpperArm = this.avatarManager.getBoneNode('leftUpperArm');
    if (leftUpperArm) {
      leftUpperArm.rotation.z += lerp(0, -0.1, weight);
    }
    const rightUpperArm = this.avatarManager.getBoneNode('rightUpperArm');
    if (rightUpperArm) {
      rightUpperArm.rotation.z += lerp(0, 0.1, weight);
    }
  }

  private applySleep(_elapsed: number, weight: number): void {
    const head = this.avatarManager.getBoneNode('head');
    if (head) {
      head.rotation.x += lerp(0, 0.25, weight);
    }

    const spine = this.avatarManager.getBoneNode('spine');
    if (spine) {
      spine.rotation.x += lerp(0, 0.08, weight);
    }
  }

  private applyWorking(elapsed: number, weight: number): void {
    const head = this.avatarManager.getBoneNode('head');
    if (head) {
      head.rotation.x += lerp(0, 0.08, weight);
      head.rotation.y += Math.sin(elapsed * 0.4) * 0.05 * weight;
    }

    const rightUpperArm = this.avatarManager.getBoneNode('rightUpperArm');
    if (rightUpperArm) {
      rightUpperArm.rotation.x += Math.sin(elapsed * 1.5) * 0.04 * weight;
    }
  }

  /* ---- Lip Sync ---- */

  private applyLipSync(): void {
    if (!this.lipSync.isActive()) return;

    const visemes = this.lipSync.getVisemes();
    const exprMgr = this.avatarManager.getExpressionManager();

    exprMgr.setExpression('aa', visemes.aa);
    exprMgr.setExpression('oh', visemes.oh);
    exprMgr.setExpression('ih', visemes.ih);
    exprMgr.setExpression('ee', visemes.ee);
  }

  /* ---- Helpers ---- */

  private smoothStep(t: number): number {
    return t * t * (3 - 2 * t);
  }
}
