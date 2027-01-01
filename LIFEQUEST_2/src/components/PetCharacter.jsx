import { useId } from 'react';

export const petTypes = [
  { species: '🐱', key: 'cat', name: 'Kissa', personality: 'Itsenäinen, utelias ja sopivasti leikkisä.', petMessage: 'Kissa painaa lämpimän päänsä kättäsi vasten.', exploreMessage: 'Kissa löysi aurinkoisen ikkunapaikan.', playMessage: 'Kissa vaanii ja nappaa lelun tassullaan.' },
  { species: '🐶', key: 'dog', name: 'Koira', personality: 'Lämmin, uskollinen ja aina innokas ystävä.', petMessage: 'Koira heiluttaa häntäänsä ja nojaa sinuun.', exploreMessage: 'Koira löysi metsäpolulta kiinnostavan tuoksun.', playMessage: 'Koira kiitää hakemaan lelun ja palaa innokkaana.' },
  { species: '🐰', key: 'rabbit', name: 'Kani', personality: 'Hellä ja hieman ujo, mutta helposti innostuva.', petMessage: 'Kani rentoutuu ja painaa kuononsa kämmentäsi vasten.', exploreMessage: 'Kani löysi pehmeän pesäpaikan lehtien alta.', playMessage: 'Kani tekee iloisen pienen binkyn ja loikkaa.' },
  { species: '🐹', key: 'hamster', name: 'Hamsteri', personality: 'Pieni tutkimusmatkailija ja herkkujen ystävä.', petMessage: 'Hamsteri nuuhkaisee sormeasi ja käpertyy tyytyväisenä.', exploreMessage: 'Hamsteri löysi pienen siemenen piilopaikastaan.', playMessage: 'Hamsteri kipittää tutkimaan tunnelia ja kurkistaa takaisin.' },
  { species: 'guinea-pig', key: 'guinea-pig', name: 'Marsu', personality: 'Seurallinen, lempeä ja ilmeikäs kumppani.', petMessage: 'Marsu hyrisee hiljaa ja tulee lähemmäs.', exploreMessage: 'Marsu löysi tuoreen heinänkorsien tuoksun.', playMessage: 'Marsu kipittää iloisen kierroksen ja pysähtyy viereesi.' },
  { species: '🦊', key: 'fox', name: 'Kettu', personality: 'Viekas, tarkkaavainen ja energinen seikkailija.', petMessage: 'Kettu sulkee silmänsä hetkeksi ja nauttii rapsutuksesta.', exploreMessage: 'Kettu löysi polulta höyhenen ja tutki sitä tarkasti.', playMessage: 'Kettu loikkaa ketterästi leikkisaaliin perään.' },
  { species: 'red-panda', key: 'red-panda', name: 'Pikkupanda', personality: 'Rauhallinen, utelias ja hassun leikkisä.', petMessage: 'Pikkupanda rentoutuu ja kiepauttaa häntänsä ympärilleen.', exploreMessage: 'Pikkupanda löysi puusta uuden kiipeilyreitin.', playMessage: 'Pikkupanda kiipeää matalalle oksalle ja laskeutuu pehmeästi.' },
  { species: 'hedgehog', key: 'hedgehog', name: 'Siili', personality: 'Ujo ja rauhallinen, lämpenee omaan tahtiinsa.', petMessage: 'Siili uskaltaa tulla esiin ja nuuhkaisee lempeästi.', exploreMessage: 'Siili löysi sammalen alta pienen lehtisuojan.', playMessage: 'Siili kipittää uteliaana lehtikasoon ja kurkistaa esiin.' },
  { species: 'cockatiel', key: 'cockatiel', name: 'Neitokakadu', personality: 'Seurallinen, utelias ja ääneen iloitseva.', petMessage: 'Neitokakadu kallistaa päätään ja hyräilee pehmeästi.', exploreMessage: 'Neitokakadu huomasi ikkunalla liikkuvan lehden.', playMessage: 'Neitokakadu hypähtää orrella ja levittää siipiään.' },
  { species: 'cockatiel-lutino', key: 'cockatiel-lutino', parentKey: 'cockatiel', legacyVariant: 'lutino', selectable: false, name: 'Neitokakadu · lutino', personality: 'Keltainen lutino-neitokakadu, lempeä ja seurallinen.', petMessage: 'Lutino-neitokakadu hyräilee ja kallistaa päätään.', exploreMessage: 'Lutino-neitokakadu huomasi valonsäteen seinällä.', playMessage: 'Lutino-neitokakadu hypähtää orrella iloisesti.' },
  { species: 'cockatiel-pearl', key: 'cockatiel-pearl', parentKey: 'cockatiel', legacyVariant: 'pearl', selectable: false, name: 'Neitokakadu · helmiäinen', personality: 'Helmiäiskuvioinen neitokakadu, utelias ja eloisa.', petMessage: 'Helmiäisneitokakadu pöyhii höyheniään tyytyväisenä.', exploreMessage: 'Helmiäisneitokakadu löysi kiinnostavan oksan.', playMessage: 'Helmiäisneitokakadu tekee pienen tanssiloikan.' },
  { species: 'cockatiel-whiteface', key: 'cockatiel-whiteface', parentKey: 'cockatiel', legacyVariant: 'whiteface', selectable: false, name: 'Neitokakadu · valkopää', personality: 'Valkopäinen neitokakadu, tarkkaavainen ja ystävällinen.', petMessage: 'Valkopääneitokakadu vastaa lempeään vihellykseen.', exploreMessage: 'Valkopääneitokakadu löysi uuden näkymän huoneesta.', playMessage: 'Valkopääneitokakadu hypähtää ja venyttää siipiään.' },
  { species: '🐻', key: 'bear', name: 'Karhu', personality: 'Rauhallinen, lämmin ja turvallinen ystävä.', petMessage: 'Karhu huokaisee tyytyväisenä ja nojaa käpälääsi vasten.', exploreMessage: 'Karhu löysi marjaisan tuoksun polun varrelta.', playMessage: 'Karhu tepsuttelee leikkisän kierroksen.' },
  { species: '🐼', key: 'panda', name: 'Panda', personality: 'Leppoisa herkuttelija, joka rakastaa lepohetkiä.', petMessage: 'Panda käpertyy hetkeksi lähelle ja rentoutuu.', exploreMessage: 'Panda löysi sopivan bambunverson tutkittavaksi.', playMessage: 'Panda kierähtää pehmeästi ja nousee taas istumaan.' },
  { species: '🦝', key: 'raccoon', name: 'Pesukarhu', personality: 'Fiksu, kekseliäs ja aina tutkimassa.', petMessage: 'Pesukarhu tutkii kättäsi pienillä uteliailla tassuillaan.', exploreMessage: 'Pesukarhu löysi kiiltävän lehden ja käänteli sitä.', playMessage: 'Pesukarhu pyörähtää lelun perässä ja nappaa sen tassuihinsa.' },
  { species: '🐸', key: 'frog', name: 'Sammakko', personality: 'Rento, pirteä ja valmis pieneen loikkaan.', petMessage: 'Sammakko räpäyttää silmiään ja rauhoittuu kosketuksesta.', exploreMessage: 'Sammakko löysi kastepisaran lehden päältä.', playMessage: 'Sammakko tekee iloisen, pienen loikan.' },
];

