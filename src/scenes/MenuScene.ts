import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT, COLORS, FONT, ICON } from "../data/constants";
import { makeButton } from "../systems/ui";
import { GameState } from "../systems/GameState";
import { SaveManager } from "../systems/SaveManager";

/** Title screen using the supplied splash art. */
export class MenuScene extends Phaser.Scene {
  constructor() {
    super("Menu");
  }

  create(): void {
    const cx = GAME_WIDTH / 2;

    // Title art scaled to fit the width nicely.
    const title = this.add.image(cx, GAME_HEIGHT * 0.42, "title").setOrigin(0.5);
    const scale = Math.min((GAME_WIDTH * 0.92) / title.width, (GAME_HEIGHT * 0.7) / title.height);
    title.setScale(scale);

    const hasSave = SaveManager.has();

    const buttonY = GAME_HEIGHT * 0.84;
    if (hasSave) {
      makeButton(this, cx + 170, buttonY, "Continue", () => this.continueGame(), {
        width: 300,
        icon: ICON.forward,
        iconRight: true,
      });
      makeButton(this, cx - 170, buttonY, "New Game", () => this.startNewGame(), {
        width: 300,
        cancel: true,
      });
    } else {
      makeButton(this, cx, buttonY, "Begin Your Journey", () => this.startNewGame(), {
        width: 380,
        icon: ICON.forward,
        iconRight: true,
      });
    }

    this.add
      .text(cx, GAME_HEIGHT - 24, "An educational story of the 1850s Australian gold rush", {
        fontFamily: FONT,
        fontSize: "18px",
        color: COLORS.ink,
      })
      .setOrigin(0.5)
      .setAlpha(0.75);
  }

  private startNewGame(): void {
    GameState.newGame();
    this.scene.start("Intro");
  }

  private continueGame(): void {
    const data = SaveManager.load();
    if (data) {
      GameState.loadFrom(data);
      if (GameState.gameComplete) {
        this.scene.start("Ending");
      } else if (GameState.ch3Started) {
        this.scene.start("Chapter3");
      } else if (GameState.ch2Started) {
        this.scene.start("Chapter2");
      } else if (GameState.chapterOver) {
        this.scene.start("ChapterEnd");
      } else {
        this.scene.start("Map");
      }
    } else {
      this.startNewGame();
    }
  }
}
