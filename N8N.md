# Collegare l'app a n8n

L'app invia ogni evento importante a **un solo webhook n8n** (metodo POST, JSON).
In n8n: nodo **Webhook** (POST) → nodo **Switch** sul campo `event` → un ramo per evento.

## Configurazione

1. In n8n crea un nodo Webhook, metodo POST, e copia il "Production URL".
2. Nella cartella del progetto copia `.env.example` in `.env.local` e incolla l'indirizzo:
   `VITE_N8N_WEBHOOK_URL=https://.../webhook/casa-riposo`
3. Riavvia `npm run dev`. Nella dashboard, sotto "Controlli demo", compare "n8n: collegato".

Se n8n gira sul portatile (`npx n8n`), l'indirizzo è tipo `http://localhost:5678/webhook/casa-riposo`.

## Eventi inviati

Ogni messaggio contiene `event`, `at` (data e ora) e, dove serve, `guest`:
`{ id, name, address, family, familyRelation, neighbourOnWatch }`

| event | quando | campi extra |
| --- | --- | --- |
| `checkin` | l'ospite apre l'app (una volta al giorno) | `guest` |
| `missed_checkin` | il coordinatore avvia o avanza la procedura delle 13:00 | `guest`, `step` (0 chiamata, 1 famiglia, 2 sentinella, 3 coordinatore) |
| `sos` | l'ospite preme SOS → "Avvisa famiglia e vicini" | `guest` |
| `help_request` | richiesta in "Una mano" | `guest`, `request` |
| `help_accepted` | un volontario risponde "Vado io" | `guest`, `request`, `volunteer` |
| `scam_report` | l'ospite segnala una truffa | `guest`, `kind` |
| `scam_broadcast` | il coordinatore preme "Avvisa il quartiere" | `kind`, `city` |
| `congrats` | complimenti nella classifica settimanale | `from`, `to` |

## Idee per i rami (senza Telegram)

- `sos` → email immediata alla famiglia e alla coordinatrice (nodo Gmail o Send Email), SMS o chiamata vocale automatica con Twilio.
- `missed_checkin` step 0 → chiamata vocale automatica al telefono fisso (Twilio, "Premi 1 se stai bene").
- `scam_broadcast` → nodo WordPress: crea un post con tag `anti-truffe` e `urgente`. Tutte le app mostrano il banner rosso.
- `help_request` → email al gruppo volontari del quartiere.
- `congrats` → email o SMS gentile al vicino che riceve i complimenti.

Nessun dato sanitario viene inviato: solo nomi, indirizzo e il tipo di evento.
