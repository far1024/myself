import Phaser from 'phaser';
import { Player } from '@/game/entities/Player';
import { InputManager } from '@/game/systems/InputManager';
import { CameraManager } from '@/game/systems/CameraManager';
import { ParallaxSystem } from '@/game/systems/ParallaxSystem';
import { SceneTransition } from '@/game/systems/SceneTransition';
import { QuestionBlock } from '@/game/entities/QuestionBlock';
import { SCENE_CONFIGS } from '@/game/data/SceneConfig';
import { eventBus } from '@/bridge/EventBus';
import type { InputCommand } from '@/game/systems/InputManager';
import type { BubblePayload } from '@/bridge/events';
import type { SpriteRef } from '@/types/game';

const CONFIG = SCENE_CONFIGS.forest;

export class SceneForest extends Phaser.Scene {
  private player!: Player;
  private inputManager!: InputManager;
  private cameraManager!: CameraManager;
  private parallaxSystem!: ParallaxSystem;
  private sceneTransition!: SceneTransition;
  private questionBlocks: QuestionBlock[] = [];
  private ground!: Phaser.Physics.Arcade.StaticGroup;
  private initPlayerX = CONFIG.playerStartX;
  private _onHudSwitch!: (data: { targetScene: string }) => void;

  constructor() {
    super({ key: 'SceneForest' });
  }

  init(data: { playerX?: number; preserveState?: boolean }): void {
    this.initPlayerX = data.playerX ?? CONFIG.playerStartX;
  }

  create(): void {
    const sky = this.add.tileSprite(0, 0, CONFIG.worldWidth, 1080, 'sky-forest')
      .setOrigin(0, 0).setScrollFactor(0);

    this.ground = this.physics.add.staticGroup();
    const groundRect = this.ground.create(
      CONFIG.worldWidth / 2,
      CONFIG.groundY + 20,
      'tiles-forest',
    ) as Phaser.Physics.Arcade.Sprite;
    groundRect.setDisplaySize(CONFIG.worldWidth, 40).refreshBody();

    this.parallaxSystem = new ParallaxSystem();
    this.parallaxSystem.addLayer(sky, CONFIG.parallaxRates[0]);

    this.player = new Player(this.initPlayerX, CONFIG.groundY - 32);
    const playerSprite = this.physics.add.sprite(this.initPlayerX, CONFIG.groundY - 32, 'player-default');
    playerSprite.setCollideWorldBounds(true);
    this.player.sprite = playerSprite as unknown as SpriteRef;

    this.physics.add.collider(playerSprite, this.ground);
    this.physics.world.setBounds(0, 0, CONFIG.worldWidth, 1080);

    // Place question blocks
    for (const el of CONFIG.elements) {
      const sprite = this.add.sprite(el.x, el.y, el.spriteKey);
      const hobby = (el.interactionData?.['hobby'] ?? 'music') as string;
      const hobbyPayload: BubblePayload = {
        type: `hobby-${hobby}` as 'hobby-music' | 'hobby-games' | 'hobby-cooking',
      };
      const block = new QuestionBlock(
        { ...el, interactionData: { payload: hobbyPayload } },
        this,
        sprite,
      );
      this.questionBlocks.push(block);
    }

    this.inputManager = new InputManager(this);
    this.cameraManager = new CameraManager();
    this.cameraManager.setup(this, this.player, CONFIG.worldWidth, 1080);

    this.sceneTransition = new SceneTransition();
    this.sceneTransition.setup(this, this.player, 'forest');

    this.inputManager.on('command', (cmd: InputCommand) => {
      if (cmd.type === 'move' || cmd.type === 'release-move' || cmd.type === 'jump') {
        this.player.handleInput(cmd);
      }
      if (cmd.type === 'scene-switch') {
        this.sceneTransition.requestTransition(cmd.direction, true);
      }
    });

    this._onHudSwitch = ({ targetScene }: { targetScene: string }) => {
      if (targetScene !== 'forest') {
        const dir: 'up' | 'down' = targetScene === 'plain' ? 'up' : 'down';
        this.sceneTransition.requestTransition(dir, false);
      }
    };
    eventBus.on('hud:switch-scene', this._onHudSwitch);

    eventBus.emit('scene:changed', { sceneId: 'forest' });
  }

  update(_time: number, delta: number): void {
    this.player.update(delta);
    this.inputManager.update();
    this.parallaxSystem.update(this.cameraManager.scrollX);

    // Check question block head-bumps
    if (this.player.sprite) {
      const physSprite = this.player.sprite as unknown as {
        body: { velocity: { y: number }; top: number };
      };
      for (const block of this.questionBlocks) {
        block.checkCollision({ body: physSprite.body });
      }
    }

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
