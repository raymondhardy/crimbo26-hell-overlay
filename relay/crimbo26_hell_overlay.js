// crimbo26_hell_overlay.js: loaded by relay/crimbo26.ash into the Endless Hell Labyrinth page (crimbo26.php).
// Colours Accessible Mode's room links by element, adds the "Mine farthest diamond Giant Vein" button and D key, and
// one-click settings for libraryaddict's crimbohell script (window.hgConfig comes from crimbo26.ash).
(function () {
	var N = 1333, C = 666, PROTO_GIANT_VEIN = 13, CHOICE_GIANT_VEIN = 1658, PHYSICAL = 1;
	var COLORS = { 1: 'black', 2: 'red', 3: 'blue', 4: 'green', 5: 'gray', 6: 'blueviolet' };
	var NAMES = { 1: 'physical', 2: 'hot', 3: 'cold', 4: 'stench', 5: 'spooky', 6: 'sleaze' };
	var GEMS = { 1: 'diamond', 2: 'ruby', 3: 'sapphire', 4: 'emerald', 5: 'hematite', 6: 'amethyst' };

	function status(t) {
		var s = document.querySelectorAll('.hg-status');
		for (var k = 0; k < s.length; k++) s[k].textContent = t;
	}

	// crimbohell settings. An empty crimbo_26_targetpoi means his default: the five piles of gems.
	var HIS_DEFAULT = ['Pile of Spooky Gems', 'Pile of Sleaze Gems', 'Pile of Cold Gems', 'Pile of Hot Gems', 'Pile of Stench Gems'];
	var TARGETS = [
		['Pile of Hot Gems', 'hot pile (rubies)', 2], ['Pile of Cold Gems', 'cold pile (sapphires)', 3],
		['Pile of Stench Gems', 'stench pile (emeralds)', 4], ['Pile of Spooky Gems', 'spooky pile (hematite)', 5],
		['Pile of Sleaze Gems', 'sleaze pile (amethysts)', 6],
		['Gem Vein', 'gem veins', 0], ['Giant Vein of Gems', 'giant veins', 0]
	];
	var cfg = window.hgConfig || { targets: '', element: '' };
	var targets = cfg.targets.split(',').map(function (t) { return t.trim(); }).filter(function (t) { return t; });
	if (!targets.length) targets = HIS_DEFAULT.slice();
	var element = cfg.element || '';

	function isOn(name) {
		for (var k = 0; k < targets.length; k++) if (targets[k].toLowerCase() == name.toLowerCase()) return k;
		return -1;
	}

	function cfgHtml() {
		var h = '<div class="hg-cfg-title"><b>crimbohell</b> visits:</div><div class="hg-grid">';
		TARGETS.forEach(function (t, k) {
			var on = isOn(t[0]) >= 0, col = t[2] ? COLORS[t[2]] : 'black';
			h += '<button type="button" class="hg-t' + (on ? ' hg-on' : '') + '" data-k="' + k + '" aria-pressed="' + on + '"'
				+ ' style="' + (on ? 'color:' + col + ';border-color:' + col : '') + '">' + (on ? '&#10003; ' : '') + t[1] + '</button>';
		});
		h += '</div>';
		var extra = targets.filter(function (t) { return !TARGETS.some(function (x) { return x[0].toLowerCase() == t.toLowerCase(); }); });
		if (extra.length) h += '<div class="hg-extra">also: ' + extra.join(', ').replace(/</g, '&lt;') + '</div>';
		h += '<div class="hg-runrow"><label>element <select class="hg-el">';
		['', 'hot', 'cold', 'stench', 'spooky', 'sleaze', 'physical'].forEach(function (e) {
			h += '<option value="' + e + '"' + (e == element ? ' selected' : '') + '>' + (e || 'any') + '</option>';
		});
		h += '</select></label>'
			+ '<label>turns <input type="text" class="hg-turns" inputmode="numeric" size="4" placeholder="all" title="Adventures to spend; a negative number keeps that many left" value="' + turnsValue() + '"></label>'
			+ '<button type="button" class="hg-run" title="Runs crimbohell with these settings">Run crimbohell</button><span class="hg-status"></span></div>';
		return h;
	}

	function renderCfg() {
		var rows = document.querySelectorAll('.hg-cfg');
		for (var k = 0; k < rows.length; k++) rows[k].innerHTML = cfgHtml();
	}

	// Saved with KoLmafia's set command through its relay command endpoint. Target names are checked first, so a
	// saved value is only ever plain point-of-interest names.
	var SAFE_TARGET = /^[A-Za-z' .-]+$/;
	function sendCommand(cmd) {
		if (!cfg.hash) return Promise.reject(new Error('no password hash on the page; reload and try again'));
		return fetch('/KoLmafia/submitCommand?cmd=' + encodeURIComponent(cmd) + '&pwd=' + cfg.hash, { credentials: 'same-origin' })
			.then(function (r) { if (!r.ok) throw new Error('KoLmafia answered ' + r.status); });
	}

	function saveCfg() {
		var bad = targets.filter(function (t) { return !SAFE_TARGET.test(t); });
		if (bad.length) { status('Not saved: unexpected target name ' + bad.join(', ')); return; }
		status('Saving crimbohell settings...');
		// One command each: set takes the rest of the line as its value, ";" included.
		sendCommand('set crimbo_26_targetpoi = ' + targets.join(','))
			.then(function () { return sendCommand('set crimbo_26_element = ' + element); })
			.then(function () { status('crimbohell settings saved.'); })
			.catch(function (e) { status('Not saved: ' + e.message); });
	}

	// Run crimbohell through KoLmafia's relay command endpoint. The turns field is remembered by this browser only
	// (not as crimbohell's turns setting), so a short test run does not become its default.
	function turnsValue() {
		try { return localStorage.getItem('hgTurns') || ''; } catch (e) { return ''; }
	}

	var armed = 0;
	function onRun(btn) {
		var bar = btn.closest('.hg-bar'), t = bar.querySelector('.hg-turns').value.trim();
		if (t && !/^-?\d+$/.test(t)) { status('Turns must be a whole number, or empty for all.'); return; }
		try { localStorage.setItem('hgTurns', t); } catch (e) {}
		var cmd = 'crimbohell' + (t ? ' turns=' + t : '');
		if (Date.now() - armed > 4000) {
			armed = Date.now();
			status('Tap Run again to start: ' + cmd + (t ? '' : ' (until out of adventures)'));
			return;
		}
		armed = 0;
		sendCommand(cmd)
			.then(function () {
				status('Started: ' + cmd + '. Its progress shows in the KoLmafia console; reload this page when it is done.');
				var runs = document.querySelectorAll('.hg-run');
				for (var k = 0; k < runs.length; k++) { runs[k].textContent = 'Started \u2713'; runs[k].classList.add('hg-started'); }
				setTimeout(function () {
					for (var k = 0; k < runs.length; k++) { runs[k].textContent = 'Run crimbohell'; runs[k].classList.remove('hg-started'); }
				}, 8000);
			})
			.catch(function (e) { status('Could not start crimbohell: ' + e.message); });
	}

	function onCfgClick(ev) {
		var run = ev.target.closest && ev.target.closest('.hg-run');
		if (run) { onRun(run); return; }
		var b = ev.target.closest && ev.target.closest('.hg-t');
		if (!b) return;
		var name = TARGETS[+b.getAttribute('data-k')][0], at = isOn(name);
		if (at >= 0) {
			if (targets.length == 1) { status('Keep at least one: with none, crimbohell goes back to all five piles.'); return; }
			targets.splice(at, 1);
		} else targets.push(name);
		renderCfg();
		saveCfg();
	}

	function onCfgChange(ev) {
		if (ev.target.classList && ev.target.classList.contains('hg-turns')) {
			try { localStorage.setItem('hgTurns', ev.target.value.trim()); } catch (e) {}
			var f = document.querySelectorAll('.hg-turns');
			for (var k = 0; k < f.length; k++) if (f[k] !== ev.target) f[k].value = ev.target.value;
			return;
		}
		if (!ev.target.classList || !ev.target.classList.contains('hg-el')) return;
		element = ev.target.value;
		renderCfg();
		saveCfg();
	}

	// One bar in the map's toolbar and one above Accessible Mode's lists (the toolbar is hidden in that mode).
	function addBar(host, before) {
		if (!host || host.querySelector('.hg-bar')) return;
		var bar = document.createElement('div');
		bar.className = 'hg-bar';
		var legend = '';
		for (var el = 2; el <= 6; el++) legend += '<span style="color:' + COLORS[el] + '">' + NAMES[el] + ' (' + GEMS[el] + ')</span>';
		legend += '<span style="color:' + COLORS[1] + '">physical (' + GEMS[1] + ')</span>';
		bar.innerHTML = '<div class="hg-top"><button type="button" class="button hg-diamond" title="D">Mine farthest diamond Giant Vein (D)</button>'
			+ '<span class="hg-status"></span></div>'
			+ '<div class="hg-legend">' + legend + '</div>'
			+ '<div class="hg-cfg">' + cfgHtml() + '</div>';
		host.insertBefore(bar, before || null);
		bar.querySelector('.hg-diamond').addEventListener('click', mineDiamond);
		bar.addEventListener('click', onCfgClick);
		bar.addEventListener('change', onCfgChange);
		bar.addEventListener('input', function (ev) { if (ev.target.classList && ev.target.classList.contains('hg-turns')) onCfgChange(ev); });
	}

	// Accessible Mode links carry their room index in data-i; c26elat() gives an open room's element (0 if closed).
	function colorLinks() {
		if (typeof window.c26elat != 'function') return;
		var links = document.querySelectorAll('#acc a[data-i]:not([data-hg])');
		for (var k = 0; k < links.length; k++) {
			var a = links[k], i = +a.getAttribute('data-i');
			var el = window.c26elat(i % N - C, Math.floor(i / N) - C);
			a.setAttribute('data-hg', el);
			if (COLORS[el]) { a.style.color = COLORS[el]; a.title = NAMES[el] + ' (' + GEMS[el] + ')'; }
		}
	}

	// Tub buffs from KoLmafia's data (statuseffects.txt, modifiers.txt). Each effect's icon names the tub's element, and
	// it resists the two elements that element beats.
	var TUBS = {
		hot: ['Acheron', 5, 3], cold: ['Lethe', 4, 6], stench: ['Pyriphlegethon', 2, 5], sleaze: ['Cocytus', 4, 2], spooky: ['Styx', 6, 3]
	};
	function labelTubs() {
		var heads = document.querySelectorAll('#accpoi h3 > button[data-g]');
		for (var k = 0; k < heads.length; k++) {
			var b = heads[k], m = /^accpoi:(hot|cold|stench|spooky|sleaze) tub$/i.exec(b.getAttribute('data-g'));
			if (!m || (b.nextSibling && b.nextSibling.className == 'hg-tub')) continue;
			var s = document.createElement('span');
			s.className = 'hg-tub';
			var t = TUBS[m[1].toLowerCase()], w = function (el) { return '<b style="color:' + COLORS[el] + '">' + NAMES[el] + '</b>'; };
			s.innerHTML = ' (Waters of ' + t[0] + ': ' + w(t[1]) + ' + ' + w(t[2]) + ' res)';
			b.parentNode.insertBefore(s, b.nextSibling);
		}
	}

	function lockedBy(gate, towers) {
		var g = gate;
		for (var hops = 0; g && hops < 100; hops++) {
			var t = towers[g];
			if (!t) return false;
			if (!t[1]) return true;
			g = t[0];
		}
		return false;
	}

	function loadRooms(since, acc) {
		return fetch('crimbo26.php?action=updates&since=' + since, { credentials: 'same-origin' })
			.then(function (r) { if (!r.ok) throw new Error('updates ' + r.status); return r.json(); })
			.then(function (d) {
				(d.rooms || []).forEach(function (r) { acc.rooms[r[0]] = r; });
				(d.spent || []).forEach(function (i) { acc.spent[i] = true; });
				if (d.towers) acc.towers = d.towers;
				if (d.more && d.seq != since) return loadRooms(d.seq, acc);
				return acc;
			});
	}

	// Physical Giant Veins in open rooms you have not taken from, farthest from the start room first: [{ x, y }].
	function findDiamonds() {
		return loadRooms(0, { rooms: {}, spent: {}, towers: {} }).then(function (lab) {
			var list = [], open = typeof window.c26elat == 'function' ? window.c26elat : null,
				gone = typeof window.c26spent == 'function' ? window.c26spent : null;
			for (var key in lab.rooms) {
				var r = lab.rooms[key], i = r[0];
				if (r[3] != PROTO_GIANT_VEIN || (r[1] & 7) != PHYSICAL || lab.spent[i] || lockedBy(r[5], lab.towers)) continue;
				var x = i % N - C, y = Math.floor(i / N) - C;
				// The update feed also lists rooms you have not dug into; their POI cannot be visited yet.
				if (open && open(x, y) != PHYSICAL) continue;
				// Giant Veins are shared; c26spent also knows the ones other players have emptied.
				if (gone && gone(x, y)) continue;
				list.push({ x: x, y: y, d: x * x + y * y });
			}
			if (!list.length) throw new Error('No diamond Giant Vein left to take from.');
			list.note = open && gone ? '' : ' [page checks c26elat/c26spent missing, so unopened or emptied veins are included]';
			return list.sort(function (a, b) { return b.d - a.d; });
		});
	}
	window.hgFindDiamonds = findDiamonds;

	function poiPage(v) {
		return fetch('crimbo26.php?action=poi&pos=' + v.x + ',' + v.y, { credentials: 'same-origin' }).then(function (r) { return r.text(); });
	}
	function leave() { return fetch('crimbo26.php?action=leave', { credentials: 'same-origin' }); }

	// Goes down the list until a vein shows its choice; any that does not (already mined, or needs more resistance) is
	// left and the next one tried, up to MAX_TRIES so a wrong guess cannot hammer the server.
	var MAX_TRIES = 20;
	function pageText(html) {
		return html.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);
	}
	function tryVein(list, at, last) {
		if (at >= list.length || at >= MAX_TRIES)
			return Promise.reject(new Error('Tried ' + at + ' diamond Giant Veins, none showed a choice; nothing taken. Last page said: "' + last + '"' + list.note));
		var v = list[at];
		status('Opening the one at ' + v.x + ',' + v.y + ' (try ' + (at + 1) + ', ' + list.length + ' found)' + list.note
			+ (last ? '. Previous page said: "' + last + '"' : '...'));
		return poiPage(v).then(function (html) {
			var pwd = /name=["']?pwd["']? value=["']?([0-9a-f]+)/.exec(html);
			if (/name=["']?whichchoice["']? value=["']?1658\b/.test(html) && pwd) {
				location.href = 'choice.php?whichchoice=' + CHOICE_GIANT_VEIN + '&option=1&pwd=' + pwd[1];
				return;
			}
			return leave().then(function () { return tryVein(list, at + 1, pageText(html) || '(empty)'); });
		});
	}

	var busy = false;
	function mineDiamond() {
		if (busy) return;
		busy = true;
		status('Looking for diamond Giant Veins...');
		findDiamonds()
			.then(function (list) { return tryVein(list, 0, ''); })
			.catch(function (e) { status(e.message); busy = false; });
	}

	window.addEventListener('keydown', function (ev) {
		var t = ev.target && ev.target.tagName;
		if (ev.key == 'd' && !ev.ctrlKey && !ev.metaKey && !ev.altKey && t != 'INPUT' && t != 'TEXTAREA' && t != 'SELECT') {
			ev.preventDefault();
			mineDiamond();
		}
	});

	function start() {
		var css = document.createElement('style');
		css.textContent = '.hg-bar { margin: 4px 0; font-size: 12px; }' +
			'.hg-top { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }' +
			'.hg-status { color: #666; }' +
			'.hg-legend { display: flex; flex-wrap: wrap; gap: 2px 12px; margin: 4px 0; font-weight: bold; }' +
			'.hg-cfg { margin-top: 4px; }' +
			'.hg-cfg-title { margin-bottom: 2px; }' +
			'.hg-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 4px; }' +
			'.hg-grid button { width: 100%; margin: 0; padding: 2px 6px; text-align: left; white-space: nowrap; background: #fff; border: 1px solid #ccc; color: #999; text-decoration: line-through; cursor: pointer; }' +
			'.hg-grid button.hg-on { font-weight: bold; text-decoration: none; border-width: 2px; }' +
			'.hg-extra { color: #666; margin-top: 2px; }' +
			'.hg-runrow { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; margin-top: 6px; }' +
			'.hg-run { font-weight: bold; border: 2px solid #000; background: #fff; padding: 2px 8px; cursor: pointer; }' +
			'.hg-run.hg-started { border-color: green; color: green; }' +
			'.hg-runrow .hg-status { flex-basis: 100%; color: #000; font-weight: bold; }' +
			'.hg-tub { font-size: 12px; font-weight: normal; color: #555; }';
		document.head.appendChild(css);
		addBar(document.getElementById('barbody'));
		var acc0 = document.getElementById('acc');
		if (acc0) addBar(acc0, acc0.firstChild);
		colorLinks();
		var acc = document.getElementById('acc');
		labelTubs();
		if (acc) new MutationObserver(function () { colorLinks(); labelTubs(); }).observe(acc, { childList: true, subtree: true });
	}
	if (document.readyState == 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
