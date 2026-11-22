# handmade by ronnie – strona

Katalog biżuterii z żywicy. Produkty dodaje się w panelu `/admin`. Nie trzeba niczego programować.

## Co jest w środku

| Folder / plik | Co to jest |
|---|---|
| `index.html`, `css/`, `js/` | sama strona |
| `js/teksty.js` | wszystkie napisy strony i kolejność filtrów (przyda się przy tłumaczeniu) |
| `content/produkty/` | produkty, po jednym pliku na produkt; zapisuje je panel |
| `content/projekty/` | projekty szyciowe (na razie ukryte) |
| `content/strony/`, `content/ustawienia.json` | treść zakładek „Zamówienia”, „Materiały”, dane kontaktowe |
| `images/` | zdjęcia i logo |
| `admin/` | panel do dodawania produktów (Sveltia CMS) |
| `build.js` | zbiera treści w jeden plik `data/site-data.js`; Netlify uruchamia go sam |

## Publikacja (jednorazowo, ok. 20 minut)

1. **GitHub:** załóż konto na github.com i utwórz nowe repozytorium, np. `handmadebyronnie`. Wgraj do niego całą zawartość tego folderu („Add file → Upload files”).
2. **Panel:** w pliku `admin/config.yml` podmień `TWOJ-LOGIN-GITHUB/handmadebyronnie` na swój login i nazwę repozytorium.
3. **Netlify:** załóż konto na netlify.com → „Add new project → Import an existing project” → GitHub → wybierz repozytorium. Ustawienia budowania wczytają się same z `netlify.toml`. Strona będzie pod adresem typu `coś.netlify.app`, nazwę możesz zmienić w ustawieniach.
4. **Logowanie do panelu:**
   - Na GitHubie: Settings → Developer settings → OAuth Apps → New OAuth App. Homepage URL to adres strony, Authorization callback URL to `https://api.netlify.com/auth/done`.
   - Skopiuj Client ID i wygeneruj Client Secret.
   - W Netlify: Project configuration → Access & security → OAuth → Install provider → GitHub. Wklej Client ID i Secret.
5. **Konto dla Ronnie:** niech założy konto na GitHubie, a Ty dodaj ją w repozytorium (Settings → Collaborators).
6. **Formularz kontaktowy:** w Netlify → Forms → włącz wykrywanie formularzy. Ustaw powiadomienia e-mail, żeby wiadomości z formularza przychodziły na Twoją skrzynkę.
7. **Domena** (kiedy będzie): Netlify → Domain management → Add a domain.

## Dodawanie produktu

1. Wejdź na `adres-strony/admin` i zaloguj się przez GitHub.
2. Biżuteria → **Nowy produkt**.
3. Wpisz nazwę, wybierz kategorię i dodaj zdjęcia (pierwsze jest główne).
4. Zaznacz checkboxy: motyw, estetyki, kolor metalu.
5. Kliknij **Zapisz**. Po 1–2 minutach produkt jest na stronie.

Tak samo edytujesz teksty zakładek i dane kontaktowe („Strony i ustawienia”). Tam też włączysz zakładkę „Projekty szyciowe”.

## Dodanie nowego motywu albo kategorii

Dopisz nową pozycję w `admin/config.yml`, w liście `options` odpowiedniego pola. Opcjonalnie dodaj ją też w `js/teksty.js`, jeśli ma stać w określonym miejscu na liście. Filtry na stronie tworzą się automatycznie z produktów.

## Podgląd na komputerze

```
node build.js
python3 -m http.server
```
Potem otwórz http://localhost:8000.

## Sklep w przyszłości

Każdy produkt ma już cenę i status. Koszyk (np. Snipcart, Stripe Payment Links albo Przelewy24) można dołożyć jako przycisk „Kup” na karcie produktu, bez przebudowy strony.
