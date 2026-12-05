/* Content definitions for Sound Hunt (Beginner + Kindergarten slice). See spec section 6 for the full item model. */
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
  ];
  const LEVELS = { B: { name: 'Beginner (pre-K)', cards: 4, matches: 2 }, K: { name: 'Kindergarten', cards: 6, matches: 2 } };
  /* The ten games for the hub. A game is playable when it has play: true. */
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
  ];
  LG.data = { SOUNDS, SKILLS, LEVELS, GAMES };
})(window.LG = window.LG || {});
