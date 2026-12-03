<p align="center">
  <img src="public/logo-512.png" width="96" alt="LinkedElders logo">
</p>

<h1 align="center">LinkedElders</h1>

<p align="center">
  <strong>Casa Riposo Diffusa: a care home spread across the neighbourhood.</strong><br>
  A web app for older people who live alone and the neighbours who look out for them.
</p>

<p align="center">
  <a href="https://arturodente.github.io/casa_riposo_diffusa/">Live demo</a> ·
  <a href="slides/LinkedElders.pdf">Slides (PDF)</a> ·
  <a href="slides/LinkedElders.pptx">Slides (PowerPoint)</a> ·
  <a href="README.it.md">Italiano</a>
</p>

![LinkedElders](docs/cover.jpg)

<!-- Video: in the GitHub editor, drag LinkedElders-presentation.mp4 onto the empty line below. -->


Built in one day at **Codemotion Beautiful Hack 2026** in Rome (Long Life Hack, Challenge 1).

## The problem

Italy is ageing, and many older people live alone.

- **24.7%** of people in Italy are 65 or older, and **34.5%** will be by 2050.
- **4.6 million** people over 65 live alone.

When someone who lives alone falls or falls ill, hours can pass before anyone notices. Families often live far away, and the neighbours who could help are not connected to them.

<sub>Source: ISTAT (Italian National Institute of Statistics), population and household projections, base 1 January 2025 (published August 2026).</sub>

## The idea

The neighbourhood becomes the care home. Each older person who lives alone is linked to four people:

| Role | Who | What they get |
|---|---|---|
| Older person | Maria, lives alone | A simple app she opens every morning |
| Guardian angel | Giulia, a neighbour next door | Check-in status, help requests, SOS alerts |
| Family | Anna, her daughter | Peace of mind that Maria is fine today |
| Coordinator | Marco, neighbourhood coordinator | A dashboard of everyone in the area |

## Features

![App screens: daily check-in, help request, SOS, high-contrast settings](docs/screens.png)

**Daily check-in.** Opening the app is the check-in, so there is no button to remember. If Maria has not opened it by 1 pm, the network steps in, in order:

1. An automatic call to her landline
2. A message to her family
3. An alert to her guardian angel
4. The coordinator goes in person

No health data is collected, only the neighbourhood network.

**Everyday help.** A light bulb to change or a strange phone call: one tap sends a help request or a scam report, and the right neighbour hears about it straight away.

**SOS.** An SOS button is on every screen. The message goes straight to her guardian angel and to the coordinator's dashboard, with a one-tap call to 112.

**Accessibility.** Built to be readable at arm's length:

- Three text sizes and the Atkinson Hyperlegible typeface
- A high-contrast mode
- A voice, female or male, that reads every page aloud
- Italian and English

**Coordinator dashboard.** Who has checked in, who has not answered, open requests and scam reports, in one view.

![Coordinator dashboard showing an SOS alert](docs/dashboard.png)

## Architecture

```mermaid
flowchart LR
    A["React app<br>older person + coordinator"] -- "JSON over webhooks" --> B["n8n<br>automation"]
    B --> C[("Supabase<br>PostgreSQL")]
    A -- "REST API" --> D["WordPress<br>almanac and news"]
```

| Layer | Technology | Responsibility |
|---|---|---|
| Front end | React + Vite | The app for older people and the coordinator dashboard, in one codebase, hosted on GitHub Pages |
| Automation | n8n webhooks | Login, check-in, help and SOS requests, guardian angels |
| Database | Supabase (PostgreSQL) | People, check-ins and requests |
| Content | WordPress | The daily almanac and neighbourhood news, through the WordPress REST API |

The app never talks to the database directly: every read and write goes through n8n, which keeps the database credentials on the server side. The endpoints are documented in [API.md](API.md) and the workflows in [N8N.md](N8N.md).

## Getting started

Requirements: Node.js 20.19 or later (Vite 8 needs it).

```bash
git clone https://github.com/Owes-UX/LinkedElders.git
cd LinkedElders
npm install
npm run dev
```

Signing in needs the team's n8n webhooks. To run your own back end, import the workflows from [`n8n-workflows/`](n8n-workflows) into n8n and connect them to a Supabase project.

## Project structure

```
src/
  elder/          the older person's app (Today, Help, Activities, Settings, SOS)
  coordinator/    the coordinator dashboard
  lib/            API client, translations and read-aloud
n8n-workflows/    exported n8n workflows
slides/           the presentation, as PDF and PowerPoint
docs/             images used in this README
API.md            webhook endpoints
N8N.md            how the workflows are built
```

## Team

Built by a team of five at the Long Life Hack: Sanya Khan ([SanyaaKhan](https://github.com/SanyaaKhan)), Francesco Clementoni ([ArturoDente](https://github.com/ArturoDente)), Flavio ([FlavioB9](https://github.com/FlavioB9)), Fabio and Owes Mehboob ([Owes-UX](https://github.com/Owes-UX)).

## Source and license

This repository is a copy of the team repository [ArturoDente/casa_riposo_diffusa](https://github.com/ArturoDente/casa_riposo_diffusa), without the hidden demo login used during the pitch. It is shared under the [PolyForm Noncommercial License 1.0.0](LICENSE).
