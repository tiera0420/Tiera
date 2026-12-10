/**
 * 絵本のページの動き：「作者より｜おわりに」（15ページ目）の人の服の色と「＋」
 * 2026-11-18 作成（同日：試作で見比べて、色の順番は B ランダム・1色の秒数は 短め 1.5秒 に決定）
 *
 * ページ編集の HTML 部品：<div class="tiera-anim" data-anim="closing"></div>（箱はページ全体）
 * 土台 js/tiera-anim.js は 2026-11-18 夕方の版（api.twinkle がある版）を使う
 *
 * 動き
 * - まん中の人の服の色が、5ページ目の8人の服の色に、ランダムな順でふわっと変わっていく（最初は PDF と同じピンク。直前の2色には戻らない）
 * - PDF にある3つの「＋」が、ランダムに付いたり消えたりする（2・5・8ページ目と同じ。土台の共通部品 api.twinkle）
 * - ページが表示されるたびに、PDF と同じ絵（ピンクの服・「＋」3つ）から始める
 * - 動きを減らす設定の端末では、PDF と同じ絵で止めて表示する
 *
 * HTML 部品に付けて設定を変えることもできる（試作の見比べ用。付けなければ下の初期値）
 *   data-order="order"  … 5ページ目の並び順で変わる
 *   data-order="random" … ランダムな順で変わる（直前の2色には戻らない。初期値）
 *   data-hold="1.5"     … 1つの色でいる秒数（初期値 1.5）
 *
 * 色について：3D FlipBook は PDF の絵を元の色より少し暗く（約 98%）表示し、HTML の部品は元の色のまま表示する。
 * PDF の絵と重なる色は、本の中で見える色（PDF の色 × 0.981）にしてある
 */
