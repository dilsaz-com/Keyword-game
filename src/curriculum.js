export const WORLDS = [
  {
    id: "forest",
    name: { tr: "Fısıldayan Orman", en: "Whispering Forest" },
    subtitle: {
      tr: "İlk tuştan ilk maceraya",
      en: "From your first key to your first adventure",
    },
    color: "#94e5a5",
  },
  {
    id: "ocean",
    name: { tr: "Derin Mavi", en: "Deep Blue" },
    subtitle: {
      tr: "Kelimelerin akışını yakala",
      en: "Find your flow with words",
    },
    color: "#8dc9f2",
  },
  {
    id: "space",
    name: { tr: "Yıldız Rotası", en: "Star Route" },
    subtitle: { tr: "Sınırlarının ötesine yaz", en: "Type beyond your limits" },
    color: "#cab1f5",
  },
];

export const KEYBOARDS = {
  "tr-q": [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "*", "-"],
    ["q", "w", "e", "r", "t", "y", "u", "ı", "o", "p", "ğ", "ü"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ş", "i", ","],
    ["z", "x", "c", "v", "b", "n", "m", "ö", "ç", "."],
  ],
  "tr-f": [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "/", "-"],
    ["f", "g", "ğ", "ı", "o", "d", "r", "n", "h", "p", "q", "w"],
    ["u", "i", "e", "a", "ü", "t", "k", "m", "l", "y", "ş", "x"],
    ["j", "ö", "v", "c", "ç", "z", "s", "b", ".", ","],
  ],
  "en-q": [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'"],
    ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"],
  ],
};

const pairs = (letters) =>
  letters
    .map((letter, index) => `${letter}${letters[(index + 1) % letters.length]}`)
    .join(" ");

