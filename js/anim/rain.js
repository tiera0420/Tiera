/**
 * 絵本のページの動き：「08｜育つ時間」（10ページ目）の雨と育つ芽
 * 2026-11-18 作成（雨粒が降り続ける）
 * 2026-11-19 作り直し：ユーザーの依頼「葉っぱ1枚の高さの時に雨を降らせて、数秒でやんで、2枚目の高さになって、
 *            また雨が降って、やんで伸びる、を4枚目まで繰り返す。伸びきったら最初に戻る。全体で12秒目安」
 * 2026-11-19 3回目：PDF の10ページ目を「葉1枚」に描き替えた（files/tools/pdf-page10-one-leaf.py）のに合わせ、
 *            最初から葉1枚で始める（2回目の「葉4枚から縮む」最初の動きをなくした）。PDF の雨粒12個は、最初の雨として落ちる
 * 2026-11-19 4回目：「茎が葉より伸びていて、ざっくり切られているように見える」ので、茎はどの段でもいちばん上の葉までにした
 *            （葉1・3・4枚のときは茎の先が葉に隠れる。葉2枚のときは茎が葉の左のふちを通るので、先を丸くして葉に付ける。
 *              伸びきったときも PDF の元の絵のように葉4枚より上へは伸ばさない）
 * 2026-11-19 6回目：葉2枚のときも茎の先が葉に隠れるよう、2枚目の葉を左へ 5 ずらした（LEAF_SHIFT）。
 *            （5回目に試した「茎の先に小さな芽」の案は不採用で、取り除いた）
 * 2026-11-19 7回目：ユーザーの依頼で時間割を直した。雨粒が全部消えてから少し間をあけて伸びる（WAIT）・伸びる速さをゆっくりに（GROW）・
 *            伸びきった絵を長く見せる（HOLD）。葉1枚に戻るときは、上から縮むのをやめ、葉1枚より上の茎と葉2〜4枚をふわっと消す（FADE_BACK）。
 *            1周 約19秒（前は 12秒）
 *
 * ページ編集の HTML 部品：<div class="tiera-anim" data-anim="rain"></div>（箱はページ全体。前と同じ）
 *
 * 動き
 * - 最初（ページが表示されたとき）は PDF と同じ絵（葉1枚の芽＋雨粒12個。PDF は葉1枚に描き替えたもの）。
 *   PDF の雨粒は、そのまま最初の雨として落ちていく
 * - 約19秒のくり返し：
 *     葉1枚 → 雨が降る（RAIN 秒の間、雨粒が上から現れる）→ やむ（雨粒が全部消える）→ 少し待つ → 芽がゆっくり伸びて葉2枚
 *     → 雨 → やむ → 葉3枚 → 雨 → やむ → 葉4枚（伸びきる）→ しばらく見せる → 葉1枚より上がふわっと消えて葉1枚に戻る
 * - 芽が伸びるときは、茎が上へ伸び、新しい葉が茎の付け根から大きくなる
 * - 雨粒は地面の少し上でふわっと消える。芽の後ろを通る
 * - 動きを減らす設定の端末では、PDF と同じ絵で止めて表示する
 *
 * HTML 部品に付けて設定を変えることもできる（試作の見比べ用。付けなければ下の初期値）
 *   data-speed="170" … 雨粒が落ちる速さ（1秒に進む距離。ページの幅を 793.76 としたときの値）
 *
 * 色について：3D FlipBook は PDF の絵を元の色より少し暗く（約 98%）表示し、HTML の部品は元の色のまま表示する。
 * PDF の絵と重なる色は、本の中で見える色（PDF の色 × 0.981）にしてある
 */