const petBySpecies = Object.fromEntries(petTypes.map((pet) => [pet.species, pet]));

const looks = {
  cat: { fur: '#b98a63', light: '#f1dcc3', highlight: '#f4d8b5', shade: '#76533a', dark: '#755741', accent: '#d38e82' },
  dog: { fur: '#bc8d6a', light: '#f1d9bc', highlight: '#f2d8b8', shade: '#76543d', dark: '#55433b', accent: '#bc776c' },
  rabbit: { fur: '#cdb9a7', light: '#fbebdc', highlight: '#fff3e7', shade: '#91806f', dark: '#77675c', accent: '#d68f91' },
  hamster: { fur: '#d6a15f', light: '#fff0d6', highlight: '#ffe2a8', shade: '#92633b', dark: '#6f5140', accent: '#d9867c' },
  'guinea-pig': { fur: '#a47a5c', light: '#f6e8d8', highlight: '#e9c9a9', shade: '#644936', dark: '#58483e', accent: '#cc8379' },
  fox: { fur: '#d77f49', light: '#fff0d5', highlight: '#ffc083', shade: '#874326', dark: '#573f37', accent: '#342f2d' },
  'red-panda': { fur: '#bf6949', light: '#f9e6d0', highlight: '#efaa77', shade: '#723c31', dark: '#493b37', accent: '#d48777' },
  hedgehog: { fur: '#a27a5b', light: '#f3dfc5', highlight: '#e5c29b', shade: '#6a4b33', dark: '#634c3d', accent: '#d1887b' },
  cockatiel: { fur: '#747e83', light: '#e8e5d8', highlight: '#c7c7bc', shade: '#4b565d', dark: '#353a3c', accent: '#e8a05c' },
  'cockatiel-lutino': { fur: '#e7d59b', light: '#fff2ca', highlight: '#fff9e6', shade: '#a88950', dark: '#403b32', accent: '#e38a55' },
  'cockatiel-pearl': { fur: '#858e91', light: '#e5e2d4', highlight: '#f0eee3', shade: '#51595d', dark: '#34393b', accent: '#e6a05d' },
  'cockatiel-whiteface': { fur: '#737d83', light: '#e5e5e2', highlight: '#faf9f2', shade: '#454e54', dark: '#303537', accent: '#aeb7b9' },
  bear: { fur: '#a97d59', light: '#dfb992', highlight: '#d9ad7f', shade: '#664832', dark: '#59483e', accent: '#cc8979' },
  panda: { fur: '#e4dfd1', light: '#faf7ec', highlight: '#fffdf5', shade: '#aaa69c', dark: '#393c3b', accent: '#d28a83' },
  raccoon: { fur: '#96968c', light: '#e3ddcf', highlight: '#d0ccc0', shade: '#565d5b', dark: '#454a48', accent: '#c98276' },
  frog: { fur: '#91a879', light: '#dce4b8', highlight: '#c7dc9e', shade: '#546f4e', dark: '#3e5546', accent: '#d58a83' },
};

const coat = (id, name, fur, light, shade, dark, pattern = 'solid', markingColor = dark) => ({
  id, name, swatch: fur, fur, light, highlight: light, shade, dark, pattern, markingColor,
});

