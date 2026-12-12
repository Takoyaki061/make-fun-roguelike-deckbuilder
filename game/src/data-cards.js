/* LAMPWICK card pool. Effect fields are read by combat.js:
   dmg/hits/all, block, draw, wick, smolder, dazzle, exposed, kindled,
   heal, gold, exhaust, retain, soot (clog added to draw), special. */
(function () {
  "use strict";
  var C = {};
  function card(id, name, cost, type, rarity, icon, text, fx, up) {
    C[id] = { id: id, name: name, cost: cost, type: type, rarity: rarity,
      icon: icon, text: text, fx: fx, up: up || null };
  }

  /* --- starter deck --- */
  card("wicklash", "Wicklash", 1, "Attack", "starter", "flame",
    "Deal 7 damage.", { dmg: 7 }, { dmg: 10, text: "Deal 10 damage." });
  card("oilskin", "Oilskin Guard", 1, "Skill", "starter", "shield",
    "Gain 6 Block.", { block: 6 }, { block: 9, text: "Gain 9 Block." });
  card("trim", "Trim the Wick", 0, "Skill", "starter", "wick",
    "Gain 1 Wick. Draw 1 card.", { wick: 1, draw: 1 },
    { wick: 2, draw: 1, text: "Gain 2 Wick. Draw 1 card." });
  card("flaresnap", "Flare Snap", 1, "Attack", "starter", "spark",
    "Deal 4 damage. Apply 2 Smolder.", { dmg: 4, smolder: 2 },
    { dmg: 6, smolder: 3, text: "Deal 6 damage. Apply 3 Smolder." });

  /* --- commons --- */
  card("lampflame", "Lampflame Lash", 1, "Attack", "common", "flame",
    "Deal 7 damage. Gain 1 Wick.", { dmg: 7, wick: 1 },
    { dmg: 10, wick: 1, text: "Deal 10 damage. Gain 1 Wick." });
  card("chitin", "Chitin Ward", 1, "Skill", "common", "shield",
    "Gain 8 Block.", { block: 8 }, { block: 11, text: "Gain 11 Block." });
  card("saltglass", "Saltglass Edge", 1, "Attack", "common", "blade",
    "Deal 4 damage twice.", { dmg: 4, hits: 2 },
    { dmg: 6, hits: 2, text: "Deal 6 damage twice." });
  card("mothdrunk", "Mothdrunk", 1, "Skill", "common", "moth",
    "Apply 2 Dazzle. Draw 1 card.", { dazzle: 2, draw: 1 },
    { dazzle: 3, draw: 2, text: "Apply 3 Dazzle. Draw 2 cards." });
  card("gale", "Gale-Wall", 2, "Skill", "common", "wave",
    "Gain 13 Block.", { block: 13 }, { block: 17, text: "Gain 17 Block." });
  card("undertow", "Undertow Grasp", 2, "Attack", "common", "wave",
    "Deal 11 damage. Gain 5 Block.", { dmg: 11, block: 5 },
    { dmg: 15, block: 7, text: "Deal 15 damage. Gain 7 Block." });
  card("hullscrape", "Hullscrape", 1, "Skill", "common", "anchor",
    "Gain 6 Block. Apply 1 Dazzle.", { block: 6, dazzle: 1 },
    { block: 9, dazzle: 2, text: "Gain 9 Block. Apply 2 Dazzle." });
  card("sootfall", "Sootfall", 1, "Attack", "common", "soot",
    "Apply 3 Smolder to ALL enemies.", { smolder: 3, all: true },
    { smolder: 5, all: true, text: "Apply 5 Smolder to ALL enemies." });
  card("kindle", "Kindle", 0, "Skill", "common", "wick",
    "Gain 2 Wick. Exhaust.", { wick: 2, exhaust: true },
    { wick: 3, exhaust: true, text: "Gain 3 Wick. Exhaust." });
  card("lanternswing", "Lantern Swing", 2, "Attack", "common", "lantern",
    "Deal 8 damage to ALL enemies.", { dmg: 8, all: true },
    { dmg: 11, all: true, text: "Deal 11 damage to ALL enemies." });
  card("tidechart", "Tide Chart", 1, "Skill", "common", "chart",
    "Draw 2 cards.", { draw: 2 }, { draw: 3, text: "Draw 3 cards." });
  card("brine", "Brine in the Eyes", 0, "Skill", "common", "drop",
    "Apply 2 Exposed. Exhaust.", { exposed: 2, exhaust: true },
    { exposed: 3, exhaust: true, text: "Apply 3 Exposed. Exhaust." });

  /* --- uncommons --- */
  card("beaconflare", "Beacon Flare", 1, "Power", "uncommon", "beacon",
    "Gain 1 Kindled. Gain 1 Wick.", { kindled: 1, wick: 1 },
    { kindled: 2, wick: 1, text: "Gain 2 Kindled. Gain 1 Wick." });
  card("wicksiphon", "Wick Siphon", 0, "Skill", "uncommon", "wick",
    "Lose 3 HP. Gain 3 Wick. Draw 1.", { hpLoss: 3, wick: 3, draw: 1 },
    { hpLoss: 2, wick: 3, draw: 2, text: "Lose 2 HP. Gain 3 Wick. Draw 2." });
  card("lullaby", "Moth Lullaby", 2, "Skill", "uncommon", "moon",
    "Enemy intent becomes Sleep. Exhaust.", { special: "sleep", exhaust: true },
    { special: "sleep", exhaust: true, cost: 1, text: "Enemy intent becomes Sleep. Exhaust." });
  card("kindledswarm", "Kindled Swarm", 0, "Attack", "uncommon", "moth",
    "Spend up to 3 Wick: deal 5 damage per Wick spent.", { special: "swarm" },
    { special: "swarmUp", text: "Spend up to 3 Wick: deal 7 damage per Wick spent." });
  card("fresnel", "Fresnel Lens", 2, "Power", "uncommon", "lens",
    "At the start of your turn, gain 4 Block.", { special: "lens" },
    { special: "lensUp", text: "At the start of your turn, gain 7 Block." });
  card("stormglass", "Stormglass", 1, "Skill", "uncommon", "lens",
    "Gain 7 Block. Draw 1 card. Retain.", { block: 7, draw: 1, retain: true },
    { block: 10, draw: 2, retain: true, text: "Gain 10 Block. Draw 2. Retain." });
  card("gullcry", "Gullcry", 1, "Attack", "uncommon", "gull",
    "Deal 3 damage 3 times.", { dmg: 3, hits: 3 },
    { dmg: 4, hits: 3, text: "Deal 4 damage 3 times." });
  card("keeperbloom", "Keeper's Bloom", 2, "Attack", "uncommon", "bloom",
    "Deal 14 damage. Heal 4 HP.", { dmg: 14, heal: 4 },
    { dmg: 18, heal: 6, text: "Deal 18 damage. Heal 6 HP." });
  card("secondwatch", "Second Watch", 1, "Skill", "uncommon", "moon",
    "Draw 2 cards. Gain 1 Wick.", { draw: 2, wick: 1 },
    { draw: 3, wick: 1, text: "Draw 3 cards. Gain 1 Wick." });
  card("ironwick", "Iron Wick", 2, "Power", "uncommon", "wick",
    "Your Wick cap is +2. Gain 2 Wick.", { special: "ironwick", wick: 2 },
    { special: "ironwick", wick: 3, cost: 1, text: "Your Wick cap is +2. Gain 3 Wick." });
  card("redactlight", "Stolen Daylight", 1, "Attack", "uncommon", "sun",
    "Deal 9 damage. If it dies, gain 15 gold.", { dmg: 9, special: "bounty" },
    { dmg: 13, special: "bounty", text: "Deal 13 damage. If it dies, gain 15 gold." });

  /* --- rares --- */
  card("lastlight", "Last Light", 0, "Attack", "rare", "beacon",
    "Deal 5 damage per Wick you have, then set Wick to 0. Exhaust.",
    { special: "lastlight", exhaust: true },
    { special: "lastlightUp", exhaust: true,
      text: "Deal 7 damage per Wick you have, then set Wick to 0. Exhaust." });
  card("dawnchorus", "Dawn Chorus", 3, "Attack", "rare", "sun",
    "Deal 16 damage to ALL enemies. Apply 2 Dazzle to ALL.",
    { dmg: 16, dazzle: 2, all: true },
    { dmg: 22, dazzle: 3, all: true, text: "Deal 22 damage to ALL. Apply 3 Dazzle to ALL." });
  card("eternalflame", "Eternal Flame", 3, "Power", "rare", "flame",
    "At the start of your turn, gain 1 Wick and draw 1 card.",
    { special: "eternal" },
    { special: "eternal", cost: 2, text: "At the start of your turn, gain 1 Wick and draw 1 card." });
  card("harborwall", "Harbor Wall", 2, "Skill", "rare", "anchor",
    "Double your Block. Draw 1 card.", { special: "doubleblock", draw: 1 },
    { special: "doubleblock", draw: 2, text: "Double your Block. Draw 2 cards." });
  card("glassstorm", "Glass Storm", 2, "Attack", "rare", "spark",
    "Deal 6 damage to ALL enemies twice. Apply 2 Smolder to ALL.",
    { dmg: 6, hits: 2, smolder: 2, all: true },
    { dmg: 8, hits: 2, smolder: 3, all: true,
      text: "Deal 8 damage to ALL twice. Apply 3 Smolder to ALL." });

  /* --- curse / clog --- */
  card("soot", "Soot", 99, "Curse", "curse", "soot",
    "Unplayable. The dark leaves this in your deck.", { unplayable: true });

  window.LW = window.LW || {};
  LW.CARDS = C;
  LW.STARTER_DECK = ["wicklash", "wicklash", "wicklash", "wicklash",
    "oilskin", "oilskin", "oilskin", "oilskin", "trim", "flaresnap"];
  LW.REWARD_POOL = Object.keys(C).filter(function (id) {
    return ["common", "uncommon", "rare"].indexOf(C[id].rarity) >= 0;
  });
  /* Effective view of a deck entry {id, up}. */
  LW.cardView = function (entry) {
    var base = C[entry.id];
    var fx = {}, k;
    for (k in base.fx) fx[k] = base.fx[k];
    var text = base.text, cost = base.cost;
    if (entry.up && base.up) {
      for (k in base.up) {
        if (k === "text") text = base.up.text;
        else if (k === "cost") cost = base.up.cost;
        else fx[k] = base.up[k];
      }
    }
    return { id: base.id, name: base.name + (entry.up ? "+" : ""), cost: cost,
      type: base.type, rarity: base.rarity, icon: base.icon, text: text,
      fx: fx, up: !!entry.up, needsTarget: !fx.all &&
        !!(fx.dmg || fx.smolder || fx.dazzle || fx.exposed || fx.special === "sleep" ||
           fx.special === "swarm" || fx.special === "swarmUp" ||
           fx.special === "lastlight" || fx.special === "lastlightUp") };
  };
})();
