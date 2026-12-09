import { DESCRIPTIONS } from './catDescriptions.js';
// ===== Shared data: cats, shelters, FAQs, reviews =====
export const SHELTERS = {
  qc: 'Quezon City Animal Care and Adoption Center',
  kuna: 'Project Kuna',
  kampon: 'Kapon Ampon',
  paws: 'Philippine Animal Welfare Society',
  cara: 'CARA Welfare Philippines',
};

// Tile background colors (matches the Figma feed)
const BG = { b: 'var(--blue)', o: 'var(--orange)', g: 'var(--green)', y: '#FFCF0F', c: 'var(--cream)', r: 'var(--red)' };
const TEMPS = ['Playful', 'Calm', 'Affectionate', 'Curious', 'Independent'];

// [name, breed, color, ageMonths, sex, vaccinated, neutered, shelter, bg]
const RAW = [
  ['Mochi', 'Puspin', 'White', 8, 'Female', 1, 1, 'qc', 'b'],
  ['Luna', 'Puspin', 'Black', 14, 'Female', 1, 1, 'qc', 'o'],
  ['Oreo', 'Domestic Short Hair', 'Black and White', 24, 'Male', 1, 1, 'qc', 'g'],
  ['Bella', 'Persian', 'Cream', 6, 'Female', 1, 0, 'kuna', 'y'],
  ['Nala', 'Siamese Mix', 'Cream and Brown', 10, 'Female', 1, 1, 'kuna', 'b'],
  ['Tiger', 'Puspin', 'Brown Tabby', 18, 'Male', 1, 1, 'qc', 'o'],
  ['Pepper', 'Puspin', 'Gray', 12, 'Male', 1, 1, 'kuna', 'c'],
  ['Mimi', 'Puspin', 'Calico', 48, 'Female', 1, 1, 'kuna', 'b'],
  ['Ash', 'Puspin', 'Gray', 4, 'Male', 1, 0, 'kuna', 'o'],
  ['Biscuit', 'Scottish Fold', 'Cream', 16, 'Male', 1, 1, 'kampon', 'g'],
  ['Felix', 'Tuxedo', 'Black and White', 40, 'Male', 1, 1, 'kampon', 'o'],
  ['Snowball', 'Puspin', 'White', 9, 'Female', 1, 1, 'kampon', 'b'],
  ['Zeus', 'Maine Coon Mix', 'Brown Tabby', 72, 'Male', 1, 1, 'kampon', 'o'],
  ['Daisy', 'Puspin', 'Tortoiseshell', 6, 'Female', 1, 0, 'kampon', 'g'],
  ['Milo', 'Puspin', 'Orange and White', 20, 'Male', 1, 1, 'paws', 'c'],
  ['Princess', 'Persian', 'White', 34, 'Female', 1, 1, 'paws', 'b'],
  ['Shadow', 'Puspin', 'Black', 24, 'Male', 1, 1, 'paws', 'o'],
  ['Misty', 'Russian Blue Mix', 'Gray', 11, 'Female', 1, 1, 'paws', 'r'],
  ['Rusty', 'Puspin', 'Orange Tabby', 54, 'Male', 1, 1, 'cara', 'g'],
  ['Bean', 'Puspin', 'Calico', 19, 'Female', 1, 1, 'cara', 'y'],
  ['Cookie', 'Puspin', 'Brown and White', 22, 'Female', 1, 1, 'cara', 'g'],
  ['Smokey', 'Puspin', 'Smoke Gray', 42, 'Male', 1, 1, 'cara', 'r'],
  ['Lucky', 'Puspin', 'Black and White', 3, 'Male', 1, 0, 'qc', 'b'],
  ['Hussy', 'Puspin', 'Tuxedo', 13, 'Female', 1, 1, 'cara', 'c'],
  ['Asteroid Destroyer', 'Puspin', 'White and Black', 15, 'Male', 1, 1, 'qc', 'y'],
  ['Chip', 'Puspin', 'Tuxedo', 44, 'Male', 1, 1, 'qc', 'b'],
  ['Gaston', 'Puspin', 'Black', 36, 'Female', 1, 1, 'cara', 'g'],
  ['Ben', 'Puspin', 'Tortoiseshell', 42, 'Female', 1, 1, 'kuna', 'o'],
  ['Brutus', 'Puspin', 'White and Orange', 30, 'Male', 1, 1, 'kuna', 'b'],
  ['Chonky', 'Puspin', 'White and Tabby', 37, 'Female', 1, 1, 'kuna', 'g'],
  ['Dryer Lint', 'Puspin', 'Black', 24, 'Female', 1, 1, 'kuna', 'b'],
  ['Ow', 'Puspin', 'White and Orange', 18, 'Female', 1, 0, 'kampon', 'o'],
  ['Wally Bayola', 'Puspin', 'Orange', 19, 'Male', 1, 1, 'paws', 'y'],
  ['Meowlody', 'Puspin', 'White and Orange', 30, 'Female', 1, 0, 'paws', 'g'],
  ['Purrsephone', 'Puspin', 'Tortoiseshell', 45, 'Female', 1, 1, 'paws', 'b'],
  ['Job', 'Puspin', 'Gray Tabby', 23, 'Male', 1, 1, 'paws', 'o'],
  ['Mimi', 'Puspin', 'Orange', 30, 'Female', 1, 1, 'cara', 'g'],
];