export function getLessons(layout = "tr-q", textLang = "tr") {
  const keyboard = KEYBOARDS[layout] || KEYBOARDS["tr-q"];
  const turkish = textLang !== "en";
  const home = keyboard[2];
  const homeLeft = home.slice(0, 4);
  const homeRight = home.slice(6, 10).reverse();
  const homeText = `${homeLeft.join(" ")} ${homeRight.join(" ")} ${pairs(homeLeft)} ${pairs(homeRight)} ${homeLeft.join("")} ${homeRight.join("")}`;
  const upper = keyboard[1].slice(0, 10);
  const lower = keyboard[3].slice(0, 7);
  const specs = [
    [
      "forest",
      "Kök sal",
      "Take root",
      "Parmaklarını başlangıç sırasına yerleştir.",
      "Settle your fingers on the home row.",
      homeText,
      "Ana sıra · işaret parmakları referans tuşlarında",
      "Home row · index fingers on the anchor keys",
      10,
    ],
    [
      "forest",
      "Yapraklara uzan",
      "Reach the leaves",
      "Üst sıraya uzan ve ana sıraya dön.",
      "Reach to the top row and return home.",
      `${pairs(upper)} ${upper.join(" ")} ${pairs(upper.slice().reverse())}`,
      "Üst sıra · her tuştan sonra ana sıraya dön",
      "Top row · return to the home position",
      12,
    ],
    [
      "forest",
      "Orman patikası",
      "Forest trail",
      "Alt sıra ile parmaklarının alanını genişlet.",
      "Explore the bottom row with each finger.",
      `${pairs(lower)} ${lower.join(" ")} ${pairs(lower.slice().reverse())}`,
      "Alt sıra · başparmak boşluk tuşunda",
      "Bottom row · thumb on the space bar",
      14,
    ],
    [
      "forest",
      "İlk keşif",
      "First discovery",
      "Harfleri birleştir, ilk kelimelerini yaz.",
      "Bring letters together into your first words.",
      turkish
        ? "orman yaprak dal yol su kuş göl çam yeşil toprak doğa ışık"
        : "forest leaf tree path water bird lake pine green earth nature light",
      "Kısa kelimeler · ritmini bul",
      "Short words · find your rhythm",
      16,
    ],
    [
      "ocean",
      "Maviye dal",
      "Dive into blue",
      "Dilinin özel harfleriyle yeni bir akış yakala.",
      "Find a new flow with your language.",
      turkish
        ? "ışık ılık kıyı göl gönül küçük çiçek özgür yağmur düş şehir güneş"
        : "ocean current coral reef gentle tide blue water silver shore deep wave",
      turkish
        ? "Türkçe harfler · ı i ö ü ş ç ğ"
        : "Word flow · relaxed, even keystrokes",
      turkish
        ? "Turkish letters · ı i ö ü ş ç ğ"
        : "Word flow · relaxed, even keystrokes",
      18,
    ],
    [
      "ocean",
      "Mercan bahçesi",
      "Coral garden",
      "Büyük harfler için diğer elinle Shift kullan.",
      "Use Shift with the opposite hand for capitals.",
      turkish
        ? "Mavi Deniz Ilık Kıyı Özgür Kuş Güzel Gün İnci Mercan İstanbul"
        : "Blue Ocean Gentle Tide Open Water Silver Fish Quiet Bay Coral Garden",
      "Büyük harf · karşı elinle Shift",
      "Capitals · Shift with the opposite hand",
      20,
    ],
    [
      "ocean",
      "Dalga işaretleri",
      "Wave markers",
      "Noktalama ile kelimelerine nefes ver.",
      "Give words room to breathe with punctuation.",
      turkish
        ? "Deniz sakin. Hava güzel, kıyı sessiz. Hazır mısın? Haydi, devam!"
        : "The sea is calm. The air is warm, the shore is quiet. Ready? Keep going!",
      "Nokta, virgül, soru ve ünlem",
      "Periods, commas, questions and exclamations",
      22,
    ],
    [
      "ocean",
      "Akıntıya katıl",
      "Catch the current",
      "Kısa cümlelerde kesintisiz bir ritim yakala.",
      "Find a steady rhythm through short sentences.",
      turkish
        ? "Dalgalar kıyıya usulca gelir. Mavi bir balık mercanların arasından geçer. Her doğru tuş seni biraz daha ileri taşır."
        : "Waves roll softly to the shore. A blue fish swims through the coral. Every correct key takes you a little further.",
      "Akıcı cümleler · önce doğruluk, sonra hız",
      "Flowing sentences · accuracy before speed",
      24,
    ],
    [
      "space",
      "Kalkış kodu",
      "Launch code",
      "Sayı sırasına uzanarak kalkışa hazırlan.",
      "Reach the number row and prepare for launch.",
      turkish
        ? "1 2 3 4 5 6 7 8 9 0 10 20 30 40 50 2026 123 456 789 100"
        : "1 2 3 4 5 6 7 8 9 0 10 20 30 40 50 2026 123 456 789 100",
      "Sayılar · eller ana sıraya geri döner",
      "Numbers · return your hands to the home row",
      25,
    ],
    [
      "space",
      "Yörüngeye gir",
      "Enter orbit",
      "Kelimeleri, sayıları ve işaretleri birleştir.",
      "Combine words, numbers and punctuation.",
      turkish
        ? "Rota 12, hedef 48. Ekip 3 hazır! Saat 09:30. Kalan yol: 150 km. Görev 7 başlıyor."
        : "Route 12, target 48. Team 3 is ready! Time 09:30. Distance: 150 km. Mission 7 begins.",
      "Sayılar ve noktalama · kontrollü geçişler",
      "Numbers and punctuation · controlled transitions",
      28,
    ],
    [
      "space",
      "Yıldızlar arası",
      "Between the stars",
      "Uzun bir mesajı istikrarlı bir ritimle tamamla.",
      "Complete a longer message with a steady rhythm.",
      turkish
        ? "Gece gökyüzünde binlerce yıldız parlıyor. Küçük gemimiz yeni bir dünyaya doğru ilerliyor. Kaptan, önce doğru rotayı bulur; hız sonra gelir. Derin bir nefes al ve yolculuğun tadını çıkar."
        : "Thousands of stars shine in the night sky. Our small ship travels toward a new world. A captain finds the right course first; speed comes with practice. Take a deep breath and enjoy the journey.",
      "Uzun metin · rahat omuzlar, hafif dokunuşlar",
      "Longer text · relaxed shoulders, a light touch",
      30,
    ],
    [
      "space",
      "Klavye kaşifi",
      "Keyboard explorer",
      "Öğrendiğin her şeyi son görevde birleştir.",
      "Bring everything together in your final mission.",
      turkish
        ? "Görev 12 tamamlanmak üzere! Ormandan okyanusa, oradan yıldızlara uzanan bu yolculukta 10 parmağın birlikte çalıştı. Her gün 5 dakika pratik yap. Kendi hızında ilerle, doğruluğunu koru ve yeni rekoruna doğru yaz."
        : "Mission 12 is almost complete! From the forest to the ocean and out to the stars, all 10 fingers worked together. Practice for 5 minutes each day. Follow your own pace, keep your accuracy high, and type toward your next personal best.",
      "Tüm tuşlar · kendi rekoruna ulaş",
      "All keys · reach your personal best",
      35,
    ],
  ];

  return specs.map(
    (
      [
        worldId,
        trTitle,
        enTitle,
        trDescription,
        enDescription,
        text,
        trFocus,
        enFocus,
        targetWpm,
      ],
      index,
    ) => ({
      id: index + 1,
      worldId,
      title: { tr: trTitle, en: enTitle },
      description: { tr: trDescription, en: enDescription },
      text,
      focus: { tr: trFocus, en: enFocus },
      targetWpm,
    }),
  );
}