tieraAnim.register('closing', {
	// 動かす範囲：ページ全体（座標はページ全体を 793.76×1122.56 としたもの）
	area: { left: 0, top: 0, width: 100, height: 100 },

	build: function (box, api, el) {
		/* ===================== 設定 ===================== */
		var ORDER = 'random';  // 'random'（ランダム・今の設定）／'order'（5ページ目の並び順）。試作で見比べて random に決定（2026-11-18）
		var FIRST = 2.0;       // 動き始めてから、最初に色が変わり始めるまでの秒数
		var HOLD = 1.5;        // 1つの色でいる秒数（試作の 短め 1.5／ふつう 2.5／長め 4 から 短め に決定）
		var CHANGE = 1.0;      // 色が変わるのにかかる秒数
		// 8人の服の色（5ページ目の並び：上の段の左から4人 → 下の段の左から4人。PDF の色）。最初の色が 15ページ目の服の色
		var PALETTE = ['#e4bba6', '#93b9a8', '#e6bd78', '#9fa8d3', '#bda0ca', '#80b7c5', '#c4a482', '#a8bf83'];
		var DIM = 0.981;

		var o = el && el.getAttribute('data-order');
		if (o === 'order' || o === 'random') ORDER = o;
		var h = el && parseFloat(el.getAttribute('data-hold'));
		if (h > 0) HOLD = h;

		/* ===================== 色 ===================== */
		function rgb(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
		function hexOf(c) { return '#' + c.map(function (v) { var s = Math.round(v).toString(16); return s.length < 2 ? '0' + s : s; }).join(''); }
		function dim(hex) { return hexOf(rgb(hex).map(function (v) { return v * DIM; })); }
		var C = {
			bg: dim('#faf6eb'), plus: dim('#e9c782'),
			face: dim('#ebc8aa'), hair: dim('#4d5953'), eye: dim('#344b48'), mouth: dim('#b68170')
		};
		var COLORS = PALETTE.map(function (c) { return rgb(c).map(function (v) { return v * DIM; }); });

		/* ===================== 形（PDF の図形） ===================== */
		// 体（角丸の四角。PDF では同じ色の線 0.96 付き）
		var BODY = 'M331.68 636.64C331.68 624.64 341.44 614.88 353.44 614.88L440.16 614.88C452 614.88 461.76 624.64 461.76 636.64L461.76 757.6C461.76 769.6 452 779.36 440.16 779.36L353.44 779.36C341.44 779.36 331.68 769.6 331.68 757.6Z';
		var BODY_LINE = 0.96;
		// 色が変わり始めたら、体のふちの線を少し太くする（本の中の PDF の絵は少しぼけ・ずれるので、元のピンクのふちがのぞかないように）
		var BODY_LINE_CHANGED = 4.5;
		// 頭（体の上に重なっているので、体の上に描き直す）
		var FACE = 'M460.16 557.44L460.16 545.92 456.16 534.24 448.48 522.56 440.64 514.72 432.96 507.04 421.28 499.2 409.6 495.36 397.92 495.36 386.24 495.36 374.56 499.2 363.04 507.04 355.2 514.72 347.52 522.56 339.68 534.24 335.84 545.92 335.84 557.44 335.84 569.12 339.68 580.8 347.52 592.48 355.2 604.16 363.04 611.84 374.56 615.84 386.24 619.68 397.92 619.68 409.6 619.68 421.28 615.84 432.96 611.84 440.64 604.16 448.48 592.48 456.16 580.8 460.16 569.12 460.16 557.44Z';
		var HAIR = 'M397.92 522.56L460.16 522.56 460.16 510.88 456.16 499.2 448.48 491.52 440.64 483.68 432.96 476 421.28 472 409.6 468.16 397.92 468.16 386.24 468.16 374.56 472 363.04 476 355.2 483.68 347.52 491.52 339.68 499.2 335.84 510.88 335.84 522.56 397.92 522.56Z';
		var EYES = 'M382.4 557.44H378.56V553.6H370.72V561.44H378.56V557.44Z M425.12 557.44V553.6H417.44V561.44H425.12Z';
		var MOUTH = 'M417.92 580C413.12 591.04 400.32 596.16 389.28 591.36 383.36 588.8 378.88 583.68 376.96 577.44';
		// 「＋」：横の線・縦の線（太さ 2.88・端は切りっぱなし）。左・上・右
		var PLUSES = [
			[[173.92, 598.88, 196.48, 598.88], [184.48, 610.88, 184.48, 586.88]],
			[[385.44, 403.36, 408, 403.36], [396, 415.36, 396, 391.36]],
			[[602.08, 553.6, 624.8, 553.6], [612.8, 565.6, 612.8, 541.6]]
		];

		/* ===================== 絵を作る ===================== */
		var svg = '<svg viewBox="0 0 793.76 1122.56" aria-hidden="true">';
		// PDF の「＋」を背景の色で隠し（本の中の PDF の絵は少しぼけ・ずれるので、太め・長めに）、その上に描く
		PLUSES.forEach(function (p) {
			var a = p[0], b = p[1], cy = (b[1] + b[3]) / 2;
			svg += '<path d="M' + (a[0] - 3) + ' ' + a[1] + 'H' + (a[2] + 3) + 'M' + b[0] + ' ' + (cy - 14.5) + 'V' + (cy + 14.5) + '" stroke="' + C.bg + '" stroke-width="10" stroke-linecap="round"/>';
		});
		PLUSES.forEach(function (p) {
			var a = p[0], b = p[1];
			svg += '<path class="ttc-plus" d="M' + a[0] + ' ' + a[1] + 'H' + a[2] + 'M' + b[0] + ' ' + b[1] + 'V' + b[3] + '" stroke="' + C.plus + '" stroke-width="2.88" stroke-linecap="butt"/>';
		});
		// 人：体 → 顔 → 髪 → 目 → 口（PDF と同じ順・同じ形）
		svg += '<path class="ttc-body" d="' + BODY + '" fill="' + hexOf(COLORS[0]) + '" stroke="' + hexOf(COLORS[0]) + '" stroke-width="' + BODY_LINE + '"/>';
		svg += '<path d="' + FACE + '" fill="' + C.face + '"/>';
		svg += '<path d="' + HAIR + '" fill="' + C.hair + '"/>';
		svg += '<path d="' + EYES + '" fill="' + C.eye + '"/>';
		svg += '<path d="' + MOUTH + '" fill="none" stroke="' + C.mouth + '" stroke-width="2.72" stroke-linecap="butt" stroke-linejoin="round"/>';
		svg += '</svg>';
		box.innerHTML = svg;

		var body = box.querySelector('.ttc-body');
		var tw = api.twinkle(Array.prototype.slice.call(box.querySelectorAll('.ttc-plus')));
		var clamp = api.clamp;
		function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }

		/* ===================== 色の順番 ===================== */
		// seq[k]：k 番目の色（seq[0] は PDF と同じピンク）。足りなくなったら付け足す
		var seq = [0];
		function nextIndex() {
			var last = seq[seq.length - 1];
			if (ORDER === 'order') return (last + 1) % PALETTE.length;
			var avoid = seq.slice(-2), n;
			do { n = Math.floor(Math.random() * PALETTE.length); } while (avoid.indexOf(n) >= 0);
			return n;
		}
		function colorAt(k) { while (seq.length <= k) seq.push(nextIndex()); return COLORS[seq[k]]; }

		/* ===================== ある時刻の絵を描く ===================== */
		var lastT = -1, STEP = CHANGE + HOLD;
		function draw(t) {
			if (t < lastT || t === 0) seq = [0];   // 最初から（ページを開き直した）
			lastT = t;
			var c, line = BODY_LINE;
			if (t < FIRST) c = COLORS[0];
			else {
				var u = t - FIRST, k = Math.floor(u / STEP), r = u - k * STEP;
				var a = colorAt(k), b = colorAt(k + 1), f = ease(clamp(r / CHANGE));
				c = [0, 1, 2].map(function (i) { return a[i] + (b[i] - a[i]) * f; });
				line = k === 0 ? BODY_LINE + (BODY_LINE_CHANGED - BODY_LINE) * f : BODY_LINE_CHANGED;
			}
			var hex = hexOf(c);
			body.setAttribute('fill', hex);
			body.setAttribute('stroke', hex);
			body.setAttribute('stroke-width', line.toFixed(2));
			tw.draw(t);
		}

		/* ===================== 動かす ===================== */
		api.loop(box, draw, { still: 0 });
	}
});