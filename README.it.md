# 👵👴 LinkedElders

**LinkedElders** è una web app pensata per contrastare l'isolamento sociale degli anziani e rafforzare la rete di mutuo aiuto di quartiere, mettendo in collegamento diretto gli utenti senior con i **"Vicini Sentinella" (Angioletti)**, i gruppi locali e le iniziative della propria città.

---

## 🏗️ Architettura del Sistema

Il progetto utilizza un'architettura **stateless** e modulare basata su micro-servizi orchestrati tramite webhook:

* **Frontend:** Single Page Application (SPA) sviluppata in **React**, con interfaccia ad alta accessibilità (pulsanti grandi, contrasto elevato, flussi semplificati), gestione della sessione lato client tramite `localStorage` e collegamento diretto alle REST API pubbliche di WordPress per i contenuti editoriali.
* **Backend & Orchestrazione:** **n8n Cloud** (`https://clementoni.app.n8n.cloud`), strutturato in workflow indipendenti esposti tramite Webhook REST che interagiscono con Supabase.
* **Database:** **Supabase** (PostgreSQL) per la persistenza dei dati anagrafici, delle relazioni di vicinato, dei check-in giornalieri e delle richieste di aiuto.
* **CMS / Contenuti Editoriali:** **WordPress** (REST API pubbliche), interrogato direttamente dalla web app React per l'erogazione dinamica di almanacco, notizie locali e iniziative di gruppo.

```text
┌─────────────────┐      HTTPS / JSON      ┌─────────────────┐      SQL / REST      ┌─────────────────┐
│   React App     │ ◄────────────────────► │   n8n Cloud     │ ◄──────────────────► │    Supabase     │
│ (localStorage)  │                        │   (Webhooks)    │                      │  (PostgreSQL)   │
└────────┬────────┘                        └─────────────────┘                      └─────────────────┘
         │
         │ WP REST API
         ▼
┌─────────────────┐
│    WordPress    │
│   (Contenuti)   │
└─────────────────┘
```

---

## 🗄️ Struttura del Database (Supabase)

Il database relazionale su Supabase si articola sulle seguenti tabelle principali:

* **`cities`**: elenco dei comuni supportati (`id`, `name`, ...).
* **`persons`**: anagrafica degli utenti e dei volontari (`id`, `name`, `surname`, `email`, `password`, `contact`, `city_id`).
* **`person_angioletti`**: tabella ponte (relazione $N:N$) che associa ogni utente senior (`person_id`) ai propri Vicini Sentinella di riferimento (`angioletto_id`).
* **`checkins`**: registro giornaliero del benessere (`id`, `person_id`, `day` in formato `YYYY-MM-DD`, con gestione idempotente sui duplicati giornalieri).
* **`requests`**: log delle richieste di supporto generate tramite il Pulsantone Rosso (`id`, `person_id`, `notes`, `status`, `created_at`).

---

## 🔌 Documentazione API (Webhook n8n)

Tutti gli endpoint sono attivi in produzione all'indirizzo base `https://clementoni.app.n8n.cloud/webhook`.

| Stato | Funzionalità | Metodo | Endpoint | Parametri / Body JSON | Risposta Attesa (JSON) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 🟢 Attivo | **Lista Città** | `GET` | `/cities` | *Nessuno* | `[{ "id": 1, "name": "Roma", ... }]` |
| 🟢 Attivo | **Autenticazione** | `POST` | `/login` | `{ "email": "...", "password": "..." }` | `{ "authenticated": true, "user": { "id": 1, "name": "...", "city_id": 1 } }` (oppure `401`) |
| 🟢 Attivo | **Check-in Giornaliero** ("Oggi sto bene") | `POST` | `/checkin` | `{ "user_id": 1 }` | `{ "status": "ok", "day": "2026-12-02", "message": "Check-in registrato" }` |
| 🟢 Attivo | **Vicini Sentinella** | `GET` | `/sentinelle` | Query: `?user_id=1` | `[{ "id": 2, "name": "Luigi", "surname": "Verdi", "contact": "..." }]` |
| 🟢 Attivo | **Pulsantone Rosso** (Richiesta Aiuto) | `POST` | `/request` | `{ "user_id": 1, "notes": "Testo richiesta" }` | `{ "status": "ok", "request_id": 10, "message": "Richiesta inviata..." }` |

> **Nota:** I contenuti editoriali (Almanacco, notizie locali e attività) non passano da n8n, ma vengono recuperati direttamente dalla web app tramite le **WordPress REST API** pubbliche.

---

## 🚀 Setup & Installazione

### 1. Frontend (React)
```bash
# Clona il repository
git clone https://github.com/<tuo-username>/linkedelders.git
cd linkedelders

# Installa le dipendenze e avvia l'ambiente di sviluppo
npm install
npm run dev
```

### 2. Backend (n8n)
Nella cartella `/n8n-workflows` del repository sono presenti i file `.json` esportati dei singoli flussi:
1. Accedere alla propria istanza **n8n**.
2. Creare un nuovo workflow e selezionare **Import from File** caricando ciascun file `.json`.
3. Configurare le credenziali **Supabase** (Host URL e Service Role / Anon Key) nei rispettivi nodi.
4. Attivare lo switch **Active / Publish** su ogni workflow importato.

---

## 🔐 Note di Sicurezza & Sviluppi Futuri

* **Autenticazione:** Per la versione prototipale dell'hackathon l'accesso è gestito tramite endpoint dedicato n8n con persistenza dell'oggetto utente nel `localStorage` del browser. In ambiente di produzione è prevista la migrazione a **Supabase Auth** con token **JWT** e policy **Row Level Security (RLS)** attive sulle tabelle.
* **Notifiche Multicanale:** Estensione del workflow `/request` con invio automatico di alert via WhatsApp/Telegram e chiamata vocale automatizzata ai Vicini Sentinella in caso di mancato check-in giornaliero entro una fascia oraria configurabile.

---

## Licenza

Copyright (c) 2026 "Deep fried learning".

- **Codice sorgente**: rilasciato sotto licenza **PolyForm Noncommercial License 1.0.0** (vedi file [`LICENSE`](LICENSE)), che consente l'uso, la modifica e la distribuzione gratuita esclusivamente per scopi non commerciali.
- **Documentazione, slide, grafiche e concept "Casa di Riposo Diffusa"**: rilasciati sotto licenza **Creative Commons Attribuzione - Non commerciale - Condividi allo stesso modo 4.0 Internazionale ([CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.it))**.
