/* Rendering: scenery, top bar, combat, map, and every overlay screen. */
(function () {
  "use strict";
  window.LW = window.LW || {};

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  }
  LW.esc = esc;

  LW.sceneryHtml = function () {
    var stars = "", motes = "", i;
    var rand = LW.makeRng("scenery");
    for (i = 0; i < 90; i++) {
      stars += '<i style="left:' + Math.floor(rand.next() * 1280) + "px;top:" +
        Math.floor(rand.next() * 380) + "px;opacity:" + (0.3 + rand.next() * 0.7).toFixed(2) + '"></i>';
    }
    for (i = 0; i < 26; i++) {
      motes += '<i style="left:' + (180 + Math.floor(rand.next() * 900)) + "px;top:" +
        (140 + Math.floor(rand.next() * 380)) + "px;animation-delay:" +
        (rand.next() * 6).toFixed(1) + 's"></i>';
    }
    return '<div class="stars">' + stars + '</div><div class="moon"></div>' +
      '<div class="sea"></div><div class="rocks"></div>' +
      '<div class="tower"><div class="roof"></div><div class="lamp"></div>' +
      '<div class="shaft"></div></div><div class="beam"></div>' +
      '<div class="motes">' + motes + '</div><div class="vignette"></div>';
  };

  LW.topbarHtml = function (G) {
    var relics = G.relics.map(function (id) {
      var r = LW.RELICS[id];
      return '<span class="relic-chip" title="' + esc(r.name + " — " + r.text) + '">' +
        LW.icon(r.icon, 20) + "</span>";
    }).join("");
    return '<div id="topbar"><span class="brand">LAMPWICK</span>' +
      '<span class="stat hp">' + LW.icon("heart", 21) + " " + G.hp + " / " + G.maxHp + "</span>" +
      '<span class="stat gold">' + LW.icon("coin", 21) + " " + G.gold + " gold</span>" +
      '<span class="stat">' + LW.icon("deck", 21) + " Deck " + G.deck.length + "</span>" +
      '<span class="stat">Floor ' + Math.min(9, G.floor + 1) + " / 9</span>" +
      '<span class="relics">' + relics + "</span>" +
      '<span class="spacer"></span>' +
      '<button class="topbtn" data-action="view-deck">View Deck</button>' +
      '<button class="topbtn" data-action="mute">' +
      (LW.sound.isMuted() ? "Unmute (M)" : "Mute (M)") + "</button></div>";
  };

  LW.cardHtml = function (entry, opts) {
    opts = opts || {};
    var v = LW.cardView(entry);
    var cls = "card " + v.type.toLowerCase() + " rarity-" + v.rarity +
      (opts.staticCard ? " static" : "") +
      (opts.selected ? " selected" : "") +
      (opts.unaffordable ? " unaffordable" : "") +
      (opts.soldout ? " soldout" : "");
    var style = opts.style ? ' style="' + opts.style + '"' : "";
    var attrs = opts.action ? ' data-action="' + opts.action + '" data-idx="' + opts.idx + '"' : "";
    return '<div class="' + cls + '"' + style + attrs + ' title="' + esc(v.name) + '">' +
      '<div class="cost">' + (v.cost > 90 ? "–" : v.cost) + "</div>" +
      (opts.key ? '<div class="key">' + opts.key + "</div>" : "") +
      '<div class="cname">' + esc(v.name) + "</div>" +
      '<div class="cart">' + LW.icon(v.icon, 52) + "</div>" +
      '<div class="ctype">' + v.type + " · " + v.rarity + "</div>" +
      '<div class="ctext">' + esc(v.text) + "</div>" +
      (opts.price !== undefined ? '<div class="price">' + LW.icon("coin", 18) +
        " " + opts.price + " gold</div>" : "") +
      "</div>";
  };

  function statusChips(list) {
    return '<div class="statusrow">' + list.filter(Boolean).join("") + "</div>";
  }
  function chip(cls, icon, label) {
    return '<span class="status ' + cls + '">' + LW.icon(icon, 14) + " " + label + "</span>";
  }

  function fighterHtml(G, e, idx, targetable) {
    var intent = LW.intentLabel(e.intent);
    var intentN = e.intent && e.intent.k === "atk"
      ? Math.max(0, Math.floor((e.intent.n + e.might) * (e.dazzle > 0 ? 0.75 : 1))) : null;
    var intentText = intentN !== null
      ? intentN + (e.intent.hits > 1 ? " x" + e.intent.hits : "") : intent.text;
    var calm = e.intent && ["block", "sleep"].indexOf(e.intent.k) >= 0;
    var pct = Math.max(0, Math.round(100 * e.hp / e.maxHp));
    return '<div class="fighter' + (e.boss ? " boss" : "") + (e.dead ? " dead" : "") +
      (targetable && !e.dead ? " targetable" : "") + '" data-action="target" data-idx="' + idx + '">' +
      (e.dead ? "" : '<div class="intent' + (calm ? " calm" : "") + '">' +
        '<span class="ilabel">INTENT</span>' + LW.icon(intent.icon, 26) +
        "<span>" + intentText + "</span></div>") +
      LW.sprite(e.art, e.hue) +
      '<div class="name">' + esc(e.name) + (e.elite ? " ★" : "") + "</div>" +
      '<div class="hpbar"><div class="fill" style="width:' + pct + '%"></div>' +
      '<div class="num">' + e.hp + " / " + e.maxHp + "</div></div>" +
      (e.block > 0 ? '<div class="blockchip" title="Block">' + e.block + "</div>" : "") +
      statusChips([
        e.smolder > 0 ? chip("smolder", "flame", "Smolder " + e.smolder) : "",
        e.dazzle > 0 ? chip("dazzle", "eye", "Dazzle " + e.dazzle) : "",
        e.exposed > 0 ? chip("exposed", "spark", "Exposed " + e.exposed) : "",
        e.might > 0 ? chip("might", "sword", "Might +" + e.might) : ""
      ]) + "</div>";
  }

  LW.combatHtml = function (G) {
    var c = G.combat;
    var targetable = G.selected >= 0;
    var enemies = c.enemies.map(function (e, i) {
      return fighterHtml(G, e, i, targetable);
    }).join("");
    var hpPct = Math.max(0, Math.round(100 * G.hp / G.maxHp));
    var keeper = '<div class="keeper-zone"><div class="fighter">' +
      LW.sprite("keeper") +
      '<div class="name">THE KEEPER</div>' +
      '<div class="hpbar keeper"><div class="fill" style="width:' + hpPct + '%"></div>' +
      '<div class="num">' + G.hp + " / " + G.maxHp + "</div></div>" +
      (c.block > 0 ? '<div class="blockchip" title="Block">' + c.block + "</div>" : "") +
      statusChips([
        c.kindled > 0 ? chip("kindled", "flame", "Kindled +" + c.kindled) : "",
        c.dazzle > 0 ? chip("dazzle", "eye", "Dazzled") : "",
        c.powers.lens ? chip("dazzle", "lens", "Lens " + c.powers.lens) : "",
        c.powers.eternal ? chip("kindled", "flame", "Eternal Flame") : ""
      ]) + "</div></div>";

    var n = c.hand.length;
    var hand = c.hand.map(function (entry, i) {
      var v = LW.cardView(entry);
      var rot = n > 1 ? (i - (n - 1) / 2) * 4.2 : 0;
      var lift = n > 1 ? Math.abs(i - (n - 1) / 2) * 7 : 0;
      return LW.cardHtml(entry, {
        action: "play-card", idx: i, key: i + 1,
        selected: G.selected === i,
        unaffordable: v.cost > c.wick,
        style: "transform:rotate(" + rot.toFixed(1) + "deg) translateY(" + lift + "px)"
      });
    }).join("");

    var cap = LW.wickCap(G), pips = "";
    for (var p = 0; p < cap; p++) pips += p < c.wick ? "●" : "○";

    var floaters = G.fx.map(function (f, i) {
      var pos = f.target === "keeper" ? "left:210px;bottom:520px"
        : f.target === "wick" ? "left:70px;bottom:230px"
        : "right:" + (150 + (i % 3) * 190) + "px;bottom:560px";
      return '<div class="floater ' + f.cls + '" style="' + pos + '">' + esc(f.text) + "</div>";
    }).join("");

    var endLabel = c.won ? "Victory!" : c.lost ? "The light dies…" :
      G.busy ? "Enemy turn…" : "END TURN ▸";
    return '<div id="combat">' + keeper +
      '<div class="enemy-zone">' + enemies + "</div>" +
      '<div id="turnchip">TURN ' + c.turn + " · " +
      (c.kind === "boss" ? "THE LAMP ROOM" : c.kind === "elite" ? "ELITE" : "THE STAIR") + "</div>" +
      '<div id="logline">' + esc(G.log) + "</div>" + floaters +
      '<div id="handbar">' +
      '<div class="pile" id="drawpile"><div class="stack">' + c.drawPile.length +
      "</div>DRAW PILE</div>" +
      '<div class="pile" id="discardpile"><div class="stack">' + c.discard.length +
      "</div>DISCARD</div>" +
      '<div id="wickorb"><div><div class="wnum">' + c.wick + "/" + cap + "</div>" +
      '<div class="wlabel">WICK · ENERGY</div><div class="pips">' + pips + "</div></div></div>" +
      '<div id="hand">' + hand + "</div>" +
      '<button id="endturn" data-action="end-turn"' +
      (G.busy || c.won || c.lost ? " disabled" : "") + ">" + endLabel + "</button>" +
      "</div></div>";
  };

  var NODE_ICON = { fight: "sword", elite: "skull", rest: "rest",
    shop: "shop", event: "event", boss: "moth" };
  var NODE_LABEL = { fight: "Fight", elite: "ELITE", rest: "Rest",
    shop: "Shop", event: "Mystery", boss: "DARK TENDER" };

  LW.mapHtml = function (G) {
    var reachable = LW.reachableNodes(G);
    var W = 860, H = 640;
    function pos(node) {
      return { x: 70 + node.x * (W - 140), y: H - 44 - node.row * ((H - 104) / 8) };
    }
    var paths = "";
    G.map.forEach(function (row) {
      row.forEach(function (node) {
        node.edges.forEach(function (toId) {
          var to = LW.nodeById(G, toId), a = pos(node), b = pos(to);
          var live = reachable.indexOf(toId) >= 0 &&
            (G.nodeId === node.id || G.nodeId === null);
          paths += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y +
            '" stroke="' + (live ? "#ffd97a" : "rgba(190,220,235,.4)") +
            '" stroke-width="' + (live ? 4.5 : 2.5) + '" stroke-dasharray="2 9" stroke-linecap="round"/>';
        });
      });
    });
    var nodes = "";
    G.map.forEach(function (row) {
      row.forEach(function (node) {
        var p = pos(node);
        var cls = "mapnode" + (node.type === "boss" ? " boss" : "") +
          (node.done ? " done" : "") +
          (G.nodeId === node.id ? " current" : "") +
          (reachable.indexOf(node.id) >= 0 ? " reachable" : "");
        nodes += '<div class="' + cls + '" style="left:' + p.x + "px;top:" + p.y + 'px"' +
          (reachable.indexOf(node.id) >= 0
            ? ' data-action="map-node" data-idx="' + node.id + '"' : "") + ">" +
          LW.icon(NODE_ICON[node.type], node.type === "boss" ? 34 : 26) +
          '<span class="nlabel">' + NODE_LABEL[node.type] + "</span></div>";
      });
    });
    return '<div id="mapwrap"><h2>THE STAIR OF TIDES</h2>' +
      '<div class="mapsub">Choose a glowing room. Every road ends at the lamp room — ' +
      "and what nests there.</div>" +
      '<div id="maplegend"><b>ROOMS</b><br>' +
      LW.icon("sword", 18) + " Fight — win a card<br>" +
      LW.icon("skull", 18) + " Elite — win a relic<br>" +
      LW.icon("rest", 18) + " Rest — heal / upgrade<br>" +
      LW.icon("shop", 18) + " Shop — buy &amp; remove<br>" +
      LW.icon("event", 18) + " Mystery — ???<br>" +
      LW.icon("moth", 18) + " Boss — end the run</div>" +
      '<div id="mapboard"><svg class="paths" viewBox="0 0 ' + W + " " + H + '">' +
      paths + "</svg>" + nodes + "</div></div>";
  };

  LW.titleHtml = function (G) {
    return '<div class="overlay" style="background:rgba(4,10,18,.34)">' +
      "<h1 class=\"title\">LAMPWICK</h1>" +
      '<div class="subtitle">A roguelike deckbuilder about keeping one small light alive.</div>' +
      '<div class="howto">' +
      "<div><b>1 · CLIMB THE STAIR</b>Pick a path through fights, elites, shops, " +
      "rests and mysteries. The Dark Tender waits in the lamp room.</div>" +
      "<div><b>2 · SPEND WICK</b>Wick is your energy — it carries between turns, " +
      "cards stoke it, and moths sip it straight from your lamp.</div>" +
      "<div><b>3 · READ INTENTS</b>Every enemy shows its next move. Block the " +
      "big hit, dazzle the swarm, smolder what you cannot reach.</div></div>" +
      '<div style="margin-top:26px"><button class="bigbtn" data-action="start-run">' +
      "LIGHT THE LAMP — START RUN</button></div>" +
      '<div class="seedrow">Seed <input id="seedinput" value="' + esc(G.seed) +
      '"> &nbsp; Click cards or press 1–9 · E ends turn · M mutes</div></div>';
  };

  LW.rewardHtml = function (G) {
    var r = G.reward;
    var cards = r.cards.map(function (entry, i) {
      return LW.cardHtml(entry, { staticCard: true, action: "reward-card", idx: i });
    }).join("");
    return '<div class="overlay" style="background:rgba(4,10,18,.66)"><div class="panel" style="background:transparent;border:none;box-shadow:none;margin-bottom:196px">' +
      "<h2>THE LIGHT HOLDS</h2><p>You pry <b style=\"color:#ffd97a\">" + r.gold +
      " gold</b> from the wreckage" +
      (r.relic ? ' and claim the <b style="color:#ffd97a">' +
        esc(LW.RELICS[r.relic].name) + "</b> — " + esc(LW.RELICS[r.relic].text) : "") +
      ".<br>Add one card to your deck:</p>" +
      '<div class="cardrow">' + cards + "</div>" +
      '<button class="ghostbtn" data-action="reward-skip">Skip — keep the deck lean</button>' +
      "</div></div>";
  };

  LW.shopHtml = function (G) {
    var s = G.shop;
    var cards = s.cards.map(function (item, i) {
      return LW.cardHtml(item.entry, { staticCard: true, action: "shop-card", idx: i,
        price: item.price, soldout: item.sold || G.gold < item.price });
    }).join("");
    var relicBtn = s.relic
      ? '<button class="choicebtn" data-action="shop-relic"' +
        (s.relicSold || G.gold < s.relicPrice ? " disabled" : "") + ">" +
        LW.icon(LW.RELICS[s.relic].icon, 20) + " " + esc(LW.RELICS[s.relic].name) +
        " — " + s.relicPrice + " gold<small>" + esc(LW.RELICS[s.relic].text) + "</small></button>"
      : "";
    return '<div class="overlay"><div class="panel" style="width:1060px">' +
      "<h2>THE LOW-TIDE SHOP</h2><p>A gull in spectacles minds the till. " +
      "You carry <b style=\"color:#ffd97a\">" + G.gold + " gold</b>.</p>" +
      '<div class="cardrow">' + cards + "</div>" + relicBtn +
      '<button class="choicebtn" data-action="shop-remove"' +
      (s.removed || G.gold < 75 ? " disabled" : "") + ">" +
      LW.icon("soot", 20) + " Card removal — 75 gold" +
      "<small>Choose a card to strike from your deck forever.</small></button>" +
      '<button class="bigbtn" data-action="leave-room" style="margin-top:14px">LEAVE SHOP</button>' +
      "</div></div>";
  };

  LW.restHtml = function (G) {
    return '<div class="overlay"><div class="panel" style="width:720px">' +
      "<h2>A QUIET LANDING</h2><p>Rain ticks on the glass. The lamp steadies. " +
      "Choose one:</p>" +
      '<button class="choicebtn" data-action="rest-heal">' + LW.icon("heart", 20) +
      " Rest — heal " + Math.round(G.maxHp * 0.3) + " HP<small>Wake at " +
      Math.min(G.maxHp, G.hp + Math.round(G.maxHp * 0.3)) + " / " + G.maxHp + " HP.</small></button>" +
      '<button class="choicebtn" data-action="rest-upgrade">' + LW.icon("flame", 20) +
      " Stoke — upgrade a card<small>Sharpen one card in your deck, permanently.</small></button>" +
      '<button class="choicebtn" data-action="rest-wick">' + LW.icon("wick", 20) +
      " Trim — +1 max Wick<small>Your lamp burns brighter for the rest of the run.</small></button>" +
      "</div></div>";
  };

  LW.eventHtml = function (G) {
    var ev = G.event;
    var choices = ev.choices.map(function (ch, i) {
      var afford = !ch.fx.gold || ch.fx.gold >= 0 || G.gold >= -ch.fx.gold;
      return '<button class="choicebtn" data-action="event-choice" data-idx="' + i + '"' +
        (afford ? "" : " disabled") + ">" + esc(ch.label) +
        "<small>" + esc(ch.hint) + "</small></button>";
    }).join("");
    return '<div class="overlay"><div class="panel" style="width:760px">' +
      "<h2>" + esc(ev.title) + "</h2><p>" + esc(ev.body) + "</p>" +
      '<div style="margin-top:18px">' + choices + "</div></div></div>";
  };

  LW.pickCardHtml = function (G, title, sub, action) {
    var cards = G.deck.map(function (entry, i) {
      return LW.cardHtml(entry, { staticCard: true, action: action, idx: i });
    }).join("");
    return '<div class="overlay"><div class="panel" style="width:1080px">' +
      "<h2>" + title + "</h2><p>" + sub + "</p>" +
      '<div class="deckgrid">' + cards + "</div>" +
      '<button class="ghostbtn" data-action="cancel-pick">Cancel</button></div></div>';
  };

  LW.deckHtml = function (G) {
    var sorted = G.deck.slice().sort(function (a, b) {
      return LW.CARDS[a.id].name.localeCompare(LW.CARDS[b.id].name);
    });
    var cards = sorted.map(function (entry) {
      return LW.cardHtml(entry, { staticCard: true });
    }).join("");
    return '<div class="overlay"><div class="panel" style="width:1080px">' +
      "<h2>YOUR DECK — " + G.deck.length + " CARDS</h2>" +
      '<div class="deckgrid">' + cards + "</div>" +
      '<button class="bigbtn" data-action="close-deck">CLOSE</button></div></div>';
  };

  LW.endHtml = function (G, won) {
    var s = G.stats;
    return '<div class="overlay" style="background:rgba(4,10,18,.62)">' +
      '<div class="panel" style="width:820px">' +
      "<h2>" + (won ? "DAWN, KEPT" : "THE LIGHT DIES") + "</h2><p>" +
      (won ? "The Dark Tender folds like wet paper. Below, the first ship of " +
        "morning sounds its horn at your lamp. You kept the light."
        : "The stair goes dark behind you. Somewhere below, a moth is " +
        "already wearing your hat. The lamp will need a new keeper.") + "</p>" +
      '<div class="statsgrid">' +
      "<div><div class=\"v\">" + (G.floor + 1) + '</div><div class="k">Floor reached</div></div>' +
      "<div><div class=\"v\">" + s.fights + '</div><div class="k">Fights won</div></div>' +
      "<div><div class=\"v\">" + s.cardsPlayed + '</div><div class="k">Cards played</div></div>' +
      "<div><div class=\"v\">" + s.damageDealt + '</div><div class="k">Damage dealt</div></div>' +
      "<div><div class=\"v\">" + G.deck.length + '</div><div class="k">Deck size</div></div>' +
      "</div><p>Seed: " + esc(G.seed) + "</p>" +
      '<button class="bigbtn" data-action="restart" style="margin-top:16px">' +
      "LIGHT IT AGAIN — NEW RUN</button></div></div>";
  };
})();
