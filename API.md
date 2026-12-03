# Contratto app ↔ n8n

L'app parla **solo con n8n**. Nessuna chiamata diretta a Supabase o WordPress.
Indirizzo base: `https://clementoni.app.n8n.cloud/webhook` (già nel codice, si può cambiare con `VITE_N8N_BASE_URL`)
(senza indirizzo l'app funziona in modalità demo con dati inventati).
I percorsi si cambiano in un solo punto: `src/lib/api.js` → `ENDPOINTS`.

| Metodo | Percorso | Input | Output |
| --- | --- | --- | --- |
| POST | `/login` | `{ "email": "…", "password": "…" }` | `{ "authenticated": true, "user": { "id": 1, "name": "Maria", "surname": "Rossi", "city_id": 1, "role": "ospite" } }` oppure 401 `{ "authenticated": false, "error": "…" }` |
| GET | `/cities` | – | `[{ "id": 1, "name": "Roma" }]` |
| GET | `/home?user_id=1` | – | vedi sotto |
| POST | `/checkin` | `{ "user_id": 1 }` | `{ "ok": true, "at": "ISO" }` |
| POST | `/request` | `{ "user_id": 1, "type": "help" \| "sos" \| "scam", "notes": "testo" }` | `{ "ok": true, "id": 7 }` |
| GET | `/requests?angioletto_id=3&done=false` | – | `[{ "id": 7, "user": "Maria Rossi", "type": "help", "notes": "…", "date": "ISO" }]` |
| POST | `/request/done` | `{ "id": 7 }` | `{ "ok": true }` |

Risposta di `GET /home`:

```json
{
  "user": { "id": 1, "name": "Maria", "surname": "Rossi", "city": "Roma",
            "quartiere": "q-sanlorenzo", "address": "Via dei Glicini 8", "block": "Isolato 4",
            "last_checkin": "ISO o null", "paused": false,
            "angioletto": { "id": 3, "name": "Giulia" },
            "family": [{ "name": "Anna", "relation": "daughter" }] },
  "almanac": { "title": "…", "excerpt": "…", "link": "https://linkedelders.wordpress.com/…" },
  "news": [{ "id": 12, "title": "…", "excerpt": "…", "link": "…",
             "tags": ["notizie", "urgente", "attivita", "gruppi", "parrocchia", "benessere", "anti-truffe", "al-chiuso", "all-aperto"],
             "when": "facoltativo", "where": "facoltativo" }],
  "social_groups": [{ "id": 1, "title": "…", "description": "…", "link": "…" }],
  "open_requests": []
}
```

Note per n8n:
- Rispondere con header `Access-Control-Allow-Origin: *` (opzione CORS del nodo Webhook), altrimenti il browser blocca la risposta.
- `news` con tag `urgente` o `anti-truffe` diventa il banner rosso; `notizie`/`benessere` la lista "Dal quartiere"; `attivita`/`gruppi`/`parrocchia` la pagina Attività.
- `link` viene aperto dentro l'app (pagina WordPress originale).
- Tempo massimo di risposta atteso: 8 secondi, poi l'app usa i dati demo.

Login:
- n8n confronta nome utente e password e risponde solo sì/no: la password non torna mai indietro.
- `ospite` apre l'app dell'ospite; `angioletto` e `coordinatore` aprono la dashboard (l'angioletto vede le sue richieste aperte).
- Dopo il login l'app usa `user_id` in `/home`, `/checkin`, `/request` (e come `angioletto_id` in `/requests` se è un angioletto).
- Solo credenziali finte per l'hackathon. In produzione: Supabase Auth con password cifrate.

`user` viene salvato in localStorage con la chiave `user`. Se manca `role`, l'app apre la vista ospite.
