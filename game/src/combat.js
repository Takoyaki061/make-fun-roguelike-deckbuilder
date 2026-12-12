/* Combat engine: Wick (energy), hand, intents, statuses, enemy turns. */
(function () {
  "use strict";
  window.LW = window.LW || {};

  function fx(G, target, text, cls) {
    G.fx.push({ target: target, text: text, cls: cls || "", id: Math.random() });
    if (G.fx.length > 14) G.fx.shift();
  }
  LW.floatFx = fx;

  function makeEnemy(G, id) {
    var def = LW.ENEMIES[id];
    var hp = G.rng.int(def.hp[0], def.hp[1]);
    return { id: id, name: def.name, art: def.art, hue: def.hue,
      hp: hp, maxHp: hp, block: 0, smolder: 0, dazzle: 0, exposed: 0,
      might: 0, moveIdx: G.rng.int(0, def.moves.length - 1),
      intent: null, boss: !!def.boss, elite: !!def.elite, phased: false };
  }

  function chooseIntent(G, e) {
    var def = LW.ENEMIES[e.id];
    var move = def.moves[e.moveIdx % def.moves.length];
    e.moveIdx++;
    e.intent = { k: move.k, n: move.n, hits: move.hits || 1 };
    if (e.boss && e.hp <= e.maxHp / 2) {
      if (!e.phased) {
        e.phased = true; e.might += 2;
        G.log = "The Dark Tender sheds its quiet shape. Might +2!";
        fx(G, "enemy:" + e.name, "PHASE II", "bad");
      }
      if (e.intent.k === "atk") e.intent.n += 3;
    }
  }

  LW.startCombat = function (G, kind) {
    var depth = G.floor <= 2 ? "early" : G.floor <= 5 ? "mid" : "late";
    var group = kind === "boss" ? LW.ENCOUNTERS.boss[0]
      : kind === "elite" ? G.rng.pick(LW.ENCOUNTERS.elite)
      : G.rng.pick(LW.ENCOUNTERS[depth]);
    var drawPile = G.rng.shuffle(G.deck.map(function (c) {
      return { id: c.id, up: c.up };
    }));
    G.combat = {
      kind: kind, turn: 0, enemies: group.map(function (id) { return makeEnemy(G, id); }),
      drawPile: drawPile, hand: [], discard: [], exhaustPile: [],
      wick: 0, block: LW.hasRelic(G, "saltboots") ? 8 : 0,
      kindled: 0, dazzle: 0, powers: {}, won: false, lost: false
    };
    if (LW.hasRelic(G, "emberheart")) {
      G.combat.enemies.forEach(function (e) { e.smolder += 3; });
    }
    G.combat.enemies.forEach(function (e) { chooseIntent(G, e); });
    G.screen = "combat";
    G.selected = -1;
    G.log = kind === "boss" ? "The Dark Tender unfolds above the lamp."
      : kind === "elite" ? "An elite thing blocks the stair."
      : "Things that sip light gather round.";
    startPlayerTurn(G, true);
  };

  LW.wickCap = function (G) {
    return 6 + G.wickCapBonus + (LW.hasRelic(G, "oilcan") ? 1 : 0) +
      (G.combat && G.combat.powers.ironwick ? 2 : 0);
  };

  function drawCards(G, n) {
    var c = G.combat;
    for (var i = 0; i < n; i++) {
      if (!c.drawPile.length) {
        if (!c.discard.length) return;
        c.drawPile = G.rng.shuffle(c.discard);
        c.discard = [];
        G.log = "Discard shuffled back into the deck.";
      }
      if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    }
    LW.sound.draw();
  }
  LW.drawCards = drawCards;

  function startPlayerTurn(G, first) {
    var c = G.combat;
    c.turn++;
    c.block = first ? c.block : 0;
    var gain = 3 + (first && LW.hasRelic(G, "trimmer") ? 1 : 0);
    c.wick = Math.min(LW.wickCap(G), c.wick + gain);
    if (c.powers.lens) c.block += c.powers.lens;
    if (c.powers.eternal) {
      c.wick = Math.min(LW.wickCap(G), c.wick + 1);
      drawCards(G, 1);
    }
    var draw = 5 + (first && LW.hasRelic(G, "mothjar") ? 1 : 0);
    drawCards(G, draw);
    if (c.dazzle > 0) c.dazzle--;
    G.busy = false;
    if (!first) LW.sound.turn();
  }

  function damageEnemy(G, e, raw, ignoreBlock) {
    var c = G.combat;
    var amount = raw;
    if (e.exposed > 0) amount = Math.floor(amount * 1.5);
    var dealt = amount;
    if (!ignoreBlock && e.block > 0) {
      var absorbed = Math.min(e.block, amount);
      e.block -= absorbed; dealt = amount - absorbed;
      if (absorbed > 0) fx(G, "enemy:" + e.name, "Blocked " + absorbed, "block");
    }
    e.hp -= dealt;
    G.stats.damageDealt += Math.max(0, dealt);
    if (dealt > 0) fx(G, "enemy:" + e.name, "-" + dealt, dealt >= 14 ? "big" : "dmg");
    if (e.hp <= 0 && !e.dead) {
      e.dead = true; e.hp = 0;
      fx(G, "enemy:" + e.name, "SNUFFED", "kill");
      LW.sound.death();
      if (LW.hasRelic(G, "tidebell")) {
        c.wick = Math.min(LW.wickCap(G), c.wick + 1);
      }
    }
    return dealt;
  }

  function damagePlayer(G, raw) {
    var c = G.combat;
    var amount = raw, dealt = amount;
    if (c.block > 0) {
      var absorbed = Math.min(c.block, amount);
      c.block -= absorbed; dealt = amount - absorbed;
      if (absorbed > 0) fx(G, "keeper", "Blocked " + absorbed, "block");
      LW.sound.block();
    }
    if (dealt > 0) {
      G.hp -= dealt;
      fx(G, "keeper", "-" + dealt, "hurt");
      LW.sound.hurt();
    }
    if (G.hp <= 0) { G.hp = 0; c.lost = true; }
  }

  function checkWin(G) {
    var c = G.combat;
    if (c.enemies.every(function (e) { return e.dead; })) {
      c.won = true;
      G.stats.fights++;
      if (c.kind === "elite") G.stats.elites++;
      G.hp = Math.min(G.maxHp, G.hp + 3 + (LW.hasRelic(G, "gullfeather") ? 4 : 0));
      LW.sound.victory();
      return true;
    }
    return false;
  }

  /* Play hand[handIdx] at enemies[targetIdx] (target ignored for self/all). */
  LW.playCard = function (G, handIdx, targetIdx) {
    var c = G.combat;
    if (!c || G.busy || c.won || c.lost) return false;
    var entry = c.hand[handIdx];
    if (!entry) return false;
    var view = LW.cardView(entry), f = view.fx;
    if (f.unplayable) { G.log = "Soot cannot be played. It just sits there, darkening."; LW.sound.error(); return false; }
    if (view.cost > c.wick) {
      G.log = "Not enough Wick for " + view.name + " (needs " + view.cost + ").";
      LW.sound.error(); return false;
    }
    var living = c.enemies.filter(function (e) { return !e.dead; });
    var target = c.enemies[targetIdx];
    if (view.needsTarget && (!target || target.dead)) target = living[0];
    c.wick -= view.cost;
    c.hand.splice(handIdx, 1);
    G.selected = -1;
    G.stats.cardsPlayed++;
    LW.sound.play();
    var wasAlive = target ? !target.dead : false;

    if (f.hpLoss) { G.hp = Math.max(1, G.hp - f.hpLoss); fx(G, "keeper", "-" + f.hpLoss, "hurt"); }
    if (f.wick) {
      c.wick = Math.min(LW.wickCap(G), c.wick + f.wick);
      fx(G, "wick", "+" + f.wick + " Wick", "wick");
    }
    if (f.kindled) { c.kindled += f.kindled; fx(G, "keeper", "Kindled +" + f.kindled, "buff"); }
    if (f.block) { c.block += f.block; fx(G, "keeper", "+" + f.block + " Block", "block"); LW.sound.block(); }
    if (f.heal) { G.hp = Math.min(G.maxHp, G.hp + f.heal); fx(G, "keeper", "+" + f.heal + " HP", "heal"); }
    if (f.special === "doubleblock") {
      c.block = c.block * 2 + 4;
      fx(G, "keeper", "Block doubled", "block");
    }
    if (f.special === "lens" || f.special === "lensUp") c.powers.lens = f.special === "lens" ? 4 : 7;
    if (f.special === "eternal") c.powers.eternal = true;
    if (f.special === "ironwick") c.powers.ironwick = true;

    var targets = f.all ? living : (target ? [target] : []);
    var perHit = f.dmg || 0;
    if (f.special === "swarm" || f.special === "swarmUp") {
      var spend = Math.min(3, c.wick);
      c.wick -= spend;
      perHit = spend * (f.special === "swarm" ? 5 : 7);
      G.log = "The swarm drinks " + spend + " Wick and strikes.";
    }
    if (f.special === "lastlight" || f.special === "lastlightUp") {
      perHit = c.wick * (f.special === "lastlight" ? 5 : 7);
      c.wick = 0;
      LW.sound.bigHit();
    }
    if (perHit > 0) {
      var bonus = c.kindled + (LW.hasRelic(G, "stormlens") ? 1 : 0);
      var hits = f.hits || 1;
      targets.forEach(function (e) {
        for (var h = 0; h < hits; h++) {
          var raw = perHit + bonus;
          if (c.dazzle > 0) raw = Math.floor(raw * 0.75);
          damageEnemy(G, e, Math.max(0, raw), false);
        }
      });
      if (perHit >= 12) LW.sound.bigHit(); else LW.sound.hit();
    }
    targets.forEach(function (e) {
      if (e.dead) return;
      if (f.smolder) { e.smolder += f.smolder; fx(G, "enemy:" + e.name, "Smolder " + e.smolder, "smolder"); }
      if (f.dazzle) { e.dazzle += f.dazzle; fx(G, "enemy:" + e.name, "Dazzle " + e.dazzle, "buff"); }
      if (f.exposed) { e.exposed += f.exposed; fx(G, "enemy:" + e.name, "Exposed " + e.exposed, "bad"); }
    });
    if (f.special === "sleep" && target && !target.dead) {
      target.intent = { k: "sleep", n: 0, hits: 1 };
      fx(G, "enemy:" + target.name, "SLEEP", "buff");
      G.log = target.name + " folds its wings and sleeps.";
    }
    if (f.special === "bounty" && wasAlive && target && target.dead) {
      var got = LW.gainGold(G, 15);
      fx(G, "keeper", "+" + got + " gold", "coin");
      LW.sound.coin();
    }
    if (f.draw) drawCards(G, f.draw);
    if (f.exhaust) c.exhaustPile.push(entry); else c.discard.push(entry);
    G.log = "Played " + view.name + ".";
    checkWin(G);
    return true;
  };

  function enemyAct(G, e) {
    var c = G.combat, intent = e.intent;
    e.block = 0;
    if (e.smolder > 0) {
      damageEnemy(G, e, e.smolder, true);
      fx(G, "enemy:" + e.name, "Smolder burns", "smolder");
      e.smolder = Math.max(0, e.smolder - 1);
      if (e.dead) return;
    }
    if (e.exposed > 0) e.exposed--;
    if (!intent || intent.k === "sleep") {
      G.log = e.name + " sleeps through its turn.";
    } else if (intent.k === "atk") {
      var per = intent.n + e.might;
      if (e.dazzle > 0) per = Math.floor(per * 0.75);
      for (var h = 0; h < intent.hits; h++) damagePlayer(G, Math.max(0, per));
      G.log = e.name + " strikes for " + per + (intent.hits > 1 ? " x" + intent.hits : "") + ".";
      LW.sound.hit();
    } else if (intent.k === "block") {
      e.block += intent.n;
      fx(G, "enemy:" + e.name, "+" + intent.n + " Block", "block");
      G.log = e.name + " hardens its shell.";
    } else if (intent.k === "sip") {
      var sipped = Math.min(c.wick, intent.n);
      c.wick -= sipped;
      fx(G, "wick", "-" + sipped + " Wick sipped!", "bad");
      G.log = e.name + " sips " + sipped + " Wick from your lamp.";
      LW.sound.sip();
    } else if (intent.k === "buff") {
      e.might += intent.n;
      fx(G, "enemy:" + e.name, "Might +" + intent.n, "bad");
      G.log = e.name + " grows bolder. Might +" + intent.n + ".";
    } else if (intent.k === "soot") {
      for (var s = 0; s < intent.n; s++) c.drawPile.push({ id: "soot", up: false });
      G.rng.shuffle(c.drawPile);
      fx(G, "keeper", "+Soot in deck", "bad");
      G.log = e.name + " shakes soot into your deck.";
    } else if (intent.k === "dazzle") {
      c.dazzle += intent.n;
      fx(G, "keeper", "Dazzled", "bad");
      G.log = e.name + " dazzles you: attacks deal 25% less.";
    } else if (intent.k === "summon") {
      if (c.enemies.filter(function (x) { return !x.dead; }).length < 3) {
        var moth = makeEnemy(G, "guttermoth");
        chooseIntent(G, moth);
        c.enemies.push(moth);
        G.log = "The Dark Tender calls a Gutter Moth from the dark.";
      } else {
        G.log = "The dark is already crowded with wings.";
      }
    }
    if (e.dazzle > 0) e.dazzle--;
    chooseIntent(G, e);
  }

  /* End turn: discard (retain stays), enemies act one by one, new turn. */
  LW.endTurn = function (G, render) {
    var c = G.combat;
    if (!c || G.busy || c.won || c.lost) return;
    G.busy = true;
    G.selected = -1;
    var kept = [];
    c.hand.forEach(function (entry) {
      if (LW.cardView(entry).fx.retain) kept.push(entry);
      else c.discard.push(entry);
    });
    c.hand = kept;
    if (c.wick === 0) {
      G.hp = Math.max(0, G.hp - 2);
      fx(G, "keeper", "Dark lapses -2", "hurt");
      G.log = "Your Wick hit zero: the dark lapses in for 2 HP.";
      if (G.hp <= 0) c.lost = true;
    }
    render();
    var queue = c.enemies.filter(function (e) { return !e.dead; });
    var step = function () {
      if (c.lost) { G.busy = false; LW.sound.defeat(); render(); return; }
      var e = queue.shift();
      if (!e) {
        if (!checkWin(G)) startPlayerTurn(G, false);
        render();
        return;
      }
      if (!e.dead) enemyAct(G, e);
      render();
      setTimeout(step, 520);
    };
    setTimeout(step, 420);
  };

  LW.intentLabel = function (intent) {
    if (!intent) return { icon: "eye", text: "?" };
    switch (intent.k) {
      case "atk": return { icon: "sword",
        text: intent.n + (intent.hits > 1 ? " x" + intent.hits : "") };
      case "block": return { icon: "shield", text: "" + intent.n };
      case "sip": return { icon: "wick", text: "Sip " + intent.n };
      case "buff": return { icon: "flame", text: "Might +" + intent.n };
      case "soot": return { icon: "soot", text: "Soot +" + intent.n };
      case "dazzle": return { icon: "eye", text: "Dazzle" };
      case "summon": return { icon: "moth", text: "Summon" };
      case "sleep": return { icon: "moon", text: "Sleep" };
      default: return { icon: "eye", text: "?" };
    }
  };
})();
