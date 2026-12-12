# Kurzweil CyberArt AARON Image Viewer

View image files generate by AARON. These are saved as aa0, aa1, aa2, aa3, ...., aa15 in C:\temp\

[Open AARON Image Viewer](http://xosh.org/Kurzweil-CyberArt-AARON-Image-Viewer/)

## AARON

AARON was a screen saver released in [2001](https://web.archive.org/web/20010516025702/http://www.kurzweilcyberart.com/) for Windows. It can generate paintings (with people, plants, a painting in background etc) in screensaver. It was pulled from website but can still be [downloaded from wayback machine](https://archive.org/details/kurzweilcyberart_aaron). It still works on windows 10.

This screensaver is only a stripped down version of real AARON which Harold Cohen used to make art for his gallery art displays but it still generates wonderful art. Video https://player.vimeo.com/video/16177912

The images it generates can not be saved/exported normally and you can only take a screen shot. It generates image files in temp directory which are only just plain text files with color pallet and brush movment intrstructions.

This viewer can be used to view and save those files.

Experiments have produced compact canvases and a genuine 1920×1080 AA file
from the original engine. Measurements and their limits are documented in
[`research/oracle-corpus.md`](research/oracle-corpus.md). These results do not
establish that a hidden gallery engine has been unlocked.

## Engine reimplementation

The active reverse-engineering work lives in [`engine/`](engine/) and
[`research/`](research/). The goal is a clean-room JavaScript implementation of
the 2001 KCAT AARON generator, tested against observable output from the
archived Windows program. Proprietary runtime binaries and bulk generated
corpora are deliberately not committed.

**The exact generator port is not finished.** The AA parser/emitter works with
observed files; the JavaScript scene generator is a provisional implementation.
The original planning, freehand drawing, color rules, and random-state semantics
still need recovery and controlled comparison. Current progress is recorded in
the [short progress report](progress-report.md). Run
`node research/tools/check-generator.mjs` to compare standalone output with
the two reference hashes. The [evidence index](research/progress-report.md)
explains the original inputs still needed for exact replay.

## Links about AARON

- [Paul Cohen: The Hand of AARON — Harold Cohen's Freehand Line Algorithm](https://www.rightclicksave.com/article/the-hand-of-aaron-harold-cohens-freehand-line-algorithm-aaron-digital-art-human-randomness-feedback) — [research notes](research/freehand-line.md)
- https://en.wikipedia.org/wiki/AARON
- http://www.kurzweilcyberart.com/
- http://www.kurzweilcyberart.com/aaron/static.html
- https://www.domusweb.it/en/art/2001/06/29/aaron-the-cybernetic-artist.html
- http://www.aaronshome.com/aaron/index.html
- https://www.studiointernational.com/index.php/delving-into-coding-the-art-of-harold-cohen-aaron-computer-generated
