import Phaser from 'phaser';
import { Player } from '@/game/entities/Player';
import { InputManager } from '@/game/systems/InputManager';
import { CameraManager } from '@/game/systems/CameraManager';
import { ParallaxSystem } from '@/game/systems/ParallaxSystem';
import { SceneTransition } from '@/game/systems/SceneTransition';
import { PhaserBubble } from '@/game/entities/PhaserBubble';
import { SCENE_CONFIGS } from '@/game/data/SceneConfig';
import { InteractableType, PlayerState, PlayerCostume } from '@/types/game';
import { eventBus } from '@/bridge/EventBus';
import { PLAYER_CONFIG } from '@/game/data/PlayerConfig';
import { updateCameraState } from '@/ui/hooks/useBubblePosition';
import type { InputCommand } from '@/game/systems/InputManager';
import type { SpriteRef } from '@/types/game';

const CONFIG = SCENE_CONFIGS.plain;

/** Staircase: 3 steps, each tile is 36px native, displayed at 2x = 72px */
const STAIR_STEPS = 3;
const STEP_DISPLAY = 72; // 36px tile × 2x scale
const STAIR_BASE_X = 1500;

/** Ground: tileset is 72×180, grass row at top (36px), dirt below */
const GROUND_HEIGHT = 180; // 5 rows × 36px
const GRASS_TOP_OFFSET = 0; // grass is at the top of the tileset

const COSTUME_KEYS: Record<string, string> = {
  default: 'player-default',
  worker: 'player-worker',
  student: 'player-student',
  suit: 'player-suit',
};

export class ScenePlain extends Phaser.Scene {
  private player!: Player;
  private inputManager!: InputManager;
  private cameraManager!: CameraManager;
  private parallaxSystem!: ParallaxSystem;
  private sceneTransition!: SceneTransition;
  private ground!: Phaser.Physics.Arcade.StaticGroup;
  private stairGroup!: Phaser.Physics.Arcade.StaticGroup;
  private initPlayerX = CONFIG.playerStartX;
  private _onHudSwitch!: (data: { targetScene: string }) => void;

  private triggeredBubbles = new Set<string>();
  private signpostData: Array<{
    zone: Phaser.GameObjects.Zone;
    id: string;
    costumeRight?: string;
    costumeLeft?: string;
    bubbleText?: string;
  }> = [];
  private prevPlayerX = 0;
  private currentCostumeKey = 'default';

  constructor() {
    super({ key: 'ScenePlain' });
  }

  init(data: { playerX?: number; preserveState?: boolean }): void {
    this.initPlayerX = data.playerX ?? CONFIG.playerStartX;
  }

