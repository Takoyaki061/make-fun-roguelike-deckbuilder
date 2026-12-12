/* LAMPWICK enemies, relics and events.
   Intent kinds: atk (n, hits), block, sip (steal Wick), buff (gain Might),
   soot (shuffle Soot into draw), dazzle (weaken keeper), sleep, summon. */
(function () {
  "use strict";
  window.LW = window.LW || {};

  LW.ENEMIES = {
    guttermoth: { name: "Gutter Moth", art: "moth", hp: [24, 30], hue: "#c9a86a",
      moves: [{ k: "atk", n: 6 }, { k: "sip", n: 1 }, { k: "atk", n: 4, hits: 2 }] },
    saltreeve: { name: "Salt-Reeve", art: "crab", hp: [34, 42], hue: "#d97b5a",
      moves: [{ k: "atk", n: 8 }, { k: "block", n: 9 }, { k: "atk", n: 13 }] },
    lurewisp: { name: "Lurewisp", art: "wisp", hp: [20, 26], hue: "#7fd8c9",
      moves: [{ k: "dazzle", n: 1 }, { k: "atk", n: 7 }, { k: "sip", n: 2 }] },
    gullwife: { name: "Gullwife", art: "gull", hp: [28, 35], hue: "#e8e4d8",
      moves: [{ k: "atk", n: 5, hits: 2 }, { k: "buff", n: 2 }, { k: "atk", n: 9 }] },
    bellbuoy: { name: "Bell-Buoy Bastion", art: "buoy", hp: [46, 54], hue: "#b5533c",
      moves: [{ k: "block", n: 12 }, { k: "atk", n: 10 }, { k: "soot", n: 1 }, { k: "atk", n: 7, hits: 2 }] },
    tideeel: { name: "Tide Eel", art: "eel", hp: [30, 38], hue: "#5a9e8f",
      moves: [{ k: "atk", n: 7 }, { k: "atk", n: 3, hits: 3 }, { k: "sip", n: 1 }] },
    sootbat: { name: "Sootbat", art: "bat", hp: [22, 28], hue: "#8d7fb8",
      moves: [{ k: "soot", n: 1 }, { k: "atk", n: 8 }, { k: "atk", n: 5, hits: 2 }] },
    wickmaw: { name: "The Wickmaw", art: "maw", hp: [58, 66], hue: "#a34a6e", elite: true,
      moves: [{ k: "atk", n: 12 }, { k: "sip", n: 2 }, { k: "block", n: 14 }, { k: "atk", n: 8, hits: 2 }] },
    remnant: { name: "Keeper's Remnant", art: "remnant", hp: [62, 72], hue: "#d8b25a", elite: true,
      moves: [{ k: "atk", n: 10 }, { k: "dazzle", n: 1 }, { k: "atk", n: 6, hits: 2 }, { k: "sip", n: 2 }] },
    darktender: { name: "THE DARK TENDER", art: "tender", hp: [104, 104], hue: "#2b2440", boss: true,
      moves: [{ k: "atk", n: 10 }, { k: "summon", n: 1 }, { k: "atk", n: 6, hits: 2 },
        { k: "sip", n: 3 }, { k: "buff", n: 2 }, { k: "atk", n: 15 }] }
  };

  /* Encounter tables by depth: list of enemy-id groups. */
  LW.ENCOUNTERS = {
    early: [["guttermoth"], ["guttermoth", "guttermoth"], ["lurewisp"],
      ["gullwife"], ["sootbat", "guttermoth"]],
    mid: [["saltreeve"], ["tideeel", "guttermoth"], ["bellbuoy"],
      ["gullwife", "lurewisp"], ["sootbat", "sootbat", "guttermoth"]],
    late: [["saltreeve", "tideeel"], ["bellbuoy", "lurewisp"],
      ["gullwife", "gullwife"], ["tideeel", "tideeel", "sootbat"]],
    elite: [["wickmaw"], ["remnant"], ["wickmaw", "guttermoth"]],
    boss: [["darktender"]]
  };

  LW.RELICS = {
    trimmer: { name: "Brass Wick Trimmer", icon: "wick",
      text: "Start each combat with +1 Wick." },
    mothjar: { name: "Moth Jar", icon: "moth",
      text: "Draw 1 extra card on turn 1." },
    saltboots: { name: "Salt-Crust Boots", icon: "anchor",
      text: "Start each combat with 8 Block." },
    gullfeather: { name: "Gull Feather", icon: "gull",
      text: "Heal 4 HP after each combat." },
    stormlens: { name: "Storm Lens", icon: "lens",
      text: "Your attacks deal +1 damage." },
    oilcan: { name: "Bottomless Oil Can", icon: "drop",
      text: "Wick cap +1, always." },
    tidebell: { name: "Tide Bell", icon: "beacon",
      text: "Gain 1 Wick whenever an enemy dies." },
    keeperkey: { name: "Keeper's Key", icon: "chart",
      text: "Card rewards offer 4 cards instead of 3." },
    emberheart: { name: "Ember Heart", icon: "flame",
      text: "Enemies start combat with 3 Smolder." },
    mooncoin: { name: "Moon Coin", icon: "moon",
      text: "Gain 25% more gold." }
  };

  LW.EVENTS = [
    { title: "The Drowned Chapel Bell",
      body: "Half sunk in the stairwell, a chapel bell tolls under black water. Something small and bright glints inside it.",
      choices: [
        { label: "Reach in bare-handed", hint: "Lose 6 HP. Gain a relic.",
          fx: { hp: -6, relic: true } },
        { label: "Ring it once, gently", hint: "Heal 10 HP.",
          fx: { hp: 10 } },
        { label: "Leave the bell sleeping", hint: "Nothing happens.",
          fx: {} } ] },
    { title: "A Moth the Size of a Dog",
      body: "It bumps against your lantern, polite as a parishioner. Its wings are printed with tide tables.",
      choices: [
        { label: "Feed it lamp oil", hint: "Pay 30 gold. Upgrade a random card.",
          fx: { gold: -30, upgradeRandom: true } },
        { label: "Let it ride your shoulder", hint: "Gain 1 max Wick this run.",
          fx: { wickCap: 1 } },
        { label: "Shoo it into the dark", hint: "Gain 20 gold it was hoarding.",
          fx: { gold: 20 } } ] },
    { title: "The Previous Keeper's Log",
      body: "\"Day 41. The dark has learned my name. Day 42. I have taught the lamp a new word.\" The last page is a card, pressed flat.",
      choices: [
        { label: "Take the pressed card", hint: "Add a random rare card to your deck.",
          fx: { rareCard: true } },
        { label: "Burn the log for warmth", hint: "Heal 14 HP.",
          fx: { hp: 14 } },
        { label: "Copy the new word", hint: "Gain 2 Kindled in every combat? No — gain 35 gold for the story.",
          fx: { gold: 35 } } ] },
    { title: "Low Tide Market Ghosts",
      body: "Translucent stallholders hawk memories of fish. One offers to buy a card you hate.",
      choices: [
        { label: "Sell a card from your deck", hint: "Remove a random card. Gain 40 gold.",
          fx: { removeRandom: true, gold: 40 } },
        { label: "Buy a bottled sunrise", hint: "Pay 45 gold. Heal 20 HP.",
          fx: { gold: -45, hp: 20 } },
        { label: "Browse, buy nothing", hint: "The ghosts shrug in unison.",
          fx: {} } ] }
  ];
})();
