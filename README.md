# LinkedElders

**Casa Riposo Diffusa: a care home spread across the neighbourhood.**

An app for older people who live alone and the neighbours who look out for them. Built in one day at Codemotion Beautiful Hack 2026 in Rome.

<!-- In the GitHub editor, drag LinkedElders-thumbnail.jpg onto the empty line below. -->


<!-- Then drag LinkedElders-presentation.mp4 onto the empty line below. -->


## The problem

Italy is ageing, and many older people live alone.

- **24.7%** of people in Italy are 65 or older, and **34.5%** will be by 2050.
- **4.6 million** people over 65 live alone.

Source: ISTAT (Italian National Institute of Statistics), population and household projections, base 1 January 2025 (published August 2026).

## The idea

The neighbourhood becomes the care home. Each older person who lives alone is linked to a guardian angel next door, to her family and to a neighbourhood coordinator. The app keeps all of them in the loop.

## What it does

- **Daily check-in.** Opening the app is the check-in, so there is no button to remember. If she has not opened it by 1 pm, the app calls her landline, messages her family and alerts her guardian angel, and the coordinator goes in person. No health data, only the neighbourhood network.
- **Everyday help.** A light bulb to change or a strange phone call: one tap sends a help request or a scam report, and the right neighbour hears about it straight away.
- **SOS.** Her message goes straight to her guardian angel and to the coordinator's dashboard.
- **Readable at arm's length.** Three text sizes, the Atkinson Hyperlegible typeface, a high-contrast mode, a woman's or a man's voice that reads every page aloud, Italian and English, and an SOS button on every screen.

## How it is built

| Part | Tool | Job |
|---|---|---|
| Front end | React + Vite | The app for older people and the coordinator dashboard, in one codebase, on GitHub Pages |
| Automation | n8n webhooks | Login, check-in, help and SOS requests, guardian angels |
| Database | Supabase | People, check-ins and requests, in PostgreSQL |
| Content | WordPress | The daily almanac and neighbourhood news, through the WordPress REST API |

## Try it

- Live demo: [arturodente.github.io/casa_riposo_diffusa](https://arturodente.github.io/casa_riposo_diffusa/) (sign-in needed)
- Slides: [PDF](slides/LinkedElders.pdf) or [PowerPoint, with animations and screen recordings](slides/LinkedElders.pptx)
- Technical notes in Italian: [README.it.md](README.it.md), [API.md](API.md), [N8N.md](N8N.md)

## Run it locally

```bash
npm install
npm run dev
```

The app needs the team's n8n webhooks to sign in. The n8n workflows are in [`n8n-workflows/`](n8n-workflows).

## Source

This repo is a copy of the team repo [ArturoDente/casa_riposo_diffusa](https://github.com/ArturoDente/casa_riposo_diffusa), shared under its [PolyForm Noncommercial license](LICENSE).

## Team

Built by a team of five at the Long Life Hack: Sanya Khan, Francesco Clementoni ([ArturoDente](https://github.com/ArturoDente)), Flavio ([FlavioB9](https://github.com/FlavioB9)), Fabio and me. I designed the interface together with Sanya.
