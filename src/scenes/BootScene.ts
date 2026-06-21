import Phaser from "phaser";

/** Minimal boot scene — loads the web font, then hands off to Preload. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super("Boot");
  }

  create(): void {
    this.loadFontThenContinue();
  }

  private loadFontThenContinue(): void {
    const go = () => this.scene.start("Preload");
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts && fonts.load) {
      // Ensure the IM Fell English SC glyphs are ready before any canvas text draws.
      Promise.race([
        fonts.load('32px "IM Fell English SC"').then(() => fonts.ready),
        new Promise((resolve) => setTimeout(resolve, 2500)),
      ]).then(go, go);
    } else {
      go();
    }
  }
}