  create(): void {
    // Sky
    const sky = this.add.tileSprite(0, 0, CONFIG.worldWidth, 1080, 'sky-plain')
      .setOrigin(0, 0).setScrollFactor(0);

    // Ground — tileSprite for visual, invisible rect for physics
    // The tileset is 72x180; tile it across the world width
    const groundVisual = this.add.tileSprite(
      0, CONFIG.groundY, CONFIG.worldWidth, GROUND_HEIGHT, 'tiles-plain',
    ).setOrigin(0, 0);

    // Physics collider at grass level (thin invisible rect)
    this.ground = this.physics.add.staticGroup();
    const groundCollider = this.add.rectangle(
      CONFIG.worldWidth / 2, CONFIG.groundY + 4, CONFIG.worldWidth, 8, 0x000000, 0,
    );
    this.physics.add.existing(groundCollider, true);
    this.ground.add(groundCollider);

    // Parallax
    this.parallaxSystem = new ParallaxSystem();
    this.parallaxSystem.addLayer(sky, CONFIG.parallaxRates[0]);

    // Player — setScale(2) for 2x display
    const playerSprite = this.physics.add.sprite(
      this.initPlayerX, CONFIG.groundY - PLAYER_CONFIG.spriteHeight, 'player-default',
    );
    playerSprite.setScale(2);
    playerSprite.setDepth(200); // Player in front of scene elements AND bubbles (bubble z-index ~100 in DOM)
    playerSprite.setCollideWorldBounds(true);
    // Physics body: use the actual character area (center portion of wide frame)
    const bodyW = 40;
    const bodyH = PLAYER_CONFIG.spriteHeight;
    playerSprite.body!.setSize(bodyW, bodyH);
    playerSprite.body!.setOffset((PLAYER_CONFIG.spriteWidth - bodyW) / 2, 0);

    this.player = new Player(this.initPlayerX, CONFIG.groundY - PLAYER_CONFIG.spriteHeight);
    this.player.sprite = playerSprite as unknown as SpriteRef;
    this.prevPlayerX = this.initPlayerX;

    // Animations for all costumes
    for (const key of Object.values(COSTUME_KEYS)) {
      this.createCostumeAnims(key);
    }

    // Ground collision
    this.physics.add.collider(playerSprite, this.ground);
    this.physics.world.setBounds(0, 0, CONFIG.worldWidth, 1080);

    // --- Place elements ---
    this.signpostData = [];
    for (const el of CONFIG.elements) {
      if (el.type === InteractableType.DECORATION) {
        this.add.sprite(el.x, el.y, el.spriteKey);
        continue;
      }
      if (el.id.startsWith('signpost-')) {
        this.placeSignpost(el);
      } else if (el.id === 'house-build') {
        this.placeHouse(el);
      } else if (el.id.startsWith('qblock-')) {
        this.placeQuestionBlock(el);
      }
    }

    // Staircase
    this.buildStaircase();

    // Input
    this.inputManager = new InputManager(this);
    this.cameraManager = new CameraManager();
    this.cameraManager.setup(this, this.player, CONFIG.worldWidth, 1080);
    this.sceneTransition = new SceneTransition();
    this.sceneTransition.setup(this, this.player, 'plain');

    this.inputManager.on('command', (cmd: InputCommand) => {
      if (cmd.type === 'move' || cmd.type === 'release-move' || cmd.type === 'jump') {
        this.player.handleInput(cmd);
      }
      if (cmd.type === 'scene-switch') {
        this.sceneTransition.requestTransition(cmd.direction, true);
      }
    });

    this._onHudSwitch = ({ targetScene }: { targetScene: string }) => {
      if (targetScene !== 'plain') {
        this.sceneTransition.requestTransition('down', false);
      }
    };
    eventBus.on('hud:switch-scene', this._onHudSwitch);
    eventBus.emit('scene:changed', { sceneId: 'plain' });
  }

  // --- Helpers ---

  /** Create a persistent bubble rendered inside Phaser canvas.
   *  Depth 50 = below player (depth 200), above scene elements (depth 0). */
  private createBubble(worldX: number, worldY: number, text: string): void {
    new PhaserBubble(this, worldX, worldY, text, 50);
  }

  private createCostumeAnims(spriteKey: string): void {
    if (!this.anims.exists(`${spriteKey}-idle`)) {
      this.anims.create({ key: `${spriteKey}-idle`, frames: [{ key: spriteKey, frame: 0 }], repeat: -1 });
      this.anims.create({
        key: `${spriteKey}-walk`,
        frames: this.anims.generateFrameNumbers(spriteKey, { frames: [1, 2] }),
        frameRate: 6, repeat: -1,
      });
      this.anims.create({ key: `${spriteKey}-jump`, frames: [{ key: spriteKey, frame: 3 }], repeat: -1 });
    }
  }

  private switchCostume(costumeKey: string): void {
    if (costumeKey === this.currentCostumeKey) return;
    this.currentCostumeKey = costumeKey;
    const spriteKey = COSTUME_KEYS[costumeKey] ?? 'player-default';
    const ps = this.player.sprite as unknown as Phaser.GameObjects.Sprite;
    ps.setTexture(spriteKey, 0);
    const costumeEnum = PlayerCostume[costumeKey.toUpperCase() as keyof typeof PlayerCostume] ?? PlayerCostume.DEFAULT;
    this.player.setCostume(costumeEnum);
  }

  // --- Element placement ---