tieraAnim.register('rain', {
	// 動かす範囲：ページ全体（座標はページ全体を 793.76×1122.56 としたもの）
	area: { left: 0, top: 0, width: 100, height: 100 },

	build: function (box, api, el) {
		/* ===================== 設定 ===================== */
		// 時間割（葉1〜3枚のそれぞれの段 ＝ DRY ＋ WAIT ＋ GROW。くり返し 1回 ＝ 段×3 ＋ HOLD ＋ FADE_BACK ＝ 約19秒）
		var RAIN = 1.2;           // 雨粒が現れ続ける秒数（このあと雨がやむ）
		var DRY = 2.8;            // 段の始めから、雨粒が全部消えるまでの秒数（遅く現れた雨粒は少し低い所から現れて、この時刻までに消える）
		var WAIT = 0.8;           // 雨粒が全部消えてから、伸び始めるまでの秒数（7回目：「雨がやんでから伸びるまでの間隔をもう少し開けて」）
		var GROW = 1.6;           // 芽が伸びる秒数（7回目：1.0 → 1.6「伸びるスピードをもう少し遅く」）
		var HOLD = 2.5;           // 伸びきった（葉4枚）まま見せる秒数（7回目：1.0 → 2.5「伸びきった状態をもう少し見せて」）
		var FADE_BACK = 1.0;      // 葉1枚より上の茎と葉2〜4枚がふわっと消える秒数（7回目：上から縮むのをやめた）
		var STAGE = DRY + WAIT + GROW;
		// 雨
		var SPEED = 170;          // 雨粒が落ちる速さ（1秒に進む距離）
		var SPEED_VAR = 0.1;      // 雨粒ごとの速さのばらつき（±10%）
		var RATE = 8;             // 降っている間に、1秒に現れる雨粒の数
		var START = 0.5;          // 最初の PDF の雨粒が、この秒数をかけて速くなる（ふわっと落ち始める）
		var TOP = [340, 420];     // 雨粒が現れる高さ（中心の y。この範囲でランダム）
		var LEFT = 238, RIGHT = 542;  // 雨粒が現れる横の範囲（中心の x）
		var END = [690, 735];     // 雨粒が消える高さ（中心の y。この範囲でランダム。地面の上の辺は 761）
		var FADE = 40;            // 現れる・消えるときに、ふわっと変わる間に進む距離
		var POOL = 24;            // 雨粒の部品の数（同時に見える数より多めに）


		var sp = el && parseFloat(el.getAttribute('data-speed'));
		if (sp > 0 && sp < 600) SPEED = sp;

		var CYCLE = STAGE * 3 + HOLD + FADE_BACK;   // 約19秒

		/* ===================== 色（本の中で見える色） ===================== */
		var C = {
			bg: '#f5f1e7',     // 背景（PDF #faf6eb）
			drop: '#d9e6df',   // 雨粒（PDF #ddeae3）
			stem: '#7f9983',   // 芽の茎（PDF #819c86）
			leaf: '#9ab79d'    // 芽の葉（PDF #9dbba0）
		};

		/* ===================== 形（PDF の図形） ===================== */
		var RX = 8.64, RY = 12;       // 雨粒（縦長の楕円）の半径
		var DROPS = [[333.12, 367.36], [441.28, 472.48], [512.64, 505.28], [390.72, 413.28], [310.72, 490.88], [472.8, 389.6],
		             [477.12, 595.2], [277.6, 597.28], [485.76, 696], [326.56, 701.4], [241.92, 663.2], [540.16, 642.72]];
		// 芽：茎（太さ 5.92・端は切りっぱなし・角は丸。根元 → 先）と葉4枚（下から。PDF の元の位置）
		var STEM_PTS = [[390.72, 774.72], [396, 745.44], [394.72, 714.72], [389.44, 682.72], [382.72, 649.44], [377.44, 616], [376, 581.44], [381.44, 545.44], [396, 510.72]];
		var LEAVES_PDF = [
			'M402.72 696L405.44 692 406.72 689.44 408 685.44 408 681.44 408 678.72 408 676 406.72 673.44 405.44 672 402.72 670.72 400 670.72 397.44 670.72 394.72 672 392 673.44 388 676 385.44 678.72 382.72 682.72 381.44 685.44 378.72 689.44 378.72 693.44 377.44 696 377.44 698.72 378.72 701.44 380 704 381.44 706.72 384 706.72 385.44 708 389.44 706.72 392 705.44 394.72 704 397.44 702.72 400 698.72 402.72 696Z',
			'M406.72 633.44L404 630.72 401.44 628 398.72 625.44 396 624 392 622.72 389.44 622.72 386.72 624 385.44 624 382.72 626.72 382.72 629.44 381.44 632 381.44 634.72 382.72 638.72 384 641.44 385.44 645.44 388 648 390.72 652 393.44 654.72 397.44 656 400 657.44 402.72 658.72 405.44 658.72 408 658.72 410.72 657.44 412 656 413.44 653.44 413.44 650.72 413.44 646.72 412 644 410.72 640 409.44 637.44 406.72 633.44Z',
			'M388 598.72L390.72 594.72 392 592 393.44 588 393.44 584 393.44 581.44 393.44 578.72 392 576 390.72 574.72 388 573.44 385.44 573.44 382.72 573.44 380 574.72 377.44 576 373.44 578.72 370.72 581.44 368 584 366.72 588 365.44 592 364 594.72 362.72 598.72 362.72 601.44 364 604 365.44 606.72 366.72 608 369.44 609.44 372 609.44 374.72 609.44 377.44 608 380 606.72 382.72 604 385.44 601.44 388 598.72Z',
			'M398.72 533.44L396 530.72 393.44 528 390.72 525.44 388 524 384 522.72 381.44 522.72 378.72 522.72 377.44 524 374.72 525.44 373.44 528 373.44 530.72 373.44 533.44 373.44 537.44 374.72 540 376 544 378.72 548 381.44 550.72 384 553.44 386.72 556 390.72 557.44 393.44 558.72 396 558.72 398.72 558.72 400 557.44 402.72 556 404 553.44 404 550.72 404 548 404 544 402.72 540 401.44 537.44 398.72 533.44Z'
		];
		// 葉 k 枚のときの茎の先の高さ（y）。いちばん上の葉まで：どの段も茎の先が葉に隠れる高さ
		var TIP_Y = [680, 635, 581, 528];
		var TIP_R = 2.96;         // 茎の先の丸み（茎の太さの半分。伸びている途中の先が切り口に見えないように）
		// 葉をずらす量（x）。2枚目の葉は、元の絵では茎が葉の左のふちを通り、茎の先が隠れないので左へ 5 ずらす（6回目）
		var LEAF_SHIFT = [0, -5, 0, 0];
		var LEAVES = LEAVES_PDF.map(function (d, j) {
			if (!LEAF_SHIFT[j]) return d;
			var n = 0;   // path の数字は x y の組なので、偶数番目（x）だけずらす
			return d.replace(/-?[\d.]+/g, function (v) { return (n++ % 2 === 0) ? String(+(+v + LEAF_SHIFT[j]).toFixed(2)) : v; });
		});

		/* ===================== 茎の計算 ===================== */
		var cum = [0];   // 根元からの長さ
		for (var i = 1; i < STEM_PTS.length; i++) {
			var dx = STEM_PTS[i][0] - STEM_PTS[i - 1][0], dy = STEM_PTS[i][1] - STEM_PTS[i - 1][1];
			cum.push(cum[i - 1] + Math.sqrt(dx * dx + dy * dy));
		}
		var STEM_LEN = cum[cum.length - 1];
		// 高さ y の所の、根元からの長さと x（茎は根元から先まで y が小さくなっていく）
		function atY(y) {
			for (var i = 1; i < STEM_PTS.length; i++) {
				var a = STEM_PTS[i - 1], b = STEM_PTS[i];
				if (y >= b[1]) { var f = (a[1] - y) / (a[1] - b[1]); return { len: cum[i - 1] + (cum[i] - cum[i - 1]) * f, x: a[0] + (b[0] - a[0]) * f }; }
			}
			return { len: STEM_LEN, x: STEM_PTS[STEM_PTS.length - 1][0] };
		}
		var TIP_LEN = TIP_Y.map(function (y) { return atY(y).len; });
		// 長さ len の所の点（茎の先の丸を置く）
		function atLen(len) {
			for (var i = 1; i < cum.length; i++) if (len <= cum[i]) {
				var f = (len - cum[i - 1]) / (cum[i] - cum[i - 1]), a = STEM_PTS[i - 1], b = STEM_PTS[i];
				return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
			}
			return STEM_PTS[STEM_PTS.length - 1];
		}
		var STEM_D = 'M' + STEM_PTS.map(function (p) { return p[0] + ' ' + p[1]; }).join('L');
		// 葉の付け根（葉の形の点のうち、茎にいちばん近い点。葉はここを中心に大きくなる。2枚目はずらしたあとの位置）
		var LEAF_BASE = [[388, 676], [381.44 + LEAF_SHIFT[1], 634.72], [377.44, 608], [381.44, 550.72]];
		// 新しい葉は、茎の先が付け根の LEAF_LEAD 下まで来たら大きくなり始め、茎の先が TIP_Y に着いたときに大きさ 1
		// （茎の先より葉が先に出て、離れて浮いて見えないように）
		var LEAF_LEAD = 20;
		// （ただし、1つ前の段の茎の先より前には始めない：前の段で止まっている間に、次の葉が少し出ていることがないように）
		var LEAF_FROM = LEAF_BASE.map(function (b, j) { return Math.max(atY(b[1] + LEAF_LEAD).len, j > 0 ? TIP_LEN[j - 1] : 0); });

		/* ===================== 絵を作る ===================== */
		// 隠す（背景の色）：PDF の雨粒・葉1枚の高さより上の茎・葉2〜4枚 → 動く雨粒 → 茎 → 葉 の順に重ねる
		var svg = '<svg viewBox="0 0 793.76 1122.56" aria-hidden="true">';
		DROPS.forEach(function (d) { svg += '<ellipse cx="' + d[0] + '" cy="' + d[1] + '" rx="' + (RX + 3) + '" ry="' + (RY + 3) + '" fill="' + C.bg + '"/>'; });
		// 茎は、葉1枚のときの先より少し下から上だけを隠す（根元の地面には重ねない）
		var from = atY(TIP_Y[0] + 8), upper = [[from.x, TIP_Y[0] + 8]].concat(STEM_PTS.filter(function (p) { return p[1] < TIP_Y[0] + 8; }));
		svg += '<path d="M' + upper.map(function (p) { return p[0] + ' ' + p[1]; }).join('L') + '" fill="none" stroke="' + C.bg + '" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>';
		LEAVES_PDF.slice(1).forEach(function (d) { svg += '<path d="' + d + '" fill="' + C.bg + '" stroke="' + C.bg + '" stroke-width="6" stroke-linejoin="round"/>'; });   // 元の位置の葉
		for (var k = 0; k < POOL; k++) svg += '<ellipse class="ttr-drop" cx="-50" cy="-50" rx="' + RX + '" ry="' + RY + '" fill="' + C.drop + '" opacity="0"/>';
		svg += '<path class="ttr-stem" d="' + STEM_D + '" fill="none" stroke="' + C.stem + '" stroke-width="5.92" stroke-linecap="butt" stroke-linejoin="round"/>';
		svg += '<circle class="ttr-tip" r="' + TIP_R + '" fill="' + C.stem + '"/>';
		// 葉1枚より上の茎（消えるときだけ使う）と葉2〜4枚は1つのまとまりにして、まとめて透明にする（重なった所が透けないように）。
		// 葉1枚目は、このまとまりの茎の根元（葉1枚目の中）を隠すので、いちばん上に描く
		svg += '<g class="ttr-up"><path class="ttr-upstem" d="' + STEM_D + '" fill="none" stroke="' + C.stem + '" stroke-width="5.92" stroke-linecap="butt" stroke-linejoin="round" display="none"/>';
		LEAVES.forEach(function (d, j) { if (j > 0) svg += '<path class="ttr-leaf" d="' + d + '" fill="' + C.leaf + '"/>'; });
		svg += '</g>';
		svg += '<path class="ttr-leaf" d="' + LEAVES[0] + '" fill="' + C.leaf + '"/>';
		svg += '</svg>';
		box.innerHTML = svg;
		var dropEls = Array.prototype.slice.call(box.querySelectorAll('.ttr-drop'));
		var stemEl = box.querySelector('.ttr-stem');
		var tipEl = box.querySelector('.ttr-tip');
		var leafEls = Array.prototype.slice.call(box.querySelectorAll('.ttr-leaf'));
		leafEls.unshift(leafEls.pop());   // 並びを葉1〜4枚目の順に（葉1枚目は最後に描いてある）
		var upEl = box.querySelector('.ttr-up'), upStemEl = box.querySelector('.ttr-upstem');

		var rand = api.rand, clamp = api.clamp;
		function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }

		/* ===================== 芽の育ち具合（g：1＝葉1枚 … 4＝葉4枚。back：葉1枚に戻るときの消え具合 0〜1） ===================== */
		function growthAt(t) {
			var u = t % CYCLE;
			if (u < STAGE * 3) {
				var k = Math.floor(u / STAGE), r = u - k * STAGE;   // k 段目（葉 k+1 枚で雨）
				return { g: 1 + k + ease(clamp((r - DRY - WAIT) / GROW)), back: 0 };
			}
			if (u < STAGE * 3 + HOLD) return { g: 4, back: 0 };
			return { g: 4, back: ease(clamp((u - STAGE * 3 - HOLD) / FADE_BACK)) };
		}
		function drawSprout(st) {
			var g = st.g;
			if (st.back > 0) {
				// 葉1枚に戻るとき：茎は葉1枚の長さ＋その上の茎（まとまりの中）を、葉2〜4枚と一緒にふわっと消す
				var L0 = TIP_LEN[0], L3 = TIP_LEN[3];
				stemEl.setAttribute('stroke-dasharray', L0.toFixed(2) + ' ' + (STEM_LEN + 20).toFixed(2));
				var p0 = atLen(L0);
				tipEl.setAttribute('cx', p0[0].toFixed(2));
				tipEl.setAttribute('cy', p0[1].toFixed(2));
				upStemEl.setAttribute('stroke-dasharray', '0 ' + L0.toFixed(2) + ' ' + (L3 - L0).toFixed(2) + ' ' + (STEM_LEN + 20).toFixed(2));
				upStemEl.removeAttribute('display');
				leafEls.forEach(function (e, j) { if (j > 0) { e.removeAttribute('transform'); e.removeAttribute('opacity'); } });
				upEl.setAttribute('opacity', (1 - st.back).toFixed(3));
				return;
			}
			upStemEl.setAttribute('display', 'none');
			upEl.removeAttribute('opacity');
			// 茎の長さ：葉 k 枚の長さから k+1 枚の長さへ（伸びきったら葉4枚の長さ）
			var k = Math.min(3, Math.floor(g)), f = Math.min(1, g - k), len = TIP_LEN[k - 1] + (TIP_LEN[k] - TIP_LEN[k - 1]) * f;
			stemEl.setAttribute('stroke-dasharray', len.toFixed(2) + ' ' + (STEM_LEN + 20).toFixed(2));
			var tp = atLen(len);
			tipEl.setAttribute('cx', tp[0].toFixed(2));
			tipEl.setAttribute('cy', tp[1].toFixed(2));
			leafEls.forEach(function (e, j) {
				if (j === 0) return;                         // 葉1枚目はいつも出ている
				var s = clamp((len - LEAF_FROM[j]) / (TIP_LEN[j] - LEAF_FROM[j]));   // 葉 j+1 枚目は、茎の先が付け根に近づいてから大きくなる
				if (s >= 1) { e.removeAttribute('transform'); e.removeAttribute('opacity'); return; }
				s = ease(s);
				var b = LEAF_BASE[j];
				e.setAttribute('transform', 'translate(' + b[0] + ' ' + b[1] + ') scale(' + Math.max(0.001, s).toFixed(3) + ') translate(' + (-b[0]) + ' ' + (-b[1]) + ')');
				e.setAttribute('opacity', s < 0.02 ? 0 : 1);
			});
		}

		/* ===================== 雨粒の予定 ===================== */
		// 雨粒1つ：{ t0: 現れる時刻, x, y0: 現れる y, y1: 消える y, v: 速さ, first: PDF の雨粒か, slot: 使う部品 }
		var list, slotEnd, madeCycles, lastT = -1;
		function endTime(d) {
			if (!d.first) return d.t0 + (d.y1 - d.y0) / d.v;
			var need = (d.y1 - d.y0) / d.v;
			return need < START / 2 ? Math.sqrt(2 * START * need) : need + START / 2;
		}
		function yAt(d, t) {
			if (!d.first) return d.y0 + d.v * (t - d.t0);
			var e = t <= 0 ? 0 : t < START ? t * t / (2 * START) : START / 2 + (t - START);
			return d.y0 + d.v * e;
		}
		function take(d) {   // 空いている部品を使う
			for (var s = 0; s < POOL; s++) if (slotEnd[s] <= d.t0) { d.slot = s; slotEnd[s] = endTime(d) + 0.05; list.push(d); return; }
		}
		function reset() {
			list = []; slotEnd = []; madeCycles = 0;
			for (var s = 0; s < POOL; s++) slotEnd[s] = -1;
			DROPS.forEach(function (p) {
				var d = { t0: 0, x: p[0], y0: p[1], y1: Math.max(p[1] + 30, rand(END[0], END[1])), v: SPEED * rand(1 - SPEED_VAR, 1 + SPEED_VAR), first: true };
				if (endTime(d) > DRY) d.y1 = yAt(d, DRY);   // DRY 秒までに消える
				take(d);
			});
		}
		// c 回目のくり返しの雨（葉1〜3枚の段ごとに RAIN 秒）を作る
		function makeCycle(c) {
			var base = c * CYCLE;
			for (var k = 0; k < 3; k++) {
				var a = base + k * STAGE, n = Math.round(RAIN * RATE);
				for (var j = 0; j < n; j++) {
					var t0 = a + (j + rand(0.1, 0.9)) * RAIN / n;
					// 現れる位置：候補の中から、そのときのほかの雨粒からいちばん離れた所（雨粒が固まって重ならないように）
					var best = null, bestD = -1;
					for (var q = 0; q < 8; q++) {
						var cx = rand(LEFT, RIGHT), cy = rand(TOP[0], TOP[1]), md = 1e9;
						list.forEach(function (o) {
							if (t0 < o.t0 || t0 > endTime(o)) return;
							var ddx = o.x - cx, ddy = (yAt(o, t0) - cy) * 0.6;
							md = Math.min(md, ddx * ddx + ddy * ddy);
						});
						if (md > bestD) { bestD = md; best = [cx, cy]; }
					}
					var v = SPEED * rand(1 - SPEED_VAR, 1 + SPEED_VAR), y1 = rand(END[0], END[1]);
					// 段の DRY 秒までに消えるよう、遅く現れる雨粒は少し低い所から現れる
					var y0 = Math.max(best[1], y1 - v * (a + DRY - t0));
					take({ t0: t0, x: best[0], y0: y0, y1: y1, v: v, first: false });
				}
			}
			// 終わった雨粒は捨てる
			list = list.filter(function (d) { return endTime(d) > base - 1; });
		}

		/* ===================== ある時刻の絵を描く ===================== */
		function draw(t) {
			if (t === 0 || t < lastT) reset();
			lastT = t;
			while (madeCycles * CYCLE <= t + 0.5) makeCycle(madeCycles++);
			var used = [];
			list.forEach(function (d) {
				if (t < d.t0) return;
				var y = yAt(d, t);
				if (y >= d.y1) return;
				var op = 1;
				if (!d.first) op = Math.min(op, clamp((y - d.y0) / FADE));                 // 現れるとき
				op = Math.min(op, clamp((d.y1 - y) / Math.min(FADE, d.y1 - d.y0)));       // 消えるとき（t=0 は PDF と同じく濃さ 1）
				var e = dropEls[d.slot];
				used[d.slot] = true;
				e.setAttribute('cx', d.x.toFixed(2));
				e.setAttribute('cy', y.toFixed(2));
				e.setAttribute('opacity', op >= 1 ? 1 : op.toFixed(3));
			});
			dropEls.forEach(function (e, s) { if (!used[s]) e.setAttribute('opacity', 0); });
			drawSprout(growthAt(t));
		}

		/* ===================== 動かす ===================== */
		api.loop(box, draw, { still: 0 });
	}
});