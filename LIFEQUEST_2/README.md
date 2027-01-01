# LIFEQUEST 2.0 – React-prototyyppi

## Käynnistäminen
Tarvitset Node.js:n (LTS-version).

1. Pura ZIP.
2. Avaa terminaali kansiossa `LIFEQUEST_2`.
3. Suorita `npm install`.
4. Suorita `npm run dev`.
5. Avaa terminaalissa näkyvä paikallinen osoite selaimessa.

## Mukana tässä versiossa
- React + Vite -rakenne, erillinen komponentti-/tyylitiedosto.
- Päivän dashboard, tehtävien luonti/muokkaus/poisto ja kategoriasuodatus.
- Aktiivisten viikkotavoitteiden edistyminen ja nopea kirjaus myös kotinäkymässä.
- Päivittäiset ja valittujen viikonpäivien toistot.
- Kalenterin kuukausinäkymä ja päivän valinta.
- Virtuaalilemmikin nimi, hahmo, tasot ja XP.
- Kolikot, palkintokauppa ja asusteet.
- Tilastot ja seitsemän päivän pylväskaavio.
- Asetukset ja JSON-varmuuskopion vienti.
- Käyttäjäkohtainen Supabase-pilvitallennus ja paikallinen varmuuskopio selaimessa.

## Tärkeä rajaus
Supabase-sähköpostitunnukset ja pilvitallennus ovat käytössä. Rutiinit, XP, kolikot, tilastot, lemmikki ja hyvinvointitiedot tallennetaan käyttäjäkohtaisesti `lifequest_saves`-tauluun.

Ota RLS-käytäntö käyttöön Supabase SQL Editorissa ajamalla tiedosto `supabase/lifequest_saves.sql`. Taulun omistajasarakkeen tulee olla `user_id uuid` ja tallennuksen JSON-sarakkeen on oltava jokin tuetuista nimistä (`data`, `save_data`, `game_data`, `state`). Älä koskaan lisää `service_role`-avainta sovellukseen tai Vite `.env`-tiedostoon.

## Netlify-julkaisu
Netlify käyttää juuren `netlify.toml`-asetusta ja rakentaa `LIFEQUEST_2`-hakemiston. Lisää sivuston Build & deploy -ympäristömuuttujiin `VITE_SUPABASE_URL` ja `VITE_SUPABASE_PUBLISHABLE_KEY` ennen julkaisua. Supabasen Auth-asetuksissa lisää `https://lifequesto.netlify.app` Site URL -osoitteeksi ja salli se sähköpostivahvistuksen redirect-osoitteena. Tiedot tallennetaan `lifequest_saves`-tauluun kirjautuneen käyttäjän `user_id`-tunnisteella.