export const petVariants = {
  cat: [
    coat('orange-tabby', 'Oranssi tabby', '#b98a63', '#f1dcc3', '#76533a', '#4b3629', 'tabby', '#76533a'),
    coat('grey-tabby', 'Harmaa tabby', '#92989a', '#ece7dc', '#555e62', '#343b3e', 'tabby', '#4b5357'),
    coat('black', 'Musta', '#4b4746', '#bfb6a8', '#211f20', '#171617'),
    coat('white', 'Valkoinen', '#e9e1d3', '#fff9ef', '#b3a896', '#655e56'),
    coat('cream', 'Kerma', '#dfc18d', '#fff0d1', '#92754d', '#5c4933'),
    coat('calico', 'Kolmivärinen', '#c9824d', '#fff0d6', '#623e34', '#342b29', 'calico', '#37302d'),
    coat('brown-tabby', 'Ruskea tabby', '#926646', '#ead4b5', '#563b2c', '#35271f', 'tabby', '#593a27'),
    coat('tuxedo', 'Mustavalkoinen', '#373739', '#f7f2e8', '#171719', '#111113', 'tuxedo', '#f7f2e8'),
  ],
  dog: [
    coat('golden', 'Kultainen', '#c9914f', '#f5dfb9', '#785332', '#4e3827'),
    coat('cream', 'Kerma', '#e1cda8', '#fff5df', '#9c8668', '#5b5146'),
    coat('brown', 'Suklaanruskea', '#80583f', '#e2c3a2', '#4c3428', '#2f231d'),
    coat('black', 'Musta', '#454545', '#d2c8b7', '#222324', '#151617'),
    coat('white', 'Valkoinen', '#ece6da', '#fffdf5', '#b5aa99', '#615a51'),
    coat('grey', 'Harmaa', '#8a8b86', '#e5dfd3', '#555754', '#353735'),
    coat('spotted', 'Täplikäs', '#d0a16c', '#f3e2c4', '#74543c', '#403027', 'spotted', '#65432e'),
  ],
  rabbit: [
    coat('brown', 'Ruskea', '#a27652', '#edd2b0', '#64442f', '#412d22'),
    coat('grey', 'Harmaa', '#9c9b96', '#ece8df', '#62615e', '#403f3c'),
    coat('white', 'Valkoinen', '#e9e2d9', '#fffaf3', '#b8ac9e', '#6a6259'),
    coat('black', 'Musta', '#494544', '#d8cdbb', '#252222', '#181617'),
    coat('cream', 'Kerma', '#ddc69f', '#fff3d8', '#99815d', '#5e4d38'),
    coat('spotted', 'Täplikäs', '#eee5d8', '#fffaf1', '#a99b89', '#61564b', 'spotted', '#55483e'),
  ],
  hamster: [
    coat('golden', 'Kultainen', '#d19a50', '#fff0d2', '#865d32', '#533d29', 'banded', '#9b6030'),
    coat('cream', 'Kerma', '#dfc89f', '#fff5df', '#9b8461', '#5f503a'),
    coat('white', 'Valkoinen', '#eee8dd', '#fffdf7', '#b6ad9e', '#5f5a53'),
    coat('brown', 'Ruskea', '#956a4e', '#ead1b5', '#59402f', '#3c2b22'),
    coat('grey', 'Harmaa', '#989892', '#eee9df', '#5f605d', '#3b3d3c'),
  ],
  'guinea-pig': [
    coat('brown', 'Ruskea', '#986b4a', '#ecd2b5', '#60412d', '#3b2b21'),
    coat('white', 'Valkoinen', '#e9e2d8', '#fffaf2', '#b9ad9c', '#625a50'),
    coat('black', 'Musta', '#454342', '#d4cabb', '#201f1e', '#151515'),
    coat('cream', 'Kerma', '#dac49d', '#fff1d2', '#92805e', '#564a37'),
    coat('tricolor', 'Kolmivärinen', '#f3eadc', '#fff9ef', '#6e4634', '#332827', 'tricolor', '#5b372d'),
  ],
  fox: [
    coat('red', 'Punainen kettu', '#d57a40', '#fff0d2', '#7e4327', '#493027', 'cross', '#40302a'),
    coat('arctic', 'Naali', '#e6e2d8', '#fffdf5', '#b7b7af', '#666762'),
    coat('silver', 'Hopeakettu', '#737576', '#e8e5dd', '#3d4245', '#292d30'),
    coat('cross', 'Ristikettu', '#ad6540', '#f1dfc5', '#49342d', '#302825', 'cross', '#3c2c27'),
  ],
  'red-panda': [
    coat('natural', 'Luonnollinen', '#bf6949', '#f9e6d0', '#723c31', '#493b37'),
    coat('dark-red', 'Tumma punaruskea', '#994c3c', '#ead0b6', '#512d2b', '#332322'),
    coat('light-natural', 'Vaalea luonnollinen', '#d98459', '#fff0d7', '#89513c', '#553629'),
  ],
  hedgehog: [
    coat('light-brown', 'Vaaleanruskea', '#ad8967', '#f4e3ca', '#70513a', '#4f3d2e'),
    coat('dark-brown', 'Tummanruskea', '#79583e', '#e5c7a6', '#422f25', '#2d211b'),
    coat('cream', 'Kerma', '#cbb18d', '#fff0d2', '#79644b', '#544634'),
    coat('grey-brown', 'Harmaanruskea', '#89847a', '#e9dfcf', '#514e49', '#353533'),
  ],
  frog: [
    coat('green', 'Metsänvihreä', '#789760', '#d8e5b3', '#465f40', '#344738', 'freckles', '#536c46'),
    coat('mint', 'Minttu', '#9fc3a0', '#e6f0ca', '#5f806b', '#3e5b4b', 'freckles', '#77a082'),
    coat('olive', 'Oliivi', '#929b55', '#e1e2a2', '#5b6331', '#3a422a', 'freckles', '#6e7738'),
    coat('brown', 'Maanruskea', '#987b5a', '#ead8b9', '#594733', '#3d3328', 'freckles', '#775b3c'),
    coat('golden', 'Kultainen', '#c2a64e', '#f4e8ad', '#77612c', '#514329', 'freckles', '#9b7c37'),
  ],
  bear: [
    coat('brown', 'Ruskea', '#a97d59', '#dfb992', '#664832', '#59483e'),
    coat('cinnamon', 'Kaneli', '#b87b55', '#f0d1a9', '#70472f', '#4b3327'),
    coat('dark-brown', 'Tummanruskea', '#79583e', '#d7b58e', '#463124', '#2f231d'),
    coat('cream', 'Kerma', '#cdb18a', '#f7e7c9', '#88704f', '#554634'),
  ],
  panda: [
    coat('classic', 'Klassinen', '#e4dfd1', '#faf7ec', '#aaa69c', '#393c3b'),
    coat('warm-cream', 'Lämmin kerma', '#e8d5b9', '#fff3db', '#a78c69', '#433d34'),
    coat('cool-grey', 'Viileä harmaa', '#c7c7c0', '#f6f4ed', '#868984', '#34393b'),
  ],
  raccoon: [
    coat('grey', 'Harmaa', '#96968c', '#e3ddcf', '#565d5b', '#454a48'),
    coat('silver', 'Hopeanharmaa', '#aeb0aa', '#f1eee5', '#686d6b', '#424747'),
    coat('brown', 'Ruskea', '#8e725b', '#ead4b5', '#594638', '#3b3028'),
    coat('dark', 'Tumma', '#686a66', '#d5cdbd', '#3b403e', '#292e2d'),
  ],
  cockatiel: [
    { ...coat('grey', 'Normaali harmaa', '#747e83', '#e8e5d8', '#4b565d', '#353a3c'), bird: 'cockatiel' },
    { ...coat('lutino', 'Lutino', '#e7d59b', '#fff2ca', '#a88950', '#403b32'), bird: 'cockatiel-lutino' },
    { ...coat('whiteface', 'Valkopää', '#737d83', '#e5e5e2', '#454e54', '#303537'), bird: 'cockatiel-whiteface' },
    { ...coat('pearl', 'Helmiäinen', '#858e91', '#e5e2d4', '#51595d', '#34393b', 'pearl'), bird: 'cockatiel-pearl' },
    { ...coat('pied', 'Kirjava', '#8a8b80', '#eee8d7', '#55544b', '#343431', 'pied'), bird: 'cockatiel-pied' },
    { ...coat('cinnamon', 'Kaneli', '#9a7460', '#f0dbc2', '#614637', '#40312a'), bird: 'cockatiel-cinnamon' },
  ],
};

export function getPetBaseKey(species) {
  const pet = petBySpecies[species];
  return pet?.parentKey || pet?.key || 'cat';
}

export function getDefaultPetVariant(speciesOrKey) {
  const pet = petBySpecies[speciesOrKey] || petTypes.find(item => item.key === speciesOrKey);
  const key = pet?.parentKey || pet?.key || speciesOrKey;
  return pet?.legacyVariant || petVariants[key]?.[0]?.id || petVariants.cat[0].id;
}

export function getPetVariant(species, appearances = {}) {
  const pet = petBySpecies[species];
  const key = getPetBaseKey(species);
  const variant = appearances?.[key] || pet?.legacyVariant || getDefaultPetVariant(key);
  return petVariants[key]?.some(item => item.id === variant) ? variant : getDefaultPetVariant(key);
}

const cockatielLooks = {
  cockatiel: { body: '#747e83', chest: '#d4d0c3', wing: '#899398', wingEdge: '#626e73', feather: '#c5c6be', head: '#f1d75d', crest: '#f2d45c', crestEdge: '#c5a93f', crestLight: '#fff1a5', cheek: '#e58a55', cheekLight: '#f3af75', beak: '#d98f4e', beakEdge: '#a9693e', beakLight: '#f6c37c', foot: '#bd8652', pearl: null },
  'cockatiel-lutino': { body: '#e7d59b', chest: '#fff0c8', wing: '#f4e5bb', wingEdge: '#c5af79', feather: '#fff6db', head: '#ffe47a', crest: '#ffdc5f', crestEdge: '#c9a83b', crestLight: '#fff5b4', cheek: '#e87855', cheekLight: '#f7ac7d', beak: '#d78a49', beakEdge: '#a86c3b', beakLight: '#f5c27e', foot: '#b77c48', pearl: null },
  'cockatiel-pearl': { body: '#858e91', chest: '#e5e2d4', wing: '#8f999c', wingEdge: '#5e686b', feather: '#d9d8ca', head: '#f0d969', crest: '#f1d45c', crestEdge: '#c4a943', crestLight: '#fff2af', cheek: '#e58a55', cheekLight: '#f3b17a', beak: '#d98f4e', beakEdge: '#a9693e', beakLight: '#f6c37c', foot: '#bd8652', pearl: '#f2edda' },
  'cockatiel-whiteface': { body: '#737d83', chest: '#e5e5e2', wing: '#899398', wingEdge: '#626e73', feather: '#c5c6be', head: '#f1f0e9', crest: '#e8e7df', crestEdge: '#aaaead', crestLight: '#fffefa', cheek: '#c8ccca', cheekLight: '#f4f3ec', beak: '#b9b8ad', beakEdge: '#777a75', beakLight: '#efede2', foot: '#bd8652', pearl: null },
  'cockatiel-pied': { body: '#898a7e', chest: '#eee8d7', wing: '#92948b', wingEdge: '#595b54', feather: '#d3cebc', head: '#f1d75d', crest: '#f2d45c', crestEdge: '#c5a93f', crestLight: '#fff1a5', cheek: '#e58a55', cheekLight: '#f3af75', beak: '#d98f4e', beakEdge: '#a9693e', beakLight: '#f6c37c', foot: '#bd8652', pearl: null },
  'cockatiel-cinnamon': { body: '#9a7460', chest: '#ead6c2', wing: '#ad8974', wingEdge: '#6f5344', feather: '#e2c9af', head: '#f1d75d', crest: '#f2d45c', crestEdge: '#c5a93f', crestLight: '#fff1a5', cheek: '#e58a55', cheekLight: '#f3af75', beak: '#d98f4e', beakEdge: '#a9693e', beakLight: '#f6c37c', foot: '#bd8652', pearl: null },
};

