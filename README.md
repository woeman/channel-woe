# Channel Woe

One web page that plays every game by itself, like a television channel: press play and leave it on.

- `index.html`, `js/`, `fonts/`: the page. `js/channel.js` is the running order and menu, `js/screen.js` draws the terminal screen.
- `lineup.js`: what there is to watch, which runs each game has and how long they take.
- `art/`: the ads, comics and gallery pictures, on sheets listed in `js/art.js`.
- `play/<game>/`: a copy of each game, built only for watching. The games themselves live in their own repositories.
- `shim/`: keeps a game quiet, stops it touching anybody's saved games, and plays the few that can't play themselves.

There is nothing to build here: it is plain files. Copies are made by the build scripts kept with the project.
Keys: arrows to move, Enter to tune in, N for the next thing, Space to pause, F for full screen, Escape for the menu.