const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const fallbackText = (name, temperament, color, sex) =>
  `Say hello to ${name}, a ${temperament.toLowerCase()} ${color.toLowerCase()} ${sex === 'Female' ? 'girl' : 'boy'} who is hoping for a forever home. ${name} gets along well with people and is ready to settle into a loving household. Send a request form and the shelter will reach out to you about the next steps.`;

// ---- Offline fallback: the original dummy list (used if the back end is not running) ----
const seen = {};
const LOCAL_CATS = RAW.map(([name, breed, color, ageMonths, sex, vacc, neut, sh, bg], i) => {
  seen[name] = (seen[name] || 0) + 1;
  const temperament = TEMPS[i % TEMPS.length];
  const id = seen[name] > 1 ? `${slug(name)}-${seen[name]}` : slug(name);
  return {
    id,
    name, breed, color, ageMonths, sex,
    vaccinated: !!vacc, neutered: !!neut,
    shelter: SHELTERS[sh], temperament,
    bg: BG[bg],
    description: DESCRIPTIONS[id] || fallbackText(name, temperament, color, sex),
  };
});

// ---- Live data from the back end (needs the Vite proxy for /api) ----
let apiCats = null;
try {
  // status=all so name-based ids like "mimi-2" never shift when a cat gets adopted
  const res = await fetch('/api/cats?status=all&limit=50');
  if (res.ok) apiCats = (await res.json()).cats;
} catch {
  /* back end not running */
}

export const LIVE = !!apiCats;
if (!LIVE) console.warn('Back end not reachable: showing offline dummy data.');

const bgById = Object.fromEntries(LOCAL_CATS.map((c) => [c.id, c.bg]));
const BG_CYCLE = Object.values(BG);
const seenApi = {};

const API_CATS = (apiCats || [])
  .slice()
  .sort((a, b) => a.cat_id - b.cat_id)
  .map((c, i) => {
    seenApi[c.name] = (seenApi[c.name] || 0) + 1;
    const base = slug(c.name);
    const id = seenApi[c.name] > 1 ? `${base}-${seenApi[c.name]}` : base;
    const temperament = (c.temperament || TEMPS[i % TEMPS.length]).split(',')[0].trim();
    return {
      id,
      dbId: c.cat_id, // the number the API needs (used by the request form)
      status: c.status,
      name: c.name, breed: c.breed, color: c.color, ageMonths: c.age_months, sex: c.sex,
      vaccinated: !!c.is_vaccinated, neutered: !!c.is_neutered,
      shelter: c.shelter_name, temperament,
      bg: bgById[id] || BG_CYCLE[i % BG_CYCLE.length],
      description: DESCRIPTIONS[id] || c.description || fallbackText(c.name, temperament, c.color || '', c.sex),
    };
  })
  .filter((c) => c.status !== 'adopted'); // adopted cats leave the feed

export const CATS = LIVE ? API_CATS : LOCAL_CATS;

