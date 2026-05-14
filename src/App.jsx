import { useState, useEffect, useRef } from 'react';
import './App.css';

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const CATEGORY_ORDER = ['SURVIVAL', 'MEDICAL', 'CRAFTING', 'TECH', 'RARE'];

const CATEGORY_DESCS = {
  SURVIVAL: 'Core life-support resources — water, food, and hydration essentials.',
  MEDICAL:  'Trauma and illness treatments. Increasingly rare post-collapse.',
  CRAFTING: 'Raw materials and adhesives. Backbone of settlement construction.',
  TECH:     'Electronic components and power systems. Currency of tech factions.',
  RARE:     'Extinct or singular items. Worth more than most settlements combined.',
};

const TRADER_CLASS_DESCS = {
  NOMAD:       'Lone wanderer with no fixed base. Light cargo, fast movement.',
  COURIER:     'Contracted transport. Carries goods between nodes. Neutral allegiance.',
  BROKER:      'Market specialist. Buys low, sells high. Every word is calculated.',
  SCAVENGER:   'Post-collapse salvager. Carries unusual finds. Unpredictable pricing.',
  MERCHANT:    'Established trader with fixed supply chains. Reliable but inflexible.',
  ROGUE:       'Operates outside regulations. High risk, potentially high reward.',
  SYNDICATE:   'Faction-aligned. Powerful backers. Prices reflect politics.',
  WRAITH:      'Ghost signal. Identity concealed. Extreme caution advised.',
  PILGRIM:     'Traveling without profit motive. Trades for necessity only.',
  ARBITRAGEUR: 'Exploits price differences between nodes. Cold and calculating.',
};

const COLOR_MODES = [
  { id: 'amber', label: 'Amber',          color: '#ffb000' },
  { id: 'green', label: 'Green Phosphor', color: '#00ff41' },
  { id: 'blue',  label: 'Blue Ice',       color: '#00cfff' },
  { id: 'white', label: 'White Phosphor', color: '#e0e0e0' },
  { id: 'red',   label: 'Red Alert',      color: '#ff4444' },
];

const BASE_RESOURCES = [
  // SURVIVAL
  { id: 'purified_water', label: 'Purified Water',     icon: '◈', category: 'SURVIVAL',
    desc: 'Clean, potable water. Processed and safe. Foundation of all biological survival.' },
  { id: 'contam_water',   label: 'Contaminated Water', icon: '◉', category: 'SURVIVAL',
    desc: 'Untreated water from exposed sources. Requires purification before use.' },
  { id: 'dried_rations',  label: 'Dried Rations',      icon: '▣', category: 'SURVIVAL',
    desc: 'Compact calorie blocks. Shelf-stable for years. Standard issue across settlements.' },
  { id: 'protein_paste',  label: 'Protein Paste',      icon: '▦', category: 'SURVIVAL',
    desc: 'Synthesized protein concentrate. Nutritious but unpleasant. Mass-produced.' },
  { id: 'salt_packets',   label: 'Salt Packets',       icon: '∷', category: 'SURVIVAL',
    desc: 'Electrolyte supplement and food preservative. Undervalued by most traders.' },
  { id: 'water_tabs',     label: 'Water Purif. Tabs',  icon: '⬡', category: 'SURVIVAL',
    desc: 'Purification tablets. Convert contaminated water to potable. Compact and high-demand.' },
  // MEDICAL
  { id: 'bandages',      label: 'Bandages',        icon: '✚', category: 'MEDICAL',
    desc: 'Wound dressings. Sterile if sealed. First line of any trauma response.' },
  { id: 'antibiotics',   label: 'Antibiotics',     icon: '⊕', category: 'MEDICAL',
    desc: 'Bacterial infection treatment. Losing potency post-collapse. Increasingly rare.' },
  { id: 'morphine',      label: 'Morphine Vials',  icon: '⊗', category: 'MEDICAL',
    desc: 'Opiate analgesic. Military-grade pain suppression. Highly controlled commodity.' },
  { id: 'surgical_kit',  label: 'Surgical Kit',    icon: '✜', category: 'MEDICAL',
    desc: 'Sterile tools for field surgery. Single-use. Irreplaceable in the field.' },
  { id: 'antitoxin',     label: 'Antitoxin',       icon: '⊘', category: 'MEDICAL',
    desc: 'Broad-spectrum poison neutralizer. Saves lives in contaminated zones.' },
  { id: 'stim_patch',    label: 'Stim Patch',      icon: '⊙', category: 'MEDICAL',
    desc: 'Adrenaline-based stimulant. 6-hour wakefulness. Side effects vary by individual.' },
  // CRAFTING
  { id: 'scrap',         label: 'Scrap Metal',        icon: '⚙', category: 'CRAFTING',
    desc: 'Salvaged metal fragments. Low-grade but universally useful. Dirt of the economy.' },
  { id: 'copper_wire',   label: 'Copper Wire',        icon: '≋', category: 'CRAFTING',
    desc: 'Electrical conductor. Required for nearly all tech repairs. Widely traded.' },
  { id: 'steel_rods',    label: 'Steel Rods',         icon: '║', category: 'CRAFTING',
    desc: 'Structural steel. Load-bearing construction material. Heavy but essential.' },
  { id: 'carbon_fiber',  label: 'Carbon Fiber',       icon: '≡', category: 'CRAFTING',
    desc: 'Lightweight composite. High tensile strength. Used in advanced armor and frames.' },
  { id: 'adhesive',      label: 'Adhesive Compound',  icon: '◆', category: 'CRAFTING',
    desc: 'Industrial bonding compound. Keeps everything together. Literally.' },
  { id: 'glass_shards',  label: 'Glass Shards',       icon: '◇', category: 'CRAFTING',
    desc: 'Salvaged glass. Used in optics, cutting tools, and barrier construction.' },
  // TECH
  { id: 'microchips',    label: 'Microchips',    icon: '⬣', category: 'TECH',
    desc: 'Logic processing units. The brains of all modern technology. Highly sought.' },
  { id: 'energy_cells',  label: 'Energy Cells',  icon: '⚡', category: 'TECH',
    desc: 'Rechargeable power units. Standard energy currency across most tech factions.' },
  { id: 'plasma_cores',  label: 'Plasma Cores',  icon: '◎', category: 'TECH',
    desc: 'Confined plasma energy source. High-output power. Handle with extreme care.' },
  { id: 'servo_motors',  label: 'Servo Motors',  icon: '⚒', category: 'TECH',
    desc: 'Electromechanical actuators. Core of all robotic and mechanical systems.' },
  { id: 'solar_panels',  label: 'Solar Panels',  icon: '▦', category: 'TECH',
    desc: 'Photovoltaic energy collectors. Durable, self-sustaining power source.' },
  { id: 'data_drives',   label: 'Data Drives',   icon: '▭', category: 'TECH',
    desc: 'Encrypted storage units. Contents unknown until accessed. Value varies wildly.' },
  // RARE
  { id: 'ancient_seeds', label: 'Ancient Seeds', icon: '❋', category: 'RARE',
    desc: 'Pre-collapse plant genome. Grown to extinction above-ground. Priceless to some.' },
];

