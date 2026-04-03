export const PLAYER_CONFIG = {
  walkSpeed: 400,//行走速度 (px/s)
  runSpeed: 400,// 跑步速度
  sprintSpeed: 500,// 冲刺速度
  jumpVelocity: -500,// 跳跃初速度 (负值=向上，绝对值越大跳越高)
  gravity: 1200, // 重力 (越大下落越快)
  brakeDeceleration: 1200,
  spriteWidth: 94,
  spriteHeight: 96,
  /** Frames for sprint acceleration before switching to RUN */
  sprintFrames: 3,
  /** Frames for brake deceleration before switching to INTERACT */
  brakeFrames: 3,
  /** Distance threshold to target to start braking (px) */
  brakeDistance: 40,
} as const;
