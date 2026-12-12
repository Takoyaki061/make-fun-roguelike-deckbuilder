/* LAMPWICK — game flow, input, and deterministic screenshot states.
   Screens: title -> map -> combat/reward/shop/rest/event -> map ... -> end. */
(function () {
  "use strict";
  window.LW = window.LW || {};
  var G = null;
  var deckOpen = false;
  var pickMode = null; /* "upgrade" | "remove" */

  function render() {
    var stage = document.getElementById("stage");
    var html = LW.sceneryHtml() + LW.topbarHtml(G);
    if (G.screen === "title") html += LW.titleHtml(G);
    else if (G.screen === "map") html += LW.mapHtml(G);
    else if (G.screen === "combat" || G.screen === "reward") {
      html += LW.combatHtml(G);
      if (G.screen === "reward") html += LW.rewardHtml(G);
    } else if (G.screen === "shop") html += LW.mapHtml(G) + LW.shopHtml(G);
    else if (G.screen === "rest") html += LW.mapHtml(G) + LW.restHtml(G);
    else if (G.screen === "event") html += LW.mapHtml(G) + LW.eventHtml(G);
    else if (G.screen === "pick") {
      html += LW.mapHtml(G) + LW.pickCardHtml(G,
        pickMode === "upgrade" ? "STOKE A CARD" : "STRIKE A CARD",
        pickMode === "upgrade" ? "Choose a card to upgrade forever."
          : "Choose a card to remove from your deck forever.",
        "pick-card");
    } else if (G.screen === "won") html += LW.combatHtml(G) + LW.endHtml(G, true);
    else if (G.screen === "lost") {
      html += (G.combat ? LW.combatHtml(G) : LW.mapHtml(G)) + LW.endHtml(G, false);
    }
    if (deckOpen) html += LW.deckHtml(G);
    stage.innerHTML = html;
    /* Floaters are one-shot: clear after they have been painted once. */
    if (G.fx.length) {
      var shown = G.fx;
      setTimeout(function () { if (G.fx === shown) G.fx = []; }, 1600);
    }
  }
  LW.render = render;

  function afterCombatCheck() {
    var c = G.combat;
    if (!c) return;
    if (c.lost) { G.screen = "lost"; LW.sound.defeat(); return; }
    if (c.won) {
      if (c.kind === "boss") { G.screen = "won"; return; }
      var gold = LW.gainGold(G, c.kind === "elite" ? G.rng.int(38, 55) : G.rng.int(14, 26));
      LW.sound.coin();
      G.reward = {
        gold: gold,
        relic: c.kind === "elite" ? LW.randomRelic(G) : null,
        cards: LW.rollRewardCards(G, LW.hasRelic(G, "keeperkey") ? 4 : 3)
      };
      G.screen = "reward";
    }
  }

  function enterNode(node) {
    G.nodeId = node.id;
    G.floor = node.row;
    node.done = true;
    if (node.type === "fight" || node.type === "elite" || node.type === "boss") {
      LW.startCombat(G, node.type);
    } else if (node.type === "shop") {
      G.shop = {
        cards: LW.rollRewardCards(G, 4).map(function (entry) {
          var rarity = LW.CARDS[entry.id].rarity;
          return { entry: entry, sold: false,
            price: rarity === "rare" ? 145 : rarity === "uncommon" ? 95 : 55 };
        }),
        relic: Object.keys(LW.RELICS).filter(function (id) {
          return !LW.hasRelic(G, id);
        })[0] || null,
        relicPrice: 160, relicSold: false, removed: false
      };
      if (G.shop.relic) {
        var pool = Object.keys(LW.RELICS).filter(function (id) {
          return !LW.hasRelic(G, id);
        });
        G.shop.relic = G.rng.pick(pool);
      }
      G.screen = "shop";
    } else if (node.type === "rest") {
      G.screen = "rest";
    } else {
      G.event = G.rng.pick(LW.EVENTS);
      G.screen = "event";
    }
    render();
  }

  function applyEventFx(fx) {
    if (fx.hp) G.hp = Math.max(1, Math.min(G.maxHp, G.hp + fx.hp));
    if (fx.gold) {
      if (fx.gold > 0) LW.gainGold(G, fx.gold);
      else G.gold = Math.max(0, G.gold + fx.gold);
    }
    if (fx.relic) LW.randomRelic(G);
    if (fx.wickCap) G.wickCapBonus += fx.wickCap;
    if (fx.upgradeRandom) {
      var upgradable = G.deck.filter(function (c) { return !c.up && c.id !== "soot"; });
      if (upgradable.length) G.rng.pick(upgradable).up = true;
    }
    if (fx.rareCard) {
      var rares = LW.REWARD_POOL.filter(function (id) {
        return LW.CARDS[id].rarity === "rare";
      });
      G.deck.push({ id: G.rng.pick(rares), up: false });
    }
    if (fx.removeRandom && G.deck.length > 5) {
      G.deck.splice(G.rng.int(0, G.deck.length - 1), 1);
    }
  }

  function tryPlay(handIdx) {
    var c = G.combat;
    if (!c || G.screen !== "combat") return;
    var entry = c.hand[handIdx];
    if (!entry) return;
    var view = LW.cardView(entry);
    var living = c.enemies.filter(function (e) { return !e.dead; });
    if (view.needsTarget && living.length > 1 && G.selected !== handIdx) {
      G.selected = handIdx;
      G.log = "Choose a target for " + view.name + " (click an enemy, Esc cancels).";
      LW.sound.select();
      render();
      return;
    }
    var targetIdx = c.enemies.indexOf(living[0]);
    if (LW.playCard(G, handIdx, targetIdx)) afterCombatCheck();
    render();
  }

  var actions = {
    "start-run": function () {
      var input = document.getElementById("seedinput");
      var seed = input && input.value.trim() ? input.value.trim() : G.seed;
      G = LW.newRun(seed);
      G.screen = "map";
      LW.sound.turn();
      render();
    },
    "restart": function () {
      G = LW.newRun("lamp-" + Math.floor(Math.random() * 99999));
      G.screen = "title";
      render();
    },
    "mute": function () { LW.sound.toggleMute(); render(); },
    "view-deck": function () { deckOpen = true; LW.sound.select(); render(); },
    "close-deck": function () { deckOpen = false; render(); },
    "map-node": function (idx) {
      var node = LW.nodeById(G, idx);
      if (node && LW.reachableNodes(G).indexOf(idx) >= 0) {
        LW.sound.select();
        enterNode(node);
      }
    },
    "play-card": function (idx) { tryPlay(idx); },
    "target": function (idx) {
      if (G.selected >= 0 && G.screen === "combat") {
        if (LW.playCard(G, G.selected, idx)) afterCombatCheck();
        render();
      }
    },
    "end-turn": function () {
      LW.endTurn(G, function () { afterCombatCheck(); render(); });
    },
    "reward-card": function (idx) {
      G.deck.push(G.reward.cards[idx]);
      LW.sound.coin();
      G.reward = null;
      G.screen = "map";
      G.log = "Card added. The stair continues.";
      render();
    },
    "reward-skip": function () {
      G.reward = null;
      G.screen = "map";
      render();
    },
    "shop-card": function (idx) {
      var item = G.shop.cards[idx];
      if (item.sold || G.gold < item.price) { LW.sound.error(); return; }
      G.gold -= item.price;
      item.sold = true;
      G.deck.push(item.entry);
      LW.sound.coin();
      render();
    },
    "shop-relic": function () {
      if (G.shop.relicSold || G.gold < G.shop.relicPrice) return;
      G.gold -= G.shop.relicPrice;
      G.shop.relicSold = true;
      G.relics.push(G.shop.relic);
      LW.sound.coin();
      render();
    },
    "shop-remove": function () {
      pickMode = "remove";
      G.screen = "pick";
      render();
    },
    "leave-room": function () { G.screen = "map"; render(); },
    "rest-heal": function () {
      G.hp = Math.min(G.maxHp, G.hp + Math.round(G.maxHp * 0.3));
      LW.sound.victory();
      G.screen = "map";
      render();
    },
    "rest-upgrade": function () {
      pickMode = "upgrade";
      G.screen = "pick";
      render();
    },
    "rest-wick": function () {
      G.wickCapBonus += 1;
      LW.sound.coin();
      G.screen = "map";
      render();
    },
    "event-choice": function (idx) {
      applyEventFx(G.event.choices[idx].fx);
      LW.sound.coin();
      G.event = null;
      G.screen = "map";
      render();
    },
    "pick-card": function (idx) {
      if (pickMode === "upgrade") {
        if (G.deck[idx].up) { LW.sound.error(); return; }
        G.deck[idx].up = true;
        LW.sound.victory();
        G.screen = "map";
      } else {
        if (G.gold < 75) { LW.sound.error(); return; }
        G.gold -= 75;
        G.deck.splice(idx, 1);
        G.shop.removed = true;
        LW.sound.coin();
        G.screen = "shop";
      }
      pickMode = null;
      render();
    },
    "cancel-pick": function () {
      G.screen = pickMode === "remove" ? "shop" : "rest";
      pickMode = null;
      render();
    }
  };

  document.addEventListener("click", function (ev) {
    var el = ev.target.closest ? ev.target.closest("[data-action]") : null;
    if (!el) return;
    var fn = actions[el.getAttribute("data-action")];
    if (fn) fn(parseInt(el.getAttribute("data-idx") || "0", 10));
  });

  document.addEventListener("keydown", function (ev) {
    var key = ev.key.toLowerCase();
    if (key === "m") { LW.sound.toggleMute(); render(); return; }
    if (key === "escape") {
      if (deckOpen) { deckOpen = false; render(); }
      else if (G.selected >= 0) { G.selected = -1; render(); }
      return;
    }
    if (G.screen === "title" && (key === "enter" || key === " ")) {
      actions["start-run"]();
      return;
    }
    if (G.screen !== "combat") return;
    if (key >= "1" && key <= "9") tryPlay(parseInt(key, 10) - 1);
    else if (key === "e" || key === " ") {
      ev.preventDefault();
      actions["end-turn"]();
    }
  });

  function fitStage() {
    var scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
    document.getElementById("frame").style.transform =
      "translate(-50%,-50%) scale(" + scale + ")";
  }
  window.addEventListener("resize", fitStage);

  /* Deterministic screenshot states: ?shot=cover|map|reward|shop&seed=N */
  function setupShot(shot, seed) {
    G = LW.newRun(seed);
    G.hp = 66; G.gold = 164;
    G.relics = ["trimmer", "emberheart", "stormlens"];
    ["lampflame", "kindledswarm", "beaconflare", "sootfall", "gale", "lastlight"]
      .forEach(function (id) { G.deck.push({ id: id, up: id === "lampflame" }); });
    if (shot === "map") {
      var node = G.map[3][1] || G.map[3][0];
      G.map.forEach(function (row) {
        row.forEach(function (n) { if (n.row < 3) n.done = n.col % 2 === 0; });
      });
      G.nodeId = node.id; G.floor = 3; node.done = true;
      G.screen = "map";
      return;
    }
    G.floor = shot === "cover" ? 8 : 5;
    LW.startCombat(G, shot === "cover" ? "boss" : "elite");
    var c = G.combat;
    c.turn = 4;
    c.wick = 5;
    c.block = 11;
    c.kindled = 2;
    c.hand = [
      { id: "kindledswarm", up: false }, { id: "lampflame", up: true },
      { id: "gale", up: false }, { id: "sootfall", up: false },
      { id: "beaconflare", up: false }, { id: "lastlight", up: false }
    ];
    c.drawPile = c.drawPile.slice(0, 9);
    c.discard = [{ id: "wicklash", up: false }, { id: "oilskin", up: false },
      { id: "trim", up: false }, { id: "flaresnap", up: false }];
    if (c.enemies[0]) {
      c.enemies[0].hp = Math.round(c.enemies[0].maxHp * 0.62);
      c.enemies[0].smolder = 5;
      c.enemies[0].intent = { k: "atk", n: 14, hits: 1 };
    }
    if (shot === "cover") {
      var moth = { id: "guttermoth", name: "Gutter Moth", art: "moth",
        hue: "#c9a86a", hp: 19, maxHp: 27, block: 0, smolder: 3, dazzle: 2,
        exposed: 0, might: 0, moveIdx: 1, intent: { k: "sip", n: 2, hits: 1 },
        boss: false, elite: false, phased: false };
      c.enemies.push(moth);
      G.log = "The Dark Tender intends 14. The moth will sip your Wick.";
      G.screen = "combat";
    } else if (shot === "reward") {
      G.reward = { gold: 47, relic: "tidebell",
        cards: [{ id: "dawnchorus", up: false }, { id: "kindledswarm", up: false },
          { id: "fresnel", up: false }] };
      G.screen = "reward";
    } else if (shot === "shop") {
      G.shop = {
        cards: [
          { entry: { id: "eternalflame", up: false }, price: 145, sold: false },
          { entry: { id: "keeperbloom", up: false }, price: 95, sold: false },
          { entry: { id: "lanternswing", up: false }, price: 55, sold: false },
          { entry: { id: "lullaby", up: false }, price: 95, sold: false }
        ],
        relic: "mothjar", relicPrice: 160, relicSold: false, removed: false
      };
      G.screen = "shop";
    }
  }

  function boot() {
    var seed = LW.queryParam("seed") || "lampwick-7";
    var shot = LW.queryParam("shot");
    if (shot) setupShot(shot, seed);
    else {
      G = LW.newRun(seed);
      G.screen = "title";
    }
    fitStage();
    render();
    window.LW_GAME = { get state() { return G; }, actions: actions };
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else boot();
})();
