import Phaser from 'phaser';
import { Player } from '@/game/entities/Player';
import { InputManager } from '@/game/systems/InputManager';
import { CameraManager } from '@/game/systems/CameraManager';
import { ParallaxSystem } from '@/game/systems/ParallaxSystem';
import { SceneTransition } from '@/game/systems/SceneTransition';
import { NPC } from '@/game/entities/NPC';
import { PhaserFanImages } from '@/game/entities/PhaserFanImages';
import { SCENE_CONFIGS } from '@/game/data/SceneConfig';
import { eventBus } from '@/bridge/EventBus';
import { updateCameraState } from '@/ui/hooks/useBubblePosition';
import type { InputCommand } from '@/game/systems/InputManager';
import type { SpriteRef } from '@/types/game';
import { PlayerState } from '@/types/game';
import { PLAYER_CONFIG } from '@/game/data/PlayerConfig';

const CONFIG = SCENE_CONFIGS.village;
const GROUND_HEIGHT = 180;

export class SceneVillage extends Phaser.Scene {
  private player!: Player;
  private inputManager!: InputManager;
  private cameraManager!: CameraManager;
  private parallaxSystem!: ParallaxSystem;
  private sceneTransition!: SceneTransition;
  private npcs: NPC[] = [];
  private ground!: Phaser.Physics.Arcade.StaticGroup;
  private initPlayerX = CONFIG.playerStartX;
  private _onHudSwitch!: (data: { targetScene: string }) => void;
  private triggeredChests = new Set<string>();

  constructor() {
    super({ key: 'SceneVillage' });
  }

  init(data: { playerX?: number; preserveState?: boolean }): void {
    this.initPlayerX = data.playerX ?? CONFIG.playerStartX;
  }

  create(): void {
    // Sky — use tileSprite to fill entire world width (fixes blue gap on right)
    const sky = this.add.tileSprite(0, 0, CONFIG.worldWidth, 1080, 'sky-village')
      .setOrigin(0, 0).setScrollFactor(0);

    // Ground
    this.add.tileSprite(0, CONFIG.groundY, CONFIG.worldWidth, GROUND_HEIGHT, 'tiles-village')
      .setOrigin(0, 0);

    this.ground = this.physics.add.staticGroup();
    const groundCollider = this.add.rectangle(
      CONFIG.worldWidth / 2, CONFIG.groundY + 4, CONFIG.worldWidth, 8, 0x000000, 0,
    );
    this.physics.add.existing(groundCollider, true);
    this.ground.add(groundCollider);

    // Parallax
    this.parallaxSystem = new ParallaxSystem();
    this.parallaxSystem.addLayer(sky, CONFIG.parallaxRates[0]);

    // Player
    const playerSprite = this.physics.add.sprite(
      this.initPlayerX, CONFIG.groundY - PLAYER_CONFIG.spriteHeight, 'player-default',
    );
    playerSprite.setScale(2);
    playerSprite.setDepth(200);
    playerSprite.setCollideWorldBounds(true);
    playerSprite.body!.setSize(40, PLAYER_CONFIG.spriteHeight);
    playerSprite.body!.setOffset((PLAYER_CONFIG.spriteWidth - 40) / 2, 0);

    this.player = new Player(this.initPlayerX, CONFIG.groundY - PLAYER_CONFIG.spriteHeight);
    this.player.sprite = playerSprite as unknown as SpriteRef;

    // Animations
    if (!this.anims.exists('player-default-idle')) {
      this.anims.create({ key: 'player-default-idle', frames: [{ key: 'player-default', frame: 0 }], repeat: -1 });
      this.anims.create({
        key: 'player-default-walk',
        frames: this.anims.generateFrameNumbers('player-default', { frames: [1, 2] }),
        frameRate: 6, repeat: -1,
      });
      this.anims.create({ key: 'player-default-jump', frames: [{ key: 'player-default', frame: 3 }], repeat: -1 });
    }

    this.physics.add.collider(playerSprite, this.ground);
    this.physics.world.setBounds(0, 0, CONFIG.worldWidth, 1080);

    // Place elements
    const playerGO = playerSprite as unknown as Phaser.GameObjects.GameObject;
    for (const el of CONFIG.elements) {
      if (el.id.startsWith('qblock-')) {
        // Chests — 3x scale, bottom-anchored, proximity trigger
        const sprite = this.add.sprite(el.x, el.y, el.spriteKey);
        sprite.setScale(3).setOrigin(0.5, 1);

        const zone = this.add.zone(el.x, el.y - 72, 200, 200);
        this.physics.add.existing(zone, true);

        const hobby = (el.interactionData?.['hobby'] ?? 'music') as string;
        const chestId = el.id;

        this.physics.add.overlap(playerGO, zone, () => {
          if (this.triggeredChests.has(chestId)) return;
          this.triggeredChests.add(chestId);
          new PhaserFanImages(this, el.x, el.y - 220, hobby, 50);
        });
      } else if (el.id.startsWith('house-v')) {
        const sprite = this.add.sprite(el.x, el.y, el.spriteKey);
        sprite.setScale(2).setOrigin(0.5, 1);
      } else if (el.id === 'wife-npc') {
        const npc = new NPC({ id: el.id, role: 'wife', x: el.x, y: el.y, spriteKey: el.spriteKey });
        npc.create(this);
        this.npcs.push(npc);
      } else if (el.id === 'son-npc') {
        const npc = new NPC({ id: el.id, role: 'son', x: el.x, y: el.y, spriteKey: el.spriteKey });
        npc.create(this);
        this.npcs.push(npc);
      } else if (el.id === 'cat') {
        const npc = new NPC({ id: el.id, role: 'cat', x: el.x, y: el.y, spriteKey: el.spriteKey });
        npc.create(this);
        this.npcs.push(npc);
      }
    }

    // Input
    this.inputManager = new InputManager(this);
    this.cameraManager = new CameraManager();
    this.cameraManager.setup(this, this.player, CONFIG.worldWidth, 1080);

    this.sceneTransition = new SceneTransition();
    this.sceneTransition.setup(this, this.player, 'village');

    this.inputManager.on('command', (cmd: InputCommand) => {
      if (cmd.type === 'move' || cmd.type === 'release-move' || cmd.type === 'jump') {
        this.player.handleInput(cmd);
      }
      if (cmd.type === 'scene-switch') {
        this.sceneTransition.requestTransition(cmd.direction, true);
      }
    });

    this._onHudSwitch = ({ targetScene }: { targetScene: string }) => {
      if (targetScene !== 'village') {
        this.sceneTransition.requestTransition('up', false);
      }
    };
    eventBus.on('hud:switch-scene', this._onHudSwitch);
    eventBus.emit('scene:changed', { sceneId: 'village' });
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

    if (this.player.sprite) {
      const ps = this.player.sprite as unknown as Phaser.GameObjects.Sprite;
      const state = this.player.currentState;
      if (state === PlayerState.WALK || state === PlayerState.SPRINT || state === PlayerState.RUN) {
        ps.play('player-default-walk', true);
      } else if (state === PlayerState.JUMP || state === PlayerState.FALL) {
        ps.play('player-default-jump', true);
      } else {
        ps.play('player-default-idle', true);
      }
      ps.setFlipX(!this.player.facingRight);
    }

    for (const npc of this.npcs) {
      npc.update(this.player, this);
    }

    const cam = this.cameras.main;
    updateCameraState(cam.scrollX, cam.scrollY, cam.zoom);

    if (this.player.sprite) {
      const s = this.player.sprite as unknown as { x: number; y: number };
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
