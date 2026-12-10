/**
 * 絵本のページの動き：「06｜思いやり」（8ページ目）の弧の線と「＋」
 * 2026-11-18 作成（同日 2回目：線の消え方を「縮んで消える」に決定。線を折れ線からなめらかな曲線に変えた）
 *            （同日 3回目：線が消えたあとに、PDF の線を隠す帯が影のようにうすく見えたのを直す。
 *              隠す帯を少し太くし、ふちをぼかして周りの背景になじませた。
 *              伸びる・消える時間をどちらも 1 秒にした（それまで 伸びる 1.6秒・消える 0.6秒））
 *            （同日 4回目：それでも帯が見えた（本の中の背景は 3D の陰影で場所ごとに色が違い、1色の帯では合わない）。
 *              PDF の8ページ目から弧を消し（files/tools/pdf-page8-no-arc.py）、弧を隠す帯をやめた。
 *              動きは「線が見えない状態」から始まり、まず左から伸びる）
 *
 * PDF：8ページ目の弧を消した PDF に差し替える（files/tools/pdf-page8-no-arc.py）。PDF に弧が残っていると、線が消えている間も PDF の線が見える
 *
 * ページ編集の HTML 部品：<div class="tiera-anim" data-anim="arc"></div>（箱はページ全体）
 *
 * 動き（くり返す）
 * - 3人の上の弧の線が、左から伸びる → 消える → 右から伸びる → 消える → 左から伸びる … をくり返す
 *   （伸びるときは、線のないところから、線の端が弧に沿って伸びていく）
 *   ページが表示されたときは、PDF と同じ「線が見えない状態」から始め、FIRST_EMPTY 秒後に左から伸びる
 * - PDF にある3つの「＋」が、ランダムに付いたり消えたりする（2・5ページ目と同じ。3つ全部が同時に消えることはない）
 * - 動きを減らす設定の端末では、伸びきった線と「＋」3つで止めて表示する
 *
 * HTML 部品に付けて設定を変えることもできる（試作の見比べ用。付けなければ下の初期値）
 *   data-vanish="shrink" … 線が、伸びた向きのまま後ろの端から縮んで消える（初期値）
 *   data-vanish="fade"   … 線がふわっと消える
 *
 * 色について：3D FlipBook は PDF の絵を元の色より少し暗く（約 98%）表示し、HTML の部品は元の色のまま表示する。
 * PDF の絵と重なる色は、本の中で見える色（PDF の色 × 0.981）にしてある
 */
