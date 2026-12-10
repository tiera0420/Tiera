/**
 * 絵本のページの動き：「04｜見えない仕事」（6ページ目）のモニター
 * 2026-11-17 作成
 * 2026-12-02 モニターを 1.15 倍に（上の人の確認「イラスト真ん中拡大する？」→ 見比べて A 1.15 倍に決定。いったん B 1.25 倍で作ったあと変更）。
 *            PDF の絵も同じ中心（ZOOM_X, ZOOM_Y）・同じ倍率で大きくしてある（files/tools/pdf-2026-12-02.py）。
 *            形の座標は PDF の元の大きさのまま。描くときに全体を ZOOM 倍する（<g transform>）。
 *            倍率を変えるときは、PDF も同じ倍率で作り直す（片方だけ変えると絵がずれる）
 *
 * ページ編集の HTML 部品：<div class="tiera-anim" data-anim="monitor"></div>（箱はページ全体）
 *
 * 動き（くり返す）
 * 1. 画面は真っ暗（7ページ目「05｜道具箱」のモニターの支えと同じ色）。PDF の絵もこの場面に描き替えてある
 * 2. 画面がふわっと明るくなり、「－」が5つ並んだ画面になる（描き替える前の PDF と同じ絵）
 * 3. 「－」がランダムに点滅する（点滅のしかたは設定の BLINK。すべてが同時に消えることはない）
 * 4. 画面がふわっと暗くなり、1 に戻る
 * - ページが表示されるたびに、真っ暗な画面（PDF と同じ）から始める
 * - 動きを減らす設定の端末では、「－」が5つ並んだ明るい画面で止めて表示する
 *
 * HTML 部品に付けて設定を変えることもできる（試作の見比べ用。付けなければ下の初期値）
 *   data-blink="each"  … 「－」が1つずつばらばらに付いたり消えたりする
 *   data-blink="pick"  … 毎回ランダムに何個かだけ表示する（個数は data-count="1-2" のように）
 *
 * 色について：3D FlipBook は PDF の絵を元の色より少し暗く（約 98%）表示し、HTML の部品は元の色のまま表示する。
 * PDF の絵と重なる色は、本の中で見える色（PDF の色 × 0.981）にしてある
 */
