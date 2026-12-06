// Kompetencijų pažangos modulis: įgūdžių lenta, XP, lygiai, progreso juosta,
// statistika, ikonėlė, pasiekimai ir būsenų saugojimas (localStorage).

const BUSENOS = ['Planuojama', 'Mokomasi', 'Atlikta'];

// Pradinė įgūdžių būsena (iš viso 370 XP)
const PRADINIAI = [
  { pavadinimas: 'Python programavimas', busena: 'Atlikta', xp: 60 },
  { pavadinimas: 'HTML ir CSS', busena: 'Atlikta', xp: 40 },
  { pavadinimas: 'Git ir GitHub', busena: 'Atlikta', xp: 25 },
  { pavadinimas: 'JavaScript', busena: 'Mokomasi', xp: 50 },
  { pavadinimas: 'Duomenų analizė (Pandas)', busena: 'Mokomasi', xp: 45 },
  { pavadinimas: 'Mašininis mokymasis', busena: 'Planuojama', xp: 70 },
  { pavadinimas: 'Neuroniniai tinklai (PyTorch)', busena: 'Planuojama', xp: 80 }
];

const LYGIAI = [
  { lygis: 1, nuo: 0, iki: 50, rangas: 'Pradedantysis' },
  { lygis: 2, nuo: 50, iki: 150, rangas: 'Praktikantas' },
  { lygis: 3, nuo: 150, iki: 300, rangas: 'Specialistas' },
  { lygis: 4, nuo: 300, iki: null, rangas: 'Profesionalas' }
];

const PASIEKIMAI = [
  { pavadinimas: 'Įgūdžių atradėjas', aprasymas: 'Atlik bent 1 įgūdį', ikona: 'bi-compass', salyga: (atlikta, lygis) => atlikta >= 1 },
  { pavadinimas: 'Įgūdžių meistras', aprasymas: 'Atlik bent 4 įgūdžius', ikona: 'bi-trophy', salyga: (atlikta, lygis) => atlikta >= 4 },
  { pavadinimas: 'Įgūdžių ekspertas', aprasymas: 'Pasiek 4 lygį', ikona: 'bi-gem', salyga: (atlikta, lygis) => lygis === 4 }
];

const RAKTAS = 'igudziai';
let igudziai = ikelti();

// ----- Vietinė saugykla -----

// Pradiniai įgūdžiai + išsaugotos būsenos (jei jų yra)
function ikelti() {
  let busenos = [];
  try {
    busenos = JSON.parse(localStorage.getItem(RAKTAS)) || [];
  } catch (e) { /* sugadinti duomenys – liks pradinė būsena */ }
  return PRADINIAI.map((igudis, i) => ({
    ...igudis,
    busena: BUSENOS.includes(busenos[i]) ? busenos[i] : igudis.busena
  }));
}

function issaugoti() {
  localStorage.setItem(RAKTAS, JSON.stringify(igudziai.map(igudis => igudis.busena)));
}

// ----- Įgūdžių kortelės -----

function atvaizduotiKorteles() {
  document.querySelectorAll('.kanban-stulpelis').forEach(stulpelis => {
    const sarasas = igudziai.filter(igudis => igudis.busena === stulpelis.dataset.busena);

    stulpelis.querySelector('.kanban-kiekis').textContent = sarasas.length;
    stulpelis.querySelector('.kanban-korteles').innerHTML = sarasas.map(igudis => `
      <div class="igudzio-kortele">
        <h5>${igudis.pavadinimas}</h5>
        <span class="igudzio-xp">${igudis.xp} XP</span>
        <select class="igudzio-busena" data-nr="${igudziai.indexOf(igudis)}" aria-label="${igudis.pavadinimas} – būsena">
          ${BUSENOS.map(b => `<option ${b === igudis.busena ? 'selected' : ''}>${b}</option>`).join('')}
        </select>
      </div>`).join('');
  });
}

// ----- XP, lygis, progreso juosta ir statistika -----

function atnaujintiProgresa() {
  const atlikti = igudziai.filter(igudis => igudis.busena === 'Atlikta');
  const xp = atlikti.reduce((suma, igudis) => suma + igudis.xp, 0); // tik „Atlikta“
  const lygis = LYGIAI.filter(l => xp >= l.nuo).pop();               // aukščiausias pasiektas
  const procentai = lygis.iki ? Math.round((xp - lygis.nuo) / (lygis.iki - lygis.nuo) * 100) : 100;

  document.getElementById('bendras-xp').textContent = xp;
  document.getElementById('lygis').textContent = lygis.lygis + ' lygis';
  document.getElementById('rangas').textContent = lygis.rangas;

  document.getElementById('xp-juosta-uzpildas').style.width = procentai + '%';
  document.getElementById('xp-juosta').setAttribute('aria-valuenow', procentai);
  document.getElementById('xp-juostos-tekstas').textContent = lygis.iki
    ? `${xp} / ${lygis.iki} XP – ${procentai}% iki ${lygis.lygis + 1} lygio`
    : 'Pasiektas aukščiausias lygis!';

  document.getElementById('stat-viso').textContent = igudziai.length;
  document.getElementById('stat-atlikta').textContent = atlikti.length;
  document.getElementById('stat-procentai').textContent = Math.round(atlikti.length / igudziai.length * 100) + '%';

  return { lygis: lygis.lygis, atlikta: atlikti.length };
}

// ----- Vartotojo ikonėlė -----

function atnaujintiIkonele(lygis) {
  let failas;
  if (lygis === 1) {
    failas = 'avatar-lvl1.svg';
  } else if (lygis === 2) {
    failas = 'avatar-lvl2.svg';
  } else if (lygis === 3) {
    failas = 'avatar-lvl3.svg';
  } else {
    failas = 'avatar-lvl4.svg';
  }
  document.getElementById('vartotojo-ikonele').src = 'assets/img/' + failas;
}

// ----- Pasiekimai -----

function atnaujintiPasiekimus(atlikta, lygis) {
  document.getElementById('pasiekimai').innerHTML = PASIEKIMAI.map(p => {
    const atrakinta = p.salyga(atlikta, lygis);
    return `
      <div class="col-md-4">
        <div class="pasiekimo-kortele ${atrakinta ? 'atrakinta' : ''}">
          <i class="bi ${atrakinta ? p.ikona : 'bi-lock-fill'}"></i>
          <h5>${p.pavadinimas}</h5>
          <p>${p.aprasymas}</p>
          <span class="pasiekimo-busena">${atrakinta ? 'Atrakinta' : 'Neatrakinta'}</span>
        </div>
      </div>`;
  }).join('');
}

// ----- Viso modulio atnaujinimas -----

function atnaujintiModuli() {
  atvaizduotiKorteles();
  const { lygis, atlikta } = atnaujintiProgresa();
  atnaujintiIkonele(lygis);
  atnaujintiPasiekimus(atlikta, lygis);
}

// Pakeitus būseną bet kurioje kortelėje – išsaugoma ir viskas perskaičiuojama
document.querySelector('.kanban').addEventListener('change', e => {
  igudziai[e.target.dataset.nr].busena = e.target.value;
  issaugoti();
  atnaujintiModuli();
});

// Atstatymas į pradinę būseną
document.getElementById('atstatyti').addEventListener('click', () => {
  localStorage.removeItem(RAKTAS);
  igudziai = ikelti();
  atnaujintiModuli();
});

atnaujintiModuli();