function Eyes({ left = 89, right = 131, y = 104, radius = 7 }) {
  return (
    <>
      <ellipse className="companion-eye companion-eye-left" cx={left} cy={y} rx={radius} ry={radius + 2} fill="#302e2b" />
      <ellipse className="companion-eye companion-eye-right" cx={right} cy={y} rx={radius} ry={radius + 2} fill="#302e2b" />
      <circle cx={left + 2} cy={y - 3} r="2.3" fill="#fffdf8" />
      <circle cx={right + 2} cy={y - 3} r="2.3" fill="#fffdf8" />
    </>
  );
}

function AnimalArt({ species, fur, light, dark, accent, belly, shade, bird, pattern, markingColor }) {
  if (species === 'cat') return (
    <g>
      <g className="companion-tail">
        <path d="M148 171c37 15 57 1 50-26-4-15-18-20-29-8-7 8-8 17-3 23" fill="none" stroke={fur} strokeWidth="17" strokeLinecap="round" />
      </g>
      <path d="M69 145q-18 17-13 48l18 10 14-30q9-11 20-8l3 36h23l4-34q11 1 19 18l16 16 17-8q-2-43-31-65z" fill={fur} />
      <path d="M94 159q15-9 29 0l13 42h-31z" fill={belly} />
      {pattern === 'tuxedo' && <path d="M101 146q8-10 16 0l12 51h-34z" fill={light} />}
      {pattern === 'calico' && <><path d="M74 158q12-13 25-4l-2 17q-13 9-25-2z" fill={markingColor} /><path d="M132 167q15-12 25 3l-5 15q-15 4-21-5z" fill={markingColor} /><path d="M127 76q9-9 20-1l-6 14q-10 2-15-4z" fill={light} /></>}
      {pattern === 'tabby' && <g fill="none" stroke={markingColor} strokeWidth="4" strokeLinecap="round"><path d="M77 164q8 6 13 4m30 7q8 5 13 2m-43-91-6 10m12-13-3 10m43-7 6 10m-13-13 3 10" /></g>}
      <path d="M72 194q12 4 22-1m35 1q14 5 24-1" fill="none" stroke={light} strokeWidth="5" strokeLinecap="round" />
      <g className="cat-head">
      <path d="M59 89 56 39q0-12 11-6l34 26q9-3 18 0l34-26q11-6 11 6l-4 50c15 11 20 29 13 47-8 20-29 29-62 29-34 0-55-10-63-30-7-17-2-36 11-46z" fill={fur} />
      <path d="m67 71-2-24 23 18m61 6 2-24-23 18" fill={shade} />
      <path d="M72 84q-9 20-4 42m79-42q9 20 4 42" fill="none" stroke={shade} strokeWidth="4" strokeLinecap="round" opacity=".75" />
      <path d="M83 75q8-7 17-3m21 0q10-4 18 3" fill="none" stroke={dark} strokeWidth="5" strokeLinecap="round" />
      <Eyes left={88} right={132} y={103} />
      <ellipse cx="108" cy="119" rx="24" ry="17" fill={light} />
      <ellipse cx="108" cy="116" rx="5" ry="4" fill={accent} />
      <path d="M108 120q-7 9-14 3m14-3q7 9 14 3M67 119 42 114m26 12-27 4m30 4-23 12m91-27 25-5m-25 16 27 3m-30 5 23 12" fill="none" stroke={light} strokeWidth="2.5" strokeLinecap="round" />
      <path d="m78 63 8-7m49 7-8-7" stroke={dark} strokeWidth="4" strokeLinecap="round" />
      </g>
    </g>
  );

  if (species === 'dog') return (
    <g>
      <g className="companion-tail">
        <path d="M58 148q-22-12-24-31-1-12 9-14 11-2 15 12l18 25" fill="none" stroke={fur} strokeWidth="15" strokeLinecap="round" />
      </g>
      <path d="M58 142q24-28 69-22 38 5 53 27l-5 35q-23 17-81 13-27-2-42-17z" fill={fur} />
      {pattern === 'spotted' && <g fill={markingColor}><ellipse cx="76" cy="158" rx="8" ry="5" transform="rotate(-20 76 158)" /><ellipse cx="103" cy="174" rx="6" ry="4" /><ellipse cx="139" cy="154" rx="9" ry="5" transform="rotate(18 139 154)" /><circle cx="128" cy="99" r="3" /></g>}
      <path d="M91 150q28-16 58 2l12 47h-59z" fill={belly} />
      <path d="M72 174v27q0 8 8 8h8l4-31m48 0 3 31h13q7-1 6-9l-3-26" fill={fur} />
      <path d="M75 203h13m61 0h12" stroke={shade} strokeWidth="4" strokeLinecap="round" />
      <path d="M105 122q5-22 28-29l35 11q15 11 11 34l-22 26q-26-1-48-18z" fill={fur} />
      <g className="companion-ears dog-ears">
        <path d="M120 105q-10-36 7-44 19-9 28 13 7 19-3 38m25 1q14-31 31-23 17 8 5 31-8 15-24 20" fill={fur} />
        <path d="M126 94q-3-17 5-19 8-1 12 19m38 12q8-15 15-11 6 4-2 15-6 7-12 8" fill={accent} opacity=".72" />
      </g>
      <path d="M151 105q12 5 23 19l21 8q6 4 0 10l-18 12q-19 7-38-8-11-9-12-22z" fill={light} />
      <ellipse className="companion-eye" cx="153" cy="105" rx="5.5" ry="7" fill="#302e2b" />
      <circle cx="155" cy="102" r="2" fill="#fffdf8" />
      <ellipse cx="194" cy="132" rx="7" ry="5" fill={dark} />
      <path d="M190 138q-10 8-19 2" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" />
      <path d="M162 147q-11 7-20 5m34 1q-8 9-16 10" fill="none" stroke="#fff1df" strokeWidth="4" strokeLinecap="round" />
      <path d="M104 137q-8 12-8 25m18-27q-4 13-3 25" fill="none" stroke={shade} strokeWidth="3" strokeLinecap="round" opacity=".5" />
    </g>
  );

  if (species === 'rabbit') return (
    <g>
      <g className="companion-ears rabbit-ears">
        <path d="M79 91C52 59 44 10 63 5c20-6 34 47 39 83m26 5c-5-42 4-80 22-79 20 1 16 47 2 80" fill={fur} />
        <path d="M76 64C62 39 57 19 64 16c8-3 19 29 24 49m43-1c-1-29 5-43 12-42 9 2 5 30 1 49" fill="#e9b9b2" />
      </g>
      <ellipse cx="109" cy="156" rx="38" ry="53" fill={fur} />
      {pattern === 'spotted' && <g fill={markingColor}><ellipse cx="81" cy="151" rx="10" ry="13" /><ellipse cx="137" cy="166" rx="9" ry="12" /><ellipse cx="102" cy="89" rx="7" ry="10" /></g>}
      <ellipse cx="75" cy="185" rx="30" ry="25" fill={fur} />
      <ellipse cx="145" cy="186" rx="29" ry="25" fill={fur} />
      <ellipse cx="108" cy="166" rx="23" ry="35" fill={belly} />
      <path d="M92 186q-5 17-4 22h20l3-25m20 1 3 24h18q1-8-7-22" fill={fur} />
      <ellipse cx="95" cy="204" rx="17" ry="8" fill={light} />
      <ellipse cx="145" cy="204" rx="17" ry="8" fill={light} />
      <circle cx="164" cy="152" r="12" fill={light} />
      <ellipse cx="109" cy="104" rx="43" ry="39" fill={fur} />
      <ellipse cx="109" cy="122" rx="24" ry="17" fill={light} />
      <Eyes left={91} right={128} y={101} radius={7} />
      <ellipse className="rabbit-nose" cx="109" cy="120" rx="5" ry="4" fill={accent} />
      <path d="M109 124q-7 8-13 3m13-3q7 8 13 3M85 82q7-6 14-3m29 0q7-3 14 3" fill="none" stroke={dark} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M96 124l-17-2m17 8-18 3m47-9 17-2m-17 8 18 3" fill="none" stroke={light} strokeWidth="2" strokeLinecap="round" />
    </g>
  );

  if (species === 'hamster') return (
    <g>
      <ellipse cx="109" cy="164" rx="51" ry="49" fill={fur} />
      {pattern === 'banded' && <path d="M72 145q37 14 74-1l8 13q-38 19-88 1z" fill={markingColor} opacity=".82" />}
      <ellipse cx="109" cy="176" rx="30" ry="34" fill={belly} />
      <ellipse cx="75" cy="202" rx="17" ry="9" fill={light} />
      <ellipse cx="143" cy="202" rx="17" ry="9" fill={light} />
      <g className="companion-ears hamster-ears">
        <circle cx="78" cy="76" r="13" fill={fur} />
        <circle cx="140" cy="76" r="13" fill={fur} />
      </g>
      <circle cx="78" cy="76" r="7" fill="#edb4a5" />
      <circle cx="140" cy="76" r="7" fill="#edb4a5" />
      <ellipse cx="109" cy="108" rx="42" ry="38" fill={fur} />
      <g className="hamster-cheeks">
        <ellipse cx="76" cy="119" rx="20" ry="17" fill={light} />
        <ellipse cx="142" cy="119" rx="20" ry="17" fill={light} />
      </g>
      <Eyes left={90} right={129} y={99} radius={6} />
      <ellipse cx="109" cy="120" rx="5" ry="4" fill={accent} />
      <path d="M109 124q-5 7-10 3m10-3q5 7 10 3" fill="none" stroke={dark} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M82 72q8-5 15-3m26 0q8-2 15 3" fill="none" stroke="#fff1d8" strokeWidth="4" strokeLinecap="round" />
      <path d="M89 184q-7 6-4 13m37-13q7 6 4 13" fill="none" stroke={light} strokeWidth="5" strokeLinecap="round" />
      <path className="hamster-paws" d="M91 159q6-14 17-11l7 8m20 3q-6-14-17-11l-7 8" fill="none" stroke={light} strokeWidth="7" strokeLinecap="round" />
      <path className="hamster-food" d="M106 149q3-11 8-6 7 7 1 15-6 7-10 0z" fill="#c89d51" stroke="#92713d" strokeWidth="2" />
      <path d="m108 148 5 8" stroke="#f4d28a" strokeWidth="2" strokeLinecap="round" />
    </g>
  );

  if (species === 'guinea-pig') return (
    <g>
      <path className="guinea-pig-body" d="M34 166q3-35 31-45 40-17 91-1 35 11 35 39 0 32-37 41-50 11-95-2-29-8-25-32z" fill={fur} />
      {pattern === 'tricolor' && <><path d="M50 145q18-24 38-20 13 4 17 20-12 17-34 21-20-4-21-21z" fill={markingColor} /><path d="M119 159q17-19 34-12 17 8 18 21-13 18-33 14-17-5-19-23z" fill={fur} /></>}
      <path d="M43 149q17-28 42-29 17 2 25 25-2 23-25 32-31 6-43-9m61-24q15-24 34-18 17 5 20 21-7 22-34 20-19-4-20-23z" fill={light} />
      <path d="M58 192v11m15-12v13m62-11v11m14-13v13" stroke={shade} strokeWidth="6" strokeLinecap="round" />
      <g className="companion-ears">
        <ellipse cx="144" cy="112" rx="11" ry="13" fill={fur} />
        <ellipse cx="145" cy="113" rx="6" ry="8" fill="#e9b9aa" />
      </g>
      <path d="M118 131q8-30 34-29 26 2 32 27l-11 30q-24 13-47-1-15-9-8-27z" fill={fur} />
      <path d="M129 130q11-17 22-12 14 6 12 23-7 15-21 16-18-8-13-27z" fill={light} />
      <ellipse className="companion-eye" cx="151" cy="124" rx="5" ry="6" fill="#302e2b" />
      <circle cx="153" cy="122" r="1.8" fill="#fffdf8" />
      <ellipse className="guinea-nose" cx="178" cy="145" rx="6" ry="4" fill={accent} />
      <path d="M177 149q-7 6-13 2m9 10-17-3m17 9-18 3m19-18 13-3m-13 9 14 2" fill="none" stroke={light} strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );

  if (species === 'fox') return (
    <g>
      <g className="companion-tail">
        <path d="M76 160q-39-30-47-8-7 19 14 35 25 18 57 8l17-17z" fill={fur} />
        <path d="M31 151q-14 3-10 15 4 13 19 18-9-17-9-33z" fill={light} />
      </g>
      <path d="M75 151q29-20 69-12 23 5 30 25l-10 22q-41 22-91 4z" fill={fur} />
      {pattern === 'cross' && <path d="M91 143q29-18 59-4l14 16q-26-10-47 1l-24 21-12-9z" fill={markingColor} opacity=".88" />}
      <path d="M91 153q24-9 42-1l21 32q-27 19-60 3z" fill={light} />
      <path d="M91 179v26h-12l-6-27m65 1 4 26h-13l-9-25" fill={fur} />
      <path d="M76 202h15m53 0h13" stroke={dark} strokeWidth="4" strokeLinecap="round" />
      <path d="M121 105q-8-27 3-58 4-10 11 0l17 30q20-6 32 8 13 16 4 35l-23 23q-28-4-44-20z" fill={fur} />
      <path d="m126 76 1-24 14 26m24 7 14 7-5 20" fill={dark} />
      <path d="M139 119q20-19 47-5 10 6 6 15-18 18-42 9-14-6-11-19z" fill={light} />
      <path d="M146 86q8-7 15-4" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" />
      <ellipse className="companion-eye" cx="153" cy="94" rx="5" ry="6" fill="#302e2b" />
      <circle cx="155" cy="92" r="1.8" fill="#fffdf8" />
      <ellipse cx="190" cy="128" rx="6" ry="4" fill={dark} />
      <path d="M186 134q-12 8-24 2m25 2 7 5" fill="none" stroke={dark} strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );

  if (species === 'red-panda') return (
    <g>
      <g className="companion-tail">
        <path d="M84 160q-26-26-52-14-23 11-12 34 10 20 36 13 18-5 32-20" fill="none" stroke={fur} strokeWidth="28" strokeLinecap="round" />
        <path d="M28 148q-13 10-8 22m20 20q11 6 21 2m-5-46q10-2 17 4" fill="none" stroke={dark} strokeWidth="9" strokeLinecap="round" />
        <path d="M28 148q-13 10-8 22m20 20q11 6 21 2m-5-46q10-2 17 4" fill="none" stroke={light} strokeWidth="3" strokeLinecap="round" />
      </g>
      <path d="M63 150q25-24 68-19 30 3 42 24l-7 31q-37 22-91 8-24-7-22-44z" fill={fur} />
      <path d="M82 153q19-16 40-8l16 42q-26 16-50 5z" fill={light} />
      <path d="M76 176v28q9 8 19 2l4-34m42-2 3 34q12 7 20-2v-29" fill={dark} />
      <path d="M78 204h16m49 0h17" stroke={shade} strokeWidth="5" strokeLinecap="round" />
      <path d="M125 106q-4-29 15-35 23-8 37 12 13 20 3 41l-20 26q-27 3-42-14z" fill={fur} />
      <ellipse cx="139" cy="76" rx="12" ry="13" fill={fur} />
      <ellipse cx="170" cy="80" rx="12" ry="13" fill={fur} />
      <ellipse cx="140" cy="77" rx="6" ry="7" fill={light} />
      <ellipse cx="170" cy="81" rx="6" ry="7" fill={light} />
      <path d="M128 111q12-19 27-7l3 13q-13 11-31 5m29-18q17-11 27 8l-3 12q-16 6-28-5" fill={light} />
      <path d="M137 110q7-6 13-2m15 2q7-6 13 2" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" />
      <ellipse className="companion-eye" cx="146" cy="111" rx="4.5" ry="6" fill="#302e2b" />
      <ellipse className="companion-eye" cx="167" cy="111" rx="4.5" ry="6" fill="#302e2b" />
      <ellipse cx="157" cy="130" rx="6" ry="4" fill={dark} />
      <path d="M157 134q-7 7-13 2m13-2q7 7 13 2" fill="none" stroke={dark} strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );

  if (species === 'hedgehog') return (
    <g>
      <path d="M49 172q9-37 47-45 47-11 79 21 13 14 9 33-4 21-33 25H75q-33-5-26-34z" fill={light} />
      <path className="hedgehog-quills" d="m51 164-12-23 24 6-5-30 24 19 4-35 22 26 15-31 14 32 27-22-3 32 25-8-14 25-19 14-50-8-42 15z" fill={shade} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
      <path d="m60 139 13 9m2-32 16 23m15-29 8 24m18-21-1 24m24-16-12 22" fill="none" stroke={light} strokeWidth="3" strokeLinecap="round" />
      <path d="M127 139q21-10 43 2 16 9 13 22-11 19-41 12-25-7-15-36z" fill={light} />
      <ellipse cx="145" cy="124" rx="7" ry="8" fill={fur} />
      <ellipse cx="133" cy="143" rx="8" ry="9" fill={fur} />
      <ellipse cx="134" cy="144" rx="4" ry="5" fill="#d9b795" />
      <ellipse className="companion-eye" cx="158" cy="151" rx="4.5" ry="5.5" fill="#302e2b" />
      <circle cx="159" cy="149" r="1.8" fill="#fffdf8" />
      <ellipse cx="181" cy="158" rx="7" ry="5" fill="#4a3730" />
      <path d="M178 165q-9 6-17 2" fill="none" stroke={dark} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M69 199q9 5 20 1m46 2q9 4 17 0" fill="none" stroke={shade} strokeWidth="5" strokeLinecap="round" />
    </g>
  );

  if (species.startsWith('cockatiel')) return (
    <g>
      <g className="companion-tail">
        <path d="M125 151q22 33 45 69 3 5 8 2l-36-82zm-9 5q7 36 17 70 1 5 6 5l-5-81zm-9 0q-7 34-10 65 0 6 5 8l17-72z" fill={bird.body} stroke={bird.wingEdge} strokeWidth="2" strokeLinejoin="round" />
        <path d="M144 168q13 28 28 47m-49-33q5 24 11 42m-30-38q-4 22-6 39" fill="none" stroke={bird.feather} strokeWidth="3" strokeLinecap="round" />
      </g>
      <ellipse cx="110" cy="151" rx="45" ry="56" fill={fur} />
      {pattern === 'pied' && <path d="M75 132q19-16 31-4l-2 22q-14 8-29-2z" fill={bird.chest} opacity=".9" />}
      <path d="M87 95q-4 18 2 34 15 16 34 0 9-15 5-33-19 8-41-1z" fill={bird.head} />
      <path d="M79 121q28-20 58 0l15 42q-21 28-68 5z" fill={bird.chest} />
      <path d="M88 102q20 13 42 0" fill="none" stroke={bird.crestEdge} strokeWidth="3" strokeLinecap="round" opacity=".55" />
      <g className="cockatiel-wing cockatiel-wing-left">
        <path d="M77 125q-31 10-26 48 15 20 39 10l13-36z" fill={bird.wing} stroke={bird.wingEdge} strokeWidth="3" />
        {pattern === 'pied' && <path d="M58 151q12-12 30-7l10 15q-13 13-30 7z" fill={bird.chest} opacity=".92" />}
        <path d="M59 161q16 4 31 16 8-4 13-13-15-17-33-23m-6 3q15 4 29 15m-22-29q13 3 24 12" fill="none" stroke={bird.feather} strokeWidth="4" strokeLinecap="round" />
        {bird.pearl && <path d="M62 160q9 0 14 7m-2-29q10 2 17 9m-17 42q9 0 15-6" fill="none" stroke={bird.pearl} strokeWidth="4" strokeLinecap="round" />}
      </g>
      <g className="cockatiel-wing cockatiel-wing-right">
        <path d="M143 125q31 10 26 48-15 20-39 10l-13-36z" fill={bird.wing} stroke={bird.wingEdge} strokeWidth="3" />
        {pattern === 'pied' && <path d="M162 151q-12-12-30-7l-10 15q13 13 30 7z" fill={bird.chest} opacity=".92" />}
        <path d="M161 161q-16 4-31 16-8-4-13-13 15-17 33-23m6 3q-15 4-29 15m22-29q-13 3-24 12" fill="none" stroke={bird.feather} strokeWidth="4" strokeLinecap="round" />
        {bird.pearl && <path d="M158 160q-9 0-14 7m2-29q-10 2-17 9m17 42q-9 0-15-6" fill="none" stroke={bird.pearl} strokeWidth="4" strokeLinecap="round" />}
      </g>
      <path d="M90 190q-3 12-14 18m54-18q3 12 14 18" fill="none" stroke={bird.foot} strokeWidth="4" strokeLinecap="round" />
      <path d="M76 207h15m39 0h15m-38 0-5 5m5-5 1 6m37-6 5 5m-5-5-1 6" fill="none" stroke={bird.foot} strokeWidth="3.5" strokeLinecap="round" />
      <g className="cockatiel-head">
        <g className="cockatiel-crest">
          <path d="M91 56Q72 20 87 14q13-5 21 39m-9 5Q99 11 112 8q14-1 9 48m-4 1q14-36 28-30 12 6-8 36" fill={bird.crest} stroke={bird.crestEdge} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M87 22q10 15 12 31m15-36q2 16 1 32m27-10q-11 9-17 18" fill="none" stroke={bird.crestLight} strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <path d="M75 77q4-34 34-37 31 3 35 37-3 31-35 36-31-5-34-36z" fill={bird.head} />
        <ellipse cx="83" cy="89" rx="11" ry="10" fill={bird.cheek} />
        <ellipse cx="136" cy="89" rx="11" ry="10" fill={bird.cheek} />
        <ellipse cx="80" cy="86" rx="4" ry="3" fill={bird.cheekLight} opacity=".7" />
        <ellipse cx="133" cy="86" rx="4" ry="3" fill={bird.cheekLight} opacity=".7" />
        <ellipse className="companion-eye companion-eye-left" cx="96" cy="72" rx="5" ry="6" fill="#302e2b" />
        <ellipse className="companion-eye companion-eye-right" cx="123" cy="72" rx="5" ry="6" fill="#302e2b" />
        <circle cx="97" cy="70" r="1.8" fill="#fffdf8" />
        <circle cx="124" cy="70" r="1.8" fill="#fffdf8" />
        <path d="M103 80q10-8 21-1l-9 19q-4 4-8-1-5-8-4-17z" fill={bird.beak} stroke={bird.beakEdge} strokeWidth="2" strokeLinejoin="round" />
        <path d="M108 89q7 4 12-2m-13-3q4-5 9-3" fill="none" stroke={bird.beakLight} strokeWidth="2" strokeLinecap="round" />
      </g>
      <path d="M70 111q17 7 27 3m39 0q10 4 20-3M91 182q18 8 37 0" fill="none" stroke={bird.feather} strokeWidth="2.5" strokeLinecap="round" opacity=".65" />
      {bird.pearl && <path d="M88 136q8-7 16 0m-10 9q8-6 16 1m8-10q8-6 16 0m-12 10q8-6 16 1" fill="none" stroke={bird.pearl} strokeWidth="3" strokeLinecap="round" />}
    </g>
  );

  if (species === 'bear') return (
    <g>
      <path d="M46 151q12-32 48-38 51-9 83 21 17 16 11 39-7 21-35 25H74q-39-5-28-47z" fill={fur} />
      <path d="M112 145q29-10 48 10l8 40h-49z" fill={belly} />
      <path d="M70 174v28q0 7 8 7h8l6-31m54-1 4 32h13q8-1 7-9l-3-28" fill={fur} />
      <path d="M73 204h14m62 0h14" stroke={shade} strokeWidth="5" strokeLinecap="round" />
      <path d="M125 116q4-29 30-32 28 1 37 25l-4 34q-19 18-51 8-20-10-12-35z" fill={fur} />
      <circle cx="139" cy="87" r="12" fill={fur} />
      <circle cx="173" cy="88" r="12" fill={fur} />
      <circle cx="139" cy="88" r="5" fill={light} />
      <circle cx="173" cy="89" r="5" fill={light} />
      <path d="M144 122q18-20 38-2 8 9 2 19-18 14-38 2-9-8-2-19z" fill={light} />
      <ellipse className="companion-eye" cx="151" cy="109" rx="4.5" ry="6" fill="#302e2b" />
      <circle cx="153" cy="107" r="1.8" fill="#fffdf8" />
      <ellipse cx="181" cy="132" rx="6" ry="4.5" fill={dark} />
      <path d="M178 138q-8 6-15 2" fill="none" stroke={dark} strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );

  if (species === 'panda') return (
    <g>
      <path d="M63 146q24-25 67-20 36 4 48 31l-9 37q-37 20-88 8-26-7-25-56z" fill={light} />
      <path d="M78 152q15-14 28-4l5 51q-14 10-25 2zm55-4q14-8 26 3l2 49q-13 8-25-1z" fill={dark} />
      <ellipse cx="86" cy="204" rx="19" ry="8" fill={dark} />
      <ellipse cx="148" cy="204" rx="19" ry="8" fill={dark} />
      <path d="M85 148q23-21 49-9l10 44q-29 23-58 0z" fill="#fffdf5" />
      <ellipse cx="109" cy="91" rx="43" ry="39" fill={light} />
      <circle cx="78" cy="64" r="15" fill={dark} />
      <circle cx="140" cy="64" r="15" fill={dark} />
      <path d="M69 88q16-14 33-5l4 20q-15 14-34 6zm40-5q17-9 34 5l-3 21q-20 8-35-6z" fill={dark} />
      <ellipse cx="105" cy="102" rx="5.5" ry="7" fill="#302e2b" />
      <ellipse cx="128" cy="102" rx="5.5" ry="7" fill="#302e2b" />
      <circle cx="107" cy="100" r="2" fill="#fffdf8" />
      <circle cx="130" cy="100" r="2" fill="#fffdf8" />
      <ellipse cx="117" cy="118" rx="7" ry="5" fill={dark} />
      <path d="M117 123q-7 8-14 2m14-2q7 8 14 2" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" />
    </g>
  );

  if (species === 'raccoon') return (
    <g>
      <g className="companion-tail">
        <path d="M154 163c38 17 50-6 39-25-8-14-21-13-31-3" fill="none" stroke={fur} strokeWidth="22" strokeLinecap="round" />
        <path d="M166 145q8-6 15-3m10 3q8-3 13 4m-34 7q8-5 15-2" fill="none" stroke={dark} strokeWidth="7" strokeLinecap="round" />
        <path d="M166 145q8-6 15-3m10 3q8-3 13 4m-34 7q8-5 15-2" fill="none" stroke={light} strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <ellipse cx="109" cy="165" rx="56" ry="58" fill={fur} />
      <ellipse cx="109" cy="179" rx="33" ry="38" fill={light} />
      <ellipse cx="75" cy="205" rx="22" ry="10" fill={dark} />
      <ellipse cx="144" cy="205" rx="22" ry="10" fill={dark} />
      <path d="M70 77 65 42q-1-11 10-4l29 22 30-22q10-7 10 4l-5 35" fill={fur} />
      <ellipse cx="109" cy="101" rx="52" ry="46" fill={fur} />
      <path d="M59 97q22-21 47-7l5 16q-22 15-51 8zm54-7q24-14 48 7l-1 17q-28 7-51-8z" fill={dark} />
      <Eyes left={89} right={130} y={101} radius={6} />
      <ellipse cx="109" cy="121" rx="23" ry="15" fill={light} />
      <ellipse cx="109" cy="117" rx="6" ry="5" fill={dark} />
      <path d="M109 122q-7 8-13 2m13-2q7 8 13 2" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" />
    </g>
  );

  if (species === 'frog') return (
    <g>
      <path d="M57 159q-34-20-43 1-7 18 16 31 16 9 39 0l18-16m76-16q32-20 43 0 9 17-14 31-17 11-39 1l-17-16" fill={fur} stroke={shade} strokeWidth="4" strokeLinejoin="round" />
      <path d="M33 185q-12 3-19 13 12 5 24 0m151-13q12 3 19 13-12 5-24 0" fill="#a9c487" stroke={shade} strokeWidth="3" strokeLinejoin="round" />
      <path d="m25 198-8 6m17-5-3 8m168-9 8 6m-17-5 3 8" stroke={dark} strokeWidth="3" strokeLinecap="round" />
      <path d="M59 150q-9-16-4-27m106 27q9-16 4-27" fill="none" stroke="#c7dc9e" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="109" cy="161" rx="67" ry="48" fill={fur} stroke={shade} strokeWidth="3" />
      {pattern === 'freckles' && <g fill={markingColor} opacity=".82"><circle cx="67" cy="147" r="3" /><circle cx="84" cy="159" r="2.5" /><circle cx="151" cy="146" r="3" /><circle cx="137" cy="161" r="2.5" /><circle cx="58" cy="164" r="2" /><circle cx="160" cy="164" r="2" /></g>}
      <path d="M61 160q-6 29 10 49 37 15 75 0 18-18 10-49-46 17-95 0z" fill={belly} />
      <path d="M63 163q-10-25 3-42 16-18 43-10 27-8 45 10 13 18 3 42-46 21-94 0z" fill={fur} stroke={shade} strokeWidth="3" />
      <g className="frog-eye-stalks">
        <path d="M73 125q-7-29 6-38 12-7 21 9l2 28m20 1 2-29q9-16 21-9 13 9 6 38" fill={fur} stroke={shade} strokeWidth="4" strokeLinecap="round" />
        <ellipse className="companion-eye" cx="86" cy="91" rx="15" ry="17" fill="#dce8b6" stroke={shade} strokeWidth="3" />
        <ellipse className="companion-eye" cx="137" cy="91" rx="15" ry="17" fill="#dce8b6" stroke={shade} strokeWidth="3" />
        <ellipse cx="88" cy="94" rx="5" ry="8" fill={dark} />
        <ellipse cx="135" cy="94" rx="5" ry="8" fill={dark} />
        <circle cx="89" cy="91" r="2" fill="#fffdf8" />
        <circle cx="136" cy="91" r="2" fill="#fffdf8" />
      </g>
      <path d="M61 139q48 26 96 0" fill="none" stroke={dark} strokeWidth="4" strokeLinecap="round" />
      <path className="frog-throat" d="M79 171q30 23 60 0 2 20-30 25-32-5-30-25z" fill="#c6d39a" opacity=".8" />
      <path d="M65 177q-12 8-20 6m110-6q12 8 20 6" fill="none" stroke="#dce8b6" strokeWidth="4" strokeLinecap="round" />
      <path d="m46 182-12 5m140-5 12 5" stroke={shade} strokeWidth="3" strokeLinecap="round" />
    </g>
  );

  return (
    <g>
      <ellipse cx="109" cy="168" rx="65" ry="48" fill={fur} />
      <ellipse cx="109" cy="181" rx="38" ry="26" fill={light} />
      <ellipse cx="68" cy="204" rx="23" ry="11" fill={fur} />
      <ellipse cx="150" cy="204" rx="23" ry="11" fill={fur} />
      <path d="M69 82q-6-28 12-30 17-1 20 21m25 0q3-22 20-21 18 2 12 30" fill={fur} />
      <circle cx="83" cy="54" r="20" fill={light} />
      <circle cx="136" cy="54" r="20" fill={light} />
      <ellipse cx="109" cy="103" rx="49" ry="43" fill={fur} />
      <ellipse cx="83" cy="57" rx="8" ry="9" fill="#e6c6a9" />
      <ellipse cx="136" cy="57" rx="8" ry="9" fill="#e6c6a9" />
      <Eyes left={88} right={130} y={99} radius={7} />
      <ellipse cx="109" cy="119" rx="6" ry="5" fill={dark} />
      <path d="M109 124q-8 8-15 2m15-2q8 8 15 2" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" />
      <circle cx="67" cy="125" r="3" fill={accent} />
      <circle cx="151" cy="125" r="3" fill={accent} />
    </g>
  );
}

