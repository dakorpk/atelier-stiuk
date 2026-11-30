# Atelier Stiuk — pokazowa strona usługowa

Projekt do portfolio. **Atelier Stiuk to firma fikcyjna**: ekipa od remontów, wykończeń wnętrz, poprawek i kompleksowej architektury wnętrz. Na stronie nie ma zmyślonych opinii ani statystyk. Adres i telefon są oznaczone jako fikcyjne, a konfigurator wyceny niczego nie wysyła ani nie zapisuje.

Kierunek wizualny „Nowoczesny maksymalizm”: papier `#f4ecdf`, kobalt `#1f3fb8`, koral `#ff5a3c`, ochra `#e3a21a`, butelkowa zieleń `#0e4a3a`; wzory lastryka, marmuru, pasków i szachownicy; kroje Fraunces i Inter.

## Co jest na stronie

- **Hero „Od rzutu do wnętrza”**: w łuku buduje się pokój jak przy remoncie. Najpierw biały rzut na kobalcie, potem tynk, farba, tapeta, marmurowy cokół, posadzka w perspektywie i detale.
- **Usługi**: cztery karty, każda na innym wzorze.
- **Próbnik materiałów**: wybór koloru ścian, posadzki i akcentu przemalowuje pokój na żywo. Kolory zmienia sam CSS (`:has()`), skrypt dodaje opis i „Zaskocz mnie”.
- **Proces** w pięciu krokach i **zasady** zamiast opinii.
- **Konfigurator wyceny** w trzech krokach, zakończony „kartą projektu” w stylu tabelki rysunkowej, razem z zestawem z próbnika.

## Uruchomienie

Czysty HTML, CSS i JavaScript, bez budowania. Moduły ES wymagają serwera:

```powershell
python serve.py 4319
```

Strona będzie pod adresem http://localhost:4319/.

## Testy (Playwright + axe)

```powershell
npm install
npx playwright install chromium
npm test        # testy funkcjonalne, dostępność WCAG 2 AA, budżet rozmiaru
npm run shots   # zrzuty ekranu telefon/komputer do zrzuty/
```

## Struktura

| Plik | Rola |
|---|---|
| `index.html` | Cała strona; pokój w hero i w próbniku jako inline SVG (posadzka w perspektywie policzona skryptem) |
| `css/style.css` | Style mobile first, wzory, sekwencja hero, tryb „ogranicz ruch” |
| `js/main.js` | Menu, pojawianie się sekcji, przyklejony przycisk na telefonie |
| `js/probnik.js` | Próbnik: `summarize`, `readSelection`, losowanie zestawu |
| `js/wycena.js` | Konfigurator: `validateStep`, `projectNumber`, karta projektu |
| `tests/` | Testy Playwright |

## Ruch i dostępność

- Animacje używają `transform`, `opacity` i `stroke-dashoffset`. Linia procesu rysuje się w rytm przewijania (`animation-timeline`).
- `prefers-reduced-motion: reduce` wyłącza wszystkie animacje: pokój od razu stoi wykończony.
- Próbnik i konfigurator działają z samej klawiatury, a błędy są opisane przy polach (`aria-describedby`, `aria-invalid`).

## Źródła

- Fonty: [Fraunces](https://fonts.google.com/specimen/Fraunces), [Inter](https://fonts.google.com/specimen/Inter), licencja SIL OFL 1.1. Pliki leżą na własnym serwerze (`fonts/`, licencje obok), strona nie łączy się z Google Fonts. To fonty zmienne (Fraunces prosta i kursywa 400–900 z osią opsz, Inter 400–600) przycięte do ASCII, Latin-1, polskich liter i typograficznych znaków interpunkcyjnych, razem około 210 KB. Zestaw znaków jest ten sam co `unicode-range` w `css/style.css`. Test `fonts.spec.js` sprawdza, że obejmuje on każdy znak strony.
- Grafika: rysowana w SVG i CSS, bez zdjęć.

Autor: Oskar Piwowar ([github.com/dakorpk](https://github.com/dakorpk))
