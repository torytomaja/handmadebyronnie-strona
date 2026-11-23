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

## Dodawanie i usuwanie kategorii, motywów i innych opcji

Listy opcji są w dwóch plikach:

| Plik | Co robi | Kiedy zmieniać |
|---|---|---|
| `admin/config.yml` | jakie checkboxy i opcje widać w panelu | **zawsze** |
| `js/teksty.js` | kolejność w menu i w filtrach na stronie | przy kategoriach zawsze, przy motywach tylko dla kolejności |

W `admin/config.yml` szukaj tych linijek:

```yaml
options: [Naszyjniki, Bransoletki, Kolczyki, Breloczki, Komplety, Inne]           # kategorie
options: [kwiaty, owoce, paproć, zodiak, ...]                                       # motywy
options: [baśniowe, gry, anime, dark academia]                                      # estetyki
options: [złoto, srebro]                                                            # kolor metalu
```

W `js/teksty.js` są odpowiadające im listy: `kategorie: [...]` oraz `kolejnosc: [...]` przy każdym filtrze.

**Zasady pisowni:**
- Nazwy oddziela się przecinkiem i spacją: `[kwiaty, owoce, grzyby]`.
- W `config.yml` piszesz bez cudzysłowów, w `teksty.js` w apostrofach: `'grzyby'`.
- Nazwa musi być **identyczna** w obu plikach, z wielkością liter i polskimi znakami.
- Jeśli nazwa zawiera dwukropek albo przecinek, w `config.yml` weź ją w cudzysłów: `"sztuka: obrazy"`.

### Najprościej: edycja na GitHubie w przeglądarce

1. Wejdź na github.com/torytomaja/handmadebyronnie-strona i otwórz plik, np. `admin/config.yml`.
2. Kliknij ikonę ołówka (Edit this file) w prawym górnym rogu.
3. Dopisz albo usuń nazwę na liście.
4. Kliknij zielony **Commit changes…**, a potem jeszcze raz **Commit changes**.
5. Powtórz to samo w `js/teksty.js`, jeśli trzeba.
6. Po 1–2 minutach strona i panel są zaktualizowane. W panelu odśwież stronę (F5).
7. Na komputerze kliknij w GitHub Desktop **Fetch origin → Pull origin**, żeby mieć aktualną wersję.

### Dodawanie

- **Nowa kategoria** (np. „Pierścionki”): dopisz ją w `config.yml` w `options` przy polu Kategoria i w `teksty.js` w `kategorie`. Pojawi się w menu „Biżuteria – portfolio”, na stronie głównej i w panelu. Opcjonalnie dopisz linijkę w `view_filters` w `config.yml`, żeby w panelu dało się filtrować listę po tej kategorii.
- **Nowy motyw, estetyka albo metal**: wystarczy dopisać go w `config.yml`. Na stronie filtr pojawi się sam, kiedy pierwszy produkt będzie go miał zaznaczonego. Jeśli ma stać w konkretnym miejscu listy, dopisz go też w `teksty.js` w `kolejnosc`.

### Usuwanie

1. **Najpierw zmień produkty.** W panelu otwórz produkty, które mają tę kategorię albo motyw, i zmień je na inne. Pusta kategoria i nieużywany motyw nic nie psują.
2. **Potem usuń nazwę** z listy w `config.yml` i, jeśli tam jest, z `teksty.js`.

Jeśli usuniesz opcję, a jakiś produkt dalej ją ma, strona się nie zepsuje: filtr dalej się pokaże dla tego produktu. W panelu przy edycji takiego produktu ta wartość może jednak wyglądać na błędną.

### Zmiana nazwy

Zmiana nazwy to usunięcie starej i dodanie nowej. Dodaj nową nazwę, przestaw na nią produkty w panelu, a dopiero potem usuń starą.

### Kiedy coś pójdzie nie tak

- Panel się nie ładuje albo pokazuje błąd konfiguracji: najpewniej literówka w `config.yml`, np. brakujący nawias `]` albo przecinek. Na GitHubie wejdź w zakładkę **History** pliku, porównaj z poprzednią wersją i popraw.
- Strona jest pusta: najpewniej błąd w `teksty.js`, np. brakujący apostrof. Postępuj tak samo.

## Podgląd na komputerze

```
node build.js
python3 -m http.server
```
Potem otwórz http://localhost:8000.

## Sklep w przyszłości

Każdy produkt ma już cenę i status. Koszyk (np. Snipcart, Stripe Payment Links albo Przelewy24) można dołożyć jako przycisk „Kup” na karcie produktu, bez przebudowy strony.