tieraAnim.register('monitor', {
	// 動かす範囲：ページ全体（座標はページ全体を 793.76×1122.56 としたもの）
	area: { left: 0, top: 0, width: 100, height: 100 },
	// 2026-12-02：絵の倍率と、大きくするときの中心（PDF の描き替えと同じ値）
	ZOOM: 1.15, ZOOM_X: 396.72, ZOOM_Y: 592.0,

	build: function (box, api, el) {
		/* ===================== 設定 ===================== */
		var DARK = 1.2;          // 真っ暗な画面の秒数
		var ON = 0.6;            // 明るくなるのにかかる秒数
		var FULL = 1.0;          // 「－」が5つ並んだまま見せる秒数
		var BLINK_SEC = 4.0;     // 「－」が点滅する秒数
		var OFF = 0.6;           // 暗くなるのにかかる秒数
		var BLINK = 'pick';      // 点滅のしかた：'pick'（何個かだけ表示）／'each'（ばらばらに点滅）
		var COUNT = [1, 2];      // 'pick' のときに表示する個数（この範囲でランダム）
		var STEP_PICK = [0.45, 0.8];   // 'pick'：表示する「－」を入れ替える間隔（秒）
		var STEP_EACH = [0.18, 0.4];   // 'each'：どれか1つが付く・消える間隔（秒）
		var FADE = 0.12;         // 「－」が付く・消えるのにかかる秒数

		var b = el && el.getAttribute('data-blink');
		if (b === 'each' || b === 'pick') BLINK = b;
		var cnt = el && el.getAttribute('data-count');
		if (cnt && /^\d+(-\d+)?$/.test(cnt)) { var cc = cnt.split('-').map(Number); COUNT = [cc[0], cc[1] || cc[0]]; }

		/* ===================== 色（本の中で見える色） ===================== */
		var C = {
			frame: '#668988',    // モニターのふち（PDF #688c8b）
			base: '#5e7974',     // 台（PDF #607b76）
			dark: '#41564e',     // 真っ暗な画面（7ページ目の支えの色 PDF #425850）
			screen: '#d9e6df',   // 明るい画面（PDF #ddeae3）
			dash: '#9cb5ab'      // 「－」（PDF #9fb8ae）
		};

		/* ===================== 形（PDF の図形。大きくする前の座標） ===================== */
		var FRAME = 'M239.36 509.92C239.36 487.84 257.28 469.92 279.36 469.92L510.72 469.92C532.8 469.92 550.72 487.84 550.72 509.92L550.72 669.6C550.72 691.68 532.8 709.6 510.72 709.6L279.36 709.6C257.28 709.6 239.36 691.68 239.36 669.6Z';
		var BASE = 'M210.4 683.52C210.4 680.16 213.12 677.44 216.48 677.44L576.96 677.44C580.32 677.44 583.04 680.16 583.04 683.52L583.04 708C583.04 711.36 580.32 714.08 576.96 714.08L216.48 714.08C213.12 714.08 210.4 711.36 210.4 708Z';
		var SCREEN = 'M263.2 521.44C263.2 506.72 275.04 494.72 289.76 494.72L501.92 494.72C516.64 494.72 528.64 506.72 528.64 521.44L528.64 628C528.64 642.72 516.64 654.56 501.92 654.56L289.76 654.56C275.04 654.56 263.2 642.72 263.2 628Z';
		// 「－」（左上・幅・高さ）：上の段の左から3つ → 下の段の左から2つ
		var DASHES = [[292.16, 546.08, 33.6, 12.96], [341.44, 546.08, 33.76, 13.12], [394.24, 546.08, 33.6, 12.96],
		              [315.04, 592.96, 33.76, 13.12], [380.8, 592.64, 33.6, 13.12]];

		/* ===================== 絵を作る ===================== */
		// ふち・台・暗い画面は PDF と同じ形で描き直す（本の中の PDF の絵は少しぼけ・ずれるので、
		// 画面のふちから暗い色がのぞかないよう、ふちごと覆う）
		var Z = this.ZOOM, ZX = this.ZOOM_X, ZY = this.ZOOM_Y;
		var zoom = 'matrix(' + Z + ' 0 0 ' + Z + ' ' + (ZX * (1 - Z)).toFixed(3) + ' ' + (ZY * (1 - Z)).toFixed(3) + ')';
		function shape(d, color) { return '<path d="' + d + '" fill="' + color + '" stroke="' + color + '" stroke-width="0.96"/>'; }
		var svg = '<svg viewBox="0 0 793.76 1122.56" aria-hidden="true"><g transform="' + zoom + '">' +
			shape(FRAME, C.frame) + shape(BASE, C.base) + shape(SCREEN, C.dark) +
			'<g class="ttm-lit" opacity="0">' + shape(SCREEN, C.screen);
		DASHES.forEach(function (r) {
			svg += '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" fill="' + C.dash + '" stroke="' + C.dash + '" stroke-width="0.96"/>';
		});
		svg += '</g></g></svg>';
		box.innerHTML = svg;
		var lit = box.querySelector('.ttm-lit');
		var dashes = Array.prototype.slice.call(box.querySelectorAll('.ttm-lit rect'));
		var N = DASHES.length;

		var clamp = api.clamp, rand = api.rand;
		function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
		function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

		/* ===================== 点滅の予定（1回ごとに作り直す） ===================== */
		// steps：[{ t: 点滅が始まってからの秒, on: [5つの表示 true/false] }]
		var steps = [];
		function makeSteps() {
			steps = [];
			var on = [true, true, true, true, true], t = 0;
			steps.push({ t: 0, on: on.slice() });
			while (true) {
				t += BLINK === 'each' ? rand(STEP_EACH[0], STEP_EACH[1]) : rand(STEP_PICK[0], STEP_PICK[1]);
				if (t >= BLINK_SEC) break;
				if (BLINK === 'each') {
					var k = randInt(0, N - 1), shown = on.filter(Boolean).length;
					if (on[k] && shown <= 1) continue;          // 最後の1つは消さない
					on[k] = !on[k];
				} else {
					var n = randInt(COUNT[0], Math.min(COUNT[1], N)), next, same, tries = 0;
					do {                                        // 前と同じ組み合わせにはしない
						var idx = [0, 1, 2, 3, 4].sort(function () { return Math.random() - .5; }).slice(0, n);
						next = [0, 1, 2, 3, 4].map(function (i) { return idx.indexOf(i) >= 0; });
						same = next.every(function (v, i) { return v === on[i]; });
					} while (same && ++tries < 10);
					on = next;
				}
				steps.push({ t: t, on: on.slice() });
			}
		}

		/* ===================== ある時刻の絵を描く ===================== */
		var TOTAL = DARK + ON + FULL + BLINK_SEC + OFF;
		var cycle = -1;
		function draw(t) {
			var c = Math.floor(t / TOTAL);
			if (c !== cycle) { cycle = c; makeSteps(); }
			var u = t - c * TOTAL;
			// 画面の明るさ
			var a;
			if (u < DARK) a = 0;
			else if (u < DARK + ON) a = ease(clamp((u - DARK) / ON));
			else if (u < DARK + ON + FULL + BLINK_SEC) a = 1;
			else a = 1 - ease(clamp((u - DARK - ON - FULL - BLINK_SEC) / OFF));
			lit.setAttribute('opacity', a.toFixed(3));
			// 「－」
			var bt = u - (DARK + ON + FULL);   // 点滅が始まってからの秒
			var cur = steps[0], prev = steps[0];
			if (bt > 0) for (var i = 0; i < steps.length && steps[i].t <= bt; i++) { prev = steps[i - 1] || steps[i]; cur = steps[i]; }
			var f = bt > 0 ? clamp((bt - cur.t) / FADE) : 1;
			dashes.forEach(function (d, k) {
				var from = prev.on[k] ? 1 : 0, to = cur.on[k] ? 1 : 0;
				d.setAttribute('opacity', (from + (to - from) * f).toFixed(3));
			});
		}

		/* ===================== 動かす ===================== */
		// 動きを減らす設定の端末では、「－」が5つ並んだ明るい画面で止める
		api.loop(box, draw, { still: DARK + ON + 0.01, onStart: function () { cycle = -1; } });
	}
});