const EXOTIC_POOL = [
  { id: 'void_crystal',    label: 'Void Crystal',    icon: '◆',
    desc: 'Crystallised dark energy. Origin unknown. Traders whisper it bends probability.' },
  { id: 'quantum_battery', label: 'Quantum Battery',  icon: '⬡',
    desc: 'Superposition energy cell. Simultaneously full and empty until observed.' },
  { id: 'neural_interface',label: 'Neural Interface', icon: '⬣',
    desc: 'Direct brain-computer link. Banned by 9 of 12 known settlements.' },
  { id: 'star_fragment',   label: 'Star Fragment',    icon: '✦',
    desc: 'Fragment of an orbital station. Exotic alloys. Unmatched tensile strength.' },
  { id: 'dark_matter_vial',label: 'Dark Matter Vial', icon: '⬟',
    desc: 'Stabilized dark matter. Theoretical at most. This should not exist.' },
];

const TRADER_PREFIXES = ['ZK','VR','NX','QX','TX','RY','MP','CV','AX','DK','BL','YT','GR','SX','PL'];
const TRADER_CLASSES  = ['NOMAD','COURIER','BROKER','SCAVENGER','MERCHANT','ROGUE','SYNDICATE','WRAITH','PILGRIM','ARBITRAGEUR'];

