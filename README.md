# AI Face Game

Can you spot an AI-generated portrait without mistaking a real photograph for one?

[Play the game](https://ai-face-game.vercel.app) or [try three guided examples](https://ai-face-game.vercel.app/practice).

Choose either untimed round. In **Single portraits**, decide whether each of five faces is a photograph or AI-generated. In **Portrait pairs**, pick the photograph from five pairs. Rate your confidence before submitting each guess.

Each round has its own score and missed-guess report. Open a round from the homepage to start, resume, or revisit its report. Replaying keeps your earlier scores for that round. The latest completed attempt has a detailed report until you replay. Progress stays in the current browser tab. Use **Start a new player session** when handing the device to someone else.

The optional practice round gives immediate feedback on three examples. Those portraits are reserved for practice.

## Run locally

Use Node.js 22 LTS or later.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To run a production build, use `npm run build` followed by `npm start`.

Built with Next.js, TypeScript and Tailwind CSS. Fonts and portraits are served locally.

[Portrait credits and image sources](CREDITS.md)
