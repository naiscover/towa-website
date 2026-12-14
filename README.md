# tokoyami towa — fan site

A fan-made website for Tokoyami Towa (常闇トワ) of hololive.

## pages

- **main** — a full-screen mindscape hero with colour and monochrome bands that follow the cursor (click to invert), a 3D gallery ring and a card collection.
- **music** — her official music videos playing full-screen, with a custom playbar and a song title that fills in as the song plays.
- **biography** — profile and facts beside a halftone portrait you can print with the cursor.
- **timeline** — a horizontal scroll through her milestones from 2020 on, each dated from her own posts or YouTube upload dates.
- **posts** — her X profile and posts.

## running it

```sh
npm install
npm run dev
```

`npm run dev` and `npm run build` first run `npm run posts`, which refreshes `src/data/posts.json` from X's public embed data. If X can't be reached, the saved copy is used.

Built with Vite, React, GSAP, Lenis and components from [React Bits](https://reactbits.dev).

## credits

Fan-made. Not affiliated with hololive production or COVER Corp.

Gallery illustrations by [@hetianming11093](https://x.com/hetianming11093), [@nerusu_r](https://x.com/nerusu_r) and [@su](https://x.com/su). All illustrations © their artists. Music videos are embedded from Towa's official YouTube channel.
