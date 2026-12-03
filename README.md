# The Bub's Brothers website (GitHub Pages)

This branch (`gh-pages`) is the project website: plain HTML, CSS and
JavaScript, no build step.

- `index.html`: what's new, screenshots.
- `download.html`: the download helper and the table of release files.
- `js/releases.js`: reads the newest GitHub release that has the
  downloads attached (the workflows attach them when a release tag is
  pushed), so a new release needs no change here.  `js/download.js`
  picks the files of that release by their names.
- `images/`: screenshots.
- `play/`: the game in the browser, copied from `rust-client/dist/web/`
  (built by `rust-client/web/build.sh`, or the `bubbros-web` file of a
  release).

To publish: in the repository settings on GitHub, *Pages*, choose
"Deploy from a branch", branch `gh-pages`, folder `/ (root)`.
