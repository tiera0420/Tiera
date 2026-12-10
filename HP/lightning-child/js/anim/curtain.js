/**
 * 絵本のページの動き：「10｜未来の仲間へ」（12ページ目）のカーテン
 * 2026-11-18 作成
 *            （2回目：A 両端にまとめる に決定。「扉が向こうへ開いているようにも見える」と言われ、カーテンを布らしく描き直した：
 *              裾を波形に・上の端はリングの間でたるむ・ひだの影の帯は上が細く裾が広い・裾に向かって少し広がる・レールにリング。開くときは裾が少し遅れてついてきて揺れ、ひだは外側から先に寄る。
 *              閉じたカーテンの形が変わったので、PDF の12ページ目も同じ形に描き替える（files/tools/pdf-page12-curtain.py））
 *            （試作で 裾の揺れ あり／なし・タッセル なし／あり を見比べ、初期値のまま 裾の揺れ あり・タッセル なし で決定）
 * 2026-12-02 3回目（上の人の確認「カーテン全閉じ？カーテンレール左端違和感」→「ぴったり閉じる」に決定）：
 *            - 閉じたカーテンを、左右がまん中（窓のまん中 x 397.92）でぴったり合う形にした（前は内側の端が 357.28／441.92 で、
 *              まん中の窓の柱が見えていた）。まん中のリングは左右で重なって1つに見える。裾は少し広がるので、まん中で少し重なる
 *            - カーテンレールの左端の飾り（四角）が、右端より 3px 高かったのをそろえた（右端の飾りを左右反転した形にした）
 *            - PDF の12ページ目も同じ形に描き替える（files/tools/pdf-2026-12-02.py）。最初の場面（t=0）は PDF と同じ
 *
 * ページ編集の HTML 部品：<div class="tiera-anim" data-anim="curtain"></div>（箱はページ全体）
 *
 * 動き
 * - PDF と同じ絵（閉じたカーテン）から始まり、左右のカーテンがゆっくり両端へ開いて、窓の外の景色（空・太陽・丘・家）が見える
 *   （レールのリングがすべり、ひだが寄っていく。裾は少し遅れてついてきて、止まるときに小さく揺れる）
 * - 開ききったら少しそのまま → カーテンを閉める動きはせず、絵全体がふわっと PDF の絵（閉じたカーテン）に戻る → くり返し
 *   （戻るときは、部品の絵を透明にしていき、下の PDF の絵を見せる。PDF の絵と同じなので、つなぎ目が出ない）
 * - 動きを減らす設定の端末では、PDF と同じ絵で止めて表示する
 *
 * HTML 部品に付けて設定を変えることもできる（試作の見比べ用。付けなければ下の初期値）
 *   data-sway="off" … 裾の遅れ・揺れをなくす
 *   data-tie="on"   … 開ききったら、まとめたカーテンをタッセル（留め布）でしぼる
 *
 * 色について：3D FlipBook は PDF の絵を元の色より少し暗く（約 98%）表示し、HTML の部品は元の色のまま表示する。
 * 色はすべて PDF の色 × 0.981（DIM）にして描く
 */