// These mappings follow the standard US and Turkish Q/F XKB layouts. Some
// edge keys (TLDE and LSGT) are outside the compact displayed keyboard rows.
const MODIFIERS = {
  "en-q": {
    shift: {
      "~": "`",
      "!": "1",
      "@": "2",
      "#": "3",
      $: "4",
      "%": "5",
      "^": "6",
      "&": "7",
      "*": "8",
      "(": "9",
      ")": "0",
      _: "-",
      "+": "=",
      ":": ";",
      '"': "'",
      "<": ",",
      ">": ".",
      "?": "/",
      "{": "[",
      "}": "]",
      "|": "\\",
    },
    altGr: {},
    edges: ["`", "\\"],
  },
  "tr-q": {
    shift: {
      "!": "1",
      "'": "2",
      "^": "3",
      "+": "4",
      "%": "5",
      "&": "6",
      "/": "7",
      "(": "8",
      ")": "9",
      "=": "0",
      "?": "*",
      _: "-",
      ":": ".",
      ";": ",",
      ">": "<",
    },
    altGr: {
      "@": "q",
      "#": "3",
      $: "4",
      "{": "7",
      "[": "8",
      "]": "9",
      "}": "0",
      "\\": "*",
      "|": "-",
      "€": "e",
    },
    edges: ['"', "<"],
  },
  "tr-f": {
    shift: {
      "*": "+",
      "!": "1",
      '"': "2",
      "^": "3",
      $: "4",
      "%": "5",
      "&": "6",
      "'": "7",
      "(": "8",
      ")": "9",
      "=": "0",
      "?": "/",
      _: "-",
      ":": ".",
      ";": ",",
      ">": "<",
    },
    altGr: {
      "@": "f",
      "#": "3",
      "{": "7",
      "[": "8",
      "]": "9",
      "}": "0",
      "\\": "/",
      "|": "-",
      "€": "e",
    },
    edges: ["+", "<"],
  },
};

export function keyHint(char, layout = "tr-q") {
  if (char === " ") return { key: " ", shift: false, altGr: false, finger: 5 };
  if (typeof char !== "string" || !char.length)
    return { key: null, shift: false, altGr: false, finger: -1 };
  const selected = KEYBOARDS[layout] ? layout : "tr-q";
  const modifiers = MODIFIERS[selected];
  const lower = selected.startsWith("tr")
    ? char.toLocaleLowerCase("tr")
    : char.toLowerCase();
  let key = lower;
  let shift = char !== lower;
  let altGr = false;
  if (Object.hasOwn(modifiers.shift, char)) {
    key = modifiers.shift[char];
    shift = true;
  } else if (Object.hasOwn(modifiers.altGr, char)) {
    key = modifiers.altGr[char];
    shift = false;
    altGr = true;
  }
  const keyboard = KEYBOARDS[layout] || KEYBOARDS["tr-q"];
  const fingerByPosition = [0, 1, 2, 3, 3, 6, 6, 7, 8, 9, 9, 9];
  for (const row of keyboard) {
    const index = row.indexOf(key);
    if (index !== -1)
      return { key, shift, altGr, finger: fingerByPosition[index] };
  }
  if (modifiers.edges.includes(key))
    return { key, shift, altGr, finger: key === "\\" ? 9 : 0 };
  return { key: null, shift: false, altGr: false, finger: -1 };
}

export function fingerFor(char, layout = "tr-q") {
  return keyHint(char, layout).finger;
}

export function scoreResult({ correct = 0, attempts = 0, elapsedMs = 0 } = {}) {
  const safeAttempts = Number.isFinite(attempts)
    ? Math.max(0, Math.floor(attempts))
    : 0;
  const safeCorrect = Number.isFinite(correct)
    ? Math.max(0, Math.min(safeAttempts, Math.floor(correct)))
    : 0;
  const accuracy = safeAttempts
    ? Math.round((safeCorrect / safeAttempts) * 100)
    : 0;
  const wpm =
    Number.isFinite(elapsedMs) && elapsedMs > 0
      ? Math.round(safeCorrect / 5 / (elapsedMs / 60000))
      : 0;
  const ratio = safeAttempts ? safeCorrect / safeAttempts : 0;
  const stars = ratio >= 0.98 ? 3 : ratio >= 0.92 ? 2 : ratio >= 0.85 ? 1 : 0;
  return { wpm, accuracy, stars };
}
