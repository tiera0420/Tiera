/**
 * 絵本のページの動き：「作者より｜はじめに」（2ページ目）の本
 * 2026-11-17 作成（それまでの js/tiera-book-anim.js の本の部分）
 *            （同日 2回目：ページが表示されるたびに「＋」を3つとも付いた状態から始める）
 * 2026-11-18 作り直し：本は最初から開いたまま、ページがずっとめくれ続ける形に変更
 *            （閉じた本・表紙を開く・裏表紙を閉じる動きはなくした。ページはすべて文字の行（線）入り）
 *            色は本の中の PDF の見え方（約 98%）に合わせて、少し暗くして描く（DIM）
 *
 * ページ編集の HTML 部品：<div class="tiera-anim" data-anim="book"></div>（箱はページ全体）
 *
 * 動き
 * - 丸の中央の開いた本で、右のページが左へ1枚ずつゆっくりめくれ続ける（1枚 1.1秒、1.6秒ごと）。本は動かさない
 *   最初の場面（めくり始める前の開いた本）は PDF の絵と同じ
 * - PDF にある3つの「＋」が、ランダムに付いたり消えたりする（3つ全部が同時に消えることはない）
 * - 丸と同じ色の円を敷いて、PDF に描かれた本と「＋」を隠す。
 *   ページをめくっている間（部品が消えている間）は PDF の絵がそのまま見える
 * - 動きを減らす設定の端末では、開いた本と「＋」3つで止めて表示する
 * - HTML 部品に data-speed="slow"／"normal"／"fast" を付けると、めくる速さを切り替えられる
 */