  private placeSignpost(el: typeof CONFIG.elements[0]): void {
    const sprite = this.add.sprite(el.x, el.y, el.spriteKey);
    sprite.setScale(2).setOrigin(0.5, 1); // anchor at bottom

    const zone = this.add.zone(el.x, el.y - 50, 120, 200);
    this.physics.add.existing(zone, true);

    const data = el.interactionData ?? {};
    this.signpostData.push({
      zone, id: el.id,
      costumeRight: data['costumeRight'] as string | undefined,
      costumeLeft: data['costumeLeft'] as string | undefined,
      bubbleText: data['bubbleText'] as string | undefined,
    });

    const playerGO = this.player.sprite as unknown as Phaser.GameObjects.GameObject;
    this.physics.add.overlap(playerGO, zone, () => this.onSignpostOverlap(el.id));
  }

  private onSignpostOverlap(id: string): void {
    const sp = this.signpostData.find(s => s.id === id);
    if (!sp) return;

    const px = (this.player.sprite as unknown as { x: number }).x;
    const movingRight = px > this.prevPlayerX + 0.5;
    const movingLeft = px < this.prevPlayerX - 0.5;

    if (sp.costumeRight && movingRight) this.switchCostume(sp.costumeRight);
    else if (sp.costumeLeft && movingLeft) this.switchCostume(sp.costumeLeft);

    if (sp.bubbleText && !this.triggeredBubbles.has(id)) {
      this.triggeredBubbles.add(id);
      // Signpost top-right + 30x, +30y, then Y+300
      // Signpost: 36px native × 2x = 72px. Top-right: x+36, y-72. Bubble at +30x, +30y
      const bx = sp.zone.x + 36 + 30;
      const by = sp.zone.y - 72 + 30 - 100;
      this.createBubble(bx, by, sp.bubbleText);
    }
  }

  private placeHouse(el: typeof CONFIG.elements[0]): void {
    const sprite = this.add.sprite(el.x, el.y, el.spriteKey);
    sprite.setScale(2).setOrigin(0.5, 1); // anchor at bottom, y = groundY

    const bubbleText = (el.interactionData?.['bubbleText'] as string) ?? '国央企    房地产';

    // Proximity zone around house center
    const zone = this.add.zone(el.x, el.y - 160, 320, 320);
    this.physics.add.existing(zone, true);

    const playerGO = this.player.sprite as unknown as Phaser.GameObjects.GameObject;
    this.physics.add.overlap(playerGO, zone, () => {
      if (this.triggeredBubbles.has('house-build')) return;
      this.triggeredBubbles.add('house-build');
      // House: 160px native × 2x = 320px. Bottom at groundY=864, origin(0.5,1).
      // Top-right: x+160, y-320. Bubble at +30x, +30y
      const bx = el.x + 160 + 30;
      const by = el.y - 320 + 30 - 100;
      this.createBubble(bx, by, bubbleText);
    });
  }

  private placeQuestionBlock(el: typeof CONFIG.elements[0]): void {
    const sprite = this.add.sprite(el.x, el.y, el.spriteKey);
    sprite.setScale(2);

    // Make collidable
    this.physics.add.existing(sprite, true);
    const playerSprite = this.player.sprite as unknown as Phaser.Physics.Arcade.Sprite;
    this.physics.add.collider(playerSprite, sprite);

    // Head-bump zone below each block
    const zone = this.add.zone(el.x, el.y + 60, 96, 40);
    this.physics.add.existing(zone, true);

    const playerGO = this.player.sprite as unknown as Phaser.GameObjects.GameObject;
    this.physics.add.overlap(playerGO, zone, () => {
      const body = playerSprite.body as Phaser.Physics.Arcade.Body;
      if (body.velocity.y >= 0) return;
      if (this.triggeredBubbles.has('qblock-all')) return;
      this.triggeredBubbles.add('qblock-all');

      // 2×2 grid: top-right at (1216, 408). Bubble at +30x, +30y
      const bx = 1216 + 30;
      const by = 408 + 30 - 100;
      this.createBubble(bx, by, '社交    生活服务\n电商    智慧园区');
    });
  }

