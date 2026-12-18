# W11-D3 · Facciamo pratica con TypeScript

La mini-libreria dell'esercizio progressivo della Week 7 (HTML, CSS e JavaScript a moduli), convertita in TypeScript.

## Setup

```bash
npm i -D typescript   # TypeScript per progetto, non globale
npx tsc --init        # crea tsconfig.json
npx tsc --version     # 7.0.2
```

Nel `tsconfig.json` generato ho cambiato solo:

- `rootDir: ./assets/ts` e `outDir: ./assets/js`: i sorgenti stanno in `ts`, i file compilati in `js`
- `sourceMap`, `declaration` e `declarationMap` a `false`, così in `assets/js` finiscono solo i `.js`

In `package.json` c'è `"type": "module"`, così `tsc` (con `module: nodenext`) genera `import`/`export` come vuole il browser.

## Avvio

```bash
npm install
npm run watch   # = npx tsc -w, ricompila a ogni salvataggio
```

Poi apri `index.html` con **Live Server**. L'HTML carica `assets/js/main.js`, cioè il file compilato.

Con un `tsconfig.json` nella cartella si usa `npx tsc` senza nome di file: da TypeScript 6.0, `tsc file.ts` con un tsconfig presente va in errore.

## Struttura

```
W11D3-TypeScript/
├── index.html
├── tsconfig.json
├── package.json
└── assets/
    ├── css/style.css
    ├── ts/          # sorgenti TypeScript (si modificano questi)
    │   ├── main.ts
    │   ├── libreria.ts
    │   └── auth.ts
    └── js/          # generati da tsc (non modificarli a mano)
```

## Il refactoring

Dopo la copia e il rinomino da `.js` a `.ts`, TypeScript segnalava **94 errori**. Ora sono 0.

| Errore di partenza | Correzione | Argomento della lezione |
| --- | --- | --- |
| parametri `implicitly has an 'any' type` | parametri e return tipizzati (`titolo: string`, `: void`, `: Promise<Utente>`) | funzioni |
| `getElementById` può essere `null` | helper `getEl<T>(id)`, che lancia un errore chiaro se l'elemento manca | generics |
| `e.target` è un `EventTarget` generico | `e.target instanceof Element` prima di usare `closest()` | type narrowing |
| `err` nel catch è `unknown` | `err instanceof Error ? err.message : ...` | unknown |
| `r.json()` e `JSON.parse` restituiscono `any` | interfacce `Utente`, `LoginRisposta`, `OpenLibraryDoc`, `LibroDati` | interfacce, `extends`, proprietà opzionali `?` |
| `searchParams.set("limit", 10)` e `textContent = numero` | `"10"` e `String(...)` | type safety |
| `dataset` e `split()` danno `string \| undefined` | valori di default nel destructuring | `noUncheckedIndexedAccess` |
| proprietà delle classi non dichiarate | `id: string; titolo: string; ...` in `Libro` e `LibroDigitale` | classi tipizzate |

In più:

- `type Azione = "leggi" | "rimuovi"` è un custom type letterale per i bottoni della lista
- `crea<K>(tag)` è generic sul tag: `crea("button")` restituisce già un `HTMLButtonElement`
- `getJSON<T>(url)` è generic sulla risposta: `getJSON<OpenLibraryRisposta>(url)`