tieraAnim.register('book', {
	// 動かす範囲：PDF の2ページ目の丸（ページ全体に対する %）
	area: { left: 23.34, top: 33.83, width: 53.28, height: 37.67 },

	build: function (box, api, el) {
		var doc = api.doc;

		/* ===================== 設定 ===================== */
		// めくる速さ：FLIP＝1枚めくる秒数、GAP＝次のページがめくれ始めるまでの秒数
		//（GAP が FLIP より短いと、何枚か重なってぺらぺらとめくれる。長いと、1枚めくるごとに少し止まる）
		var SPEEDS = {
			slow:   { FLIP: 3.5, GAP: 4.5 },    // 1枚ずつ、ゆっくり
			normal: { FLIP: 0.9, GAP: 0.7 },    // 1枚ずつ、ときどき2枚が重なる
			fast:   { FLIP: 0.7, GAP: 0.22 }    // ぺらぺら（前の版でページをめくっていたときと同じ速さ）
		};
		var SPEED = 'slow';                     // 今の設定（2026-11-18 A案に決定）
		var FIRST = 0.2;                        // 動き始めてから、最初のページがめくれ始めるまでの秒数

		// 「＋」：見えている秒数・消えている秒数（この範囲でランダム）、付く・消えるのにかかる秒数
		var PLUS_ON = [1.0, 3.0], PLUS_OFF = [0.6, 2.0], PLUS_FADE = 0.35;

		// 本の中の PDF は元の色より少し暗く表示されるので、部品の色もそれに合わせる（PDF に描く色は元のまま）
		var DIM = 0.981;

		var sp = SPEEDS[(el && el.getAttribute('data-speed')) || SPEED] || SPEEDS[SPEED];
		var FLIP = sp.FLIP, GAP = sp.GAP;

		/* ===================== 色（PDF と同じ元の色。描くときに DIM を掛ける） ===================== */
		function dim(hex) {
			var n = parseInt(hex.slice(1), 16);
			return 'rgb(' + [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.round(v * DIM); }).join(',') + ')';
		}
		var C = {
			bg: dim('#f0e5d3'),      // 丸の色
			page: dim('#fff9e6'), line: dim('#f3e8cc'), edge: dim('#e6cf9c'), shade: '#6b5330',
			plus: dim('#f0c460')
		};

		/* ===================== 本の形 =====================
		   丸を 1322×1322 とした座標。本の中は「背（本の中心線）が x=0」で、
		   ページは x が正の側に描き、めくると左右反転して左側へ行く */
		var LEAF_D = 'M11 24 H370 V474 H11 Z';                 // ページの形（まっすぐな長方形）
		var ORIGIN_X = 662, ORIGIN_Y = 482.5, MID_Y = 249;     // 背の位置（開いた本が丸の中央に来る）

		// 文字の行に見える、うすい線。右ページは背の側から、左ページ（裏）は外側から書き始める
		var LINE_W = [230, 260, 200, 250, 150, 220];
		function linesArt(n, back) {
			var s = '';
			[110, 160, 210, 260, 310, 360].forEach(function (y, i) {
				var w = LINE_W[(i + n) % 6];
				var x = back ? 315 - w : 66;
				s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="10" rx="5" fill="' + C.line + '"/>';
			});
			return s;
		}

		function easePage(x) { return (1 - Math.cos(Math.PI * x)) / 2; }
		var clamp = api.clamp;

		/* ===================== 絵を作る ===================== */
		box.innerHTML =
			'<svg viewBox="0 0 1322 1322" aria-hidden="true">' +
				'<circle cx="661" cy="661" r="652" fill="' + C.bg + '"/>' +   // PDF の本と「＋」を隠す
				'<g class="tbk-pluses"></g>' +
				'<g transform="translate(' + ORIGIN_X + ' ' + ORIGIN_Y + ')">' +
					// 本の厚み（下にのぞく紙の束）。左右どちらにもいつも出す
					'<path d="' + LEAF_D + '" transform="translate(0 9)" fill="' + C.edge + '"/>' +
					'<path d="' + LEAF_D + '" transform="translate(0 9) scale(-1 1)" fill="' + C.edge + '"/>' +
					'<g class="tbk-leaves"></g>' +
				'</g>' +
			'</svg>';
		var leavesG = box.querySelector('.tbk-leaves');

		function makeSide(n, back) {
			var g = doc.createElementNS(api.NS, 'g');
			g.innerHTML = '<path d="' + LEAF_D + '" fill="' + C.page + '" stroke="' + C.page + '" stroke-width="6" stroke-linejoin="round"/>' +
				linesArt(n, back) +
				'<path class="tbk-shade" d="' + LEAF_D + '" fill="' + C.shade + '" opacity="0"/>';
			return g;
		}

		// ページ（紙）は使い回す。k 枚目の紙は pool[k % POOL] を使う。
		// 線の模様は k % 6 で決まるので、POOL を 6 の倍数にして、同じ紙はいつも同じ模様にする
		var POOL = 6 * Math.ceil((Math.ceil(FLIP / GAP) + 4) / 6);
		var pool = [];
		for (var j = 0; j < POOL; j++) {
			var g = doc.createElementNS(api.NS, 'g');
			var f = makeSide(j % 6, false), b = makeSide((j + 3) % 6, true);
			g.appendChild(f); g.appendChild(b);
			g.style.display = 'none';
			leavesG.appendChild(g);
			pool.push({ g: g, front: f, back: b, shades: g.querySelectorAll('.tbk-shade') });
		}
		function leafOf(k) { return pool[((k % POOL) + POOL) % POOL]; }

		/* ===================== ある時刻の本を描く =====================
		   k 枚目の紙（k = 0, 1, 2 …）は FIRST + k*GAP 秒にめくれ始め、FLIP 秒で左へ倒れる。
		   見せるのは「右に寝ている一番上の紙」「めくっている途中の紙」「左に寝ている一番上の紙」だけ
		   （t=0 では、右に 0 枚目の表、左に -1 枚目の裏が見える。PDF の絵と同じ） */
		function draw(t) {
			var kr = Math.max(0, Math.ceil((t - FIRST) / GAP - 1e-9));          // 右に寝ている一番上（まだめくれ始めていない）
			var kl = Math.max(-1, Math.floor((t - FIRST - FLIP) / GAP + 1e-9)); // 左に寝ている一番上（めくり終わった）
			pool.forEach(function (lf) { lf.g.style.display = 'none'; });
			var movingL = [], movingR = [];
			for (var k = kl; k <= kr; k++) {
				var lf = leafOf(k);
				var x = k === kl ? 1 : k === kr ? 0 : clamp((t - FIRST - k * GAP) / FLIP);
				var p = easePage(x);
				var c = Math.cos(Math.PI * p);
				var lift = 1 + 0.05 * Math.sin(Math.PI * p);              // めくって持ち上がると少し大きく見える
				var cs = Math.abs(c) < 0.001 ? 0.001 : c;
				lf.g.setAttribute('transform', 'translate(0 ' + MID_Y + ') scale(' + cs.toFixed(4) + ' ' + lift.toFixed(4) + ') translate(0 ' + -MID_Y + ')');
				lf.front.style.display = c >= 0 ? '' : 'none';
				lf.back.style.display = c >= 0 ? 'none' : '';
				var sh = (0.2 * Math.sin(Math.PI * p)).toFixed(3);
				for (var s = 0; s < lf.shades.length; s++) lf.shades[s].setAttribute('opacity', sh);
				lf.g.style.display = '';
				if (k !== kl && k !== kr) (c >= 0 ? movingR : movingL).push(lf);
			}
			// 重なり順：右の一番上 → 左の一番上 → めくっている紙
			// （左に倒れたものは先にめくった紙が下、右に立っているものは先にめくった紙が上）
			[leafOf(kr), leafOf(kl)].concat(movingL, movingR.reverse()).forEach(function (lf) { leavesG.appendChild(lf.g); });
		}

		/* ===================== 「＋」：ランダムに付いたり消えたり ===================== */
		var SPOTS = [[713, 175], [348, 266], [1124, 405]];   // PDF にある3つの位置
		var plusG = box.querySelector('.tbk-pluses');
		plusG.innerHTML = SPOTS.map(function (s) {
			return '<path transform="translate(' + s[0] + ' ' + s[1] + ')" d="M-36 0H36M0-36V36" stroke="' + C.plus + '" stroke-width="7.5"/>';
		}).join('');
		var pluses = Array.prototype.slice.call(plusG.querySelectorAll('path')), plusGen = 0;
		pluses.forEach(function (pl) { pl.__on = true; });

		/* ===================== 動かす ===================== */
		api.loop(box, draw, { still: 0, onStart: startPluses });   // くり返しの区切りはない（経過秒そのまま）

		// ページが表示されるたびに、3つとも付いた状態（PDF の絵と同じ）から付いたり消えたりを始める
		function startPluses() {
			if (api.reduce || !pluses.length) return;
			var gen = ++plusGen;                               // 前の回の予定は使わない
			pluses.forEach(function (pl) {
				if (!pl.animate) return;
				if (pl.getAnimations) pl.getAnimations().forEach(function (a) { a.cancel(); });
				pl.__on = true;
				pl.setAttribute('opacity', 1);
				function toggle() {
					if (gen !== plusGen) return;
					if (pl.__on && pluses.filter(function (q) { return q.__on; }).length <= 1) {
						api.later(box, api.rand(0.5, 1.2), toggle);    // 最後の1つは消さない
						return;
					}
					pl.__on = !pl.__on;
					var to = pl.__on ? 1 : 0;
					pl.animate([{ opacity: 1 - to }, { opacity: to }], { duration: PLUS_FADE * 1000, easing: 'ease-in-out' });
					pl.setAttribute('opacity', to);
					api.later(box, pl.__on ? api.rand(PLUS_ON[0], PLUS_ON[1]) : api.rand(PLUS_OFF[0], PLUS_OFF[1]), toggle);
				}
				api.later(box, api.rand(PLUS_ON[0], PLUS_ON[1]), toggle);
			});
		}
	}
});