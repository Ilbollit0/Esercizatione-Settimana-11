// main.ts — punto di ingresso: importa i moduli e avvia l'app.
// Nell'HTML c'è un solo <script type="module" src="assets/js/main.js"> (il file compilato da tsc).
import { Libro, aggiungiLibro, crea, getEl, initLibreria, renderLibri } from "./libreria.js";
import { renderAuthBox, mostraProfilo } from "./auth.js";


// === Tipi della risposta di Open Library ===

// author_name e first_publish_year non ci sono sempre: proprietà opzionali (?)
interface OpenLibraryDoc {
  title: string;
  author_name?: string[];
  first_publish_year?: number;
}

interface OpenLibraryRisposta {
  docs: OpenLibraryDoc[];
}


// === Ricerca su Open Library (D3, convertita in async/await nel D4) ===

const API_URL = "https://openlibrary.org/search.json";

// Helper per i 3 stati: caricamento, errore, risultati
function mostraSpinner(): void {
  getEl("spinner").hidden = false;
  getEl("errore").hidden = true;
}

function nascondiSpinner(): void {
  getEl("spinner").hidden = true;
}

function mostraErrore(msg: string): void {
  const errore = getEl("errore");
  errore.textContent = msg;
  errore.hidden = false;
}

let controller: AbortController | undefined; // AbortController della ricerca in corso

// Helper GENERIC: fetch + controllo di ok + JSON.
// Il tipo T si fissa all'uso: getJSON<OpenLibraryRisposta>(url) restituisce quel tipo.
async function getJSON<T>(url: string | URL, opzioni?: RequestInit): Promise<T> {
  const r = await fetch(url, opzioni);
  // 404/500 NON rifiutano la Promise: controllo manuale
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

async function cerca(query: string): Promise<void> {
  controller?.abort(); // annulla la ricerca precedente, se ancora in corso
  controller = new AbortController();
  const { signal } = controller;
  mostraSpinner();

  // URL + searchParams: spazi, & e accenti vengono codificati
  const url = new URL(API_URL);
  url.searchParams.set("q", query);
  url.searchParams.set("limit", "10"); // searchParams accetta solo stringhe

  try {
    const dati = await getJSON<OpenLibraryRisposta>(url, { signal });
    renderRisultati(dati.docs);
  } catch (err) {
    // err è unknown: lo restringiamo a Error prima di leggerne name e message
    if (err instanceof Error && err.name === "AbortError") return; // annullata da una ricerca più nuova: ignora
    mostraErrore(`Errore nella ricerca: ${err instanceof Error ? err.message : "errore sconosciuto"}`);
  } finally {
    // se è stata annullata, lo spinner serve alla ricerca nuova: non nasconderlo
    if (!signal.aborted) nascondiSpinner();
  }
}

function renderRisultati(docs: OpenLibraryDoc[]): void {
  const lista = getEl<HTMLUListElement>("risultati");

  if (docs.length === 0) {
    lista.replaceChildren(crea("li", "", "Nessun risultato."));
    return;
  }

  // Dati da un'API esterna: textContent e dataset, niente innerHTML (rischio XSS)
  const righe = docs.map((d) => {
    const autore = d.author_name?.[0] ?? "Autore sconosciuto";
    const anno = String(d.first_publish_year ?? "?"); // dataset accetta solo stringhe

    const li = crea("li");
    const info = crea("div", "info");
    info.append(
      crea("span", "titolo", d.title),
      crea("div", "meta", `${autore} - ${anno}`),
    );

    const bottone = crea("button", "", "Aggiungi");
    bottone.type = "button";
    bottone.dataset.titolo = d.title;
    bottone.dataset.autore = autore;
    bottone.dataset.anno = anno;

    li.append(info, bottone);
    return li;
  });

  lista.replaceChildren(...righe);
}


// === Eventi della ricerca (dal D3) ===

let timeoutId: number | undefined; // per il debounce: setTimeout nel browser restituisce un number

// Debounce: ogni tasto cancella il timer e ne parte uno nuovo;
// cerca() parte solo dopo 400ms senza digitazioni.
const inputCerca = getEl<HTMLInputElement>("cerca");
inputCerca.addEventListener("input", () => {
  const query = inputCerca.value.trim();
  clearTimeout(timeoutId); // prima del controllo: cancella anche un timer partito con una query più lunga
  if (query.length < 3) {
    controller?.abort(); // annulla anche una fetch già partita, così non ripopola la lista
    getEl("risultati").replaceChildren();
    return;
  }
  timeoutId = setTimeout(() => cerca(query), 400);
});

// Event delegation: un solo listener per tutti i bottoni "Aggiungi"
getEl("risultati").addEventListener("click", (e) => {
  if (!(e.target instanceof Element)) return;
  const bottone = e.target.closest<HTMLButtonElement>("button[data-titolo]");
  if (!bottone) return;

  // i valori di dataset sono string | undefined: default vuoto
  const { titolo = "", autore = "", anno = "" } = bottone.dataset;
  aggiungiLibro(new Libro(titolo, autore, Number(anno) || 0)); // "?" → NaN → 0

  bottone.textContent = "✓ Aggiunto";
  bottone.disabled = true;
});


// === Avvio ===
// In un modulo si può usare await al livello più alto (top-level await).

initLibreria();
renderLibri();
console.log(Libro.daStringa("1984|Orwell|1949")); // verifica EXTRA D1
renderAuthBox();
await mostraProfilo(); // se l'utente è già loggato, mostra subito il profilo
