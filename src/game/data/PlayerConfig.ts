export const PLAYER_CONFIG = {
  walkSpeed: 200,
  runSpeed: 400,
  sprintSpeed: 500,
  jumpVelocity: -450,
  gravity: 800,
  brakeDeceleration: 1200,
  spriteWidth: 32,
  spriteHeight: 64,
  /** Frames for sprint acceleration before switching to RUN */
  sprintFrames: 3,
  /** Frames for brake deceleration before switching to INTERACT */
  brakeFrames: 3,
  /** Distance threshold to target to start braking (px) */
  brakeDistance: 40,
} as const;