(function () {
	/* ===================== カーテンの形（PDF の描き替えと共通） ===================== */
	// out＝窓の外側の端（ここへ寄せる）、inn＝閉じているときの内側の端、y0＝上の端（レールのすぐ下）、y1＝裾の波の付け根
	// 2026-12-02：inn を 357.28／441.92 → どちらも 397.92（窓のまん中）に。左右がぴったり合う
	var PANELS = [
		{ out: 180.64, inn: 397.92, y0: 429.28, y1: 757.6 },
		{ out: 611.04, inn: 397.92, y0: 429.76, y1: 758.08 }
	];
	var N = 6;            // ひだの数（1枚あたり）
	var HEM = 9;          // 裾の波の深さ
	var SAG = 2.6;        // 上の端の、リングの間のたるみ（リングの所が y0 - SAG まで上がり、間は y0）
	var FLARE = 5;        // 裾に向かって左右に広がる量（片側）
	var BAND = { top: [0.6, 0.8], bot: [0.46, 0.9] };   // ひだの影の帯（ひだの外側の端からの割合。上は細く・裾は広く）
	var BAND_TOP = 3;     // 帯は上の端から少し下から
	var RING_Y = 426.4, RING_R = 3.6, RING_W = 1.7;   // レールのリング（ひだの境目ごと）
	var GATHER_W = 46;    // まとめたときの幅（閉じているときは 約217）
	var TIE_Y = 628, TIE_H = 70, TIE_K = 0.42;        // タッセルでしぼる高さ・広がり・しぼる割合
	var SEG = 14;         // 縦の線を何本の直線で描くか
	var HEM_SEG = 8;      // 裾の波1つを何本の直線で描くか

	function f2(v) { return Math.round(v * 100) / 100; }

	// 開き具合 st：{ top: 上の開き具合 0〜1, bot: 裾の開き具合（遅れる）, tie: しぼり具合 0〜1 } → 形
	// 返す値：panels[i] = { cloth: path, bands: [path…], rings: [[x, y]…], tie: { x, w } | null }
	function shapes(st) {
		return PANELS.map(function (p) {
			var sg = p.inn > p.out ? 1 : -1, W = Math.abs(p.inn - p.out);
			// 境目 j（0＝外側の端〜N＝内側の端）の、開き具合 u のときの外側の端からの距離
			// 動いている途中は、外側のひだから先に寄る（内側のひだは広いまま引かれていく）
			function off(j, u) {
				var w = W - (W - GATHER_W) * u, f = j / N;
				return w * Math.pow(f, 1 + 0.8 * Math.sin(Math.PI * u));
			}
			function pinch(y) { var d = (y - TIE_Y) / TIE_H; return 1 - TIE_K * st.tie * Math.exp(-d * d); }
			// 境目 j の、高さ s（0＝上・1＝裾の付け根）の x
			function wAt(u) { return W - (W - GATHER_W) * u; }
			function xAt(j, s) {
				var k = Math.pow(s, 1.4), u = st.top + (st.bot - st.top) * k;
				var o = off(j, st.top) + (off(j, st.bot) - off(j, st.top)) * k, w = wAt(u);
				o = -FLARE * s + o * (w + 2 * FLARE * s) / w;   // 裾に向かって少し広がる
				var y = p.y0 + (p.y1 - p.y0) * s;
				return p.out + sg * o * pinch(y);
			}
			function yAt(s) { return p.y0 + (p.y1 - p.y0) * s; }
			// ひだ j〜j+1 の中の割合 f の線（上から裾の付け根まで）。f は数か [上, 裾] の組
			function line(j, f, s0) {
				var pts = [], fa = f.length ? f[0] : f, fb = f.length ? f[1] : f;
				for (var i = 0; i <= SEG; i++) {
					var s = s0 + (1 - s0) * i / SEG, ff = fa + (fb - fa) * s;
					pts.push([xAt(j, s) + (xAt(j + 1, s) - xAt(j, s)) * ff, yAt(s)]);
				}
				return pts;
			}
			// 裾の波（ひだ j の f0〜f1 の部分）。ひだのまん中がいちばん下がる
			function hem(j, f0, f1) {
				var a = xAt(j, 1), b = xAt(j + 1, 1), pts = [];
				for (var i = 0; i <= HEM_SEG; i++) {
					var f = f0 + (f1 - f0) * i / HEM_SEG;
					pts.push([a + (b - a) * f, p.y1 + HEM * Math.sin(Math.PI * f)]);
				}
				return pts;
			}
			function d(pts) { return 'M' + pts.map(function (q) { return f2(q[0]) + ' ' + f2(q[1]); }).join(' L') + ' Z'; }

			// 布：上の端（外側→内側。リングの所で少し上がり、間はたるむ）→ 内側の端を下へ → 裾の波（内側→外側）→ 外側の端を上へ
			var pts = [], j, i;
			for (j = 0; j <= N; j++) {
				if (j > 0) for (i = 1; i < 4; i++) {
					var g = i / 4;
					pts.push([xAt(j - 1, 0) + (xAt(j, 0) - xAt(j - 1, 0)) * g, p.y0 - SAG * (1 - Math.sin(Math.PI * g))]);
				}
				pts.push([xAt(j, 0), p.y0 - SAG]);
			}
			pts = pts.concat(line(N, 0, 0).slice(1));
			for (j = N - 1; j >= 0; j--) pts = pts.concat(hem(j, 0, 1).reverse().slice(1));
			var outer = line(0, 0, 0).reverse();
			pts = pts.concat(outer.slice(1, outer.length - 1));   // 上の端の点は、最初の点（リングの所）と同じ
			var cloth = d(pts);

			// ひだの影の帯
			var bands = [];
			var s0 = BAND_TOP / (p.y1 - p.y0);
			for (j = 0; j < N; j++) {
				var L = line(j, [BAND.top[0], BAND.bot[0]], s0), R = line(j, [BAND.top[1], BAND.bot[1]], s0);
				bands.push(d(L.concat(hem(j, BAND.bot[0], BAND.bot[1]).slice(1, HEM_SEG), R.reverse())));
			}
			var rings = [];
			for (j = 0; j <= N; j++) rings.push([f2(xAt(j, 0)), RING_Y]);
			var tie = null;
			if (st.tie > 0) {
				var ts = (TIE_Y - p.y0) / (p.y1 - p.y0), xi = xAt(N, ts);
				tie = { x: f2(Math.min(p.out, xi) - 3), w: f2(Math.abs(xi - p.out) + 6) };
			}
			return { cloth: cloth, bands: bands, rings: rings, tie: tie };
		});
	}

	// カーテンレールの左端の飾り（2026-12-02：右端の飾りを左右反転した形。前は右端より 3px 高かった）。PDF の描き替えでも使う
	var CAP_L = 'M180.96 410.24 C180.96 409.44 180.32 408.96 179.68 408.96 L160.64 408.96 C159.84 408.96 159.2 409.44 159.2 410.24 L159.2 429.28 C159.2 429.92 159.84 430.56 160.64 430.56 L179.68 430.56 C180.32 430.56 180.96 429.92 180.96 429.28 Z';

	tieraAnim.register('curtain', {
		// 動かす範囲：ページ全体（座標はページ全体を 793.76×1122.56 としたもの）
		area: { left: 0, top: 0, width: 100, height: 100 },
		shapes: shapes,   // PDF の描き替え（node）からも使う
		CAP_L: CAP_L,
		C: { cloth: '#efdac9', band: '#e2c9bb', ring: '#bfa691', tie: '#bfa691' },   // カーテンの色（PDF の色）
		RING: { y: RING_Y, r: RING_R, w: RING_W },

		build: function (box, api, el) {
			/* ===================== 設定 ===================== */
			var SWAY = true;         // 裾が遅れてついてきて、止まるときに小さく揺れる
			var TIE = false;         // 開ききったらタッセルでしぼる
			var FIRST = 1.2;         // 動き出してから、開き始めるまでの秒数（PDF と同じ絵のまま）
			var OPENING = 3.4;       // 開く秒数（上の端）
			var HOLD = 3.0;          // 開ききってから、戻り始めるまでの秒数
			var BACK = 1.2;          // ふわっと閉じた絵に戻る秒数
			var TIE_AT = 0.3, TIE_SEC = 0.9;   // タッセル：開ききってから しぼり始めるまで・しぼる秒数
			var SPRING = { period: 1.0, damp: 0.42 };   // 裾の遅れ・揺れ（揺れの周期・減り方。damp を大きくすると揺れが小さい）
			var DIM = 0.981;

			var sw = el && el.getAttribute('data-sway');
			if (sw === 'off') SWAY = false; else if (sw === 'on') SWAY = true;
			var ti = el && el.getAttribute('data-tie');
			if (ti === 'on') TIE = true; else if (ti === 'off') TIE = false;
			var TOTAL = FIRST + OPENING + HOLD + BACK;
			var def = this;

			function dim(hex) {
				var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
				function c(v) { var s = Math.round(v * DIM).toString(16); return s.length < 2 ? '0' + s : s; }
				return '#' + c(r) + c(g) + c(b);
			}

			/* ===================== 窓の外の景色・窓（PDF の図形。描かれている順） ===================== */
			var SCENE = [
				['#e6f1ef', 'M183.84 428.48 L612 428.48 L612 749.12 L183.84 749.12 Z'],   // 空
				['#f5dfa9', 'M234.56 479.52 C234.56 457.6 252.32 439.68 274.4 439.68 C296.32 439.68 314.24 457.6 314.24 479.52 C314.24 501.6 296.32 519.36 274.4 519.36 C252.32 519.36 234.56 501.6 234.56 479.52 Z'],   // 太陽
				['#bfd9c8', 'M163.84 734.08 C163.84 716.96 218.56 703.04 286.08 703.04 C353.6 703.04 408.32 716.96 408.32 734.08 C408.32 751.2 353.6 765.12 286.08 765.12 C218.56 765.12 163.84 751.2 163.84 734.08 Z'],   // 丘（左）
				['#afcdbe', 'M264.16 734.56 C264.16 716 344.8 700.96 444.48 700.96 C544 700.96 624.8 716 624.8 734.56 C624.8 753.12 544 768.16 444.48 768.16 C344.8 768.16 264.16 753.12 264.16 734.56 Z'],   // 丘（右）
				['#e9dccb', 'M163.84 419.2 L182.08 419.2 L182.08 764.8 L163.84 764.8 Z M610.08 412.48 L628.32 412.48 L628.32 758.08 L610.08 758.08 Z M389.28 429.6 L402.72 429.6 L402.72 758.08 L389.28 758.08 Z'],   // 窓枠の柱
				['#bfa691', 'M157.92 415.04 C157.92 414.72 158.24 414.4 158.72 414.4 L633.28 414.4 C633.76 414.4 634.08 414.72 634.08 415.04 L634.08 425.92 C634.08 426.4 633.76 426.72 633.28 426.72 L158.72 426.72 C158.24 426.72 157.92 426.4 157.92 425.92 Z'],   // カーテンレール
				['#e4bba6', 'M445.44 714.08 L525.76 714.08 L526.4 714.08 L526.88 714.08 L527.52 713.44 L528.16 713.44 L528.16 712.96 L528.64 712.32 L528.64 711.68 L528.64 711.2 L528.64 653.28 L528.64 652.64 L528.64 652.16 L528.16 651.52 L528.16 651.52 L527.52 650.88 L526.88 650.4 L526.4 650.4 L525.76 650.4 L445.44 650.4 L444.96 650.4 L444.32 650.4 L443.68 650.88 L443.68 651.52 L443.2 651.52 L442.56 652.16 L442.56 652.64 L442.56 653.28 L442.56 711.2 L442.56 711.68 L442.56 712.32 L443.2 712.96 L443.68 713.44 L443.68 713.44 L444.32 714.08 L444.96 714.08 L445.44 714.08 Z'],   // 家の壁
				['#8fae9c', 'M432.48 655.68 L485.6 614.88 L538.72 655.68 L432.48 655.68 Z'],   // 屋根
				['#f8f0d8', 'M477.44 714.08 L494.56 714.08 L494.56 714.08 L495.04 714.08 L495.04 714.08 L495.68 713.44 L495.68 713.44 L495.68 712.96 L495.68 712.96 L495.68 712.32 L495.68 682.24 L495.68 682.24 L495.68 681.6 L495.68 681.6 L495.68 681.6 L495.04 680.96 L495.04 680.96 L494.56 680.96 L494.56 680.96 L477.44 680.96 L476.8 680.96 L476.8 680.96 L476.16 680.96 L476.16 681.6 L475.52 681.6 L475.52 681.6 L475.52 682.24 L475.52 682.24 L475.52 712.32 L475.52 712.96 L475.52 712.96 L475.52 713.44 L476.16 713.44 L476.16 714.08 L476.8 714.08 L476.8 714.08 L477.44 714.08 Z'],   // 戸
				['#f8f0d8', 'M457.92 679.2 L472 679.2 L472 679.2 L472.64 679.2 L472.64 679.2 L473.28 679.2 L473.28 678.72 L473.28 678.72 L473.28 678.08 L473.76 678.08 L473.76 663.84 L473.28 663.36 L473.28 663.36 L473.28 662.72 L473.28 662.72 L472.64 662.08 L472.64 662.08 L472 662.08 L472 662.08 L457.92 662.08 L457.28 662.08 L457.28 662.08 L456.64 662.08 L456.64 662.72 L456.64 662.72 L456.16 663.36 L456.16 663.36 L456.16 663.84 L456.16 678.08 L456.16 678.08 L456.16 678.72 L456.64 678.72 L456.64 679.2 L456.64 679.2 L457.28 679.2 L457.28 679.2 L457.92 679.2 Z'],   // 窓（左）
				['#f8f0d8', 'M508.64 679.2 L522.88 679.2 L522.88 679.2 L523.36 679.2 L523.36 679.2 L524 679.2 L524 678.72 L524 678.72 L524 678.08 L524 678.08 L524 663.84 L524 663.36 L524 663.36 L524 662.72 L524 662.72 L523.36 662.08 L523.36 662.08 L522.88 662.08 L522.88 662.08 L508.64 662.08 L508 662.08 L508 662.08 L507.52 662.08 L507.52 662.72 L507.52 662.72 L506.88 663.36 L506.88 663.36 L506.88 663.84 L506.88 678.08 L506.88 678.08 L506.88 678.72 L507.52 678.72 L507.52 679.2 L507.52 679.2 L508 679.2 L508 679.2 L508.64 679.2 Z'],   // 窓（右）
				['#bfa691', 'M611.04 410.24 C611.04 409.44 611.68 408.96 612.32 408.96 L631.36 408.96 C632.16 408.96 632.8 409.44 632.8 410.24 L632.8 429.28 C632.8 429.92 632.16 430.56 631.36 430.56 L612.32 430.56 C611.68 430.56 611.04 429.92 611.04 429.28 Z'],   // レールの端（右）
				['#bfa691', CAP_L],   // レールの端（左）。2026-12-02：右端と同じ高さに
				['#e9dccb', 'M163.68 754.56 L630.24 754.56 L630.24 771.84 L163.68 771.84 Z']   // 窓の下の枠
			];

			/* ===================== 絵を作る ===================== */
			// 背景の色の四角（PDF のリングがレールの下にのぞく所・裾の波を隠す）→ 景色・窓 → カーテン（布 → ひだの帯 → タッセル）→ リング
			var C = def.C, R = def.RING, NS = api.NS;
			var svg = '<svg viewBox="0 0 793.76 1122.56" aria-hidden="true"><g class="ttc-all">';
			svg += '<rect x="172" y="424" width="450" height="345" fill="' + dim('#faf6eb') + '"/>';
			SCENE.forEach(function (s) { svg += '<path d="' + s[1] + '" fill="' + dim(s[0]) + '"/>'; });
			svg += '<g class="ttc-curtains"></g><g class="ttc-rings" fill="none" stroke="' + dim(C.ring) + '" stroke-width="' + R.w + '"></g>';
			svg += '</g></svg>';
			box.innerHTML = svg;
			var gAll = box.querySelector('.ttc-all');
			var gCur = box.querySelector('.ttc-curtains'), gRing = box.querySelector('.ttc-rings');
			function mk(tag, parent, attrs) {
				var e = document.createElementNS(NS, tag);
				for (var k in attrs) e.setAttribute(k, attrs[k]);
				parent.appendChild(e);
				return e;
			}
			var first = shapes({ top: 0, bot: 0, tie: 0 });
			var parts = first.map(function (sh) {
				var o = { cloth: mk('path', gCur, { fill: dim(C.cloth) }), bands: [], rings: [] };
				sh.bands.forEach(function () { o.bands.push(mk('path', gCur, { fill: dim(C.band) })); });
				o.tie = mk('rect', gCur, { fill: dim(C.tie), y: -4.5, height: 9, rx: 3, opacity: 0 });
				sh.rings.forEach(function () { o.rings.push(mk('circle', gRing, { r: R.r, cy: R.y })); });
				return o;
			});
			function render(st) {
				shapes(st).forEach(function (sh, i) {
					var o = parts[i];
					o.cloth.setAttribute('d', sh.cloth);
					sh.bands.forEach(function (b, k) { o.bands[k].setAttribute('d', b); });
					sh.rings.forEach(function (r, k) { o.rings[k].setAttribute('cx', r[0]); });
					if (sh.tie) {
						o.tie.setAttribute('x', sh.tie.x); o.tie.setAttribute('width', sh.tie.w);
						o.tie.setAttribute('y', 628 - 4.5);
						o.tie.setAttribute('opacity', Math.min(1, st.tie * 2.5).toFixed(3));
					} else o.tie.setAttribute('opacity', 0);
				});
			}

			/* ===================== 時間 → 開き具合 ===================== */
			function ease(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
			function easeSoft(u) { return 0.5 - 0.5 * Math.cos(Math.PI * u); }
			function topAt(t) { return ease(api.clamp((t - FIRST) / OPENING)); }
			// 裾：上の端をばねで追いかける（少し遅れ、止まるときに小さく行き過ぎて戻る）
			var K = Math.pow(2 * Math.PI / SPRING.period, 2), D = 2 * SPRING.damp * Math.sqrt(K), STEP = 1 / 240;
			var sp = { t: 0, x: 0, v: 0 };
			function botAt(t) {
				if (!SWAY) return topAt(t);
				if (t < sp.t) sp = { t: 0, x: 0, v: 0 };
				while (sp.t + STEP <= t) {
					var a = K * (topAt(sp.t) - sp.x) - D * sp.v;
					sp.v += a * STEP; sp.x += sp.v * STEP; sp.t += STEP;
				}
				return sp.x;
			}

			function draw(t) {
				var tie = TIE ? easeSoft(api.clamp((t - FIRST - OPENING - TIE_AT) / TIE_SEC)) : 0;
				render({ top: topAt(t), bot: botAt(t), tie: tie });
				var f = api.clamp((t - FIRST - OPENING - HOLD) / BACK);
				if (f > 0) gAll.setAttribute('opacity', (1 - easeSoft(f)).toFixed(3));
				else gAll.removeAttribute('opacity');
			}

			/* ===================== 動かす ===================== */
			api.loop(box, draw, { total: TOTAL, still: 0 });
		}
	});
})();