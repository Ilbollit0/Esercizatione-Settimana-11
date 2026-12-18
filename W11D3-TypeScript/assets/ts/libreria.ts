// libreria.ts — classi, persistenza e render della libreria personale.
// Ogni modulo ha il suo scope: solo ciò che è "export" è visibile agli altri file.


// === Tipi ===

// INTERFACCIA: la forma di un libro salvato in localStorage (oggetto puro, senza metodi).
// dimensioneMb è opzionale (?): ce l'hanno solo i libri digitali.
interface LibroDati {
  id: string;
  titolo: string;
  autore: string;
  anno: number;
  letto: boolean;
  dimensioneMb?: number;
}

// CUSTOM TYPE letterale: le uniche azioni possibili sui bottoni della lista
type Azione = "leggi" | "rimuovi";


// === Classi (dal D1) ===

export class Libro {
  // In TS le proprietà della classe si dichiarano con il loro tipo
  id: string;
  titolo: string;
  autore: string;
  anno: number;
  letto = false; // tipo boolean inferito dal valore di default

  constructor(titolo: string, autore: string, anno: number) {
    // id univoco anche dopo un reload.
    // crypto.randomUUID() richiede HTTPS o localhost: apri la pagina con Live Server.
    this.id = crypto.randomUUID();
    this.titolo = titolo;
    this.autore = autore;
    this.anno = anno;
  }

  segnaComeLetto(): void {
    this.letto = true;
  }

  formato(): string {
    return "cartaceo";
  }

  // Factory: crea un Libro da una stringa "titolo|autore|anno" (EXTRA D1, passo 17).
  // Con noUncheckedIndexedAccess ogni elemento dello split può essere undefined:
  // i valori di default del destructuring lo evitano.
  static daStringa(s: string): Libro {
    const [titolo = "", autore = "", anno = "0"] = s.split("|");
    return new Libro(titolo, autore, Number(anno));
  }

  // Ricrea un'istanza vera da un oggetto puro letto con JSON.parse.
  // `this` è la classe su cui lo chiami (Libro o LibroDigitale);
  // Object.assign copia sopra id, letto e (se c'è) dimensioneMb.
  static fromJSON(d: LibroDati): Libro {
    return Object.assign(new this(d.titolo, d.autore, d.anno), d);
  }
}

export class LibroDigitale extends Libro {
  dimensioneMb: number;

  constructor(titolo: string, autore: string, anno: number, dimensioneMb: number) {
    super(titolo, autore, anno); // prima di usare this
    this.dimensioneMb = dimensioneMb;
  }

  // Override: stesso nome del metodo del parent, vince questo
  formato(): string {
    return `digitale (${this.dimensioneMb} MB)`;
  }
}


// === Helper DOM ===

// GENERIC: getEl<HTMLInputElement>("titolo") restituisce già un HTMLInputElement.
// Se l'elemento manca lancia un errore chiaro invece di restituire null.
export function getEl<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.querySelector<T>(`#${id}`);
  if (!el) throw new Error(`Elemento #${id} non trovato`);
  return el;
}

// Crea un elemento con una classe e un testo (textContent: niente HTML interpretato).
// GENERIC sul tag: crea("button") restituisce un HTMLButtonElement, crea("li") un HTMLLIElement.
// classe e testo sono parametri opzionali (?).
export function crea<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  classe?: string,
  testo?: string,
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (testo !== undefined) el.textContent = testo;
  return el;
}

function creaBottone(azione: Azione, testo: string): HTMLButtonElement {
  const b = crea("button", "", testo);
  b.type = "button";
  b.dataset.azione = azione;
  return b;
}


// === Persistenza (dal D2) ===

const STORAGE_KEY = "libri";

// localStorage salva solo stringhe: l'array diventa JSON.
// setItem sovrascrive ogni volta l'intera chiave.
function salvaLibri(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(libri));
}

// getItem restituisce null se la chiave non esiste: ?? "[]" fa partire da un array vuoto.
// JSON.parse restituisce any: con l'interfaccia diciamo a TS com'è fatto il dato.
// Gli oggetti puri non hanno metodi: li ri-istanziamo con fromJSON.
function caricaLibri(): Libro[] {
  const dati: LibroDati[] = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  return dati.map((d) => (d.dimensioneMb !== undefined ? LibroDigitale.fromJSON(d) : Libro.fromJSON(d)));
}


