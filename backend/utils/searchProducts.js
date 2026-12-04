const STOP_WORDS = new Set(['and', 'or', 'with', 'for', 'the', 'of', 'in', 'by', 'on', 'a', 'an']);

const SYNONYM_GROUPS = [
  ['smartwatch', 'smartwatches', 'smart watch', 'smart watches', 'watch', 'watches'],
  ['headphone', 'headphones', 'headset', 'headsets'],
  ['earbud', 'earbuds', 'earphone', 'earphones', 'tws', 'buds', 'airdopes'],
  ['speaker', 'speakers', 'soundbar', 'soundbars'],
  ['laptop', 'laptops', 'notebook', 'notebooks', 'ultrabook', 'macbook'],
  ['smartphone', 'smartphones', 'phone', 'phones', 'mobile'],
  ['tablet', 'tablets', 'ipad', 'tab'],
  ['tv', 'tvs', 'television', 'televisions'],
  ['monitor', 'monitors'],
  ['camera', 'cameras', 'dslr', 'mirrorless'],
  ['keyboard', 'keyboards'],
  ['mouse', 'mice'],
  ['printer', 'printers', 'ecotank', 'pixma', 'laserjet', 'deskjet'],
  ['powerbank', 'power bank', 'powerbanks', 'power banks'],
  ['charger', 'chargers', 'adapter', 'adapters'],
  ['gaming', 'console', 'consoles', 'playstation', 'ps5', 'xbox', 'nintendo', 'gamepad', 'controller'],
  ['storage', 'ssd', 'hdd', 'pendrive', 'pen drive', 'flash drive', 'hard drive', 'hard disk'],
  ['moto', 'motorola'],
  ['oneplus', 'one plus'],
  ['xiaomi', 'mi'],
];

const SYNONYM_MAP = new Map();
for (const group of SYNONYM_GROUPS) {
  for (const term of group) {
    SYNONYM_MAP.set(term, group);
  }
}

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const levenshtein = (a, b) => {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i += 1) dp[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) dp[0][j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
};

