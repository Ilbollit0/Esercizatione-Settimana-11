// auth.ts — login, logout e profilo con DummyJSON.
import { crea, getEl } from "./libreria.js"; // in TS l'import punta comunque al file .js compilato


// === Tipi delle risposte di DummyJSON ===

// INTERFACCIA: solo i campi che usiamo davvero
interface Utente {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
}

// extends: la risposta del login ha tutti i campi dell'utente più il token
interface LoginRisposta extends Utente {
  accessToken: string;
  refreshToken: string;
}


// === Autenticazione con DummyJSON (D4) ===

const AUTH_TOKEN_KEY = "auth.token";
const AUTH_USER_KEY = "auth.user";
const DUMMY_URL = "https://dummyjson.com/auth";

export function getToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

function getUtente(): Utente | null {
  return JSON.parse(localStorage.getItem(AUTH_USER_KEY) ?? "null");
}

async function login(username: string, password: string): Promise<LoginRisposta> {
  const r = await fetch(`${DUMMY_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }), // shorthand: { username: username, ... }
  });
  if (!r.ok) throw new Error("Credenziali non valide");

  // r.json() è any: con l'interfaccia indichiamo come sono fatti i dati
  const dati: LoginRisposta = await r.json();
  localStorage.setItem(AUTH_TOKEN_KEY, dati.accessToken);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(dati));
  return dati;
}

function logout(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
  renderAuthBox();
  getEl("profilo-section").hidden = true;
}

async function caricaProfilo(): Promise<Utente | null> {
  const token = getToken();
  if (!token) return null;

  const r = await fetch(`${DUMMY_URL}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (r.status === 401) {
    logout(); // token scaduto o non valido
    throw new Error("Sessione scaduta, accedi di nuovo");
  }
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const profilo: Utente = await r.json();
  return profilo;
}

export function renderAuthBox(): void {
  const box = getEl("auth-box");
  const utente = getUtente();

  if (utente) {
    const esci = crea("button", "btn-logout", "Esci");
    esci.type = "button";
    esci.addEventListener("click", logout);
    box.replaceChildren(crea("span", "saluto", `Ciao ${utente.firstName}`), esci);
    return;
  }

  // Contenuto statico (nessun dato esterno): qui innerHTML va bene
  box.innerHTML = `
    <form id="form-login">
      <input type="text" name="username" aria-label="Username" value="emilys" required>
      <input type="password" name="password" aria-label="Password" value="emilyspass" required>
      <button type="submit" class="btn-login">Accedi</button>
    </form>
  `;
  getEl<HTMLFormElement>("form-login").addEventListener("submit", gestisciLogin);
}

async function gestisciLogin(e: SubmitEvent): Promise<void> {
  e.preventDefault();
  // FormData legge tutti i campi con un name (W3-D3); get() dà string | File | null
  const dati = new FormData(getEl<HTMLFormElement>("form-login"));
  const username = String(dati.get("username") ?? "");
  const password = String(dati.get("password") ?? "");

  try {
    await login(username, password);
    renderAuthBox();
    await mostraProfilo();
  } catch (err) {
    // nel catch err è unknown: prima di leggere message va ristretto a Error
    alert(err instanceof Error ? err.message : "Errore sconosciuto");
  }
}

export async function mostraProfilo(): Promise<void> {
  if (!getToken()) return;
  try {
    const profilo = await caricaProfilo();
    if (!profilo) return;

    // Dati da un'API esterna: createElement + textContent, niente innerHTML
    const img = crea("img");
    img.src = profilo.image;
    img.alt = profilo.firstName;

    const info = crea("div", "info");
    const nome = crea("p");
    nome.append(crea("strong", "", `${profilo.firstName} ${profilo.lastName}`));
    info.append(nome, crea("p", "", `@${profilo.username} — ${profilo.email}`));

    getEl("profilo").replaceChildren(img, info);
    getEl("profilo-section").hidden = false;
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
  }
}
