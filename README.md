# Tycoon Mansion

Gra tycoonowa w przeglądarce - buduj, zarządzaj zasobami i rozwijaj swoją gospodarkę!

## 🎮 Funkcje

- **Budowanie**: 8 typów budynków (tartak, kamieniołom, farma, dom, rynek, piekarnia, kopalnia złota, magazyn)
- **System pracowników**: Zarządzaj populacją i przydzielaj pracowników do budynków
- **Ulepszenia**: 20 poziomów dla każdego budynku
- **Badania**: Odblokowuj ulepszenia globalne
- **Zadania**: 9 questów z nagrodami
- **Pory roku**: 4 sezony wpływające na rozgrywkę (Wiosna, Lato, Jesień, Zima)
- **Losowe wydarzenia**: 10 różnych eventów (gorączka złota, bandyci, susza, urodzaj i więcej!)
- **Achievementy**: 30+ osiągnięć do zdobycia
- **Easter Eggi**: Sekretn kody i ukryte funkcje! 🛸
- **Offline progress**: Gra generuje zasoby gdy jesteś offline (max 12h)
- **Autosave**: Automatyczny zapis co 15 sekund

## 🚀 Uruchomienie

1. Otwórz terminal w folderze projektu
2. Uruchom lokalny serwer HTTP:
   ```bash
   python -m http.server 8000
   # lub
   py -m http.server 8000
   ```
3. Wejdź na: `http://localhost:8000/`

Zatrzymanie: `Ctrl+C` w terminalu

## 🎯 Sterowanie

- **Strzałki**: Poruszanie postacią po mapie
- **Klik na kratkę**: Postaw wybrany budynek
- **Menu**: Pauza, osiągnięcia, zapis gry

## 🏗️ Technologie

- Vanilla JavaScript (ES6 modules)
- Canvas API
- LocalStorage (zapis gry)
- Bez frameworków - czysty JS!
- Panel „Sklep”: wybór budynku do stawiania
- Panel „Pracownicy”: przydział pracowników do budynków
- „Zapisz”: zapis stanu gry
- „Reset”: wyczyszczenie zapisu i restart
