/**
 * 絵本のページの動き：「11｜いつかの未来」（13ページ目）の3つのマグカップ
 * 2026-11-18 作成
 *
 * ページ編集の HTML 部品：<div class="tiera-anim" data-anim="cups"></div>（箱はページ全体）
 *
 * 動き（コーヒーがなくなる・色が変わるのは左・まん中のカップだけ。右のカップは湯気が立ちのぼるだけ）
 * - PDF と同じ絵から始まり、3つのカップの湯気（白い丸）がゆっくり立ちのぼる
 *   （上のほうでふわっと消え、カップの少し上からふわっと現れる）
 * - 左・まん中のカップが交互に、コーヒーが急になくなる → 湯気がふわっと消える → 3秒後にそのカップの色が変わる
 *   → コーヒーが入り、湯気がまた立ちのぼる、をくり返す
 * 2026-11-18 2回目：右のカップにも湯気の動きを付けた（色・コーヒーはそのまま）
 * 2026-11-18 3回目：コーヒーがなくなるタイミングをカップごとにランダムにした
 * 2026-11-18 4回目：ランダムをやめて、決まった順番にした（ユーザーの依頼）
 *   - 動き出して 3秒後に、左のカップのコーヒーが消える
 *   - その 3秒後に左のカップの色が変わり、同時にコーヒーが入る
 *   - 左のコーヒーが入るのと同時に、まん中のカップのコーヒーが消える → 3秒後に色が変わり、コーヒーが入る
 *   - まん中のコーヒーが入るのと同時に、また左のコーヒーが消える … のくり返し
 *   - 変わる色も決まった順番（8人の色の並び順で、使っていない色の次のもの）
 * 2026-11-18 5回目：色が変わるのとコーヒーが入るのを同時にした（FILL_AFTER = 0）。
 *   左にコーヒーが入る＝色が変わる＝まん中が空になる が同じ時刻になり、ちょうど3秒おきに交互にくり返す
 * - ページが表示されるたびに、PDF と同じ絵（元の色）から始まる。動きを減らす設定の端末では、PDF と同じ絵で止めて表示する
 *
 * 影：PDF の13ページ目には、湯気の丸・カップ・コーヒー・棚に、下向きのやわらかい影がある（2026-11-18 にユーザーの画像に合わせて
 *     描き足した。files/tools/pdf-page13-shadows.py）。影の付け方（SHADOW）はこのファイルと PDF の描き替えで同じにしてある
 *   - 動かない影（カップ本体・持ち手・棚）は PDF の影をそのまま見せる。動く・消えるもの（湯気・コーヒー・カップの口）は、
 *     ここで同じ影を付けて描く
 *
 * 色について：3D FlipBook は PDF の絵を元の色より少し暗く（約 98%）表示し、HTML の部品は元の色のまま表示する。
 * 色はすべて PDF の色 × 0.981（DIM）にして描く（影は黒の半透明なので、そのまま）
 */
