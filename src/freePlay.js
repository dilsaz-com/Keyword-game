export const FREE_PLAY_WORLDS = [
  {
    id: "neon",
    title: { tr: "Neon Yarışı", en: "Neon Racing" },
    description: {
      tr: "Nitro bas, ışıklı şehirde rekoruna doğru yarış.",
      en: "Hit the nitro and race for a new record through the neon city.",
    },
    text: {
      tr: "Neon şehir gece boyunca parlar. Yarış arabam virajlara girer ve nitro ışıkları yolu aydınlatır. Her doğru tuş hızımı artırır. Bitiş çizgisine ulaşmak için ritmimi korur, ışıklı yolda dikkatle ilerlerim.",
      en: "The neon city glows through the night. My racing car takes each turn as the nitro lights up the road. Every correct key makes me faster. I keep my rhythm, watch the bright lanes, and race toward the finish line.",
    },
    focus: {
      tr: "Nitro ve neon pist",
      en: "Nitro and neon lanes",
    },
    color: "#58f4ef",
  },
  {
    id: "dinosaur",
    title: { tr: "Dinozor Adası", en: "Dinosaur Island" },
    description: {
      tr: "Zıpla, koş ve volkanların arasındaki yolu keşfet.",
      en: "Run, jump, and explore the trail between the volcanoes.",
    },
    text: {
      tr: "Minik dinozorum adanın yeşil patikasında koşar. Uzakta volkanlar yükselir, sıcak taşlar gökyüzüne uçar. Bir kütüğün üzerinden zıplar, uzun kuyruğunu sallayıp yoluna devam eder. Her tuş onu yeni bir keşfe taşır.",
      en: "My little dinosaur runs along the island trail. Volcanoes rise in the distance and warm rocks dance in the sky. The dino jumps over a log, swings its long tail, and races on. Every key leads to a new discovery.",
    },
    focus: {
      tr: "Koş, zıpla, keşfet",
      en: "Run, jump, explore",
    },
    color: "#b1ed68",
  },
  {
    id: "pirate",
    title: { tr: "Korsan Hazinesi", en: "Pirate Treasure" },
    description: {
      tr: "Dalgaları aş, altın sandıkların izini sür.",
      en: "Ride the waves and follow the trail to golden treasure.",
    },
    text: {
      tr: "Korsan gemim mavi dalgaların üzerinde sallanır. Yelkenler rüzgarla dolar, martılar altın adayı gösterir. Güvertede parlayan bir hazine haritası buluruz. Mürettebat kürek çekerken doğru tuşlarla sandığa yaklaşırız.",
      en: "My pirate ship rocks on the blue waves. The sails catch the wind and gulls circle above the golden island. A bright treasure map waits on deck. The crew rows together as each correct key brings us closer to the chest.",
    },
    focus: {
      tr: "Gemi, dalgalar ve hazine",
      en: "Ship, waves, and treasure",
    },
    color: "#ffc568",
  },
  {
    id: "candy",
    title: { tr: "Şeker Dünyası", en: "Candy World" },
    description: {
      tr: "Renkli şeker yolunda ilerle, konfeti yağmurunu başlat.",
      en: "Race along the candy trail and set off a shower of confetti.",
    },
    text: {
      tr: "Renkli şeker dünyasında yumuşak tepeler ve lolipop ağaçları var. Neşeli dostum jelibon yolda zıplar, rengarenk şekerleri toplar. Her doğru tuşla konfeti havaya uçar. Birlikte gökkuşağı köprüsüne doğru ilerleriz.",
      en: "Candy hills and lollipop trees fill this colorful world. My cheerful gummy friend bounces down the trail and gathers sweets. Each correct key sends confetti dancing into the air. Together we head for the rainbow bridge.",
    },
    focus: {
      tr: "Jelibon dost ve konfeti",
      en: "Gummy pal and confetti",
    },
    color: "#ff8ed4",
  },
  {
    id: "magic",
    title: { tr: "Sihir Akademisi", en: "Magic Academy" },
    description: {
      tr: "Büyülü küreleri uyandır, akademinin sırlarını öğren.",
      en: "Wake the magic orbs and uncover the academy's secrets.",
    },
    text: {
      tr: "Sihir akademisinin kuleleri yıldızlı göğe uzanır. Genç büyücü değneğini kaldırıp parlayan küreleri uyandırır. Işık kıvılcımları taş yolda dans eder. Her doğru tuş yeni bir büyü öğretir ve gizli kapıyı aralar.",
      en: "The academy towers reach into a starry sky. A young wizard lifts a wand and wakes the shining orbs. Sparks of light dance along the stone path. Each correct key teaches a new spell and opens a hidden door.",
    },
    focus: {
      tr: "Büyü, küre ve ışık",
      en: "Spells, orbs, and light",
    },
    color: "#c59aff",
  },
  {
    id: "snow",
    title: { tr: "Kar Macerası", en: "Snow Adventure" },
    description: {
      tr: "Rampalardan süzül, karlı dağ yolunu tamamla.",
      en: "Glide over the ramps and ride the snowy mountain trail.",
    },
    text: {
      tr: "Snowboardumla karlı dağdan aşağı süzülürüm. Önümde rampalar, çam ağaçları ve yumuşak kar var. Dengemi korur, havada küçük bir dönüş yaparım. Her doğru tuş beni vadideki sıcak kulübeye biraz daha yaklaştırır.",
      en: "I glide down the snowy mountain on my snowboard. Ramps, pine trees, and soft powder line the trail. I keep my balance and spin once in the air. Every correct key takes me closer to the warm cabin in the valley.",
    },
    focus: {
      tr: "Snowboard ve rampalar",
      en: "Snowboard and ramps",
    },
    color: "#8cdcf4",
  },
];

export function getFreePlayGame(worldId, textLang = "tr") {
  const world = FREE_PLAY_WORLDS.find((item) => item.id === worldId);
  if (!world) return null;
  return {
    id: 0,
    mode: "free-play",
    worldId: world.id,
    title: world.title,
    description: world.description,
    focus: world.focus,
    text: world.text[textLang] || world.text.tr,
  };
}