  private buildStaircase(): void {
    // Staircase: 3 steps, 108x108 native, at 2x = 216x216 display
    const staircaseW = STAIR_STEPS * STEP_DISPLAY;
    const staircaseH = STAIR_STEPS * STEP_DISPLAY;
    const img = this.add.image(
      STAIR_BASE_X + staircaseW / 2,
      CONFIG.groundY - staircaseH / 2,
      'staircase',
    );
    img.setScale(2);

    // Solid collision for entire staircase body (all tiles, not just step surfaces)
    this.stairGroup = this.physics.add.staticGroup();
    for (let col = 0; col < STAIR_STEPS; col++) {
      const colHeight = col + 1; // number of tiles in this column
      const colCenterX = STAIR_BASE_X + col * STEP_DISPLAY + STEP_DISPLAY / 2;
      const colPixelH = colHeight * STEP_DISPLAY;
      const colCenterY = CONFIG.groundY - colPixelH / 2;
      // One solid rect per column covering full height
      const block = this.add.rectangle(colCenterX, colCenterY, STEP_DISPLAY, colPixelH, 0x000000, 0);
      this.physics.add.existing(block, true);
      this.stairGroup.add(block);
    }

    const playerGO = this.player.sprite as unknown as Phaser.GameObjects.GameObject;
    this.physics.add.collider(playerGO, this.stairGroup);

    // Top step (step 3) trigger zone
    const topX = STAIR_BASE_X + (STAIR_STEPS - 1) * STEP_DISPLAY + STEP_DISPLAY / 2;
    const topY = CONFIG.groundY - STAIR_STEPS * STEP_DISPLAY;
    const topZone = this.add.zone(topX, topY - 100, STEP_DISPLAY * 3, 300);
    this.physics.add.existing(topZone, true);

    this.physics.add.overlap(playerGO, topZone, () => {
      if (this.triggeredBubbles.has('stair-top')) return;
      this.triggeredBubbles.add('stair-top');
      // Top-right of step 3 + 30x, +30y
      const bx = topX + STEP_DISPLAY / 2 + 30;
      const by = topY + 30 - 100;
      this.createBubble(bx, by, '天印5.3 -> 6.0\n1400 -> 8900');
    });
  }

  update(_time: number, delta: number): void {
    this.player.update(delta);
    this.inputManager.update();
    this.parallaxSystem.update(this.cameraManager.scrollX);

    if (this.player.sprite) {
      const body = (this.player.sprite as unknown as Phaser.Physics.Arcade.Sprite).body as Phaser.Physics.Arcade.Body;
      body.setVelocityX(this.player.velocityX);
      if (this.player.velocityY !== 0 && !this.player.onGround) {
        body.setVelocityY(this.player.velocityY);
      }
      this.player.setOnGround(body.blocked.down || body.touching.down);
    }

    // Animate player — same scale for all frames/costumes
    if (this.player.sprite) {
      const ps = this.player.sprite as unknown as Phaser.GameObjects.Sprite;
      const state = this.player.currentState;
      const prefix = COSTUME_KEYS[this.currentCostumeKey] ?? 'player-default';

      if (state === PlayerState.WALK || state === PlayerState.SPRINT || state === PlayerState.RUN) {
        ps.play(`${prefix}-walk`, true);
      } else if (state === PlayerState.JUMP || state === PlayerState.FALL) {
        ps.play(`${prefix}-jump`, true);
      } else {
        ps.play(`${prefix}-idle`, true);
      }
      ps.setFlipX(!this.player.facingRight);
    }

    // Sync camera state to React bubble positioning
    const cam = this.cameras.main;
    updateCameraState(cam.scrollX, cam.scrollY, cam.zoom);

    if (this.player.sprite) {
      const s = this.player.sprite as unknown as { x: number; y: number };
      this.prevPlayerX = s.x;
      eventBus.emit('player:position', { worldX: s.x, worldY: s.y });
    }
  }

  shutdown(): void {
    eventBus.off('hud:switch-scene', this._onHudSwitch);
    this.inputManager?.destroy();
    this.cameraManager?.destroy();
    this.parallaxSystem?.clearLayers();
  }
}
