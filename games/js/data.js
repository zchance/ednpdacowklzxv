/* Content definitions for Sound Hunt (Beginner to 3rd grade). See spec section 6 for the full item model. */
(function (LG) {
  const SOUNDS = {
    m: { tts: 'mmmm', cont: true }, s: { tts: 'ssss', cont: true }, f: { tts: 'ffff', cont: true }, n: { tts: 'nnnn', cont: true },
    b: { tts: 'buh' }, p: { tts: 'puh' }, t: { tts: 'tuh' }, d: { tts: 'duh' }, k: { tts: 'kuh', letters: 'c k' }, h: { tts: 'huh' }, g: { tts: 'guh' }, sh: { tts: 'shhh', cont: true },
  };
  /* Ordered skills per level (LVL-001). mode: 'init' = starts with, 'fin' = ends with. */
  const SKILLS = [
    { id: 'B1', level: 'B', mode: 'init', sounds: ['m', 's', 'f', 'n'], label: 'Starting sounds m s f n' },
    { id: 'B2', level: 'B', mode: 'init', sounds: ['b', 'p', 't'], label: 'Starting sounds b p t' },
    { id: 'K1', level: 'K', mode: 'init', sounds: ['d', 'k', 'h', 'g'], label: 'Starting sounds d k h g' },
    { id: 'K2', level: 'K', mode: 'fin', sounds: ['t', 'g', 'n'], label: 'Ending sounds t g n' },
    /* 1st-3rd grade: word hunts with printed words (kind: init = starts with, fin = ends with, mid = middle sound, has = has the sound, syl = syllables, soft = soft c/g) */
    {"id": "L1a", "level": "1", "word": true, "kind": "mid", "label": "Middle vowel sounds (short a e i o u)", "pools": {"a": ["cat", "hat", "bat", "map", "cap", "pan", "fan", "can", "van", "bag", "tap", "jam"], "e": ["bed", "red", "pen", "hen", "ten", "net", "jet", "wet", "leg", "peg"], "i": ["pig", "wig", "big", "dig", "pin", "win", "sit", "hit", "lip", "dip"], "o": ["mop", "top", "hop", "dog", "log", "fog", "pot", "dot", "box", "fox"], "u": ["bug", "rug", "mug", "sun", "bun", "run", "cup", "bus", "cut", "hut"]}, "say": {"a": ["ph_a"], "e": ["ph_e"], "i": ["ph_i"], "o": ["ph_o"], "u": ["ph_u"]}, "tl": {"a": "a", "e": "e", "i": "i", "o": "o", "u": "u"}},
    {"id": "L1b", "level": "1", "word": true, "kind": "init", "label": "Digraphs (ch, sh, th)", "pools": {"ch": ["chip", "chop", "chin", "chat", "chair", "chick"], "sh": ["ship", "shop", "shin", "shed", "shell", "shark"], "th": ["thin", "then", "this", "think", "thank", "than"]}, "say": {"ch": ["ph_ch"], "sh": ["ph_sh"], "th": ["ph_th"]}, "tl": {"ch": "ch", "sh": "sh", "th": "th"}},
    {"id": "L1c", "level": "1", "word": true, "kind": "init", "label": "Blends (bl, st, tr...)", "pools": {"bl": ["black", "blue", "block", "blow", "blank"], "cl": ["clap", "clip", "clock", "clam", "clean"], "fl": ["flag", "flip", "flat", "flop", "fly"], "gl": ["glad", "glum", "glass", "glue", "glow"], "sl": ["slip", "slam", "slide", "sled", "sleep"], "br": ["brag", "brush", "bring", "bread", "brown"], "cr": ["crash", "crowd", "crib", "cry", "crow"], "dr": ["drip", "drop", "drag", "drum", "dress"], "fr": ["from", "frog", "fry", "free", "fresh"], "gr": ["grab", "grin", "grass", "green", "grow"], "tr": ["trip", "trap", "tree", "truck", "train"], "sk": ["skip", "skin", "skate", "sky", "skunk"], "sm": ["smell", "smile", "smoke", "small", "smart"], "sn": ["snap", "snail", "snake", "snow", "sneak"], "sp": ["spin", "spot", "spoon", "spell", "spider"], "st": ["stop", "step", "star", "stick", "stone"], "sw": ["swim", "swam", "sweet", "swing", "swan"]}, "say": {"bl": ["ph_b", "ph_l"], "cl": ["ph_k", "ph_l"], "fl": ["ph_f", "ph_l"], "gl": ["ph_g", "ph_l"], "sl": ["ph_s", "ph_l"], "br": ["ph_b", "ph_r"], "cr": ["ph_k", "ph_r"], "dr": ["ph_d", "ph_r"], "fr": ["ph_f", "ph_r"], "gr": ["ph_g", "ph_r"], "tr": ["ph_t", "ph_r"], "sk": ["ph_s", "ph_k"], "sm": ["ph_s", "ph_m"], "sn": ["ph_s", "ph_n"], "sp": ["ph_s", "ph_p"], "st": ["ph_s", "ph_t"], "sw": ["ph_s", "ph_w"]}, "tl": {"bl": "bl", "cl": "cl", "fl": "fl", "gl": "gl", "sl": "sl", "br": "br", "cr": "cr", "dr": "dr", "fr": "fr", "gr": "gr", "tr": "tr", "sk": "sk", "sm": "sm", "sn": "sn", "sp": "sp", "st": "st", "sw": "sw"}},
    {"id": "L1d", "level": "1", "word": true, "kind": "has", "label": "Long vowel sounds (silent e and teams)", "pools": {"a": ["cake", "name", "game", "late", "lake", "safe", "gate"], "e": ["tree", "bee", "feet", "green", "sleep", "need"], "i": ["bike", "time", "kite", "five", "nine", "like"], "o": ["bone", "home", "nose", "rope", "note", "hole"], "u": ["cube", "tube", "cute", "tune", "June"]}, "say": {"a": ["ph_ay"], "e": ["ph_ee"], "i": ["ph_ie"], "o": ["ph_oh"], "u": ["ph_yoo"]}, "tl": {"a": "ā", "e": "ē", "i": "ī", "o": "ō", "u": "ū"}},
    {"id": "L2a", "level": "2", "word": true, "kind": "has", "label": "Vowel teams (ai ay, ee ea, oa ow, oo, oi oy)", "pools": {"ay": ["rain", "train", "tail", "play", "day", "pay"], "ee": ["feet", "tree", "sea", "team", "beach", "bean"], "oa": ["boat", "coat", "road", "snow", "grow", "soap"], "oo": ["moon", "food", "spoon", "room", "zoo"], "oy": ["coin", "oil", "boy", "toy", "joy"]}, "say": {"ay": ["ph_ay"], "ee": ["ph_ee"], "oa": ["ph_oh"], "oo": ["ph_oo"], "oy": ["ph_oy"]}, "tl": {"ay": "ai ay", "ee": "ee ea", "oa": "oa ow", "oo": "oo", "oy": "oi oy"}},
    {"id": "L2b", "level": "2", "word": true, "kind": "has", "label": "R-controlled vowels (ar, or, er ir ur)", "pools": {"ar": ["car", "star", "farm", "park", "card"], "or": ["fork", "corn", "horn", "storm", "short"], "er": ["bird", "girl", "turn", "fur", "her"]}, "say": {"ar": ["ph_ar"], "or": ["ph_or"], "er": ["ph_er"]}, "tl": {"ar": "ar", "or": "or", "er": "er ir ur"}},
    {"id": "L2c", "level": "2", "word": true, "kind": "init", "label": "Three-letter blends (str, spl, thr...)", "pools": {"spr": ["spring", "spray", "spread", "sprout"], "str": ["string", "street", "strap", "strong", "stream"], "spl": ["splash", "split", "splat"], "scr": ["scrub", "screen", "scrap", "scream"], "thr": ["three", "throw", "thrill"], "shr": ["shrimp", "shrink", "shred"]}, "say": {"spr": ["ph_s", "ph_p", "ph_r"], "str": ["ph_s", "ph_t", "ph_r"], "spl": ["ph_s", "ph_p", "ph_l"], "scr": ["ph_s", "ph_k", "ph_r"], "thr": ["ph_th", "ph_r"], "shr": ["ph_sh", "ph_r"]}, "tl": {"spr": "spr", "str": "str", "spl": "spl", "scr": "scr", "thr": "thr", "shr": "shr"}},
    {"id": "L2d", "level": "2", "word": true, "kind": "has", "label": "The same sound, different spellings", "pools": {"a": ["cake", "name", "rain", "train", "play", "day", "eight"], "e": ["tree", "feet", "sea", "team", "key", "bean"], "i": ["kite", "five", "light", "night", "fly", "pie"], "o": ["bone", "home", "boat", "coat", "snow", "grow", "toe"]}, "say": {"a": ["ph_ay"], "e": ["ph_ee"], "i": ["ph_ie"], "o": ["ph_oh"]}, "tl": {"a": "ā", "e": "ē", "i": "ī", "o": "ō"}},
    {"id": "L3a", "level": "3", "word": true, "kind": "syl", "label": "Counting syllables (1, 2, 3)", "pools": {"1": ["cat", "dog", "tree", "house", "frog", "stone"], "2": ["apple", "happy", "rabbit", "monkey", "table", "paper", "tiger"], "3": ["banana", "elephant", "butterfly", "potato", "umbrella", "tomato"]}, "say": {"1": [], "2": [], "3": []}, "tl": {"1": "1", "2": "2", "3": "3"}},
    {"id": "L3b", "level": "3", "word": true, "kind": "soft", "label": "Soft c and soft g", "pools": {"c": ["city", "circle", "cent", "face", "ice", "mice", "nice"], "g": ["gem", "giant", "cage", "page"]}, "say": {"c": ["ph_s"], "g": ["ph_j"]}, "tl": {"c": "c = s", "g": "g = j"}, "hard": ["cat", "cup", "candy", "cow", "cold", "go", "goat", "game", "gum"]},
    {"id": "L3c", "level": "3", "word": true, "kind": "fin", "label": "Endings in longer words (-er, -ing, -y)", "pools": {"er": ["butter", "flower", "dinner", "winner", "spider"], "ing": ["jumping", "playing", "singing", "walking", "looking"], "y": ["happy", "puppy", "funny", "sunny", "candy"]}, "say": {"er": ["ph_er"], "ing": ["ph_ing"], "y": ["ph_ee"]}, "tl": {"er": "er", "ing": "ing", "y": "y"}},
  ];
  const LEVELS = { B: { name: 'Beginner (pre-K)', cards: 4, matches: 2 }, K: { name: 'Kindergarten', cards: 6, matches: 2 }, 1: { name: '1st grade', cards: 6, matches: 2 }, 2: { name: '2nd grade', cards: 6, matches: 2 }, 3: { name: '3rd grade', cards: 6, matches: 2 } };
  /* The games. Ten have a tile on the hub; A game is playable when it has play: true. */
  const GAMES = [
    { id: 'sh', name: 'Sound Hunt', a: '#4d96ff', b: '#2f6fd6', play: true },
    { id: 'rt', name: 'Rhyme Time', a: '#ff8fc7', b: '#e0559b', play: true },
    { id: 'wb', name: 'Word Builder', a: '#ff9f43', b: '#e0761f', play: true },
    { id: 'sw', name: 'Sight Word Hopscotch', a: '#9be15d', b: '#5fb82b', play: true },
    { id: 'ss', name: 'Silly Sentences', a: '#b79bff', b: '#8458e6', play: true },
    { id: 'snk', name: 'Snack Shop Counting', a: '#ff6f6f', b: '#d93f45', play: true },
    { id: 'nlr', name: 'Number Line Race', a: '#2ec4b6', b: '#1a9488', play: true },
    { id: 'mt', name: 'Make Ten', a: '#ffd23d', b: '#e0a800', play: true },
    { id: 'cd', name: 'Clock Detective', a: '#6fa8ff', b: '#4a74d9', play: true },
    { id: 'spy', name: 'Shape Spy', a: '#ff9bd0', b: '#d9569c', play: true },
    /* Ollie's Arcade (js/arcade.js, D44): one hub tile that opens the arcade screen listing every arcade game (Math Blast first).
       top: its tile sits beside the Adventure Map tile in the hub's first row. Each arcade game keeps its own name; it is not a kit game. */
    { id: 'arcade', name: "Ollie's Arcade", a: '#ff4fa3', b: '#7b3fe4', play: true, top: true },
    /* Math Blast (js/games/mb.js): the first arcade game, played from Ollie's Arcade (no tile of its own: hub: false; not in the warm-up check or the game summary) */
    { id: 'mb', name: 'Math Blast', a: '#ff4fa3', b: '#7b3fe4', play: true, hub: false },
    /* Number Nook has no tile of its own on the hub (hub: false). It was made for the math trails of Ollie's Adventure Map, which now stand on their own
       (js/map/ls.js, js/map/mt.js) and no longer play it: nothing starts it any more. */
    { id: 'nn', name: 'Number Nook', a: '#ffb800', b: '#e07a00', play: true, hub: false },
    /* the Adventure Map's own trails (js/map/*.js): played only from the map, never in a warm-up check (map: true) */
    { id: 'amf', name: 'Feelings & Friends', a: '#ff6fa8', b: '#d94c86', play: true, hub: false, map: true },
    { id: 'aml', name: 'Little Steps', a: '#ffb020', b: '#d98f00', play: true, hub: false, map: true },
    { id: 'amm', name: 'Math Trail', a: '#b79bff', b: '#8458e6', play: true, hub: false, map: true },
    { id: 'amn', name: 'Math Trail 2', a: '#f03e3e', b: '#c92a2a', play: true, hub: false, map: true },
    { id: 'amw', name: 'Words & Letters', a: '#4d96ff', b: '#2f6fd6', play: true, hub: false, map: true },
    { id: 'amd', name: 'Discover the World', a: '#3fc46a', b: '#2a9d52', play: true, hub: false, map: true },
    { id: 'ama', name: 'Art & Music', a: '#ff9f43', b: '#d97a1a', play: true, hub: false, map: true },
    { id: 'amh', name: 'Healthy & Safe', a: '#2ec4b6', b: '#1f9c90', play: true, hub: false, map: true },
  ];
  LG.data = { SOUNDS, SKILLS, LEVELS, GAMES };
})(window.LG = window.LG || {});
