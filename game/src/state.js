/* Run state and the branching map of rooms up the lighthouse stair. */
(function () {
  "use strict";
  window.LW = window.LW || {};

  var ROW_COUNTS = [3, 3, 4, 3, 4, 3, 4, 2, 1];
  var TYPE_WEIGHTS = [
    ["fight", 52], ["event", 16], ["shop", 12], ["rest", 12], ["elite", 8]
  ];

  function pickType(rng, row) {
    if (row === 0) return "fight";
    if (row === 8) return "boss";
    if (row === 7) return rng.chance(0.5) ? "rest" : "elite";
    var total = 0, i;
    for (i = 0; i < TYPE_WEIGHTS.length; i++) total += TYPE_WEIGHTS[i][1];
    var roll = rng.next() * total;
    for (i = 0; i < TYPE_WEIGHTS.length; i++) {
      roll -= TYPE_WEIGHTS[i][1];
      if (roll <= 0) return TYPE_WEIGHTS[i][0];
    }
    return "fight";
  }

  /* 9 floors: fights, elites, rests, shops, events, and the lamp room boss. */
  LW.generateMap = function (rng) {
    var rows = [], id = 0, r, i;
    for (r = 0; r < ROW_COUNTS.length; r++) {
      var count = ROW_COUNTS[r], cols = [0, 1, 2, 3, 4];
      rng.shuffle(cols);
      cols = cols.slice(0, count).sort(function (a, b) { return a - b; });
      if (r === 8) cols = [2];
      var row = cols.map(function (col) {
        return { id: id++, row: r, col: col, x: col / 4,
          type: pickType(rng, r), edges: [], done: false };
      });
      rows.push(row);
    }
    /* Guarantee one shop and one rest in the middle floors. */
    rows[3][0].type = "shop";
    rows[4][rows[4].length - 1].type = "rest";
    rows[6][0].type = "elite";
    for (r = 0; r < rows.length - 1; r++) {
      rows[r].forEach(function (node) {
        var sorted = rows[r + 1].slice().sort(function (a, b) {
          return Math.abs(a.col - node.col) - Math.abs(b.col - node.col);
        });
        node.edges.push(sorted[0].id);
        if (sorted[1] && rng.chance(0.55) &&
            Math.abs(sorted[1].col - node.col) <= 2) node.edges.push(sorted[1].id);
      });
      rows[r + 1].forEach(function (next) {
        var hasIncoming = rows[r].some(function (n) {
          return n.edges.indexOf(next.id) >= 0;
        });
        if (!hasIncoming) {
          var nearest = rows[r].slice().sort(function (a, b) {
            return Math.abs(a.col - next.col) - Math.abs(b.col - next.col);
          })[0];
          nearest.edges.push(next.id);
        }
      });
    }
    return rows;
  };

  LW.newRun = function (seed) {
    var rng = LW.makeRng(seed);
    return {
      seed: seed, rng: rng, screen: "title",
      hp: 82, maxHp: 82, gold: 99,
      deck: LW.STARTER_DECK.map(function (id) { return { id: id, up: false }; }),
      relics: [], wickCapBonus: 0,
      map: LW.generateMap(rng), nodeId: null, floor: 0,
      combat: null, reward: null, shop: null, event: null,
      log: "The lamp is lit. Climb, keeper.",
      stats: { fights: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 },
      fx: [], selected: -1, busy: false
    };
  };

  LW.nodeById = function (G, id) {
    for (var r = 0; r < G.map.length; r++)
      for (var i = 0; i < G.map[r].length; i++)
        if (G.map[r][i].id === id) return G.map[r][i];
    return null;
  };

  LW.reachableNodes = function (G) {
    if (G.nodeId === null) return G.map[0].map(function (n) { return n.id; });
    var cur = LW.nodeById(G, G.nodeId);
    return cur ? cur.edges.slice() : [];
  };

  LW.hasRelic = function (G, id) { return G.relics.indexOf(id) >= 0; };

  LW.gainGold = function (G, amount) {
    var total = Math.round(amount * (LW.hasRelic(G, "mooncoin") ? 1.25 : 1));
    G.gold += total;
    G.stats.goldEarned += total;
    return total;
  };

  LW.randomRelic = function (G) {
    var pool = Object.keys(LW.RELICS).filter(function (id) {
      return !LW.hasRelic(G, id);
    });
    if (!pool.length) return null;
    var id = G.rng.pick(pool);
    G.relics.push(id);
    return id;
  };

  LW.rollRewardCards = function (G, count) {
    var out = [], guard = 0;
    while (out.length < count && guard++ < 200) {
      var roll = G.rng.next();
      var rarity = roll < 0.58 ? "common" : roll < 0.88 ? "uncommon" : "rare";
      var pool = LW.REWARD_POOL.filter(function (id) {
        return LW.CARDS[id].rarity === rarity && out.indexOf(id) < 0;
      });
      if (pool.length) out.push(G.rng.pick(pool));
    }
    return out.map(function (id) { return { id: id, up: false }; });
  };
})();