export const ageLabel = (m) => `${m} mos.`;
export const ageGroup = (m) => (m < 12 ? 'Kitten (under 1 yr)' : m < 36 ? 'Young (1-3 yrs)' : 'Adult (3+ yrs)');
export const getCat = (id) => CATS.find((c) => c.id === id);

export const PARTNERS = [
  { key: 'paws', name: 'Philippine Animal Welfare Society', short: 'PAWS', city: 'Quezon City', tint: '#F4F5EF', loc: 'Quezon, City', blurb: "A volunteer-based non-profit, non-governmental organization dedicated to the protection & promotion of the humane treatment of all animals", about: 'PAWS is a volunteer-based, non-profit, donation-funded organization working toward a Philippines where humans and animals live in harmony. It promotes adoption, spay and neuter, and humane treatment of all animals.', address: 'Aurora Boulevard cor. Katipunan Avenue, Loyola Heights Quezon City, Philippines 1108', url: 'https://paws.org.ph/' },
  { key: 'cara', name: 'CARA Welfare Philippines', short: 'CARA', city: 'Marikina City', tint: '#E8EDF3', loc: 'Mandaluyong, Metro Manila', blurb: "A spay/neuter facility, not a shelter. We promote adoption, humane education, and responsible pet ownership.", about: 'CARA is a volunteer-run, donation-funded non-profit working toward a Philippines where humane and stray cats and dogs are safely and compassionately cared for. It rehabilitates, sterilizes, and rehomes rescued animals.', address: '175 Lopez Rizal, Samat Street', url: 'https://www.facebook.com/CARAwelfareph' },
  { key: 'qc', name: 'Quezon City Animal Care and Adoption Center', short: 'QC', city: 'Quezon City', tint: '#FDEEF0', loc: 'Quezon, City', blurb: "A facility dedicated to rescuing, rehabilitating, and rehoming abused and neglected animals.", about: 'Run by the Quezon City Veterinary Department, the center impounds, rehabilitates, and rehomes abandoned and neglected animals. It also offers spay and neuter services and runs adoption and welfare programs.', address: '44 Clemente St., Payatas', url: 'https://www.facebook.com/animalcareandadoptioncenter' },
  { key: 'kapon', name: 'Kapon Ampon', short: 'KA', city: 'Quezon City', tint: '#F4E5E5', loc: 'Quezon, City', blurb: "A non-profit initiative committed to promoting the welfare of cats and creating a more compassionate world for them.", about: 'Kapon Ampon is a non-profit initiative committed to promoting the welfare of cats and creating a more compassionate world for them. Its mission is to make a difference in the lives of the cats we come across.', address: 'Esteban Abada St., Katipunan', url: 'https://www.facebook.com/kapon.ampon' },
  { key: 'bark', name: 'BARK Mission', short: 'BARK', city: 'Metro Manila', tint: '#FCF1F8', loc: 'Metro, Manila', blurb: "A non-profit initiative dedicated to rescuing, facilitating, and advocating for cats and dogs in distress to give all animals and people better lives.", about: 'BARK (Animal Rescue and Kapon Mission) rescues, rehabilitates, and rehomes neglected and distressed cats and dogs, and promotes spay and neuter programs across Metro Manila.', address: 'Metro Manila', url: 'https://www.facebook.com/BARKMission/' },
  { key: 'ampon', name: 'Ampon Alaga', short: 'AA', city: 'Metro Manila', tint: '#F1F3F6', loc: 'Metro, Manila', blurb: "Ampon Alaga is the rescue and adoption project of PETA Asia.", about: 'Ampon Alaga is a rescue-and-adoption endeavor spearheaded by PETA Asia. It rescues stray animals, provides medical care, and finds loving homes for animals in need.', address: 'Makati, Manila', url: 'https://www.facebook.com/AmponAlaga/' },
  { key: 'kuna', name: 'Project Kuna', short: 'KUNA', city: 'Quezon City', tint: '#F4F2EF', loc: 'Quezon, City', blurb: "An organization that focuses on rescuing, rehabilitating, and rehoming abused, neglected, and abandoned animals.", about: 'Project Kuna Animal Rescue is a volunteer-driven, registered non-profit committed to rescuing, rehabilitating, and rehoming abandoned, abused, and at-risk dogs and cats through community support and responsible adoption.', address: 'Esteban Abada St., Katipunan', url: 'https://www.facebook.com/projectkunaanimalrescue' },
  { key: 'hound', name: 'Hound Haven', short: 'HH', city: 'Bulacan', tint: '#F1F3F6', loc: 'Bulacan', blurb: "A non-profit organization to improving and advocating for the lives of military working dogs (MWDs) and contract working dogs (CWDs).", about: "Hound Haven's ultimate goal is to influence public policy and replicate Bobby's Law in the Philippines, promoting the transfer and adoption of working dogs and the comfort of home and the love of family.", address: '353 Pinaglagarian Street, Angat, Bulacan', url: 'https://houndhavenph.org/' },
  { key: 'pawssion', name: 'Pawssion Project', short: 'PP', city: 'Bulacan', tint: '#F4F5EF', loc: 'Bacolod, City', blurb: "A non-profit organization dedicated to animal welfare.", about: 'Pawssion Project is a non-profit organization founded in October 2019 by Malou Perez. It has since rescued over 2,000 abused and abandoned animals and found many of them loving homes.', address: 'Paradise Drive, Tungkong Mangga, City of San Jose Del Monte Bulacan, 3023', url: 'https://pawssionproject.org.ph/' },
  { key: 'biyaya', name: 'Biyaya Animal Sanctuary', short: 'BAS', city: 'Cavite', tint: '#F5F2EE', loc: 'Alfonso, Cavite', blurb: "A rescue facility that provides care and a second chance to thousands of rescued animals.", about: 'Biyaya Animal Sanctuary is a no-kill rescue and rehoming initiative in Cavite. It provides shelter, medical treatment, rehabilitation, and a chance to find permanent homes.', address: 'Alfonso, Cavite', url: 'https://www.facebook.com/biyayaanimalsanctuary/' },
];

