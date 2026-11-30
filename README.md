# Studio objava

Lokalna aplikacija za izradu tri Instagram objave iz brifa i izvora. Node.js i Express poslužuju jednu stranicu napisanu u HTML-u, CSS-u i JavaScriptu bez build procesa. Aplikacija priprema potpuni prompt i slikovne priloge za ručnu izradu završne objave u ChatGPT-u.

## Pokretanje

Potreban je Node.js 22 ili noviji s npm-om te suvremeni preglednik. Na Windowsu, macOS-u ili Linuxu otvorite terminal u mapi projekta i pokrenite:

```sh
npm ci
npm start
```

Otvorite [localhost:3000](http://localhost:3000). Server se zaustavlja s Ctrl+C.

## Primjeri kampanja

Odaberite **Vegeta** za kampanju „Ručak nas okuplja” s tri koncepta, captionima i potpunim slikovnim promptovima dostupnima bez ključa. Uz svaku objavu nalazi se i preuzeti PNG označen kao vizual generiran u ChatGPT-u. Za pregled brifa, izvora i verzija profila koristite navigaciju koraka. Na trećem koraku preuzmite navedene slike, priložite ih u ChatGPT i zalijepite potpuni prompt u isti razgovor. Odaberite **GymBeam** za dovršeni ogledni izazov „DANAS IDEŠ” s istraženim profilom, tri captiona, slikovnim promptovima i prilozima. Oba primjera dostupna su bez ključa.

Tehnički demo koristi originalni Vegetin logo i prikaz ambalaže sa službenog weba. Instagram poveznica vodi na hrvatski kanal matične Podravke. Profil i tekstovi primjera sastavljeni su ručno, a fotografije iz službenih Vegetinih recepata služe kao referenca za jelo u ChatGPT-u. Demo nema uzorak Instagram screenshotova ili captiona. Ogledni promptovi označeni su kao neizvršeni.

## Provedba s vlastitim Gemini ključem

1. Kopirajte `.env.example` u `.env` u korijenu projekta. Upišite vlastiti `GEMINI_API_KEY` iz Google AI Studija, ostavite `GEMINI_MODEL=gemini-3.1-flash-lite` i ponovno pokrenite server. Ključ se koristi na serveru i izvan je izvoza projekta.
2. Otvorite početnu stranicu klikom na **Studio objava**, ili u primjeru odaberite korak **Brif i izvori** za ponovno pokretanje analize. Za vlastiti brend unesite brif, Instagram profil, screenshotove i prateće captione, službene web poveznice te originalni logo i fotografije proizvoda. Na web izvor po potrebi dodajte ručno preuzet tekst. Odaberite **Analiziraj brend**. Gemini zasebno analizira Instagram objave, web i vizualne priloge, zatim objedinjuje nalaze. Do tri dodatna URL-a može slijediti na domenama zadanih izvora. Analiza može potrajati nekoliko minuta.
3. Otvorite **Zasebna istraživanja** za izvore, nalaze i točne izvršene promptove. Provjerite fontove, količinu teksta, potvrđene činjenice i područje primjene svakog izvora. Doradite profil te odaberite **Potvrdi profil i generiraj objave**. Spremaju se početni profil, potvrđena verzija, plan i točni izvršeni tekstualni promptovi. Gemini bira plan, zatim za svaku objavu zasebno priprema caption i detaljne slikovne upute iz potvrđenog profila. Ako obrada zapne, ponovite samo nedovršeni dio na toj objavi.
4. Na zadnjem koraku odaberite objavu. Preuzmite slike ispod **Preuzmi i priloži ove slike u ChatGPT**. U isti razgovor priložite slike i zalijepite **cijeli prompt**. Prompt navodi datoteke, njihovu namjenu i točan naslov.
5. Preuzmite završni vizual iz ChatGPT-a, provjerite naslov, logo i etiketu te uz sliku koristite caption iz aplikacije. Aplikacija priprema ulaze pa postupak ne traži slikovni API.

Može se dodati do 18 izvornih slika i osam web izvora. Slike su ograničene na 4 MB po datoteci i 26 milijuna piksela. Ukupni kodirani slikovni ulaz analize ograničen je na 17 MiB. Za logo se može učitati slika koju preglednik može otvoriti. PNG, JPG i WebP spremaju se u izvornom formatu. Ostali formati, primjerice SVG ili GIF, pretvaraju se u statični PNG. Ostale slike mogu biti PNG, JPG ili WebP.

### Odabir modela

Google za Gemini 3.1 Flash-Lite navodi slikovni ulaz, URL Context i strukturirani izlaz, te besplatan standardni sloj za ulaz i tekstualni izlaz. Aktivna kvota ovisi o projektu u AI Studiju. Aplikacija za svaki službeni URL koristi poseban poziv s URL Contextom, a za istraživačke grane, sintezu, plan, pisanje i slikovne upute koristi strukturirani JSON. Instagram se analizira iz dostavljenog materijala. Postavke generiranja izvan JSON sheme ostavljene su na zadanim vrijednostima modela. [Model](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite) · [URL Context](https://ai.google.dev/gemini-api/docs/url-context) · [Strukturirani izlaz](https://ai.google.dev/gemini-api/docs/structured-output) · [Cijene](https://ai.google.dev/gemini-api/docs/pricing#gemini-3.1-flash-lite) · [Kvota](https://ai.google.dev/gemini-api/docs/rate-limits)

### Provjera i predaja

- Lokalno provjereni `npm ci` i `npm start`, dva screenshota u jednom učitavanju, dva logotipa, dva web izvora, otvaranje oba primjera i prikaz triju promptova bez ključa, preuzimanje priloga i kopiranje prompta.
- Sa simuliranim Gemini odgovorom provjereni su slanje slika, uspješno i neuspješno čitanje weba, ručni tekst, uređivanje profila, odvojeno pisanje objava i ponavljanje samo objave kojoj je istekao limit. Stvarnim Gemini pozivom potvrđeni su analiza profila sa slikama, jedan uspješan URL Context dohvat i uporaba zalijepljenog teksta za drugi izvor. Za plan i pisanje simulacija je prošla, a stvarni zahtjevi pri provjeri naišli su na pogrešku dostupnosti. Za stvarni primjer dodajte screenshot profila i nekoliko reprezentativnih objava s captionima i izvornim URL-ovima, pokrenite analizu i pisanje s ključem, pokrenite potpune promptove s prilozima u ChatGPT-u i preuzmite rezultate. U PDF-u popunite vrijeme i dokumentirajte stvarnu ljudsku doradu.
- [Sadržaj predaje](predaja/README.md)
