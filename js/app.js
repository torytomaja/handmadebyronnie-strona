// Logika strony: menu, katalog z filtrami, karta produktu, strony tekstowe, kontakt.
// Treści pochodzą z window.SITE (data/site-data.js), napisy z window.TEKSTY (js/teksty.js).
{
  const S = window.SITE || { produkty: [], projekty: [], strony: {}, ustawienia: {} };
  const T = window.TEKSTY;
  const t = T.t;
  const U = S.ustawienia || {};
  const app = document.getElementById('app');
  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = s => String(s).toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const cena = p => p.cena == null || isNaN(p.cena) ? '' : `${p.cena.toLocaleString('pl-PL', { minimumFractionDigits: p.cena % 1 ? 2 : 0 })} ${T.waluta}`;
  const statusZnaczek = p => p.status && p.status !== 'dostępny'
    ? `<span class="znaczek ${slug(p.status)}">${esc(T.statusy[p.status] || p.status)}</span>` : '';
  const wartosci = (p, pole) => pole === 'status' ? [p.status] : (p[pole] || []);

  // Kategorie: najpierw te z listy w teksty.js, potem ewentualne nowe dodane w panelu.
  const kategorie = [...T.kategorie];
  S.produkty.forEach(p => { if (!kategorie.includes(p.kategoria)) kategorie.push(p.kategoria); });
  const katSlug = Object.fromEntries(kategorie.map(k => [slug(k), k]));
  const wKategorii = k => S.produkty.filter(p => p.kategoria === k);

  /* ---------------- menu ---------------- */
  const pozycjeMenu = () => {
    const m = T.menu;
    const pod = [`<li><a href="#bizuteria">${m.wszystko}</a></li>`]
      .concat(kategorie.map(k => `<li><a href="#bizuteria-${slug(k)}">${esc(k)}</a></li>`)).join('');
    return `<ul>
      <li><a href="#start">${m.start}</a></li>
      <li class="ma-pod" data-sekcja="bizuteria">
        <button class="rozwin" aria-expanded="false" aria-controls="pod-biz">${m.bizuteria}<i class="strzalka" aria-hidden="true"></i></button>
        <ul class="pod" id="pod-biz">${pod}</ul>
      </li>
      ${U.pokaz_projekty ? `<li><a href="#projekty">${m.projekty}</a></li>` : ''}
      <li><a href="#zamowienia">${m.zamowienia}</a></li>
      <li><a href="#materialy">${m.materialy}</a></li>
      <li><a href="#kontakt">${m.kontakt}</a></li>
    </ul>`;
  };
  nav.innerHTML = pozycjeMenu();
  const podmenu = nav.querySelector('.ma-pod');
  const ustawPod = otwarte => {
    podmenu.classList.toggle('otwarte', otwarte);
    podmenu.querySelector('button').setAttribute('aria-expanded', otwarte);
  };
  podmenu.querySelector('button').addEventListener('click', () => ustawPod(!podmenu.classList.contains('otwarte')));
  burger.addEventListener('click', () => {
    const o = !nav.classList.contains('otwarte');
    nav.classList.toggle('otwarte', o);
    burger.setAttribute('aria-expanded', o);
  });
  nav.addEventListener('click', e => {
    if (e.target.closest('a')) { nav.classList.remove('otwarte'); burger.setAttribute('aria-expanded', false); ustawPod(false); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.ma-pod') && innerWidth > 960) ustawPod(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') ustawPod(false); });

  const zaznaczMenu = trasa => {
    nav.querySelectorAll('a').forEach(a => a.getAttribute('href') === '#' + trasa
      ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    podmenu.classList.toggle('aktywny', /^(bizuteria|produkt)/.test(trasa));
  };

  /* ---------------- elementy wspólne ---------------- */
  const karta = p => `<a class="karta" href="#produkt-${esc(p.id)}">
      <div class="foto">${p.zdjecia[0] ? `<img src="${esc(p.zdjecia[0])}" alt="${esc(p.tytul)}" loading="lazy">` : ''}${statusZnaczek(p)}</div>
      <h3>${esc(p.tytul)}</h3>
      <div class="cena">${cena(p) ? `<span>${cena(p)}</span>` : ''}</div>
    </a>`;
  const pusto = tekst => `<div class="pusto"><img class="kot" src="images/kot.png" alt=""><p>${esc(tekst)}</p></div>`;

  const kontaktLinki = () => {
    const k = U.kontakt || {};
    const pozycje = [
      ['Instagram', k.instagram, v => `https://instagram.com/${v.replace(/^@/, '')}`, v => '@' + v.replace(/^@/, '')],
      ['TikTok', k.tiktok, v => `https://www.tiktok.com/@${v.replace(/^@/, '')}`, v => '@' + v.replace(/^@/, '')],
      ['E-mail', k.email, v => `mailto:${v}`, v => v],
      ['Telefon', k.telefon, v => `tel:${v.replace(/\s/g, '')}`, v => v],
      ['Vinted', k.vinted, v => /^https?:/.test(v) ? v : `https://www.vinted.pl/member/${v}`, () => 'profil na Vinted'],
    ];
    return pozycje.map(([nazwa, v, href, tekst]) => ({ nazwa, v: (v || '').trim(), href, tekst }));
  };
  const stopka = document.getElementById('stopka-linki');
  stopka.innerHTML = kontaktLinki().filter(x => x.v && x.nazwa !== 'Telefon')
    .map(x => `<li><a class="chip" href="${esc(x.href(x.v))}">${x.nazwa}</a></li>`).join('');
  document.getElementById('rok').textContent = new Date().getFullYear();

  /* ---------------- widoki ---------------- */
  function widokStart() {
    const wyroznione = S.produkty.filter(p => p.wyrozniony && p.zdjecia[0]);
    const doStosu = (wyroznione.length >= 3 ? wyroznione : S.produkty.filter(p => p.zdjecia[0])).slice(0, 3);
    const nowe = S.produkty.slice(0, 8);
    return `
    <section class="wrap hero">
      <div>
        <h1>${esc(U.hero_tytul || T.marka)}</h1>
        <p>${esc(U.hero_opis || '')}</p>
        <div class="akcje">
          <a class="btn" href="#bizuteria">${t.zobaczWszystko}</a>
          <a class="btn jasny" href="#zamowienia">${t.zamowPrzycisk}</a>
        </div>
      </div>
      <a class="stos" href="#bizuteria" aria-label="${t.zobaczWszystko}">
        ${doStosu.map(p => `<figure class="odbitka" style="margin:0"><img src="${esc(p.zdjecia[0])}" alt=""><span>${esc(p.tytul)}</span></figure>`).join('')}
        <img class="kot" src="images/kot.png" alt="">
      </a>
    </section>
    <section class="pasek"><div class="wrap">
      <div class="naglowek-sekcji"><h2>${t.kategorieTytul}</h2></div>
      <div class="kafle">${kategorie.map(k => {
        const lista = wKategorii(k), foto = lista.find(p => p.zdjecia[0]);
        return `<a class="kafel" href="#bizuteria-${slug(k)}">
          <div class="miniatura">${foto ? `<img src="${esc(foto.zdjecia[0])}" alt="" loading="lazy">` : '<img class="kot" src="images/kot.png" alt="">'}</div>
          <b>${esc(k)}</b><small>${lista.length ? t.sztuk(lista.length) : 'wkrótce'}</small></a>`;
      }).join('')}</div>
    </div></section>
    <section class="pasek"><div class="wrap">
      <div class="naglowek-sekcji"><h2>${t.nowosci}</h2><a href="#bizuteria">${t.zobaczWszystko} →</a></div>
      <div class="siatka">${nowe.map(karta).join('') || pusto(t.pustaKategoria)}</div>
    </div></section>
    <section class="zamow"><div class="wrap">
      <div><h2>${t.zamowTytul}</h2><p>${t.zamowOpis}</p></div>
      <a class="btn" href="#zamowienia">${t.zamowPrzycisk}</a>
    </div></section>
    ${U.o_mnie ? `<section class="pasek" style="border:0"><div class="wrap omnie">
      <div class="tekst"><h2>${t.oMnie}</h2>${U.o_mnie}</div>
    </div></section>` : ''}`;
  }

  // Stan filtrów: { motywy: Set, estetyki: Set, metal: Set, status: Set }
  let filtry = {}, filtryDla = null;
  function widokKatalog(kat) {
    const lista = kat ? wKategorii(kat) : S.produkty;
    if (filtryDla !== (kat || '*')) { filtry = Object.fromEntries(T.filtry.map(g => [g.pole, new Set()])); filtryDla = kat || '*'; }
    const grupy = T.filtry.map(g => {
      const licz = {};
      lista.forEach(p => wartosci(p, g.pole).forEach(v => { licz[v] = (licz[v] || 0) + 1; }));
      const opcje = Object.keys(licz).sort((a, b) => {
        const ia = g.kolejnosc.indexOf(a), ib = g.kolejnosc.indexOf(b);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, 'pl');
      });
      return { ...g, opcje, licz };
    }).filter(g => g.opcje.length > (g.pole === 'status' ? 1 : 0));
    const tytul = kat || T.menu.wszystko;
    return `<div class="wrap">
      <div class="okruchy"><a href="#start">${T.menu.start}</a> / ${kat ? `<a href="#bizuteria">${T.menu.bizuteria}</a> / ${esc(kat)}` : T.menu.bizuteria}</div>
      <h1>${esc(tytul)}</h1>
      <nav class="kat-chipsy" aria-label="Kategorie biżuterii">
        <a class="chip" href="#bizuteria" ${!kat ? 'aria-current="page"' : ''}>Wszystko</a>
        ${kategorie.map(k => `<a class="chip" href="#bizuteria-${slug(k)}" ${k === kat ? 'aria-current="page"' : ''}>${esc(k)}</a>`).join('')}
      </nav>
      <div class="katalog">
        <aside class="filtry" id="filtry">
          <div class="filtry-glowa"><h2>${t.filtry}</h2>
            <button class="btn jasny pokaz-filtry" aria-expanded="false" aria-controls="filtry-cialo">Pokaż</button></div>
          <div class="filtry-cialo" id="filtry-cialo">
            ${grupy.length ? grupy.map(g => `<fieldset class="grupa"><legend>${esc(g.nazwa)}</legend>
              ${g.opcje.map(o => `<label class="opcja"><input type="checkbox" data-pole="${g.pole}" value="${esc(o)}" ${filtry[g.pole].has(o) ? 'checked' : ''}>
                <span>${esc(g.pole === 'status' ? T.statusy[o] || o : o)}</span><span class="ile">${g.licz[o]}</span></label>`).join('')}
            </fieldset>`).join('') : '<p class="muted">Brak filtrów do wyboru.</p>'}
            <button class="wyczysc" type="button" hidden>${t.wyczysc}</button>
          </div>
        </aside>
        <section aria-live="polite"><p class="licznik" id="licznik"></p><div class="siatka" id="siatka"></div></section>
      </div>
    </div>`;
  }
  function odswiezSiatke(kat) {
    const lista = kat ? wKategorii(kat) : S.produkty;
    const wynik = lista.filter(p => T.filtry.every(g => !filtry[g.pole].size || wartosci(p, g.pole).some(v => filtry[g.pole].has(v))));
    const aktywne = T.filtry.reduce((n, g) => n + filtry[g.pole].size, 0);
    document.getElementById('siatka').innerHTML = wynik.map(karta).join('') || pusto(lista.length ? t.brakWynikow : t.pustaKategoria);
    document.getElementById('licznik').textContent = t.sztuk(wynik.length) + (aktywne ? ` · aktywne filtry: ${aktywne}` : '');
    document.querySelector('.wyczysc').hidden = !aktywne;
    document.querySelector('.pokaz-filtry').textContent = aktywne ? `Pokaż (${aktywne})` : 'Pokaż';
  }
  function podepnijKatalog(kat) {
    const panel = document.getElementById('filtry');
    panel.addEventListener('change', e => {
      const c = e.target.closest('input[data-pole]'); if (!c) return;
      filtry[c.dataset.pole][c.checked ? 'add' : 'delete'](c.value);
      odswiezSiatke(kat);
    });
    panel.querySelector('.wyczysc').addEventListener('click', () => {
      Object.values(filtry).forEach(s => s.clear());
      panel.querySelectorAll('input[data-pole]').forEach(c => { c.checked = false; });
      odswiezSiatke(kat);
    });
    const pokaz = panel.querySelector('.pokaz-filtry');
    pokaz.addEventListener('click', () => {
      const o = !panel.classList.contains('otwarte');
      panel.classList.toggle('otwarte', o); pokaz.setAttribute('aria-expanded', o);
    });
    odswiezSiatke(kat);
  }

  let pytanieO = '';
  function widokProdukt(p) {
    const podobne = S.produkty.filter(x => x.kategoria === p.kategoria && x.id !== p.id).slice(0, 4);
    const cecha = (nazwa, lista) => lista.length ? `<dt>${esc(nazwa)}</dt><dd>${lista.map(v => `<span>${esc(v)}</span>`).join('')}</dd>` : '';
    return `<div class="wrap">
      <div class="okruchy"><a href="#start">${T.menu.start}</a> / <a href="#bizuteria">${T.menu.bizuteria}</a> / <a href="#bizuteria-${slug(p.kategoria)}">${esc(p.kategoria)}</a></div>
      <article class="produkt">
        <div class="galeria">
          <div class="glowne">${p.zdjecia[0] ? `<img id="foto-glowne" src="${esc(p.zdjecia[0])}" alt="${esc(p.tytul)}">` : ''}</div>
          ${p.zdjecia.length > 1 ? `<div class="miniatury">${p.zdjecia.map((z, i) => `<button type="button" data-foto="${esc(z)}" aria-pressed="${i === 0}" aria-label="Zdjęcie ${i + 1}"><img src="${esc(z)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
        </div>
        <div class="info">
          <h1>${esc(p.tytul)}</h1>
          <div class="cena">${cena(p) ? `<span>${cena(p)}</span>` : ''}${p.status ? `<span class="znaczek ${slug(p.status)}">${esc(T.statusy[p.status] || p.status)}</span>` : ''}</div>
          <div class="opis">${p.opis}</div>
          <dl class="cechy">
            ${cecha(t.kategoria, [p.kategoria])}
            ${T.filtry.filter(g => g.pole !== 'status').map(g => cecha(g.nazwa, p[g.pole] || [])).join('')}
            ${p.wymiary ? cecha(t.wymiary, [p.wymiary]) : ''}
          </dl>
          <div class="akcje">
            <a class="btn" href="#kontakt" id="zapytaj">${t.zapytaj}</a>
            <a class="link" href="#zamowienia">${t.zamowPodobny} →</a>
          </div>
        </div>
      </article>
      ${podobne.length ? `<section style="margin-top:56px"><h2>${t.podobne}</h2><div class="siatka">${podobne.map(karta).join('')}</div></section>` : ''}
    </div>`;
  }
  function podepnijProdukt(p) {
    app.querySelectorAll('.miniatury button').forEach(b => b.addEventListener('click', () => {
      document.getElementById('foto-glowne').src = b.dataset.foto;
      app.querySelectorAll('.miniatury button').forEach(x => x.setAttribute('aria-pressed', x === b));
    }));
    document.getElementById('zapytaj').addEventListener('click', () => { pytanieO = p.tytul; });
  }

  const widokTekst = klucz => {
    const s = S.strony[klucz] || { tytul: T.menu[klucz], html: '' };
    const extra = klucz === 'zamowienia' ? `<p style="margin-top:28px"><a class="btn" href="#kontakt">${T.menu.kontakt}</a></p>` : '';
    return `<div class="wrap"><div class="tekst"><h1>${esc(s.tytul)}</h1>${s.html}${extra}</div></div>`;
  };

  function widokKontakt() {
    return `<div class="wrap kontakt">
      <div>
        <h1>${t.kontaktTytul}</h1>
        <p>${t.kontaktOpis}</p>
        <ul class="kanaly">${kontaktLinki().map(x => `<li><b>${x.nazwa}</b>${x.v
          ? `<a href="${esc(x.href(x.v))}">${esc(x.tekst(x.v))}</a>`
          : `<span class="pusty">${t.doUzupelnienia}</span>`}</li>`).join('')}</ul>
      </div>
      <form class="formularz" name="kontakt" id="formularz">
        <p class="ukryte"><label>Nie wypełniaj <input type="checkbox" name="botcheck" tabindex="-1"></label></p>
        <label>${t.imie}<input name="name" autocomplete="name" required></label>
        <label>${t.email}<input name="email" type="email" autocomplete="email" required></label>
        <label>${t.wiadomosc}<textarea name="message" required>${esc(pytanieO ? t.pytanieO(pytanieO) : '')}</textarea></label>
        <div><button class="btn" type="submit">${t.wyslij}</button></div>
        <p class="komunikat" id="komunikat" hidden></p>
      </form>
    </div>`;
  }
  function podepnijKontakt() {
    pytanieO = '';
    const f = document.getElementById('formularz'), k = document.getElementById('komunikat');
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const pokaz = (txt, blad) => { k.textContent = txt; k.hidden = false; k.classList.toggle('blad', !!blad); };
      if (S.podglad) { pokaz(t.podgladForm); return; }
      const klucz = (U.formularz_klucz || '').trim();
      if (!klucz) { pokaz(t.brakKlucza, true); return; }
      const dane = Object.fromEntries(new FormData(f));
      if (dane.botcheck) return;
      const przycisk = f.querySelector('button[type=submit]');
      przycisk.disabled = true;
      try {
        const r = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...dane, access_key: klucz, subject: `Nowa wiadomość ze strony – ${dane.name || ''}`, from_name: T.marka, replyto: dane.email }),
        });
        const wynik = await r.json().catch(() => ({}));
        if (!r.ok || wynik.success === false) throw new Error(wynik.message || r.status);
        f.reset(); pokaz(t.wyslano);
      } catch (err) { pokaz(t.blad, true); }
      finally { przycisk.disabled = false; }
    });
  }

  function widokProjekty() {
    const lista = S.projekty;
    return `<div class="wrap"><h1>${T.menu.projekty}</h1>${lista.length
      ? `<div class="siatka">${lista.map(p => `<div class="karta"><div class="foto">${p.zdjecia[0] ? `<img src="${esc(p.zdjecia[0])}" alt="${esc(p.tytul)}" loading="lazy">` : ''}</div><h3>${esc(p.tytul)}</h3><div class="muted">${p.opis}</div></div>`).join('')}</div>`
      : pusto(t.projektyPusto)}</div>`;
  }

  /* ---------------- router ---------------- */
  function pokaz() {
    const trasa = decodeURIComponent(location.hash.slice(1)) || 'start';
    let html, po = null, tytul = '';
    if (trasa === 'start') html = widokStart();
    else if (trasa === 'bizuteria') { html = widokKatalog(null); po = () => podepnijKatalog(null); tytul = T.menu.bizuteria; }
    else if (trasa.startsWith('bizuteria-') && katSlug[trasa.slice(10)]) {
      const k = katSlug[trasa.slice(10)]; html = widokKatalog(k); po = () => podepnijKatalog(k); tytul = k;
    }
    else if (trasa.startsWith('produkt-') && S.produkty.find(p => p.id === trasa.slice(8))) {
      const p = S.produkty.find(x => x.id === trasa.slice(8)); html = widokProdukt(p); po = () => podepnijProdukt(p); tytul = p.tytul;
    }
    else if (trasa === 'zamowienia' || trasa === 'materialy') { html = widokTekst(trasa); tytul = T.menu[trasa]; }
    else if (trasa === 'kontakt') { html = widokKontakt(); po = podepnijKontakt; tytul = T.menu.kontakt; }
    else if (trasa === 'projekty') { html = widokProjekty(); tytul = T.menu.projekty; }
    else html = `<div class="wrap">${pusto(t.nieZnaleziono)}<p style="text-align:center"><a class="btn" href="#start">${t.wroc}</a></p></div>`;
    app.innerHTML = html;
    if (po) po();
    document.title = (tytul ? tytul + ' – ' : '') + T.marka;
    zaznaczMenu(trasa);
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', pokaz);
  pokaz();
}