export default function PetCharacter({ species = '🐱', variant, reaction = 'idle', stage = 1 }) {
  const instanceId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const furId = `companion-fur-${instanceId}`;
  const bellyId = `companion-belly-${instanceId}`;
  const shadowId = `companion-shadow-${instanceId}`;
  const pet = petBySpecies[species] || petBySpecies['🐱'];
  const speciesKey = pet.parentKey || pet.key;
  const selectedVariant = variant || pet.legacyVariant || getDefaultPetVariant(species);
  const coatVariant = petVariants[speciesKey]?.find(item => item.id === selectedVariant) || petVariants[speciesKey]?.[0];
  const look = { ...looks[speciesKey], ...coatVariant };
  const bird = cockatielLooks[coatVariant?.bird] || cockatielLooks.cockatiel;
  const fur = `url(#${furId})`;
  const belly = `url(#${bellyId})`;
  const light = look.light;
  const cockatiel = speciesKey === 'cockatiel';

  return (
    <svg
      className={`pet-character pet-species-${speciesKey} pet-reaction-${reaction} pet-stage-${Math.min(stage, 5)}`}
      viewBox="0 0 220 230"
      role="img"
      aria-label={pet.name}
    >
      <defs>
        <radialGradient id={furId} cx="38%" cy="28%" r="75%">
          <stop offset="0%" stopColor={look.highlight} />
          <stop offset="28%" stopColor={look.light} />
          <stop offset="68%" stopColor={look.fur} />
          <stop offset="100%" stopColor={look.shade} />
        </radialGradient>
        <linearGradient id={bellyId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#fff5e5" />
          <stop offset="65%" stopColor={look.light} />
          <stop offset="100%" stopColor={look.shade} stopOpacity=".45" />
        </linearGradient>
        <filter id={shadowId} x="-40%" y="-100%" width="180%" height="300%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <ellipse cx="110" cy="214" rx="60" ry="7" fill="#40372e" opacity=".19" filter={`url(#${shadowId})`} />
      {stage >= 4 && (cockatiel
        ? <path className="companion-cape" d="M88 151q22 15 44 0l-3 25q-20 11-39 0z" fill="#72866c" opacity=".8" />
        : <path className="companion-cape" d="M65 150q44 17 88 0l-10 43q-34 17-68 0z" fill="#72866c" opacity=".85" />)}
      <g className="animal-form">
        <AnimalArt species={speciesKey} fur={fur} light={light} dark={look.dark} accent={look.accent} belly={belly} shade={look.shade} bird={bird} pattern={look.pattern} markingColor={look.markingColor || look.dark} />
      </g>
      {stage >= 2 && <path d="M78 155q31 18 62 0" fill="none" stroke="#718a63" strokeWidth="5" strokeLinecap="round" />}
      {stage >= 3 && <path d={cockatiel ? 'm179 73 4 8 9 2-6 6 1 9-8-4-8 4 2-9-7-6 9-2z' : 'm110 34 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z'} fill="#d4aa68" stroke="#fff1d2" strokeWidth="2" />}
      {stage >= 5 && <><path d="m39 107 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#d5aa69" /><path d="m174 91 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#d5aa69" /></>}
    </svg>
  );
}
