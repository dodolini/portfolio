# Portfolio: Dominik Neumann

Strona w Astro 7 z jedną sceną three.js. Cała treść jest w gotowym HTML, a 3D doczytuje się po niej.

## Start
```
npm install
cp .env.example .env     # wpisz domenę i e-mail
npm run dev              # http://localhost:4321
npm run build            # wypisuje też, co zostało do uzupełnienia
npm run preview
```
Wymaga Node 22.23.4 lub nowszego.

## Gdzie co jest
| Co | Plik |
|---|---|
| Teksty, ceny, projekty, opinie | `src/content/pl.json`, `src/content/en.json` |
| Domena, e-mail, GitHub, LinkedIn | `.env` |
| Tytuły i dane dla wyszukiwarek | `src/layouts/Base.astro` |
| Układ strony i style | `src/components/Home.astro`, `src/styles/global.css` |
| Formularz | `src/components/Contact.astro`, wysyłka: `functions/api/contact.js` |
| Scena 3D | `src/scene/` |

- **Projekt:** nazwa, opis i `url` są w plikach JSON. Zrzuty ekranu zrobisz poleceniem `npm run shots` albo wrzucisz ręcznie do `public/img/` pod nazwą z pola `image` (najlepiej 1600×1000). Dopóki pliku nie ma, ekran w mieście pokazuje ilustrację.
- **Opinia:** dodaj `{ "text": "...", "author": "Imię, firma" }` do `reviews.items`. Dopóki lista jest pusta, sekcja się nie pokazuje.
- **Tekst w `[nawiasie]`** to miejsce do uzupełnienia. Pytanie z nawiasem w odpowiedzi jest ukryte.

## Publikacja na Netlify
Ustawienia budowania są w `netlify.toml`, adres strony Netlify podaje samo. W panelu dodaj tylko zmienne:

| Zmienna | Wartość |
|---|---|
| `RESEND_API_KEY` | klucz z resend.com, oznaczony jako tajny |
| `CONTACT_TO` | adres, na który mają przychodzić zapytania |
| `CONTACT_FROM` | dopiero po dodaniu domeny w Resend, np. `Portfolio <kontakt@twoja-domena.pl>` |
| `PUBLIC_CONTACT_EMAIL` | opcjonalnie: adres widoczny na stronie |

- Bez własnej domeny Resend wysyła tylko na adres, na który założysz tam konto, więc `CONTACT_TO` musi być tym samym adresem.
- Po zmianie zmiennych uruchom wdrożenie jeszcze raz.
- Darmowy plan starcza na około 20 publikacji w miesiącu. Wprowadzaj zmiany paczkami, a nie po jednym `git push` na poprawkę.
- Klucza nigdy nie wpisuj do kodu. W `npm run dev` wysyłka nie działa.

Repozytorium zadziała też na Cloudflare Pages (`npm run build`, katalog `dist`). Trzeba tam ręcznie dodać `NODE_VERSION` i `SITE_URL`.

## Scena 3D
- `quality.js` wybiera jakość według urządzenia, a potem obniża rozdzielczość i odświeżanie cieni, jeśli klatek jest za mało.
- `kit.js` (`bake`) scala bryły w jedną siatkę, a nadruki w jeden atlas. Element, który ma się ruszać osobno, trzeba oznaczyć `dyn()`.
- Dopisz `#debug` do adresu, żeby mieć `window.__scene` w konsoli: `__scene.gl.info`, `__scene.governor.level`.
- Bez WebGL, bez JavaScriptu albo przy oszczędzaniu danych zostaje zwykła strona z obrazami z `public/img/`. Po zmianie wyglądu sceny zrób je od nowa.