export const REVIEWS = [
  { n: 'Erin S.', t: 'A wonderful initiative for anyone looking to adopt! I love how it brings different animal shelters together in one place. The process of finding and connecting with a shelter was smooth, and now my little Luna has found her forever home.' },
  { n: 'Joshua T.', t: "I never thought one little website could lead me to so much happiness! I found my adorable rescue kitty here, and I couldn't be happier. He's now the little boss of our home. Thank you for helping cats find loving families." },
  { n: 'Lady M.', t: "I've always wanted to adopt a cat but never knew where to start. This website made everything so much easier! I found a trusted shelter, connected with them, and now I have the sweetest little fur baby at home." },
  { n: 'Kyle M.', t: 'Browsing cats from many shelters in one feed saved me so much time. The request form was simple and the shelter replied within days.' },
];

export const FAQS = [
  ['How do I adopt a cat?', 'Browse the available cats, choose one you like, and submit an adoption request. The shelter will review it and contact you by email.'],
  ['How long does the application review take?', 'It depends on the shelter. Expect a couple of days to a few weeks. You can contact the shelter directly for a faster process.'],
  ['Can I visit the cat before adopting?', 'Yes. Most shelters schedule meet-and-greets once your request is approved. Ask the shelter about visiting hours.'],
  ['Who can adopt?', 'Adults who can give a cat a safe, loving home. Each shelter sets its own requirements, such as a valid ID or a home check.'],
  ['Do I need landlord permission if I rent?', 'Usually yes. Shelters often ask for proof that your landlord allows pets.'],
  ['Is there an adoption fee?', 'Some shelters charge a small fee to cover vaccines, spay or neuter, and care. The shelter will tell you the exact amount.'],
  ['Are the cats vaccinated and neutered?', 'Each cat profile shows its vaccine and neuter status so you know before you apply.'],
  ['What should I prepare before bringing a cat home?', 'A carrier, litter box, food and water bowls, a scratching post, and a quiet room where your cat can settle in.'],
  ['Can I adopt more than one cat?', 'Yes. Send a separate request form for each cat you wish to adopt.'],
  ['What if the adoption does not work out?', 'Contact the shelter as soon as possible. Most shelters take cats back and will help find a better match.'],
  ['Who runs the shelters listed here?', 'Pawsitively Yours does not run a shelter. We connect you with trusted, vetted partner shelters and rescue groups.'],
];
