import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT, HEX } from "./data/constants";
import { BootScene } from "./scenes/BootScene";
import { PreloadScene } from "./scenes/PreloadScene";
import { MenuScene } from "./scenes/MenuScene";
import { IntroScene } from "./scenes/IntroScene";
import { MapScene } from "./scenes/MapScene";
import { CampScene } from "./scenes/CampScene";
import { PanScene } from "./scenes/PanScene";
import { InterstitialScene } from "./scenes/InterstitialScene";
import { ChapterEndScene } from "./scenes/ChapterEndScene";
import { Chapter2Scene } from "./scenes/Chapter2Scene";
import { Chapter3Scene } from "./scenes/Chapter3Scene";
import { EndingScene } from "./scenes/EndingScene";
import { CreditsScene } from "./scenes/CreditsScene";

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "game",
  backgroundColor: HEX.ink,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
  },
  input: {
    activePointers: 3,
  },
  render: {
    antialias: false,
    pixelArt: true,
    roundPixels: true,
  },
  scene: [
    BootScene,
    PreloadScene,
    MenuScene,
    IntroScene,
    MapScene,
    CampScene,
    PanScene,
    InterstitialScene,
    ChapterEndScene,
    Chapter2Scene,
    Chapter3Scene,
    EndingScene,
    CreditsScene,
  ],
};

const game = new Phaser.Game(config);
// Exposed for debugging / automated smoke tests.
(window as unknown as { game: Phaser.Game }).game = game;
