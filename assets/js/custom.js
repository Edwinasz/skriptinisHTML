// Kontaktų forma: validacija, telefono formatavimas, pateikimas ir išvalymas
document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.contact .php-email-form');
  if (!form) return;

  const f = form.elements;
  const siusti = form.querySelector('button[type="submit"]');
  const isvalyti = form.querySelector('.btn-clear');

  // Blokas pateiktiems duomenims po forma
  const rezultatas = document.createElement('div');
  rezultatas.className = 'form-result';
  rezultatas.hidden = true;
  form.after(rezultatas);

  // ----- 1. Validacija -----
  const raides = v => /^\p{L}+$/u.test(v) ? '' : 'Gali būti tik raidės.';
  const balas = v => Number.isInteger(+v) && v >= 1 && v <= 10 ? '' : 'Įvertinimas turi būti nuo 1 iki 10.';

  // Kiekvienam laukui – funkcija, grąžinanti klaidos tekstą ('' – klaidos nėra)
  const taisykles = {
    name: raides,
    surname: raides,
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Neteisingas el. pašto formatas.',
    phone: v => /^\+370 6\d{2} \d{5}$/.test(v) ? '' : 'Numeris turi būti formatu +370 6xx xxxxx.',
    adress: () => '',
    rating: balas,
    rating2: balas,
    rating3: balas,
    message: () => ''
  };
  const laukai = Object.keys(taisykles);

  function klaida(vardas) {
    const v = f[vardas].value.trim();
    if (v === '') return 'Šis laukas privalomas.';
    return taisykles[vardas](v);
  }

  // Raudonas rėmelis + klaidos tekstas po lauku
  function rodyti(vardas, tekstas) {
    f[vardas].classList.toggle('is-invalid', tekstas !== '');
    document.getElementById(vardas + '-error').textContent = tekstas;
  }

  // „Siųsti“ neaktyvus, kol bent viename lauke yra klaida
  function tikrintiMygtuka() {
    siusti.disabled = laukai.some(vardas => klaida(vardas) !== '');
  }

  // ----- 2. Telefono formatavimas: +370 6xx xxxxx -----
  function formatuotiTelefona(reiksme) {
    let sk = reiksme.replace(/\D/g, '');            // paliekami tik skaitmenys
    if (reiksme.startsWith('+370')) sk = sk.slice(3); // „370“ pridedame patys
    sk = sk.slice(0, 8);                             // ilgis: 8 skaitmenys po +370
    if (sk === '') return '';
    return '+370 ' + sk.slice(0, 3) + (sk.length > 3 ? ' ' + sk.slice(3) : '');
  }

  // Tikrinama realiu laiku – kiekvieną kartą įvedus simbolį
  form.addEventListener('input', e => {
    const laukas = e.target;
    if (laukas.name === 'phone') laukas.value = formatuotiTelefona(laukas.value);
    if (taisykles[laukas.name]) rodyti(laukas.name, klaida(laukas.name));
    tikrintiMygtuka();
  });

  tikrintiMygtuka(); // įkėlus puslapį mygtukas neaktyvus

  // ----- Pateikimas -----
  form.addEventListener('submit', e => {
    e.preventDefault(); // puslapis neperkraunamas

    const duomenys = {
      vardas: f['name'].value.trim(),
      pavarde: f['surname'].value.trim(),
      elPastas: f['email'].value.trim(),
      telefonas: f['phone'].value,
      adresas: f['adress'].value.trim(),
      darbas: +f['rating'].value,
      patirtis: +f['rating2'].value,
      ateitis: +f['rating3'].value,
      zinute: f['message'].value.trim()
    };
    const etiketes = {
      vardas: 'Vardas', pavarde: 'Pavardė', elPastas: 'El. paštas', telefonas: 'Tel. numeris',
      adresas: 'Adresas', darbas: 'Mano darbas', patirtis: 'Mano patirtis',
      ateitis: 'Mano ateitis', zinute: 'Žinutė'
    };

    const vidurkis = (duomenys.darbas + duomenys.patirtis + duomenys.ateitis) / 3;
    const vidurkioTekstas = duomenys.vardas + ' ' + duomenys.pavarde + ': ' + vidurkis.toFixed(2);

    console.log(duomenys);
    console.log(vidurkioTekstas);

    // Duomenys po forma (textContent – saugu nuo HTML įterpimo)
    rezultatas.innerHTML = '<h4>Pateikti duomenys</h4><dl></dl><p class="form-result-average"></p>';
    const sarasas = rezultatas.querySelector('dl');
    for (const raktas in duomenys) {
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = etiketes[raktas] + ':';
      dd.textContent = duomenys[raktas];
      sarasas.append(dt, dd);
    }
    rezultatas.querySelector('p').textContent = vidurkioTekstas;
    rezultatas.hidden = false;
  });

  // ----- 3. Išvalymas -----
  isvalyti.addEventListener('click', () => {
    form.reset();                              // laukai
    laukai.forEach(vardas => rodyti(vardas, '')); // klaidų pranešimai
    rezultatas.innerHTML = '';                 // duomenys ir vidurkis
    rezultatas.hidden = true;
    tikrintiMygtuka();                         // „Siųsti“ vėl neaktyvus
  });
});
