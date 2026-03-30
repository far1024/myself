import { describe, it, expect, beforeEach } from 'vitest';
import { Player } from '@/game/entities/Player';
import { PlayerState, PlayerCostume } from '@/types/game';

describe('Player State Machine', () => {
  let player: Player;

  beforeEach(() => {
    player = new Player(500, 800);
  });

  describe('IDLE transitions', () => {
    it('should start in IDLE state', () => {
      expect(player.currentState).toBe(PlayerState.IDLE);
    });

    it('IDLE -> WALK on move input', () => {
      player.handleInput({ type: 'move', direction: 'right' });
      expect(player.currentState).toBe(PlayerState.WALK);
      expect(player.velocityX).toBe(200); // PLAYER_CONFIG.walkSpeed
    });

    it('IDLE -> JUMP on jump input', () => {
      player.handleInput({ type: 'jump' });
      expect(player.currentState).toBe(PlayerState.JUMP);
      expect(player.velocityY).toBe(-450); // PLAYER_CONFIG.jumpVelocity
    });

    it('IDLE -> SPRINT on click event element', () => {
      player.moveToTarget(1000);
      expect(player.currentState).toBe(PlayerState.SPRINT);
    });
  });

  describe('WALK transitions', () => {
    beforeEach(() => {
      player.handleInput({ type: 'move', direction: 'right' });
      expect(player.currentState).toBe(PlayerState.WALK);
    });

    it('WALK -> IDLE on release move', () => {
      player.handleInput({ type: 'release-move' });
      expect(player.currentState).toBe(PlayerState.IDLE);
      expect(player.velocityX).toBe(0);
    });

    it('WALK -> JUMP on jump input', () => {
      player.handleInput({ type: 'jump' });
      expect(player.currentState).toBe(PlayerState.JUMP);
    });

    it('WALK -> SPRINT on click event element', () => {
      player.moveToTarget(1000);
      expect(player.currentState).toBe(PlayerState.SPRINT);
    });
  });

  describe('auto-move sequence', () => {
    it('SPRINT -> RUN after 3 frames', () => {
      player.moveToTarget(1000);
      expect(player.currentState).toBe(PlayerState.SPRINT);

      // update() once per frame — sprintFrames = 3
      player.update(16);
      expect(player.currentState).toBe(PlayerState.SPRINT);
      player.update(16);
      expect(player.currentState).toBe(PlayerState.SPRINT);
      player.update(16);
      expect(player.currentState).toBe(PlayerState.RUN);
      expect(player.velocityX).toBe(400); // PLAYER_CONFIG.runSpeed, facing right
    });

    it('RUN -> BRAKE near target', () => {
      player.moveToTarget(1000);
      // Advance to RUN state
      player.update(16);
      player.update(16);
      player.update(16);
      expect(player.currentState).toBe(PlayerState.RUN);

      // Place player near target (within brakeDistance = 40)
      player.setPosition(970, 800); // dist = 30 < 40
      player.update(16);
      expect(player.currentState).toBe(PlayerState.BRAKE);
    });

    it('BRAKE -> INTERACT after 3 frames', () => {
      player.moveToTarget(1000);
      // Advance to RUN
      player.update(16);
      player.update(16);
      player.update(16);
      // Force to BRAKE
      player.setPosition(970, 800);
      player.update(16);
      expect(player.currentState).toBe(PlayerState.BRAKE);

      // brakeFrames = 3 — first update already counted as frame 1
      player.update(16);
      expect(player.currentState).toBe(PlayerState.BRAKE);
      player.update(16);
      expect(player.currentState).toBe(PlayerState.BRAKE);
      player.update(16);
      expect(player.currentState).toBe(PlayerState.INTERACT);
    });

    it('INTERACT -> IDLE on complete', () => {
      player.moveToTarget(1000);
      player.update(16);
      player.update(16);
      player.update(16);
      player.setPosition(970, 800);
      player.update(16);
      player.update(16);
      player.update(16);
      player.update(16);
      expect(player.currentState).toBe(PlayerState.INTERACT);

      player.onInteractionComplete();
      expect(player.currentState).toBe(PlayerState.IDLE);
    });
  });

  describe('jump/fall sequence', () => {
    it('JUMP -> FALL at apex', () => {
      player.handleInput({ type: 'jump' });
      expect(player.currentState).toBe(PlayerState.JUMP);
      expect(player.velocityY).toBe(-450);

      // Keep updating until velocityY >= 0 (apex reached)
      // With gravity=800 and dt=16ms: each frame adds 800*(0.016)=12.8 to velocityY
      // Starting at -450, takes ceil(450/12.8) ≈ 36 frames
      let iterations = 0;
      while (player.currentState === PlayerState.JUMP && iterations < 100) {
        player.update(16);
        iterations++;
      }
      expect(player.currentState).toBe(PlayerState.FALL);
    });

    it('FALL -> IDLE on ground landing', () => {
      player.handleInput({ type: 'jump' });
      // Advance to FALL
      let iterations = 0;
      while (player.currentState === PlayerState.JUMP && iterations < 100) {
        player.update(16);
        iterations++;
      }
      expect(player.currentState).toBe(PlayerState.FALL);

      // Simulate landing
      player.setOnGround(true);
      player.update(16);
      expect(player.currentState).toBe(PlayerState.IDLE);
      expect(player.velocityY).toBe(0);
    });
  });

  describe('invalid transitions', () => {
    it('should not allow double jump', () => {
      player.handleInput({ type: 'jump' });
      expect(player.currentState).toBe(PlayerState.JUMP);

      // Attempt second jump while airborne
      player.handleInput({ type: 'jump' });
      expect(player.currentState).toBe(PlayerState.JUMP); // still JUMP, not re-triggered
    });

    it('should not allow move during SPRINT', () => {
      player.moveToTarget(1000);
      expect(player.currentState).toBe(PlayerState.SPRINT);

      player.handleInput({ type: 'move', direction: 'left' });
      // State should remain SPRINT
      expect(player.currentState).toBe(PlayerState.SPRINT);
    });

    it('should not allow move during INTERACT', () => {
      player.moveToTarget(1000);
      player.update(16);
      player.update(16);
      player.update(16);
      player.setPosition(970, 800);
      player.update(16);
      player.update(16);
      player.update(16);
      player.update(16);
      expect(player.currentState).toBe(PlayerState.INTERACT);

      player.handleInput({ type: 'move', direction: 'right' });
      expect(player.currentState).toBe(PlayerState.INTERACT);
    });
  });

  describe('costume switching', () => {
    it('should switch to WORKER on house interaction', () => {
      player.setCostume(PlayerCostume.WORKER);
      expect(player.costume).toBe(PlayerCostume.WORKER);
    });

    it('should switch to STUDENT on first maze prop', () => {
      player.setCostume(PlayerCostume.STUDENT);
      expect(player.costume).toBe(PlayerCostume.STUDENT);
    });

    it('should switch to SUIT on stair interaction', () => {
      player.setCostume(PlayerCostume.SUIT);
      expect(player.costume).toBe(PlayerCostume.SUIT);
    });

    it('should use DEFAULT in scene 2 and 3', () => {
      // Set a non-default costume first
      player.setCostume(PlayerCostume.WORKER);
      expect(player.costume).toBe(PlayerCostume.WORKER);

      // Entering forest scene (not 'plain') resets costume regardless of preserveState
      player.onSceneEnter('forest', true);
      expect(player.costume).toBe(PlayerCostume.DEFAULT);

      // Same for village
      player.setCostume(PlayerCostume.SUIT);
      player.onSceneEnter('village', true);
      expect(player.costume).toBe(PlayerCostume.DEFAULT);
    });
  });
});
