# A Christmas Letter — personalised scroll-animated card

A mobile-first digital Christmas card. Tap the wax-sealed cover and the music starts. Scroll down through a snowy night: the moon rises, a storybook village lights up window by window, a sleigh crosses the moon, and a tree decorates itself while presents drop underneath. Then an envelope opens, the letter slides out and unfolds, the message writes itself in, and it ends with "Merry Christmas, {name}", a signature and a burst of confetti.

Everything is a static file, so there's no build step and no server code.

```
index.html      the card
make.html       hidden link maker (not linked from the card)
css/card.css    all card styles
js/card.js      CONFIG + scenes, personalisation, letter, ending
js/music.js     Web Audio synth of "We Wish You a Merry Christmas" (public domain)
js/effects.js   starfield, canvas snow, confetti
```

GSAP 3 and ScrollTrigger load from jsDelivr, and the fonts come from Google Fonts. All the art is original CSS, SVG or canvas.

## Live demo

- Card: https://evanzhou16-lang.github.io/xmas-card/
- Example personalised link: https://evanzhou16-lang.github.io/xmas-card/?to=Sarah&from=Evan&msg=Wishing%20you%20a%20Christmas%20filled%20with%20warmth%2C%20laughter%2C%20and%20a%20little%20quiet%20magic.
- Maker page: https://evanzhou16-lang.github.io/xmas-card/make.html

## Open it locally

```bash
python3 -m http.server 8000
# card:  http://localhost:8000/?to=Sarah&from=Evan
# maker: http://localhost:8000/make.html
```

## Personalising a card (no code edits)

The card reads three URL parameters:

| param  | what it does                                  | example              |
|--------|-----------------------------------------------|----------------------|
| `to`   | Recipient name: cover, letter, ending          | `to=Sarah`           |
| `from` | Sender name: signature and the seal's initial | `from=Evan`          |
| `msg`  | The letter body. A new line (`%0A`) starts a new paragraph | `msg=Merry%20Christmas!%0ASee%20you%20soon` |

Any parameter you leave out falls back to `CONFIG` at the top of `js/card.js`.

## The maker page (`make.html`)

This is for selling a £5 card in under a minute:

1. Open `make.html` (bookmark it on your phone).
2. Type **To**. **From** is remembered between cards.
3. Type a **Message**, or tap a starter (Friend / Family / Partner / Thank you) and tweak it. If you leave it empty, the card uses the default message.
4. Tap **Copy link** (or **Copy link with a little note**, or **Share…** on mobile), then send it.
5. **Open preview** shows the card exactly as the recipient will see it. **Start a new card** clears the form for the next order.

The link is built from the maker page's own address, so it works locally and on GitHub Pages under `/xmas-card/`. Nothing on the card links to the maker page.

## Music

The tune is "We Wish You a Merry Christmas" (traditional, public domain), synthesised live with the Web Audio API. No copyrighted recordings are used. The cover tap starts it (browsers need a user gesture first). A mute button is always available after the cover opens.