const normalizeText = (str) =>
  String(str || '')
    .toLowerCase()
    .replace(/['"`]/g, '')
    .replace(/[\/\\|_,.:;()[\]{}]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const tokenizeQuery = (rawQuery) => {
  const normalized = normalizeText(rawQuery).replace(/-/g, ' ');
  const parts = normalized.split(' ').filter((t) => t && !STOP_WORDS.has(t));

  // Merge well-known two-word phrases if typed together (e.g. "power bank", "smart watch", "one plus")
  const tokens = [];
  for (let i = 0; i < parts.length; i += 1) {
    const pair = i + 1 < parts.length ? `${parts[i]} ${parts[i + 1]}` : '';
    if (pair === 'power bank' || pair === 'power banks') {
      tokens.push('power bank');
      i += 1;
    } else if (pair === 'smart watch' || pair === 'smart watches') {
      tokens.push('smartwatch');
      i += 1;
    } else if (pair === 'one plus') {
      tokens.push('oneplus');
      i += 1;
    } else {
      tokens.push(parts[i]);
    }
  }

  return [...new Set(tokens)];
};

const getTokenVariants = (token) => {
  const variants = new Set([token]);

  if (SYNONYM_MAP.has(token)) {
    SYNONYM_MAP.get(token).forEach((v) => variants.add(v));
  }

  if (token.length > 3 && token.endsWith('s')) {
    const singular = token.slice(0, -1);
    variants.add(singular);
    if (SYNONYM_MAP.has(singular)) {
      SYNONYM_MAP.get(singular).forEach((v) => variants.add(v));
    }
  } else if (token.length > 2 && !/^\d+$/.test(token)) {
    variants.add(`${token}s`);
  }

  return Array.from(variants);
};

const matchesTermInText = (term, text) => {
  if (!text) return false;
  const escaped = escapeRegex(term);

  // Purely numeric tokens (e.g. "17", "15", "14"): avoid matching inside larger numbers like "17990"
  if (/^\d+$/.test(term)) {
    const re = new RegExp(`(?<![a-z0-9])${escaped}(?![0-9])`, 'i');
    return re.test(text);
  }

  // Short alphanumeric tokens (<= 3 chars, e.g. "hp", "lg", "wd", "tv", "s26", "4i"): word-boundary match
  if (term.length <= 3) {
    const re = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i');
    return re.test(text);
  }

  // Multi-word synonym or standard word >= 4 chars: word start or substring match
  if (term.includes(' ')) {
    const re = new RegExp(`(?<![a-z0-9])${escaped}`, 'i');
    return re.test(text);
  }

  return text.includes(term);
};

const buildSearchFields = (product) => {
  const name = normalizeText(product.name);
  const brand = normalizeText(product.brand);
  const category = normalizeText(product.category);
  const description = normalizeText(product.description);
  const specsObj =
    product.specifications instanceof Map
      ? Object.fromEntries(product.specifications)
      : product.specifications || {};
  const specs = normalizeText(
    Object.entries(specsObj)
      .filter(([k]) => !/^compatibility$/i.test(k))
      .map(([k, v]) => `${k} ${v}`)
      .join(' ')
  );
  const compactName = name.replace(/[\s-]+/g, '');
  const wordSet = new Set(
    `${name} ${brand} ${category}`.split(/[\s-]+/).filter((w) => w.length >= 3)
  );

  return { name, brand, category, description, specs, compactName, wordSet };
};

const scoreProductMatch = (
  product,
  rawQuery,
  tokens,
  { includeDetails = false, allowFuzzy = false } = {}
) => {
  const fields = buildSearchFields(product);
  const normalizedPhrase = normalizeText(rawQuery);
  const compactPhrase = normalizedPhrase.replace(/[\s-]+/g, '');

  let score = 0;

  for (const token of tokens) {
    const variants = getTokenVariants(token);
    let tokenMatched = false;
    let bestTokenScore = 0;

    for (const v of variants) {
      if (matchesTermInText(v, fields.name)) {
        tokenMatched = true;
        bestTokenScore = Math.max(bestTokenScore, 25);
      } else if (matchesTermInText(v, fields.brand)) {
        tokenMatched = true;
        bestTokenScore = Math.max(bestTokenScore, 20);
      } else if (matchesTermInText(v, fields.category)) {
        tokenMatched = true;
        bestTokenScore = Math.max(bestTokenScore, 14);
      } else if (v.length >= 4 && fields.compactName.includes(v.replace(/\s+/g, ''))) {
        tokenMatched = true;
        bestTokenScore = Math.max(bestTokenScore, 18);
      } else if (includeDetails && matchesTermInText(v, fields.specs)) {
        tokenMatched = true;
        bestTokenScore = Math.max(bestTokenScore, 8);
      } else if (includeDetails && matchesTermInText(v, fields.description)) {
        tokenMatched = true;
        bestTokenScore = Math.max(bestTokenScore, 4);
      }
    }

    if (!tokenMatched && allowFuzzy && token.length >= 4 && !/^\d+$/.test(token)) {
      const maxDist = token.length >= 7 ? 2 : 1;
      for (const word of fields.wordSet) {
        if (Math.abs(word.length - token.length) > maxDist) continue;
        if (levenshtein(token, word) <= maxDist) {
          tokenMatched = true;
          bestTokenScore = Math.max(bestTokenScore, 10);
          break;
        }
      }
    }

    if (!tokenMatched) {
      return 0; // Strict AND semantics: every token in the search query must match
    }

    score += bestTokenScore;
  }

  // Exact full-phrase boosts
  if (normalizedPhrase && fields.name.includes(normalizedPhrase)) {
    score += 100;
  } else if (compactPhrase.length >= 4 && fields.compactName.includes(compactPhrase)) {
    score += 75;
  }

  if (product.featured) {
    score += 2;
  }

  return score;
};

const searchAndRankProducts = (products, rawQuery) => {
  const tokens = tokenizeQuery(rawQuery);
  if (tokens.length === 0) {
    return products.map((product) => ({ product, score: 1 }));
  }

  // Pass 1: Match primary product identity (name, brand, category)
  const primaryMatches = [];
  for (const product of products) {
    const score = scoreProductMatch(product, rawQuery, tokens, {
      includeDetails: false,
      allowFuzzy: false,
    });
    if (score > 0) {
      primaryMatches.push({ product, score });
    }
  }

  if (primaryMatches.length > 0) {
    return primaryMatches.sort((a, b) => b.score - a.score);
  }

  // Pass 2: Match technical specs & descriptions when primary fields had 0 hits
  const detailMatches = [];
  for (const product of products) {
    const score = scoreProductMatch(product, rawQuery, tokens, {
      includeDetails: true,
      allowFuzzy: false,
    });
    if (score > 0) {
      detailMatches.push({ product, score });
    }
  }

  if (detailMatches.length > 0) {
    return detailMatches.sort((a, b) => b.score - a.score);
  }

  // Pass 3: Bounded typo/spelling fallback when strict matching has 0 hits
  const fuzzyMatches = [];
  for (const product of products) {
    const score = scoreProductMatch(product, rawQuery, tokens, {
      includeDetails: false,
      allowFuzzy: true,
    });
    if (score > 0) {
      fuzzyMatches.push({ product, score });
    }
  }

  return fuzzyMatches.sort((a, b) => b.score - a.score);
};

module.exports = {
  searchAndRankProducts,
  tokenizeQuery,
};