// Each archetype secretly multiplies certain item values by a large factor,
// making every trader feel genuinely different.
const TRADER_ARCHETYPES = [
  {
    name: 'WATER HOARDER',
    desc: 'Obsessed with liquid. Will trade tech at near-zero value for clean water.',
    weights: { purified_water: 6.0, water_tabs: 4.5, contam_water: 2.5,
               dried_rations: 1.8, microchips: 0.25, energy_cells: 0.3,
               plasma_cores: 0.25, data_drives: 0.3, antibiotics: 0.5 },
  },
  {
    name: 'TECH FANATIC',
    desc: 'Collects hardware relentlessly. Considers organic goods worthless.',
    weights: { microchips: 6.0, data_drives: 6.0, plasma_cores: 6.5,
               energy_cells: 5.5, servo_motors: 5.0, solar_panels: 5.5,
               copper_wire: 3.5, carbon_fiber: 3.0,
               purified_water: 0.15, dried_rations: 0.15, bandages: 0.3 },
  },
  {
    name: 'SURVIVAL BROKER',
    desc: 'Specialises in life-support. Tech is a distant second priority.',
    weights: { purified_water: 3.0, water_tabs: 3.5, dried_rations: 3.5,
               protein_paste: 2.5, bandages: 2.5, antibiotics: 3.0, antitoxin: 2.5,
               energy_cells: 0.5, plasma_cores: 0.3, microchips: 0.4 },
  },
  {
    name: 'ARMS DEALER',
    desc: 'Deals in power. Consumables are beneath consideration.',
    weights: { plasma_cores: 7.0, energy_cells: 5.0, microchips: 4.0,
               servo_motors: 5.0, carbon_fiber: 3.5, steel_rods: 2.5,
               dried_rations: 0.2, protein_paste: 0.2, bandages: 0.4 },
  },
  {
    name: 'AGRARIAN CULT',
    desc: 'Worships the old earth. Ancient Seeds are sacred relics to them.',
    weights: { ancient_seeds: 12.0, purified_water: 3.0, dried_rations: 2.5,
               salt_packets: 2.0, water_tabs: 2.5,
               microchips: 0.1, plasma_cores: 0.1, data_drives: 0.1 },
  },
  {
    name: 'JUNK MERCHANT',
    desc: 'Scrap is currency. Refined goods are nearly worthless to them.',
    weights: { scrap: 6.0, copper_wire: 4.5, steel_rods: 4.0, glass_shards: 2.5,
               carbon_fiber: 3.5, adhesive: 3.0,
               energy_cells: 0.5, plasma_cores: 0.4, antibiotics: 0.5 },
  },
  {
    name: 'MEDIC SYNDICATE',
    desc: 'Medicine is worth more than blood. Food is an afterthought.',
    weights: { antibiotics: 7.0, morphine: 8.0, surgical_kit: 9.0,
               antitoxin: 7.5, stim_patch: 6.5, bandages: 3.0,
               purified_water: 0.3, dried_rations: 0.3, scrap: 0.4 },
  },
  {
    name: 'ENERGY CARTEL',
    desc: 'Power is everything. Organic matter is just inefficient fuel.',
    weights: { energy_cells: 7.0, plasma_cores: 6.0, solar_panels: 6.5,
               servo_motors: 3.5, microchips: 3.0,
               purified_water: 0.2, dried_rations: 0.2, bandages: 0.3, ancient_seeds: 0.2 },
  },
  {
    name: 'GENERALIST',
    desc: 'No strong preferences. A calm, unpredictable, and calculating negotiator.',
    weights: {},
  },
];

const TRADER_GREETINGS = [
  'ENCRYPTED CHANNEL OPEN. IDENTIFY YOURSELF.',
  'SIGNAL RECEIVED. STATE YOUR BUSINESS.',
  'NODE HANDSHAKE COMPLETE. AWAITING PROPOSAL.',
  'CONNECTION ESTABLISHED. TRADE PROTOCOLS ACTIVE.',
  'QUANTUM-LINK ACTIVE. READY FOR EXCHANGE.',
  'YOU FOUND ME. THAT EITHER MEANS YOU ARE SMART OR DESPERATE.',
  'CHANNEL SECURED. MAKE IT WORTH MY CYCLES.',
];

const BASE_ITEM_VALUES = {
  // SURVIVAL
  purified_water: 1.2, contam_water: 0.3, dried_rations: 1.0, protein_paste: 0.7,
  salt_packets: 0.5, water_tabs: 1.6,
  // MEDICAL
  bandages: 1.8, antibiotics: 4.0, morphine: 5.5, surgical_kit: 7.0,
  antitoxin: 4.8, stim_patch: 4.2,
  // CRAFTING
  scrap: 0.8, copper_wire: 1.5, steel_rods: 1.8, carbon_fiber: 3.0,
  adhesive: 1.3, glass_shards: 0.6,
  // TECH
  microchips: 5.5, energy_cells: 3.5, plasma_cores: 8.0,
  servo_motors: 4.0, solar_panels: 5.0, data_drives: 4.5,
  // RARE
  ancient_seeds: 6.5,
  // EXOTIC
  void_crystal: 7.0, quantum_battery: 5.5, neural_interface: 6.5,
  star_fragment: 8.0, dark_matter_vial: 9.5,
};