tieraAnim.register('arc', {
	// 動かす範囲：ページ全体（座標はページ全体を 793.76×1122.56 としたもの）
	area: { left: 0, top: 0, width: 100, height: 100 },

	build: function (box, api, el) {
		/* ===================== 設定 ===================== */
		var FIRST_EMPTY = 0.5; // ページを開いてから（動き始めてから）線が伸び始めるまでの秒数
		var HOLD = 1.6;        // 伸びきった線を見せる秒数
		var VANISH = 1.0;      // 消えるのにかかる秒数（2026-11-18 3回目：0.6 → 1.0）
		var EMPTY = 0.5;       // 線がない秒数
		var GROW = 1.0;        // 伸びるのにかかる秒数（2026-11-18 3回目：1.6 → 1.0）
		var VANISH_TYPE = 'shrink'; // 消え方：'shrink'（後ろの端から縮んで消える・今の設定）／'fade'（ふわっと消える）。試作で見比べて shrink に決定（2026-11-18）
		// 「＋」：見えている秒数・消えている秒数（この範囲でランダム）、付く・消えるのにかかる秒数（2・5ページ目と同じ）
		var PLUS_ON = [1.0, 3.0], PLUS_OFF = [0.6, 2.0], PLUS_FADE = 0.35;

		var v = el && el.getAttribute('data-vanish');
		if (v === 'fade' || v === 'shrink') VANISH_TYPE = v;

		/* ===================== 色（本の中で見える色） ===================== */
		var C = {
			bg: '#f5f1e7',     // 背景（PDF #faf6eb）
			line: '#c2a573',   // 弧の線（PDF #c6a875）
			plus: '#e5c380'    // 「＋」（PDF #e9c782）
		};

		/* ===================== 形（PDF の図形） ===================== */
		// 弧の線（太さ 2.88・端は切りっぱなし）。左の端 → 右の端の順
		// PDF の元の線は短い直線を 16 本つないだ折れ線で、折れ目が見えるので、1本のなめらかな曲線（3次ベジェ）に置き換えた
		// （2026-11-18。両端は PDF と同じ。元の折れ線の点からのずれは最大 0.72。PDF の8ページ目もこの曲線に描き替えてある）
		var ARC = 'M275.68 429.6C327.68 341.95 491.36 340.48 548.96 422.24';
		// （PDF の8ページ目からは弧を消してあるので、弧を隠す帯は描かない）
		var LINE_W = 2.88;
		// 「＋」：横の線・縦の線（太さ 2.88・端は切りっぱなし）。左・まん中・右
		var PLUSES = [
			[[264.48, 455.84, 287.04, 455.84], [275.04, 467.84, 275.04, 443.84]],
			[[400.96, 561.12, 423.68, 561.12], [411.68, 573.12, 411.68, 549.12]],
			[[560.32, 440.64, 583.04, 440.64], [571.04, 452.64, 571.04, 428.64]]
		];

		/* ===================== 絵を作る ===================== */
		// PDF の「＋」を背景の色で隠し（本の中の PDF の絵は少しぼけ・ずれるので、太め・長めに）、その上に描く
		var svg = '<svg viewBox="0 0 793.76 1122.56" aria-hidden="true">';
		PLUSES.forEach(function (p) {
			var h = p[0], w = p[1], cx = (h[0] + h[2]) / 2, cy = (w[1] + w[3]) / 2;
			svg += '<path d="M' + (h[0] - 3) + ' ' + h[1] + 'H' + (h[2] + 3) + 'M' + w[0] + ' ' + (cy - 14.5) + 'V' + (cy + 14.5) + '" stroke="' + C.bg + '" stroke-width="10" stroke-linecap="round"/>';
		});
		svg += '<path class="tta-arc" d="' + ARC + '" fill="none" stroke="' + C.line + '" stroke-width="' + LINE_W + '" stroke-linecap="butt" stroke-linejoin="round"/>';
		PLUSES.forEach(function (p) {
			var h = p[0], w = p[1];
			svg += '<path class="tta-plus" d="M' + h[0] + ' ' + h[1] + 'H' + h[2] + 'M' + w[0] + ' ' + w[1] + 'V' + w[3] + '" stroke="' + C.plus + '" stroke-width="2.88" stroke-linecap="butt"/>';
		});
		svg += '</svg>';
		box.innerHTML = svg;
		var arc = box.querySelector('.tta-arc');
		var pluses = Array.prototype.slice.call(box.querySelectorAll('.tta-plus'));
		var L = arc.getTotalLength ? arc.getTotalLength() : 330;

		var clamp = api.clamp, rand = api.rand;
		function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
		function easeOut(x) { return 1 - Math.pow(1 - x, 2.2); }

		/* ===================== 弧の線 ===================== */
		// 線の [a, b] の部分（0＝左の端、1＝右の端）だけを見せる
		function showPart(a, b, op) {
			a = clamp(a); b = clamp(b);
			var len = Math.max(0, (b - a) * L);
			if (len < 0.01 || op <= 0) { arc.style.visibility = 'hidden'; return; }
			arc.style.visibility = '';
			if (a <= 0 && b >= 1) { arc.removeAttribute('stroke-dasharray'); arc.removeAttribute('stroke-dashoffset'); }
			else {
				arc.setAttribute('stroke-dasharray', len.toFixed(2) + ' ' + (L + 10).toFixed(2));
				arc.setAttribute('stroke-dashoffset', (-a * L).toFixed(2));
			}
			arc.setAttribute('opacity', op >= 1 ? 1 : op.toFixed(3));
		}
		// 最初は線なし（FIRST_EMPTY 秒）。そのあと1周：
		// [左から伸びる → 伸びきった線を見せる → 消える → 何もない] → [右から伸びる → 見せる → 消える → 何もない]
		var HALF = GROW + HOLD + VANISH + EMPTY, TOTAL = HALF * 2;
		function drawArc(t) {
			if (t < FIRST_EMPTY) { showPart(0, 0, 0); return; }
			t = (t - FIRST_EMPTY) % TOTAL;
			var fromLeft = Math.floor(t / HALF) % 2 === 0;   // 今の線が伸びてくる（伸びてきた）向き
			var u = t % HALF;
			if (u < GROW) {
				var g = easeOut(u / GROW);
				if (fromLeft) showPart(0, g, 1); else showPart(1 - g, 1, 1);
				return;
			}
			u -= GROW;
			if (u < HOLD) { showPart(0, 1, 1); return; }
			u -= HOLD;
			if (u < VANISH) {
				var k = ease(u / VANISH);
				if (VANISH_TYPE === 'shrink') {
					if (fromLeft) showPart(k, 1, 1); else showPart(0, 1 - k, 1);   // 伸びた向きのまま、後ろの端から縮む
				} else showPart(0, 1, 1 - k);
				return;
			}
			showPart(0, 0, 0);                         // 何もない（次は反対の端から伸びる）
		}

		/* ===================== 「＋」：ランダムに付いたり消えたり ===================== */
		var ps = [], lastT = -1;
		function resetPluses() {
			ps = pluses.map(function () { return { on: true, from: 1, at: -10, next: rand(PLUS_ON[0], PLUS_ON[1]) }; });
		}
		function drawPluses(t) {
			ps.forEach(function (p) {
				while (t >= p.next) {
					var onCount = ps.filter(function (q) { return q.on; }).length;
					if (p.on && onCount <= 1) { p.next += rand(0.5, 1.2); continue; }   // 最後の1つは消さない
					p.on = !p.on; p.at = p.next;
					p.next += p.on ? rand(PLUS_ON[0], PLUS_ON[1]) : rand(PLUS_OFF[0], PLUS_OFF[1]);
				}
			});
			ps.forEach(function (p, i) {
				var f = ease(clamp((t - p.at) / PLUS_FADE));
				var op = p.on ? f : 1 - f;
				pluses[i].setAttribute('opacity', op.toFixed(3));
			});
		}

		/* ===================== 動かす ===================== */
		function draw(t) {
			if (t < lastT || t === 0) resetPluses();
			lastT = t;
			drawArc(t);
			drawPluses(t);
		}
		resetPluses();
		api.loop(box, draw, { still: FIRST_EMPTY + GROW + HOLD / 2 });   // 動きを減らす設定では伸びきった線で止める
	}
});