// === Stato (privato del modulo: si modifica solo con le funzioni esportate) ===

let libri: Libro[] = caricaLibri(); // let: "Rimuovi" e "Svuota tutto" riassegnano l'array

export function aggiungiLibro(libro: Libro): void {
  libri.push(libro);
  salvaLibri();
  renderLibri();
}


// === Render ===

export function renderLibri(): void {
  const righe = libri.map((l) => {
    const li = crea("li", l.letto ? "letto" : "");
    li.dataset.id = l.id; // serve all'event delegation per ritrovare il libro

    const info = crea("div", "info");
    info.append(
      crea("span", "titolo", l.titolo),
      crea("span", "badge-formato", l.formato()),
      crea("div", "meta", `${l.autore} — ${l.anno}`),
    );

    const azioni = crea("div", "azioni");
    azioni.append(
      l.letto ? crea("span", "", "✓ letto") : creaBottone("leggi", "Segna come letto"),
      creaBottone("rimuovi", "Rimuovi"),
    );

    li.append(info, azioni);
    return li;
  });

  const lista = getEl<HTMLUListElement>("lista-libri");
  if (righe.length === 0) {
    lista.replaceChildren(crea("li", "vuota", "Nessun libro in catalogo."));
  } else {
    lista.replaceChildren(...righe);
  }
  getEl("contatore").textContent = String(libri.length); // textContent vuole una stringa
}


// === Eventi della libreria ===

// Mostra/nasconde il campo "dimensione" in base al formato selezionato
// Se il campo è visibile diventa anche obbligatorio (required), altrimenti no.
function aggiornaCampoDimensione(formato: string): void {
  const digitale = formato === "digitale";
  getEl("campo-dimensione").hidden = !digitale;
  getEl<HTMLInputElement>("dimensione").required = digitale;
}

export function initLibreria(): void {
  const selectFormato = getEl<HTMLSelectElement>("formato");
  selectFormato.addEventListener("change", () => {
    aggiornaCampoDimensione(selectFormato.value);
  });

  // Submit del form: legge tutti i campi con FormData e crea l'istanza giusta
  const form = getEl<HTMLFormElement>("aggiungi-libro");
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // FormData.get restituisce string | File | null: lo riportiamo sempre a stringa
    const dati = new FormData(form);
    const campo = (nome: string): string => String(dati.get(nome) ?? "");

    const titolo = campo("titolo").trim(); // "required" accetta anche solo spazi: li togliamo
    const autore = campo("autore").trim();
    const anno = Number(campo("anno"));

    if (!titolo || !autore) {
      alert("Titolo e autore non possono essere vuoti.");
      return;
    }

    const nuovo =
      campo("formato") === "digitale"
        ? new LibroDigitale(titolo, autore, anno, Number(campo("dimensione")) || 0)
        : new Libro(titolo, autore, anno);

    aggiungiLibro(nuovo);
    form.reset(); // reset() non lancia "change": riallineiamo il campo a mano
    aggiornaCampoDimensione("cartaceo");
    getEl<HTMLInputElement>("titolo").focus(); // pronto per il libro successivo
  });

  // Event delegation: un solo listener per tutti i bottoni della lista.
  // e.target è un EventTarget generico: con instanceof lo restringiamo a Element.
  getEl("lista-libri").addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    const bottone = e.target.closest<HTMLButtonElement>("[data-azione]");
    if (!bottone) return;

    const id = bottone.closest("li")?.dataset.id; // stringa (UUID) oppure undefined
    if (!id) return;

    if (bottone.dataset.azione === "leggi") {
      libri.find((l) => l.id === id)?.segnaComeLetto();
    } else if (bottone.dataset.azione === "rimuovi") {
      libri = libri.filter((l) => l.id !== id);
    }

    salvaLibri();
    renderLibri();
  });

  // Svuota tutto: azzera l'array e cancella solo la nostra chiave
  // (removeItem, non clear: clear toglierebbe anche altre chiavi del dominio)
  getEl("svuota-tutto").addEventListener("click", () => {
    libri = [];
    localStorage.removeItem(STORAGE_KEY);
    renderLibri();
  });

  // Un'altra tab ha modificato localStorage: ricarichiamo la lista (evento storage).
  // e è già tipizzato come StorageEvent. e.key === null quando l'altra tab ha fatto clear().
  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY && e.key !== null) return;
    libri = caricaLibri();
    renderLibri();
  });
}
