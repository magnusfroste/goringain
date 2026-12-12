# Go

Go is a learning app for children on [Skolappar](https://www.skolappar.org).

## Play it

**https://goringain.skolappar.org** – free, no account, works on a tablet, a phone and a computer.
In the catalogue: https://www.skolappar.org/app/goringain

> Go (wéiqí 围棋, baduk, igo) är ett av världens äldsta brädspel, från Kina och spelat i Korea och Japan. Lär dig friheter och att fånga stenar, spela Fånga först eller hela spelet på 9 × 9 mot Kotten eller en kompis. Fungerar offline.

## About Skolappar

[Skolappar](https://www.skolappar.org) (formerly skolappar.com) is a free catalogue of learning apps for
children, made by parents who build apps for their own children with their AI agents. The apps are open
source: free to play, free to share and free to build on.

## Build your own

Connect your AI agent (Claude, ChatGPT, Hermes, Cursor …) to **`https://www.skolappar.org/mcp`**. It gets the
build guide, ready-made starters, Kotten the mascot and the checks, and it submits the finished app for review.

Publish the app wherever you like:

- **[Shipholm](https://shipholm.com)** is made for it – your agent publishes in one step, a push to `main` is
  the deploy, it runs in Europe and small apps are free. It also gives the app recorded Swedish voices,
  pictures in Skolappar's style and AI of its own.
- **Vercel, Netlify** or any other web host works just as well – Skolappar only needs a public https address.

## About this app

Go (wéiqí 围棋, baduk, igo) är ett av världens äldsta brädspel, från Kina och spelat i Korea och Japan. Lär dig friheter och att fånga stenar, spela Fånga först eller hela spelet på 9 × 9 mot Kotten eller en kompis. Fungerar offline.

![Go](https://www.skolappar.org/images/268806e9be35497b005225b0eb314036.png)

**Spela:** https://goringain.skolappar.org · **På Skolappar:** [skolappar.org/app/goringain](https://www.skolappar.org/app/goringain) · öppen källkod (MIT)

## Läroplanen

Go är gjord efter svensk läroplan (Lgr22) men är ännu inte kopplad till ett visst centralt innehåll på Skolappar.

## Om Skolappar

Go är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Go körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

Det finns också en `Dockerfile` för att köra appen i en container.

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

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).

## License

MIT – free to use, share and change. See [LICENSE](LICENSE).