(function () {
	/* ===================== 影（PDF の描き替えと共通） ===================== */
	// 下へ dy ずらし、sd でぼかした、黒の op の濃さの影（ユーザーの画像から測った値）
	var SHADOW = { dy: 4.1, sd: 2.4, op: 0.33 };
	function filterSvg(id, pad, shadowOnly) {
		// pad：フィルターの範囲（図形の大きさに対する割合）。小さい丸は大きめにとる
		return '<filter id="' + id + '" x="' + (-pad) + '" y="' + (-pad) + '" width="' + (1 + 2 * pad) + '" height="' + (1 + 2 * pad + 0.3) + '" color-interpolation-filters="sRGB">' +
			'<feGaussianBlur in="SourceAlpha" stdDeviation="' + SHADOW.sd + '"/>' +
			'<feOffset dx="0" dy="' + SHADOW.dy + '" result="b"/>' +
			'<feFlood flood-color="#000" flood-opacity="' + SHADOW.op + '"/>' +
			'<feComposite in2="b" operator="in" result="s"/>' +
			(shadowOnly ? '' : '<feMerge><feMergeNode in="s"/><feMergeNode in="SourceGraphic"/></feMerge>') +
			'</filter>';
	}

	tieraAnim.register('cups', {
		// 動かす範囲：ページ全体（座標はページ全体を 793.76×1122.56 としたもの）
		area: { left: 0, top: 0, width: 100, height: 100 },
		SHADOW: SHADOW, filterSvg: filterSvg,   // PDF の描き替え（影の画像を作る）からも使う

		build: function (box, api, el) {
			/* ===================== 設定 ===================== */
			var FIRST_EMPTY = 3;       // 動き出してから、左のカップのコーヒーがはじめて消えるまでの秒数
			var COLOR_AFTER = 3;       // コーヒーが消えてから、色が変わり始めるまでの秒数
			var COLOR_SEC = 0;         // 色が変わる秒数
			var FILL_AFTER = 0;        // 色が変わり始めてから、コーヒーが入るまで（0＝色の変化とコーヒーが同時）
			var STEAM_DELAY = 0.3;     // コーヒーが入ってから湯気が出始めるまで
			var VANISH = 0.1;          // コーヒーがなくなる秒数（急に）
			var STEAM_OFF = 0.7;       // 湯気が消える秒数
			var FILL_SEC = 0.45;       // コーヒーが入る（ふわっと現れる）秒数
			var RISE = 16;             // 湯気の丸がのぼる速さ（1秒に進む距離。±15%）
			var START = 1.0;           // 動き出しに、湯気がゆっくり速くなる秒数
			var APPEAR = 0.6;          // 湯気の丸が現れる（大きくなる）秒数
			var GAP = [0.15, 0.7];     // 湯気の丸が消えてから、次に現れるまで
			var STAGGER = 0.9;         // コーヒーが入ったあと、湯気の丸が1つずつ現れる間隔（短いと丸が固まって出る）
			var SWAY = { amp: 2.4, sec: [2.2, 3.2] };   // 湯気の丸の左右のゆらぎ
			// 8人の色（5ページ目の仲間の服の色。PDF の色）。カップの色はこの順番で変わる
			var PALETTE = ['#e6bd78', '#e4bba6', '#c4a482', '#bda0ca', '#a8bf83', '#9fa8d3', '#93b9a8', '#80b7c5'];
			var RIGHT_COLOR = '#e4bba6';   // 右のカップの色（左・まん中には使わない）
			var DIM = 0.981;

			function rgb(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
			function hexOf(c) { return '#' + c.map(function (v) { var s = Math.round(v).toString(16); return s.length < 2 ? '0' + s : s; }).join(''); }
			function dim(hex) { return hexOf(rgb(hex).map(function (v) { return v * DIM; })); }
			function mix(a, b, u) { var A = rgb(a), B = rgb(b); return hexOf(A.map(function (v, i) { return v + (B[i] - v) * u; })); }

			/* ===================== 形（PDF の図形） ===================== */
			var COMMON = { cream: '#f9efdc', rim: '#eae2d0', coffee: '#795238', bg: '#faf6eb' };
			// 動かすカップ：左・まん中（PDF で描かれている順は 右 → 左 → まん中。右は動かさないので描かない）
			var CUPS = [
				{ name: 'L', color: '#9fbda9',
				  handle: 'M220.48 617.12 C220.48 599.84 232.64 585.92 247.84 585.92 C262.88 585.92 275.04 599.84 275.04 617.12 C275.04 634.24 262.88 648.16 247.84 648.16 C232.64 648.16 220.48 634.24 220.48 617.12',
				  body: 'M141.76 575.84 C141.76 565.76 149.92 557.6 159.84 557.6 L232.64 557.6 C242.72 557.6 250.88 565.76 250.88 575.84 L250.88 691.68 C250.88 701.76 242.72 709.92 232.64 709.92 L159.84 709.92 C149.92 709.92 141.76 701.76 141.76 691.68 Z',
				  rim: 'M150.56 564.64 C150.56 556.16 171.36 549.28 196.96 549.28 C222.56 549.28 243.2 556.16 243.2 564.64 C243.2 572.96 222.56 579.84 196.96 579.84 C171.36 579.84 150.56 572.96 150.56 564.64 Z',
				  coffee: 'M151.2 570.24 C151.2 564.32 171.36 559.52 196.32 559.52 C221.12 559.52 241.44 564.32 241.44 570.24 C241.44 576.16 221.12 580.96 196.32 580.96 C171.36 580.96 151.2 576.16 151.2 570.24 Z',
				  bubbles: [[219.2, 498.88, 11.04], [179.52, 495.36, 6.24], [206.72, 468.48, 13.44], [198.24, 523.68, 4.8], [197.52, 441.84, 4.08]] },
				{ name: 'M', color: '#e8f0e6',
				  handle: 'M412.96 617.76 C412.96 600.48 425.12 586.56 440.16 586.56 C455.2 586.56 467.52 600.48 467.52 617.76 C467.52 634.88 455.2 648.8 440.16 648.8 C425.12 648.8 412.96 634.88 412.96 617.76',
				  body: 'M334.08 576.48 C334.08 566.4 342.24 558.24 352.32 558.24 L425.12 558.24 C435.2 558.24 443.36 566.4 443.36 576.48 L443.36 692.32 C443.36 702.4 435.2 710.56 425.12 710.56 L352.32 710.56 C342.24 710.56 334.08 702.4 334.08 692.32 Z',
				  rim: 'M343.04 565.28 C343.04 556.8 363.84 549.92 389.44 549.92 C414.88 549.92 435.68 556.8 435.68 565.28 C435.68 573.6 414.88 580.48 389.44 580.48 C363.84 580.48 343.04 573.6 343.04 565.28 Z',
				  coffee: 'M343.68 570.88 C343.68 564.96 363.84 560.16 388.8 560.16 C413.6 560.16 433.76 564.96 433.76 570.88 C433.76 576.8 413.6 581.6 388.8 581.6 C363.84 581.6 343.68 576.8 343.68 570.88 Z',
				  bubbles: [[413.44, 494.72, 11.04], [373.6, 491.36, 6.24], [400.8, 464.48, 13.44], [392.48, 519.52, 4.8], [391.76, 437.84, 4.08]] }
			];
			// 右のカップ：湯気だけ動かす（カップは描かない。PDF の絵のまま）
			CUPS.push({ name: 'R', fixed: true, bubbles: [[614.88, 501.44, 11.04], [575.04, 498.08, 6.24], [602.24, 471.2, 13.44], [593.92, 526.24, 4.8], [593.2, 444.56, 4.08]] });
			// 湯気の丸の描く順（PDF：右 → まん中 → 左）
			var STEAM_ORDER = [2, 1, 0];

			/* ===================== 絵を作る ===================== */
			// PDF の湯気（と影）を背景の色の丸で隠す（ふちはぼかす）→ 湯気 → カップ（左 → まん中。持ち手 → 本体 → 口 → コーヒー）
			var fS = api.uid('ttm-shadow'), fB = api.uid('ttm-shadow-b'), gC = api.uid('ttm-cover');
			var svg = '<svg viewBox="0 0 793.76 1122.56" aria-hidden="true"><defs>' + filterSvg(fS, 0.6) + filterSvg(fB, 1.4) +
				'<radialGradient id="' + gC + '"><stop offset="0.72" stop-color="' + dim(COMMON.bg) + '"/><stop offset="1" stop-color="' + dim(COMMON.bg) + '" stop-opacity="0"/></radialGradient>' +
				'</defs><g class="ttm-all">';
			CUPS.forEach(function (c) {
				c.bubbles.forEach(function (b) {
					svg += '<circle cx="' + b[0] + '" cy="' + (b[1] + 2) + '" r="' + (b[2] + 15) + '" fill="url(#' + gC + ')"/>';
				});
			});
			svg += '<g class="ttm-steam"></g><g class="ttm-cups"></g></g></svg>';
			box.innerHTML = svg;
			var NS = api.NS, gSteam = box.querySelector('.ttm-steam'), gCups = box.querySelector('.ttm-cups');
			function mk(tag, parent, attrs) {
				var e = document.createElementNS(NS, tag);
				for (var k in attrs) e.setAttribute(k, attrs[k]);
				parent.appendChild(e);
				return e;
			}
			STEAM_ORDER.forEach(function (ci) {
				var c = CUPS[ci];
				c.dots = c.bubbles.map(function (b) {
					return { r: b[2], home: b, el: mk('circle', gSteam, { r: b[2], cx: b[0], cy: b[1], fill: dim('#ffffff'), filter: 'url(#' + fB + ')' }) };
				});
			});
			CUPS.forEach(function (c) {
				// 湯気の範囲（PDF の丸から）：現れる高さ・消える高さ・横のまん中
				var xs = c.bubbles.map(function (b) { return b[0]; }), ys = c.bubbles.map(function (b) { return b[1]; });
				c.cx = xs.reduce(function (a, b) { return a + b; }, 0) / xs.length;
				c.spawnY = Math.max.apply(null, ys) + 8;
				c.endY = Math.min.apply(null, ys) - 14;
				c.fadeY = c.endY + 32;
				if (c.fixed) return;
				var g = mk('g', gCups, {});
				mk('path', g, { d: c.handle + ' Z', fill: dim(COMMON.cream) });
				c.handleEl = mk('path', g, { d: c.handle, fill: 'none', stroke: dim(c.color), 'stroke-width': 13.28, 'stroke-linecap': 'butt', 'stroke-linejoin': 'round' });
				c.bodyEl = mk('path', g, { d: c.body, fill: dim(c.color) });
				mk('path', g, { d: c.rim, fill: dim(COMMON.rim), filter: 'url(#' + fS + ')' });
				c.coffeeEl = mk('path', g, { d: c.coffee, fill: dim(COMMON.coffee), filter: 'url(#' + fS + ')' });
			});

			var rand = api.rand, clamp = api.clamp;
			function easeSoft(u) { return 0.5 - 0.5 * Math.cos(Math.PI * clamp(u)); }

			/* ===================== 予定（時刻 → カップの状態） ===================== */
			// カップ（左・まん中）ごとに、空になる回の予定 ev[ci][i] = { e: 空になる, c: 色が変わり始める, f: コーヒーが入る, on: 湯気が出始める, col: 変わったあとの色 }
			// 左 → まん中 → 左 … の順。次のカップは、前のカップのコーヒーが入る時刻（f）に空になる
			var ev, nextE, turn, palPtr;
			function nextColor(ci) {
				// 8人の色の並び順で、使っていない色の次のもの（右のカップの色・もう1つのカップの色・自分の今の色は使わない）
				var o = 1 - ci, oc = colorBy(o, Infinity), own = ev[ci].length ? ev[ci][ev[ci].length - 1].col : CUPS[ci].color;
				for (var n = 0; n < PALETTE.length; n++) {
					var k = (palPtr + n) % PALETTE.length, p = PALETTE[k];
					if (p !== RIGHT_COLOR && p !== oc && p !== own) { palPtr = k + 1; return p; }
				}
				return own;
			}
			function plan(ci, e) {
				var c = e + COLOR_AFTER, f = c + FILL_AFTER;
				ev[ci].push({ e: e, c: c, f: f, on: f + STEAM_DELAY, col: nextColor(ci) });
				nextE = f;          // 次のカップは、このカップにコーヒーが入る時に空になる
				turn = 1 - ci;
			}
			function ensure(t) {   // t までの予定を作る
				for (var guard = 0; guard < 500 && nextE <= t + 0.01; guard++) plan(turn, nextE);
			}
			function round(ci, t) {   // 直前に空になったのが何回目か（-1＝まだ。右のカップはいつも -1）
				if (CUPS[ci].fixed) return -1;
				ensure(t);
				var L = ev[ci], i = L.length - 1;
				while (i >= 0 && L[i].e > t) i--;
				return i;
			}
			// 湯気が出ているか・直前に止まった時刻・次に出始める時刻
			function steamOn(ci, t) { var i = round(ci, t); return i < 0 || t >= ev[ci][i].on; }
			function lastOff(ci, t) { var i = round(ci, t); return i < 0 ? -Infinity : ev[ci][i].e; }
			function nextOn(ci, t) { var i = round(ci, t); return i < 0 ? t : ev[ci][i].on; }
			// 色：変わり終わったあとの色（その時刻までに変わり始めた最後の回の色）
			function colorBy(ci, t) {
				var L = ev[ci], col = CUPS[ci].color;
				for (var i = 0; i < L.length && L[i].c <= t; i++) col = L[i].col;
				return col;
			}
			function colorAt(ci, t) {
				var i = round(ci, t);
				if (i < 0 || t < ev[ci][i].c) i--;   // まだこの回の色は変わり始めていない
				if (i < 0) return CUPS[ci].color;
				var u = easeSoft((t - ev[ci][i].c) / COLOR_SEC), prev = i > 0 ? ev[ci][i - 1].col : CUPS[ci].color;
				return u >= 1 ? ev[ci][i].col : mix(prev, ev[ci][i].col, u);
			}
			function coffeeAt(ci, t) {
				var i = round(ci, t);
				if (i < 0) return 1;
				var e = ev[ci][i].e, f = ev[ci][i].f;
				if (t < f) return 1 - clamp((t - e) / VANISH);
				return easeSoft((t - f) / FILL_SEC);
			}

			/* ===================== 湯気の丸 ===================== */
			// 丸ごとに「今の1回分」trip（現れる時刻 ts・位置 x0, y0・速さ v・ゆらぎ・消え始める高さ）を持つ
			function swayX(tr, t) { var a = (t - tr.ts) / tr.ps * 2 * Math.PI + tr.ph; return tr.x0 + SWAY.amp * (Math.sin(a) - Math.sin(tr.ph)); }
			function yOf(tr, t) {
				var tau = t - tr.ts, d;
				if (tr.first) d = tau < START ? RISE * tr.k * tau * tau / (2 * START) : RISE * tr.k * (tau - START / 2);
				else d = RISE * tr.k * tau;
				return tr.y0 - d;
			}
			function newTrip(c, dot, ts) {
				// 現れる位置：候補のうち、ほかの丸の今の位置からいちばん離れた所
				var best = null, bd = -Infinity;
				for (var n = 0; n < 12; n++) {
					var x = c.cx + rand(-20, 20), y = c.spawnY + rand(-6, 3), md = 1e9;
					c.dots.forEach(function (o) {
						if (o === dot || !o.trip) return;
						var ox = swayX(o.trip, ts), oy = yOf(o.trip, ts);
						var dd = Math.hypot(ox - x, (oy - y) * 0.8) - o.r - dot.r;
						if (dd < md) md = dd;
					});
					if (md > bd) { bd = md; best = [x, y]; }
				}
				return { ts: ts, x0: best[0], y0: best[1], k: rand(0.85, 1.15), ps: rand(SWAY.sec[0], SWAY.sec[1]), ph: rand(0, 6.283),
					fadeY: c.fadeY, endY: c.endY, appear: true, first: false };
			}
			function endTime(tr) {   // y が endY に着く時刻（最初の1回は動き出しのゆっくりを考える）
				var d = tr.y0 - tr.endY, v = RISE * tr.k;
				if (tr.first) return d < v * START / 2 ? tr.ts + Math.sqrt(2 * START * d / v) : tr.ts + d / v + START / 2;
				return tr.ts + d / v;
			}
			function reset() {
				ev = [[], []];
				nextE = FIRST_EMPTY; turn = 0; palPtr = 0;   // はじめは左のカップから
				CUPS.forEach(function (c) {
					// コーヒーが入ったあと、湯気の丸が現れる順（毎回ではなく、ページを開くたびにランダム）
					c.rank = [0, 1, 2, 3, 4].sort(function () { return Math.random() - 0.5; });
					c.dots.forEach(function (dot) {
						var h = dot.home;
						// 最初の1回は PDF の位置から（消える高さに近い丸は、短い距離で消す）
						var fy = Math.min(c.fadeY, h[1]);
						dot.trip = { ts: 0, x0: h[0], y0: h[1], k: rand(0.85, 1.15), ps: rand(SWAY.sec[0], SWAY.sec[1]), ph: rand(0, 6.283),
							fadeY: fy, endY: Math.min(c.endY, fy - 18), appear: false, first: true };
						dot.wait = 0;
					});
				});
			}
			function stepDots(ci, t) {
				var c = CUPS[ci];
				c.dots.forEach(function (dot, n) {
					for (var guard = 0; guard < 6; guard++) {
						var tr = dot.trip;
						if (tr) {
							var off = lastOff(ci, t);
							if (off > tr.ts && t >= off + STEAM_OFF) { dot.trip = null; dot.wait = nextOn(ci, t) + c.rank[n] * STAGGER; continue; }
							var te = endTime(tr);
							if (t >= te) {
								var nt = te + rand(GAP[0], GAP[1]);
								if (steamOn(ci, nt) && !(off > tr.ts)) dot.trip = newTrip(c, dot, nt);
								else { dot.trip = null; dot.wait = Math.max(nt, nextOn(ci, nt) + c.rank[n] * STAGGER); }
								continue;
							}
							break;
						}
						if (t >= dot.wait && steamOn(ci, dot.wait)) { dot.trip = newTrip(c, dot, dot.wait); continue; }
						if (t >= dot.wait && !steamOn(ci, dot.wait)) { dot.wait = nextOn(ci, dot.wait) + c.rank[n] * STAGGER; continue; }
						break;
					}
					// 描く
					var tr2 = dot.trip, op = 0, sc = 1, x = dot.home[0], y = dot.home[1];
					if (tr2 && t >= tr2.ts) {
						x = swayX(tr2, t); y = yOf(tr2, t);
						op = clamp((y - tr2.endY) / (tr2.fadeY - tr2.endY));
						if (tr2.appear) { var a = easeSoft((t - tr2.ts) / APPEAR); op *= a; sc = 0.4 + 0.6 * a; }
						var off2 = lastOff(ci, t);
						if (off2 > tr2.ts) op *= 1 - easeSoft((t - off2) / STEAM_OFF);
					}
					if (t === 0) { op = 1; sc = 1; x = dot.home[0]; y = dot.home[1]; }
					dot.el.setAttribute('cx', x.toFixed(2));
					dot.el.setAttribute('cy', y.toFixed(2));
					dot.el.setAttribute('r', (dot.r * sc).toFixed(2));
					if (op >= 0.999) dot.el.removeAttribute('opacity'); else dot.el.setAttribute('opacity', op.toFixed(3));
				});
			}

			/* ===================== ある時刻の絵を描く ===================== */
			var lastT = -1;
			function draw(t) {
				if (t === 0 || t < lastT) reset();
				lastT = t;
				CUPS.forEach(function (c, ci) {
					if (c.fixed) { stepDots(ci, t); return; }
					var col = colorAt(ci, t);
					c.handleEl.setAttribute('stroke', dim(col));
					c.bodyEl.setAttribute('fill', dim(col));
					var cf = coffeeAt(ci, t);
					if (cf >= 0.999) c.coffeeEl.removeAttribute('opacity'); else c.coffeeEl.setAttribute('opacity', cf.toFixed(3));
					stepDots(ci, t);
				});
			}

			/* ===================== 動かす ===================== */
			reset();
			api.loop(box, draw, { still: 0 });
		}
	});
})();