const ACCEPT_MSGS = [
  'DEAL. INITIATING TRANSFER SEQUENCE.',
  'TRANSACTION APPROVED. CARGO LOCKS RELEASING.',
  'ACCEPTED. AIRLOCK CYCLING NOW.',
  'PROPOSAL ACCEPTED. CARGO MANIFEST UPDATED.',
  'FAIR EXCHANGE. LOCKS DISENGAGING.',
];
const GREAT_MSGS = [
  'EXCEPTIONAL OFFER. IMMEDIATE ACCEPTANCE.',
  'YOU OVERPAID. I WILL NOT CORRECT YOU.',
  'FAVORABLE TERMS. TRANSFER AUTHORIZED WITHOUT DELAY.',
  'THIS IS MORE THAN FAIR. ACCEPTED.',
];
// These are template functions so we can reference item names
const CLOSE_LINES = [
  (offer, req) => `MARGINAL DEFICIT. INCREASE YOUR [${offer}] OR REDUCE YOUR [${req}] CLAIM.`,
  (offer, req) => `RATIO BELOW THRESHOLD. [${offer}] BARELY OFFSETS MY [${req}].`,
  (offer, req) => `CLOSE. BUT MY [${req}] IS WORTH MORE THAN YOU THINK.`,
  (offer, req) => `THE NUMBERS DON'T BALANCE. ADD MORE [${offer}].`,
];
const LOWBALL_LINES = [
  (offer, req) => `VALUE DISPARITY. INSULTING OFFER. [${offer}] IS NEAR WORTHLESS TO ME.`,
  (offer, req) => `NEGATIVE. MY [${req}] IS NOT A CHARITY DONATION.`,
  (offer, req) => `CALCULATION ERROR ON YOUR END. [${offer}] DOES NOT COVER [${req}].`,
  (offer, req) => `REJECTED. DO YOU KNOW WHAT [${req}] IS WORTH OUT HERE?`,
  (offer, req) => `[${offer}] IS GARBAGE-TIER TO ME. TRY SOMETHING I ACTUALLY NEED.`,
];
const INSULT_LINES = [
  (offer, req) => `LAUGHABLE. ${offer}? FOR ${req}? ARE YOU MALFUNCTIONING?`,
  (offer, req) => `CRITICAL VALUE DISPARITY. THAT AMOUNT OF [${offer}] WOULDN'T BUY MY SILENCE.`,
  (offer, req) => `REJECTED INSTANTLY. NEVER OFFER ME [${offer}] AGAIN.`,
  (offer, req) => `INSULTING. I VALUE [${req}] AT ROUGHLY TEN TIMES WHAT YOU OFFERED.`,
  (offer, req) => `MY SENSORS READ: DESPERATION. [${offer}] IS NOT CURRENCY HERE.`,
  (offer, req) => `DO NOT WASTE MY BANDWIDTH WITH [${offer}]. FIND SOMETHING REAL.`,
];

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// ─── TYPEWRITER COMPONENT ─────────────────────────────────────────────────────
function TypewriterText({ text, speed = 20 }) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);
  const idx = useRef(0);

  useEffect(() => {
    idx.current = 0;
    setDisplayed('');
    setDone(false);
    const tick = () => {
      idx.current += 1;
      setDisplayed(text.slice(0, idx.current));
      if (idx.current >= text.length) {
        setDone(true);
      } else {
        timer = setTimeout(tick, speed);
      }
    };
    let timer = setTimeout(tick, speed);
    return () => clearTimeout(timer);
  }, [text, speed]);

  return <>{displayed}{!done && <span className="type-cursor" aria-hidden>█</span>}</>;
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [allItems, setAllItems]     = useState([...BASE_RESOURCES]);
  const [playerInv, setPlayerInv]   = useState(() => {
    const inv = {};
    BASE_RESOURCES.forEach(r => { inv[r.id] = 0; });
    inv['purified_water'] = 45;
    inv['contam_water']   = 20;
    inv['dried_rations']  = 30;
    inv['bandages']       = 15;
    inv['scrap']          = 25;
    inv['copper_wire']    = 10;
    inv['energy_cells']   = 8;
    inv['microchips']     = 3;
    inv['ancient_seeds']  = 2;
    return inv;
  });

  const [traderInfo, setTraderInfo]   = useState(null);
  const [traderInv,  setTraderInv]    = useState({});
  const [traderVals, setTraderVals]   = useState({});
  const [scanning,   setScanning]     = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  const [chatLog,     setChatLog]    = useState([]);
  const [typingMsgId, setTypingMsgId] = useState(null);
  const [offerAmt,    setOfferAmt]   = useState(1);
  const [offerItem,   setOfferItem]  = useState('purified_water');
  const [reqAmt,      setReqAmt]     = useState(1);
  const [reqItem,     setReqItem]    = useState('bandages');

  const [isEditing, setIsEditing]     = useState(false);
  const [editVals,  setEditVals]      = useState({});
  const [newItemLabel, setNewItemLabel] = useState('');
  const [tradeAnim,   setTradeAnim]   = useState(false);
  const [colorMode,   setColorMode]   = useState('amber');
  const [hoveredItem, setHoveredItem] = useState(null); // { label, desc }

  // Apply data-mode to <html> so CSS vars cascade to body::before scanlines
  useEffect(() => {
    document.documentElement.setAttribute('data-mode', colorMode);
  }, [colorMode]);

  const chatEndRef = useRef(null);
  const scanInterval = useRef(null);
  const bootedRef = useRef(false);

  // ── auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatLog]);

  // ── initial system boot
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    pushMsg('system', 'SETTLEMENT TRADE TERMINAL v4.1.7 — BOOTING...');
    setTimeout(() => pushMsg('system', 'COMMS ARRAY ONLINE. SCANNER CALIBRATED.'), 600);
    setTimeout(() => pushMsg('system', 'AWAITING TRADER SIGNAL. USE SCANNER TO LOCATE NODE.'), 1200);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pushMsg = (sender, text) => {
    const id = Date.now() + Math.random();
    setChatLog(prev => [...prev, { sender, text, id }]);
    if (sender === 'ai') setTypingMsgId(id);
  };

  // ─── SCANNER ──────────────────────────────────────────────────────────────
  const runScan = () => {
    if (scanning) return;
    setScanning(true);
    setScanProgress(0);
    pushMsg('system', '>>> INITIATING SECTOR SCAN...');

    let prog = 0;
    scanInterval.current = setInterval(() => {
      prog += randInt(4, 12);
      if (prog >= 100) {
        prog = 100;
        clearInterval(scanInterval.current);
        finalizeScan();
      }
      setScanProgress(prog);
    }, 120);
  };

  const finalizeScan = () => {
    const prefix    = rand(TRADER_PREFIXES);
    const num       = randInt(10, 99);
    const cls       = rand(TRADER_CLASSES);
    const name      = `${prefix}-${num} [${cls}]`;
    const threat    = rand(['LOW', 'MODERATE', 'HIGH', 'UNKNOWN']);
    const rep       = rand(['TRUSTED', 'NEUTRAL', 'SUSPICIOUS', 'BLACKLISTED']);
    const archetype = rand(TRADER_ARCHETYPES);

    // Decide if this trader carries an exotic
    const hasExotic = Math.random() > 0.35;
    let traderItems = [...allItems];
    let exotic = null;
    if (hasExotic) {
      exotic = rand(EXOTIC_POOL);
      if (!traderItems.find(i => i.id === exotic.id)) {
        traderItems.push(exotic);
        setAllItems(prev => prev.find(i => i.id === exotic.id) ? prev : [...prev, exotic]);
      }
    }

    // Build trader inventory
    const inv = {};
    traderItems.forEach(item => {
      const isEx = EXOTIC_POOL.some(e => e.id === item.id);
      inv[item.id] = isEx
        ? (Math.random() > 0.5 ? randInt(1, 4) : 0)
        : (Math.random() > 0.3 ? randInt(0, 55) : 0);
    });

    // Build secret value map from archetype weights + small per-item noise.
    // This means one trader might value Water at 5x base while another at 0.2x.
    const vals = {};
    traderItems.forEach(item => {
      const base      = BASE_ITEM_VALUES[item.id] || 1.0;
      const archMult  = archetype.weights[item.id] ?? 1.0;
      const noise     = 1 + (Math.random() * 0.3 - 0.15); // ±15% noise on top
      vals[item.id]   = parseFloat((base * archMult * noise).toFixed(2));
    });

    // Derive human-readable covet/disdain for the Scanner panel
    const baseItems = BASE_RESOURCES.map(r => r.id);
    const sorted    = baseItems.slice().sort((a, b) => (vals[b] || 0) - (vals[a] || 0));
    const covets    = allItems.find(i => i.id === sorted[0])?.label.toUpperCase() || '???';
    const disdains  = allItems.find(i => i.id === sorted[sorted.length - 1])?.label.toUpperCase() || '???';

    const info = { name, cls, threat, rep, archetype: archetype.name,
                   archetypeDesc: archetype.desc, covets, disdains,
                   exotic: exotic?.label || null };
    setTraderInfo(info);
    setTraderInv(inv);
    setTraderVals(vals);

    setTimeout(() => {
      setScanning(false);
      pushMsg('system', `>>> NEW NODE LOCKED: ${name}`);
      pushMsg('system', `    CLASS: ${archetype.name}  |  THREAT: ${threat}  |  REP: ${rep}`);
      pushMsg('system', `    SIGNAL ANALYSIS: COVETS [${covets}]  —  DISDAINS [${disdains}]`);
      if (exotic) pushMsg('system', `    ANOMALOUS CARGO DETECTED: [${exotic.label.toUpperCase()}]`);
      setTimeout(() => pushMsg('ai', rand(TRADER_GREETINGS)), 500);
    }, 300);
  };

  // ─── TRADE ────────────────────────────────────────────────────────────────
  const handleTrade = () => {
    if (!traderInfo) {
      pushMsg('system', 'ERROR: NO ACTIVE TRADER NODE. RUN SCANNER FIRST.');
      return;
    }
    if (offerAmt <= 0 || reqAmt <= 0) {
      pushMsg('system', 'ERROR: QUANTITY CANNOT BE ZERO.');
      return;
    }
    if ((playerInv[offerItem] || 0) < offerAmt) {
      pushMsg('system', `ERROR: INSUFFICIENT [${getLabel(offerItem)}]. YOU HAVE ${playerInv[offerItem] || 0}.`);
      return;
    }

    pushMsg('user', `PROPOSAL: ${offerAmt}× ${getLabel(offerItem).toUpperCase()} → ${reqAmt}× ${getLabel(reqItem).toUpperCase()}`);

    setTimeout(() => {
      if ((traderInv[reqItem] || 0) < reqAmt) {
        pushMsg('ai', `REJECTED. INSUFFICIENT STOCK OF [${getLabel(reqItem).toUpperCase()}] ON MY END.`);
        return;
      }

      const myVal  = offerAmt  * (traderVals[offerItem] || 1);
      const theirVal = reqAmt  * (traderVals[reqItem]   || 1);
      const ratio  = myVal / theirVal;

      const offerLabel = getLabel(offerItem).toUpperCase();
      const reqLabel   = getLabel(reqItem).toUpperCase();

      if (ratio >= 0.88) {
        const msg = ratio >= 1.6 ? rand(GREAT_MSGS) : rand(ACCEPT_MSGS);
        pushMsg('ai', msg);
        setPlayerInv(prev => ({
          ...prev,
          [offerItem]: (prev[offerItem] || 0) - offerAmt,
          [reqItem]:   (prev[reqItem]   || 0) + reqAmt,
        }));
        setTraderInv(prev => ({
          ...prev,
          [offerItem]: (prev[offerItem] || 0) + offerAmt,
          [reqItem]:   (prev[reqItem]   || 0) - reqAmt,
        }));
        setTradeAnim(true);
        setTimeout(() => setTradeAnim(false), 1200);
      } else if (ratio >= 0.65) {
        pushMsg('ai', `REJECTED. ${rand(CLOSE_LINES)(offerLabel, reqLabel)}`);
      } else if (ratio >= 0.3) {
        pushMsg('ai', `REJECTED. ${rand(LOWBALL_LINES)(offerLabel, reqLabel)}`);
      } else {
        pushMsg('ai', `REJECTED. ${rand(INSULT_LINES)(offerLabel, reqLabel)}`);
      }
    }, 900);
  };

  // ─── INVENTORY EDIT ───────────────────────────────────────────────────────
  const startEdit = () => {
    setEditVals({ ...playerInv });
    setIsEditing(true);
  };

  const saveEdit = () => {
    const cleaned = {};
    Object.entries(editVals).forEach(([k, v]) => {
      cleaned[k] = Math.max(0, parseInt(v) || 0);
    });
    setPlayerInv(cleaned);
    setIsEditing(false);
    pushMsg('system', 'MANIFEST UPDATED. INVENTORY SYNCHRONIZED.');
  };

  const addCustomItem = () => {
    const raw = newItemLabel.trim();
    if (!raw) return;
    const id = raw.toLowerCase().replace(/\s+/g, '_');
    if (allItems.find(i => i.id === id)) return;
    const newItem = { id, label: raw, icon: '▸' };
    setAllItems(prev => [...prev, newItem]);
    setPlayerInv(prev => ({ ...prev, [id]: 0 }));
    setEditVals(prev => ({ ...prev, [id]: 0 }));
    setNewItemLabel('');
  };

  // ─── HELPERS ──────────────────────────────────────────────────────────────
  const getLabel = (id) => allItems.find(i => i.id === id)?.label || id;

  const stockDesc = (qty) => {
    if (qty === 0)  return { label: 'EMPTY',    cls: 'stock-empty' };
    if (qty <= 5)   return { label: 'SCARCE',   cls: 'stock-scarce' };
    if (qty <= 20)  return { label: 'MODERATE', cls: 'stock-moderate' };
    return              { label: 'ABUNDANT', cls: 'stock-abundant' };
  };

  // ─── RENDER ───────────────────────────────────────────────────────────────
  return (
    <div className="terminal-wrap">
      {/* CRT noise overlay */}
      <div className="crt-noise" aria-hidden="true" />
      {/* CRT refresh sweep line */}
      <div className="crt-sweep" aria-hidden="true" />

      <div className="terminal-container">
        {/* ── HEADER */}
        <header className="terminal-header">
          <div className="header-left">
            <span className="header-tag">◈ RE:EARTH</span>
            <h1 className="header-title">SETTLEMENT TRADE TERMINAL</h1>
          </div>
          <div className="header-right">
            {/* Color mode switcher */}
            <div className="mode-switcher" role="group" aria-label="Color mode">
              {COLOR_MODES.map(m => (
                <button
                  key={m.id}
                  id={`mode-${m.id}`}
                  className={`mode-btn ${colorMode === m.id ? 'mode-btn--active' : ''}`}
                  style={{ '--mc': m.color }}
                  onClick={() => setColorMode(m.id)}
                  title={m.label}
                  aria-pressed={colorMode === m.id}
                />
              ))}
            </div>
            <span className="blink-cursor">█</span>
            <span className="header-clock" id="sys-clock">{new Date().toISOString().slice(11,19)} UTC</span>
          </div>
        </header>

        {/* ── BODY */}
        <div className="terminal-body">

          {/* ══ LEFT: INVENTORY ══════════════════════════════════════════════ */}
          <section className="panel panel-inventory" aria-label="Your Inventory">
            <div className="panel-title-bar">
              <span className="panel-title">[ YOUR INVENTORY ]</span>
              {!isEditing
                ? <button className="small-btn" onClick={startEdit} id="btn-edit-inventory">EDIT</button>
                : <button className="small-btn small-btn--save" onClick={saveEdit} id="btn-save-inventory">SAVE</button>
              }
            </div>

            <div className="inv-list" id="inventory-list">
              {CATEGORY_ORDER.map(cat => {
                const catItems = allItems.filter(i => i.category === cat);
                if (catItems.length === 0) return null;
                return (
                  <div key={cat} className="inv-category">
                    <div
                      className="inv-cat-header"
                      onMouseEnter={() => setHoveredItem({ label: cat, desc: CATEGORY_DESCS[cat] || '' })}
                      onMouseLeave={() => setHoveredItem(null)}
                    >
                      <span>▸ {cat}</span>
                      <span className="inv-cat-count">{catItems.length}</span>
                    </div>
                    {catItems.map(item => (
                      <div
                        key={item.id}
                        className="inv-row"
                        onMouseEnter={() => setHoveredItem({ label: item.label, desc: item.desc || '' })}
                        onMouseLeave={() => setHoveredItem(null)}
                      >
                        <span className="inv-icon">{item.icon}</span>
                        <span className="inv-label">{item.label.toUpperCase()}</span>
                        {isEditing ? (
                          <input
                            id={`edit-${item.id}`}
                            type="number" min="0"
                            className="inv-edit-input"
                            value={editVals[item.id] ?? 0}
                            onChange={e => setEditVals(prev => ({ ...prev, [item.id]: e.target.value }))}
                          />
                        ) : (
                          <span className="inv-qty">{playerInv[item.id] ?? 0}</span>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
              {/* Custom items (no category) */}
              {allItems.filter(i => !i.category).map(item => (
                <div
                  key={item.id}
                  className="inv-row inv-row--custom"
                  onMouseEnter={() => setHoveredItem({ label: item.label, desc: item.desc || 'Custom item.' })}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <span className="inv-icon">{item.icon}</span>
                  <span className="inv-label">{item.label.toUpperCase()}</span>
                  {isEditing ? (
                    <input
                      id={`edit-${item.id}`}
                      type="number" min="0"
                      className="inv-edit-input"
                      value={editVals[item.id] ?? 0}
                      onChange={e => setEditVals(prev => ({ ...prev, [item.id]: e.target.value }))}
                    />
                  ) : (
                    <span className="inv-qty">{playerInv[item.id] ?? 0}</span>
                  )}
                </div>
              ))}
            </div>

            {isEditing && (
              <div className="add-item-row">
                <input
                  id="input-new-item"
                  type="text"
                  className="add-item-input"
                  placeholder="NEW ITEM NAME"
                  value={newItemLabel}
                  onChange={e => setNewItemLabel(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addCustomItem()}
                />
                <button id="btn-add-item" className="small-btn" onClick={addCustomItem}>ADD</button>
              </div>
            )}

            <div className="panel-footer inv-info-strip">
              {hoveredItem ? (
                <>
                  <span className="info-label">{hoveredItem.label.toUpperCase()}:</span>
                  <span className="info-desc">{hoveredItem.desc}</span>
                </>
              ) : (
                <span>ITEMS IN MANIFEST: {allItems.length} — HOVER FOR INFO</span>
              )}
            </div>
          </section>

          {/* ══ CENTER: COMMS ═════════════════════════════════════════════════ */}
          <section className="panel panel-comms" aria-label="Communications">
            <div className="panel-title-bar">
              <span className="panel-title">[ COMMS ]</span>
              {traderInfo && <span className="active-trader-badge">● {traderInfo.name}</span>}
            </div>

            {/* Chat log */}
            <div className="chat-log" id="chat-log" role="log" aria-live="polite">
              {chatLog.map(msg => (
                <div key={msg.id} className={`chat-msg chat-msg--${msg.sender}`}>
                  <span className="msg-sender">
                    {msg.sender === 'system' ? '[SYS]' : msg.sender === 'user' ? '[YOU]' : `[${traderInfo?.name?.split(' ')[0] || 'TRADER'}]`}
                  </span>
                  <span className="msg-text">
                    {msg.sender === 'ai' && msg.id === typingMsgId
                      ? <TypewriterText text={msg.text} />
                      : msg.text
                    }
                  </span>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Trade controls */}
            <div className={`trade-controls ${tradeAnim ? 'trade-flash' : ''}`}>
              <div className="trade-label">TRANSMIT PROPOSAL</div>
              <div className="trade-grid">
                <div className="trade-field">
                  <label className="field-label" htmlFor="offer-qty">OFFER QTY</label>
                  <input
                    id="offer-qty" type="number" min="0"
                    className="field-input"
                    value={offerAmt}
                    onChange={e => setOfferAmt(parseInt(e.target.value) || 0)}
                  />
                </div>
                <div className="trade-field">
                  <label className="field-label" htmlFor="offer-item">OFFER ITEM</label>
                  <select id="offer-item" className="field-select" value={offerItem} onChange={e => setOfferItem(e.target.value)}>
                    {allItems.map(i => (
                      <option key={i.id} value={i.id}>{i.label.toUpperCase()} ({playerInv[i.id] ?? 0})</option>
                    ))}
                  </select>
                </div>
                <div className="trade-arrow">⇌</div>
                <div className="trade-field">
                  <label className="field-label" htmlFor="req-qty">REQUEST QTY</label>
                  <input
                    id="req-qty" type="number" min="0"
                    className="field-input"
                    value={reqAmt}
                    onChange={e => setReqAmt(parseInt(e.target.value) || 0)}
                  />
                </div>
                <div className="trade-field">
                  <label className="field-label" htmlFor="req-item">REQUEST ITEM</label>
                  <select id="req-item" className="field-select" value={reqItem} onChange={e => setReqItem(e.target.value)}>
                    {allItems.map(i => (
                      <option key={i.id} value={i.id}>{i.label.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Value estimation */}
              {traderInfo && (
                <div className="value-estimate">
                  <span>OFFER VALUE: <strong>{(offerAmt * (traderVals[offerItem] || 1)).toFixed(1)}</strong></span>
                  <span className="ve-sep">//</span>
                  <span>REQUEST VALUE: <strong>{(reqAmt * (traderVals[reqItem] || 1)).toFixed(1)}</strong></span>
                  <span className="ve-sep">//</span>
                  <span>
                    RATIO:{' '}
                    <strong className={
                      (offerAmt * (traderVals[offerItem]||1)) / (reqAmt * (traderVals[reqItem]||1)) >= 0.88
                        ? 'ratio-good' : 'ratio-bad'
                    }>
                      {((offerAmt * (traderVals[offerItem]||1)) / Math.max(0.01, reqAmt * (traderVals[reqItem]||1))).toFixed(2)}
                    </strong>
                  </span>
                </div>
              )}

              <button
                id="btn-transmit"
                className="transmit-btn"
                onClick={handleTrade}
                disabled={!traderInfo}
              >
                ▶ TRANSMIT PROPOSAL
              </button>
            </div>
          </section>

          {/* ══ RIGHT: SCANNER ═══════════════════════════════════════════════ */}
          <section className="panel panel-scanner" aria-label="Scanner">
            <div className="panel-title-bar">
              <span className="panel-title">[ SCANNER ]</span>
            </div>

            <button
              id="btn-scan"
              className={`scan-btn ${scanning ? 'scan-btn--active' : ''}`}
              onClick={runScan}
              disabled={scanning}
            >
              {scanning ? '◌ SCANNING...' : '◎ FIND NEW TRADER'}
            </button>

            {scanning && (
              <div className="scan-progress-wrap">
                <div className="scan-progress-bar">
                  <div className="scan-progress-fill" style={{ width: `${scanProgress}%` }} />
                </div>
                <div className="scan-pct">{scanProgress}%</div>
              </div>
            )}

            {traderInfo ? (
              <div className="trader-card" id="trader-card">
                <div className="tc-header">ACTIVE NODE</div>
                <div className="tc-row">
                  <span className="tc-key">ID</span>
                  <span className="tc-val">{traderInfo.name}</span>
                </div>
                <div
                  className="tc-row tt-wrap"
                  data-tooltip={TRADER_CLASS_DESCS[traderInfo.cls] || ''}
                >
                  <span className="tc-key">CLASS</span>
                  <span className="tc-val">{traderInfo.cls} ?⁠</span>
                </div>
                <div className={`tc-row tc-threat--${traderInfo.threat.toLowerCase()}`}>
                  <span className="tc-key">THREAT</span>
                  <span className="tc-val">{traderInfo.threat}</span>
                </div>
                <div className="tc-row">
                  <span className="tc-key">REP</span>
                  <span className="tc-val">{traderInfo.rep}</span>
                </div>

                {/* Personality archetype — the core new mechanic */}
                <div className="tc-header" style={{ marginTop: '10px' }}>PERSONALITY PROFILE</div>
                <div className="tc-archetype-badge">{traderInfo.archetype}</div>
                <div className="tc-archetype-desc">{traderInfo.archetypeDesc}</div>

                <div className="tc-header" style={{ marginTop: '10px' }}>MARKET INTEL</div>
                <div className="tc-row tc-covet">
                  <span className="tc-key">COVETS</span>
                  <span className="tc-val">▲ {traderInfo.covets}</span>
                </div>
                <div className="tc-row tc-disdain">
                  <span className="tc-key">DISDAINS</span>
                  <span className="tc-val">▼ {traderInfo.disdains}</span>
                </div>

                {traderInfo.exotic && (
                  <div className="tc-row tc-exotic">
                    <span className="tc-key">EXOTIC</span>
                    <span className="tc-val">⚑ {traderInfo.exotic.toUpperCase()}</span>
                  </div>
                )}

                <div className="tc-header" style={{ marginTop: '14px' }}>EST. CARGO</div>
                <ul className="cargo-list" id="trader-cargo-list">
                  {allItems.map(item => {
                    const qty = traderInv[item.id] ?? 0;
                    const { label, cls } = stockDesc(qty);
                    return (
                      <li key={item.id} className="cargo-row">
                        <span className="cargo-icon">{item.icon}</span>
                        <span className="cargo-name">{item.label.toUpperCase()}</span>
                        <span className={`cargo-stock ${cls}`}>{label}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <div className="no-trader">
                <p>NO NODE DETECTED.</p>
                <p>RUN SCAN TO LOCATE</p>
                <p>A TRADER IN RANGE.</p>
              </div>
            )}
          </section>
        </div>

        {/* ── FOOTER STATUS BAR */}
        <footer className="terminal-footer">
          <span>SYS:OK</span>
          <span className="footer-sep">|</span>
          <span>COMMS:{traderInfo ? 'ACTIVE' : 'IDLE'}</span>
          <span className="footer-sep">|</span>
          <span>NODE:{traderInfo?.name || '---'}</span>
          <span className="footer-sep">|</span>
          <span>MSGS:{chatLog.length}</span>
        </footer>
      </div>
    </div>
  );
}
