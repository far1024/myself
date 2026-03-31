import Phaser from 'phaser';
import { Player } from '@/game/entities/Player';
import { InputManager } from '@/game/systems/InputManager';
import { CameraManager } from '@/game/systems/CameraManager';
import { ParallaxSystem } from '@/game/systems/ParallaxSystem';
import { SceneTransition } from '@/game/systems/SceneTransition';
import { NPC } from '@/game/entities/NPC';
import { SCENE_CONFIGS } from '@/game/data/SceneConfig';
import { eventBus } from '@/bridge/EventBus';
import type { InputCommand } from '@/game/systems/InputManager';
import type { SpriteRef } from '@/types/game';

const CONFIG = SCENE_CONFIGS.village;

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

  constructor() {
    super({ key: 'SceneVillage' });
  }

  init(data: { playerX?: number; preserveState?: boolean }): void {
    this.initPlayerX = data.playerX ?? CONFIG.playerStartX;
  }

  create(): void {
    const sky = this.add.tileSprite(0, 0, CONFIG.worldWidth, 1080, 'sky-village')
      .setOrigin(0, 0).setScrollFactor(0);

    this.ground = this.physics.add.staticGroup();
    const groundRect = this.ground.create(
      CONFIG.worldWidth / 2,
      CONFIG.groundY + 20,
      'tiles-village',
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

    // Place village elements from config
    for (const el of CONFIG.elements) {
      if (el.id.startsWith('house-v')) {
        // Village house decorations
        this.add.sprite(el.x, el.y, el.spriteKey);
      } else if (el.id === 'wife-npc') {
        const npc = new NPC({ id: el.id, role: 'wife', x: el.x, y: el.y, spriteKey: el.spriteKey });
        npc.create(this);
        this.npcs.push(npc);
      } else if (el.id === 'son-npc') {
        const npc = new NPC({ id: el.id, role: 'son', x: el.x, y: el.y, spriteKey: el.spriteKey });
        npc.create(this);
        this.npcs.push(npc);
      } else if (el.id === 'cat') {
        const catNpc = new NPC({ id: el.id, role: 'cat', x: el.x, y: el.y, spriteKey: el.spriteKey });
        catNpc.create(this);
        this.npcs.push(catNpc);
      }
    }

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

    for (const npc of this.npcs) {
      npc.update(this.player, this);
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
