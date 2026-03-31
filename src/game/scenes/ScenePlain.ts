import Phaser from 'phaser';
import { Player } from '@/game/entities/Player';
import { InputManager } from '@/game/systems/InputManager';
import { CameraManager } from '@/game/systems/CameraManager';
import { ParallaxSystem } from '@/game/systems/ParallaxSystem';
import { SceneTransition } from '@/game/systems/SceneTransition';
import { EventElement } from '@/game/entities/EventElement';
import { DecoElement } from '@/game/entities/DecoElement';
import { Staircase } from '@/game/entities/Staircase';
import { MazePath } from '@/game/entities/MazePath';
import { SCENE_CONFIGS } from '@/game/data/SceneConfig';
import { InteractableType } from '@/types/game';
import { eventBus } from '@/bridge/EventBus';
import type { InputCommand } from '@/game/systems/InputManager';

const CONFIG = SCENE_CONFIGS.plain;

export class ScenePlain extends Phaser.Scene {
  private player!: Player;
  private inputManager!: InputManager;
  private cameraManager!: CameraManager;
  private parallaxSystem!: ParallaxSystem;
  private sceneTransition!: SceneTransition;
  private staircase!: Staircase;
  private mazePath!: MazePath;
  private interactables: Array<EventElement | DecoElement> = [];
  private ground!: Phaser.Physics.Arcade.StaticGroup;
  private initPlayerX = CONFIG.playerStartX;
  private _onHudSwitch!: (data: { targetScene: string }) => void;

  constructor() {
    super({ key: 'ScenePlain' });
  }

  init(data: { playerX?: number; preserveState?: boolean }): void {
    this.initPlayerX = data.playerX ?? CONFIG.playerStartX;
  }

  create(): void {
    // Sky background (TileSprite for parallax)
    const sky = this.add.tileSprite(0, 0, CONFIG.worldWidth, 1080, 'sky-plain')
      .setOrigin(0, 0).setScrollFactor(0);

    // Ground
    this.ground = this.physics.add.staticGroup();
    const groundRect = this.ground.create(
      CONFIG.worldWidth / 2,
      CONFIG.groundY + 20,
      'tiles-plain',
    ) as Phaser.Physics.Arcade.Sprite;
    groundRect.setDisplaySize(CONFIG.worldWidth, 40).refreshBody();

    // Parallax
    this.parallaxSystem = new ParallaxSystem();
    this.parallaxSystem.addLayer(sky, CONFIG.parallaxRates[0]);

    // Player: instantiate with position, create physics sprite, assign to player.sprite
    this.player = new Player(this.initPlayerX, CONFIG.groundY - 32);
    const playerSprite = this.physics.add.sprite(this.initPlayerX, CONFIG.groundY - 32, 'player-default');
    playerSprite.setCollideWorldBounds(true);
    this.player.sprite = playerSprite as unknown as import('@/types/game').SpriteRef;

    // Ground collision
    this.physics.add.collider(playerSprite, this.ground);

    // World bounds
    this.physics.world.setBounds(0, 0, CONFIG.worldWidth, 1080);

    // Place interactables from config
    for (const el of CONFIG.elements) {
      const sprite = this.add.sprite(el.x, el.y, el.spriteKey);
      if (el.type === InteractableType.EVENT) {
        this.interactables.push(new EventElement(el, this, sprite));
      } else {
        this.interactables.push(new DecoElement(el, this, sprite));
      }
    }

    // Staircase
    this.staircase = new Staircase();
    this.staircase.createStairs(this, 2600, CONFIG.groundY, 3200, CONFIG.groundY);
    this.staircase.setupCollisions(this, this.player);

    // MazePath
    this.mazePath = new MazePath();
    this.mazePath.create(this, 1100, CONFIG.groundY);
    this.mazePath.setupCollisions(this, this.player);

    // Input
    this.inputManager = new InputManager(this);

    // Camera
    this.cameraManager = new CameraManager();
    this.cameraManager.setup(this, this.player, CONFIG.worldWidth, 1080);

    // Scene transition
    this.sceneTransition = new SceneTransition();
    this.sceneTransition.setup(this, this.player, 'plain');

    // Wire input -> player + scene transition
    this.inputManager.on('command', (cmd: InputCommand) => {
      if (cmd.type === 'move' || cmd.type === 'release-move' || cmd.type === 'jump') {
        this.player.handleInput(cmd);
      }
      if (cmd.type === 'scene-switch') {
        this.sceneTransition.requestTransition(cmd.direction, true); // keyboard = preserve
      }
    });

    // HUD scene switch
    this._onHudSwitch = ({ targetScene }: { targetScene: string }) => {
      if (targetScene !== 'plain') {
        const dir: 'up' | 'down' = targetScene === 'plain' ? 'up' : 'down';
        this.sceneTransition.requestTransition(dir, false);
      }
    };
    eventBus.on('hud:switch-scene', this._onHudSwitch);

    // Emit initial scene:changed
    eventBus.emit('scene:changed', { sceneId: 'plain' });
  }

  update(_time: number, delta: number): void {
    this.player.update(delta);
    this.inputManager.update();
    this.parallaxSystem.update(this.cameraManager.scrollX);
    this.mazePath.update(this.player);

    // Emit player position for bubble tracking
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
