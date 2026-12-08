# Go – ringa in

Go – *wéiqí* (围棋), *baduk* (바둑), *igo* (囲碁) – på 9 × 9 för åk 4–9. Lektioner om friheter och att fånga,
**Fånga först** (den som fångar först vinner) och **Hela spelet** (områdesräkning), mot Kotten eller två spelare.
Del av serien **Världens spel** på skolappar.org.

- `index.html` – meny, kortet ”Var kommer spelet ifrån?”, spelet (SVG).
- `go-motor.js` – regler och Kottens Monte-Carlo-spelare, utan DOM (fungerar också i Node).
- `go-worker.js` – Kotten tänker i en Web Worker så att sidan aldrig fryser (utan Worker: samma kod i sidan).
- `app.js` – brädet, lektionerna, Kotten, två spelare, testkroken `window.__go`.
- `ursprung.js` + `style.css` – seriens ram, likadan i alla spel i serien.
- `kotten.js`, `kotten/`, `sma-ljud.js` – maskoten och de små ljuden (samma filer som i de andra apparna).
- `larare.html`, `sw.js`, `manifest.webmanifest`, `Dockerfile`, `deploy/nginx.conf`.

## Regler (så som appen spelar dem)

- 9 × 9, svart börjar, en sten per drag på en tom korsning; stenar flyttas aldrig.
- En sten/grupp utan friheter fångas. Självmord är inte tillåtet (om draget inte fångar något). Enkel ko.
- **Fånga först:** den som fångar först vinner. Ingen pass.
- **Hela spelet:** pass är tillåtet; två pass i rad avslutar. Poäng = stenar + tomma områden som bara gränsar till en
  färg. Ingen komi (lika är möjligt). Döda stenar tas inte bort automatiskt.

## Kotten

Monte Carlo: från varje tillåtet drag spelas slumpade partier till slutet (med två enkla regler i slumpen: fånga en
grupp med en frihet bredvid förra draget, rädda den egna), UCB1 fördelar provspelen, och draget som provats mest väljs.

| Nivå | Fånga först | Hela spelet |
|---|---|---|
| Snäll | 0,16 s, fångar/räddar bara ibland, väljer slumpvis bland de bästa | 0,3 s, slumpvis bland de bästa |
| Klurig | 0,7 s, fångar och räddar alltid, inga stenar med färre än 3 friheter, inga själv-atari | 1,2 s, inga själv-atari |

Båda nivåerna spelar inte ensamma drag på yttersta linjen och börjar en bit in på brädet. I hela spelet passar Kotten när
du har passat och den leder, eller när inget drag längre ändrar något.

## Testkrok

```js
__go.start('fanga'|'hela', 'kotten'|'tva', 'snall'|'klurig')
__go.lesson(i)           // lektion 0–5
__go.tap(r, c)           // lägg en sten (rad 0 överst), som en person
__go.pass()              // passa (hela spelet)
__go.suggest(ms)         // motorns förslag för den som är på tur, [r, c] eller 'pass' (för tester)
__go.next()              // knappen Nästa / Spela igen
__go.state()             // { mode, vs, level, turn, board, over, thinking, captures, passes, lesson, moves, worker, text, errs }
```

## AI

Texten, lektionerna och Kottens regler skrevs med AI när spelet byggdes och ligger färdiga i appen. Kotten är en liten
algoritm som räknar i webbläsaren – inget skickas till någon AI när barnet spelar, inget barns data lämnar enheten och
barnet kan därför aldrig få ett oväntat svar.

## Drift

Statisk sida, `Dockerfile` + `deploy/nginx.conf` (nginx på port 8080). Adress när den publiceras:
https://goringain.skolappar.org/
