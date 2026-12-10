/**
 * 絵本のページの動き：「02｜扉をひらく」（4ページ目）の扉
 * 2026-11-17 作成
 *            （同日 2回目：手前に引いて開く扉に変更（TYPE の初期値を 'pull' に）。押す形に戻すときは TYPE を 'push' にする）
 *            （同日 3回目：開く角度を OPEN_DEG で決めるようにした。90 度より大きく開くと、扉が蝶番の左側へ回る）
 * 2026-11-18 開く角度を 115 度に決定（OPEN_DEG の初期値）
 * 2026-11-19 4回目：扉の向こうを真っ白（#ffffff）に決定。扉の向こうに人を1人立たせ、扉が開いたら
 *            5ページ目「03｜８人の仲間」と同じように片手を上げて下ろす（迎え入れる「おかえり」）。
 *            人は5ページ目の上の段・左から2人目（緑の服）と同じ形を 1.2 倍にしたもの（大きさ A 1.0／B 1.2／C 1.4 から B に決定）。
 *            位置は A まん中（体の下 y 722）／B 少し下（y 752）／C 下＋手前（体を戸口の下まで伸ばす）から B に決定
 *            （HTML 部品に data-person="1.2"・data-pos="mid"／"low"／"front" を付けても変えられる）
 * 2026-11-24 5回目（上の人の確認「02 扉をひらくで扉からも隠しリクルートつなげる？」→ 隠しリンクで付けることに決定）：
 *            扉の上に透明な押せる範囲（<a>）を重ね、押すと採用応募のページ（Recruit）が新しいタブで開く。
 *            見た目は今までと同じ（下線・枠・色の変化なし。マウスを乗せるとカーソルが指の形になるだけ）。
 *            扉の自動の開け閉めはそのまま。リンクの上で押し始めた操作は本に伝えない（押してもページがめくれない）。
 *            HTML 部品に data-href="…" でリンク先を、data-link="off" でリンクをなくせる
 * 2026-11-25 6回目：扉の向こうの色を、14ページ目「12｜会いにきてください」の扉と同じうすい緑（#e4ece2）に（前は真っ白）。
 *            戸口から壁ににじむ光も同じ色に（前は白）。戸口は PDF の絵と重ならないので、14ページ目と同じく決めた色のまま描く
 * 2026-12-02 7回目（上の人の確認「イラストからリクルートに飛ぶ時にラグがある・昼背景に強制変更になる」）：
 *            新しいタブで開くのはそのまま（ユーザーの指示）。
 *            - 新しいタブには、ホームの照明で選んだ昼・夜が引き継がれず（タブごとの記録のため）、時刻の昼夜に戻っていた。
 *              押すときに、選んだ昼・夜をリンクの URL に付ける（?tiera_dt=day／night）。functions.php が受け取って、
 *              そのタブでも同じ昼・夜にする（URL からはすぐ消す）
 *            - 扉のページが表示されたら、Recruit のページを先に読み込んでおく（<link rel="prefetch">）。押してから出るまでを短くする
 *
 * ページ編集の HTML 部品：<div class="tiera-anim" data-anim="door"></div>（箱はページ全体）
 *
 * 動き
 * - 閉じた扉（PDF と同じ）→ 扉が左の蝶番を軸に、手前へゆっくり開く（115 度）
 *   → 扉の向こうの人が片手を上げて少しはずみ、しばらくして下ろす → ゆっくり閉じる → くり返す
 * - 扉の向こう（うすい緑）と人は、扉が開き始めるまで出さない（閉じた扉のふちのにじみが PDF と変わらないように）。
 *   扉は人より手前に描くので、開く・閉じる途中は扉が人の前を通る
 * - 最初の場面（閉じた扉）は PDF の絵と同じなので、PDF の描き替えは不要
 * - 動きを減らす設定の端末では、閉じた扉で止めて表示する
 *
 * 色について：3D FlipBook は PDF の絵を元の色より少し暗く（約 98%）表示し、HTML の部品は元の色のまま表示する。
 * PDF の絵と重なる色（扉・ノブ・壁）と人の色は、本の中で見える色（PDF の色 × 0.981）にしてある
 */
tieraAnim.register('door', {
	// 動かす範囲（ページ全体に対する %）。ページ全体を 793.76×1122.56 として、x 140〜655・y 370〜805
	area: { left: 17.638, top: 32.961, width: 64.881, height: 38.751 },

	build: function (box, api, el) {
		/* ===================== 設定 ===================== */
		var WAIT_CLOSED = 1.5;   // 閉じた扉を見せる秒数
		var OPEN = 1.6;          // 開くのにかかる秒数（78.5 度のとき。大きく開くほど少し長くなる）
		var WAIT_OPEN = 3.0;     // 開いたまま見せる秒数（この間に人が手を上げて下ろす。前は 2.2）
		var CLOSE = 1.3;         // 閉じるのにかかる秒数（78.5 度のとき。大きく開くほど少し長くなる）
		var TYPE = 'pull';
		if (el && el.getAttribute('data-door')) TYPE = el.getAttribute('data-door') === 'pull' ? 'pull' : 'push';
		var PULL = TYPE === 'pull';
		var OPEN_DEG = PULL ? 115 : 78.5;
		if (el && el.getAttribute('data-open')) OPEN_DEG = parseFloat(el.getAttribute('data-open')) || OPEN_DEG;
		OPEN_DEG = Math.max(10, Math.min(PULL ? 150 : 85, OPEN_DEG));
		var EDGE_TOP = PULL ? -10 : 12, EDGE_BOTTOM = PULL ? -3 : 7;
		var THICK = 7;           // 手前に引くとき、扉の端に見える厚み（真横を向いたとき・ページ単位）
		var SHADE = 0.13;        // 扉が真横を向いたときの暗さ
		var GLOW = 0.45;         // 戸口からにじむ光の強さ

		// 扉の向こうの人
		var PERSON_SCALE = 1.2;  // 5ページ目の人の何倍か
		if (el && el.getAttribute('data-person')) PERSON_SCALE = parseFloat(el.getAttribute('data-person')) || PERSON_SCALE;
		var PERSON_X = 396.72;   // 人のまん中の x（戸口のまん中）
		// 人の位置（HTML 部品の data-pos で切り替え）
		//   mid：戸口のまん中あたりに浮かぶ（体の下 y 722）
		//   low：少し下（体の下 y 752。今の設定）
		//   front：さらに下にして、体を戸口の下の端まで伸ばす（戸口のすぐ向こうに立っている＝手前にいる感じ）
		var POS = 'low';   // 2026-11-19 B 少し下 に決定
		if (el && el.getAttribute('data-pos')) POS = el.getAttribute('data-pos');
		var PERSON_BOTTOM = POS === 'low' ? 752 : POS === 'front' ? 770 : 722;   // 体のいちばん下の y（front は伸ばす前の位置）
		var EXTEND = POS === 'front';   // 体を戸口の下の端まで伸ばすか
		var HAND = 'R';          // 上げる手（向かって 'R'＝右・'L'＝左）
		var ARM_START = -0.15;   // 扉が開ききる何秒前（－）／後（＋）に手を上げ始めるか
		var UP = 0.45, HOLD = 1.5, DOWN = 0.5;   // 手を上げる・上げたまま・下ろす秒数（5ページ目と同じ動き）
		var ARM_ANGLE = 158, ARM_LEN = 38, ARM_W = 9, HAND_R = 5.5;   // 5ページ目と同じ腕

		// 隠しリンク（2026-11-24）：扉の上に透明な押せる範囲を重ねる
		var LINK = {
			href: (el && el.getAttribute('data-href')) || '/tiera-homepage/entry/',
			label: '採用応募のページへ（新しいタブで開きます）',
			use: !(el && el.getAttribute('data-link') === 'off'),
			daytime: true,    // 2026-12-02：選んだ昼・夜を新しいタブに引き継ぐ（?tiera_dt=…。受け取るのは functions.php）
			prefetch: true    // 2026-12-02：リンク先を先に読み込んでおく
		};

		/* ===================== 色 ===================== */
		var C = {
			wall: '#e0b7a3',     // ピンクの四角（PDF #e4bba6 の本の中での色）
			door: '#f3ebd4',     // 扉（PDF #f8f0d8）
			knob: '#e3bd7c',     // ノブ（PDF #e7c17e）
			shade: '#7a6040',    // 扉が暗くなるときの色
			edge: '#e2d6b8',     // 手前に引くときに見える、扉の端（厚み）
			inside: '#e4ece2',   // 扉の向こう（2026-11-25 14ページ目の扉と同じうすい緑に。前は真っ白 #ffffff）
			light: '#e4ece2',    // 壁ににじむ光（2026-11-25 扉の向こうと同じ色に。前は白 #ffffff）
			skin: '#e7c4a7'      // 手（5ページ目と同じ）
		};

		/* ===================== 形（PDF の図形。ページ全体を 793.76×1122.56 とした座標） ===================== */
		var X0 = 314.56, X1 = 478.88, Y0 = 514.40, Y1 = 789.28;   // 扉（左が蝶番）
		var W = X1 - X0, H = Y1 - Y0;
		var KX = 447.36, KY = 651.84, KR = 11.36;                 // ノブ
		var WALL = 'M152.16 451.84C152.16 414.4 182.4 384 219.84 384H573.92C611.36 384 641.76 414.4 641.76 451.84V722.72C641.76 760.16 611.36 790.56 573.92 790.56H219.84C182.4 790.56 152.16 760.16 152.16 722.72Z';
		var VB = { x: 140, y: 370, w: 515, h: 435 };             // 箱（area）の範囲

		// 人（5ページ目の上の段・左から2人目。5ページ目の座標のまま。体の左右 290.72〜340・下 589.44）
		var P = {
			cx: 315.36, bottom: 589.44,
			body: '#90b5a5',
			d: 'M306.72 589.44L324 589.44 328 589.44 330.72 589.44 333.44 588 336 585.44 337.44 582.72 338.72 580 340 577.44 340 574.72 340 546.72 340 544 338.72 540 337.44 537.44 336 536 333.44 533.44 330.72 532 328 532 324 530.72 306.72 530.72 302.72 532 300 532 297.44 533.44 294.72 536 293.44 537.44 292 540 290.72 544 290.72 546.72 290.72 574.72 290.72 577.44 292 580 293.44 582.72 294.72 585.44 297.44 588 300 589.44 302.72 589.44 306.72 589.44Z',
			head: [
				['f','#e7c4a7','M337.44 516L336 510.72 334.72 506.72 333.44 504 330.72 500 328 497.44 324 496 320 494.72 316 493.44 310.72 494.72 306.72 496 302.72 497.44 300 500 297.44 504 296 506.72 294.72 510.72 293.44 516 294.72 520 296 524 297.44 528 300 530.72 302.72 533.44 306.72 536 310.72 537.44 316 537.44 320 537.44 324 536 328 533.44 330.72 530.72 333.44 528 334.72 524 336 520 337.44 516Z'],
				['f','#4c5751','M316 502.72L337.44 502.72 336 500 334.72 496 333.44 493.44 330.72 489.44 328 488 324 485.44 320 485.44 316 484 310.72 485.44 306.72 485.44 302.72 488 300 489.44 297.44 493.44 296 496 294.72 500 293.44 502.72 316 502.72Z'],
				['f','#334a47','M309.44 516L309.44 514.72 308 514.72 308 513.44 306.72 513.44 306.72 514.72 305.44 514.72 305.44 516 306.72 516 306.72 517.44 308 517.44 309.44 517.44 309.44 516Z'],
				['f','#334a47','M325.44 516L325.44 514.72 324 514.72 324 513.44 322.72 513.44 322.72 514.72 321.44 514.72 321.44 516 321.44 517.44 322.72 517.44 324 517.44 324 516 325.44 516Z'],
				['s','#b37f6e','M309.44 522.72L309.44 524 310.72 524 310.72 525.44 312 525.44 313.44 526.72 314.72 526.72 316 526.72 317.44 526.72 318.72 525.44 320 525.44 321.44 524 321.44 522.72',1.44]
			]
		};
		var right = HAND === 'R';
		var SX = right ? 340 - 7 : 290.72 + 7, SY = 530.72 + 10, DIR = right ? -1 : 1;   // 肩（5ページ目と同じ決め方）

		var gid = api.uid('tdr');
		var S = PERSON_SCALE;
		var person =
			'<g class="tdr-person" clip-path="url(#' + gid + '-door)">' +
			'<g transform="translate(' + (PERSON_X - P.cx * S).toFixed(2) + ' ' + (PERSON_BOTTOM - P.bottom * S).toFixed(2) + ') scale(' + S + ')">' +
				// 腕（体の後ろ）→ 体 → 頭
				'<g transform="translate(' + SX + ' ' + SY + ')"><g class="tdr-arm">' +
					'<path d="M0 0V' + ARM_LEN + '" stroke="' + P.body + '" stroke-width="' + ARM_W + '" stroke-linecap="round"/>' +
					'<circle cx="0" cy="' + (ARM_LEN + 1.5) + '" r="' + HAND_R + '" fill="' + C.skin + '"/>' +
				'</g></g>' +
				'<path d="' + P.d + '" fill="' + P.body + '"/>' +
				// 体を下へ伸ばす（戸口の下の端で切れる）
				(EXTEND ? '<rect x="290.72" y="560" width="49.28" height="200" fill="' + P.body + '"/>' : '') +
				P.head.map(function (h) {
					return h[0] === 'f'
						? '<path d="' + h[2] + '" fill="' + h[1] + '"/>'
						: '<path d="' + h[2] + '" fill="none" stroke="' + h[1] + '" stroke-width="' + h[3] + '" stroke-linejoin="round"/>';
				}).join('') +
			'</g></g>';

		box.innerHTML =
			'<svg viewBox="140 370 515 435" aria-hidden="true">' +
				'<defs>' +
					'<clipPath id="' + gid + '-wall"><path d="' + WALL + '"/></clipPath>' +
					'<clipPath id="' + gid + '-door"><rect x="' + X0 + '" y="' + Y0 + '" width="' + W + '" height="' + H + '"/></clipPath>' +
					'<radialGradient id="' + gid + '-glow" cx="' + ((X0 + X1) / 2) + '" cy="' + (Y0 + H * 0.55) + '" r="170" gradientUnits="userSpaceOnUse">' +
						'<stop offset="0" stop-color="' + C.light + '" stop-opacity="1"/>' +
						'<stop offset="0.45" stop-color="' + C.light + '" stop-opacity=".45"/>' +
						'<stop offset="1" stop-color="' + C.light + '" stop-opacity="0"/>' +
					'</radialGradient>' +
				'</defs>' +
				// 戸口からにじむ光（壁の中だけ）
				'<rect class="tdr-glow" clip-path="url(#' + gid + '-wall)" x="140" y="370" width="515" height="435" fill="url(#' + gid + '-glow)" opacity="0"/>' +
				// 扉の向こう（うすい緑。PDF の扉を隠す）と人。閉じている間は出さない
				'<g class="tdr-in">' +
					'<rect x="' + X0 + '" y="' + Y0 + '" width="' + W + '" height="' + H + '" fill="' + C.inside + '"/>' +
					person +
				'</g>' +
				// 扉
				'<path class="tdr-door" fill="' + C.door + '" stroke="' + C.door + '" stroke-width="0.96" stroke-linejoin="round"/>' +
				'<path class="tdr-shade" fill="' + C.shade + '" opacity="0"/>' +
				'<path class="tdr-edge" fill="' + C.edge + '" stroke="' + C.edge + '" stroke-width="0.6" stroke-linejoin="round"/>' +
				'<ellipse class="tdr-knob" fill="' + C.knob + '"/>' +
			'</svg>';
		var glow = box.querySelector('.tdr-glow');
		var inside = box.querySelector('.tdr-in');
		var arm = box.querySelector('.tdr-arm');
		var door = box.querySelector('.tdr-door');
		var shade = box.querySelector('.tdr-shade');
		var edge = box.querySelector('.tdr-edge');
		var knob = box.querySelector('.tdr-knob');

		/* ===================== 隠しリンク ===================== */
		// 扉（閉じた扉の四角）の上に透明な <a> を重ねる。見た目は変えない
		if (LINK.use) {
			var doc = api.doc || document;
			if (!doc.getElementById('tdr-link-css')) {
				var st = doc.createElement('style');
				st.id = 'tdr-link-css';
				st.textContent =
					'.tdr-link{position:absolute;display:block;pointer-events:auto;cursor:pointer;background:transparent;' +
					'-webkit-tap-highlight-color:transparent;outline:none;}' +
					'.tdr-link:focus-visible{box-shadow:0 0 0 2px #c2a573;}';
				(doc.head || doc.documentElement).appendChild(st);
			}
			// ページ本体（本の iframe の外）。昼・夜の記録と、先読みの <link> はページ本体に
			var topWin = window;
			try { if (window.top && window.top.document) topWin = window.top; } catch (e) {}
			// 選んだ昼・夜（ホームの照明で選んだもの。選んでいなければ付けない＝新しいタブでも時刻で決まる）を URL に付ける
			var withDaytime = function (href) {
				if (!LINK.daytime) return href;
				var v = null;
				try { v = topWin.sessionStorage.getItem('tiera-daytime'); } catch (e) {}
				if (v !== 'day' && v !== 'night') return href;
				return href + (href.indexOf('?') === -1 ? '?' : '&') + 'tiera_dt=' + v;
			};
			var a = doc.createElement('a');
			a.className = 'tdr-link';
			a.href = withDaytime(LINK.href);
			a.target = '_blank';
			a.rel = 'noopener';
			a.setAttribute('aria-label', LINK.label);
			a.style.left = ((X0 - VB.x) / VB.w * 100) + '%';
			a.style.top = ((Y0 - VB.y) / VB.h * 100) + '%';
			a.style.width = (W / VB.w * 100) + '%';
			a.style.height = (H / VB.h * 100) + '%';
			box.appendChild(a);
			// 押す直前に、そのときの昼・夜で URL を作り直す（開いている間に照明を切り替えた場合も合わせる）
			var refresh = function () { a.href = withDaytime(LINK.href); };
			['pointerdown', 'mouseenter', 'focus', 'touchstart'].forEach(function (type) {
				a.addEventListener(type, refresh, { passive: true });
			});
			// リンクの上で押し始めた操作は本に伝えない（ページがめくれないように）。見えていない間は本にまかせる
			['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'mouseup', 'touchend', 'wheel'].forEach(function (type) {
				a.addEventListener(type, function (e) {
					if (api.isShown(box)) e.stopPropagation();
				}, { passive: true });
			});
			a.addEventListener('click', function (e) {
				if (!api.isShown(box)) { e.preventDefault(); return; }
				refresh();
				e.stopPropagation();
			});
			// 先読み：ページ本体に <link rel="prefetch"> を1つだけ置く（Recruit を開くときに速く出る）
			if (LINK.prefetch) {
				try {
					var td = topWin.document;
					if (!td.getElementById('tdr-prefetch')) {
						var lk = td.createElement('link');
						lk.id = 'tdr-prefetch';
						lk.rel = 'prefetch';
						lk.href = LINK.href;
						(td.head || td.documentElement).appendChild(lk);
					}
				} catch (e) {}
			}
		}

		var THETA = OPEN_DEG * Math.PI / 180;
		var k = 0.75 + 0.25 * OPEN_DEG / 78.5;
		OPEN *= k; CLOSE *= k;
		var TOTAL = WAIT_CLOSED + OPEN + WAIT_OPEN + CLOSE;
		var ARM_AT = WAIT_CLOSED + OPEN + ARM_START;   // 手を上げ始める時刻
		function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
		function easeOpen(x) { return 1 - Math.pow(1 - x, 2.4); }
		function easeOutBack(x) { var c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }   // 上げるとき、少しはずむ（5ページ目と同じ）
		var clamp = api.clamp;

		/* ===================== ある時刻の扉を描く ===================== */
		function draw(t) {
			var p;   // 開き具合 0〜1
			if (t < WAIT_CLOSED) p = 0;
			else if (t < WAIT_CLOSED + OPEN) p = ease(easeOpen(clamp((t - WAIT_CLOSED) / OPEN)));
			else if (t < WAIT_CLOSED + OPEN + WAIT_OPEN) p = 1;
			else p = 1 - ease(clamp((t - WAIT_CLOSED - OPEN - WAIT_OPEN) / CLOSE));

			var th = THETA * p, c = Math.cos(th), s = Math.sin(th);
			var xr = X0 + W * c;
			var yt = Y0 + EDGE_TOP * s, yb = Y1 - EDGE_BOTTOM * s;
			var d = 'M' + X0 + ' ' + Y0 + 'L' + xr.toFixed(2) + ' ' + yt.toFixed(2) + 'L' + xr.toFixed(2) + ' ' + yb.toFixed(2) + 'L' + X0 + ' ' + Y1 + 'Z';
			door.setAttribute('d', d);
			shade.setAttribute('d', d);
			var tk = PULL ? THICK * s : 0, sx = c >= 0 ? tk : -tk;
			edge.setAttribute('d', tk > 0.05 ? 'M' + xr.toFixed(2) + ' ' + yt.toFixed(2) + 'L' + (xr + sx).toFixed(2) + ' ' + (yt + tk * 0.25).toFixed(2) + 'L' + (xr + sx).toFixed(2) + ' ' + (yb - tk * 0.1).toFixed(2) + 'L' + xr.toFixed(2) + ' ' + yb.toFixed(2) + 'Z' : 'M0 0');
			edge.style.display = tk > 0.05 ? '' : 'none';
			shade.setAttribute('opacity', (SHADE * s).toFixed(3));

			var u = (KX - X0) / W, v = (KY - Y0) / H;
			var top = Y0 + EDGE_TOP * s * u, bot = Y1 - EDGE_BOTTOM * s * u;
			knob.setAttribute('cx', (X0 + W * c * u).toFixed(2));
			knob.setAttribute('cy', (top + (bot - top) * v).toFixed(2));
			knob.setAttribute('rx', (KR * Math.max(Math.abs(c), 0.05)).toFixed(2));
			knob.setAttribute('ry', (KR * (bot - top) / H).toFixed(2));

			glow.setAttribute('opacity', (GLOW * p).toFixed(3));
			inside.style.display = p > 0 ? '' : 'none';

			// 人の手：上げる → 上げたまま → 下ろす
			var e = t - ARM_AT, a = 0;
			if (e > 0) {
				if (e < UP) a = easeOutBack(clamp(e / UP));
				else if (e < UP + HOLD) a = 1;
				else if (e < UP + HOLD + DOWN) a = 1 - ease(clamp((e - UP - HOLD) / DOWN));
			}
			arm.setAttribute('transform', 'rotate(' + (DIR * ARM_ANGLE * a).toFixed(2) + ')');
			arm.style.display = a > 0.001 ? '' : 'none';   // 下ろしているときは出さない（体のふちから手がのぞかないように）
		}

		/* ===================== 動かす ===================== */
		api.loop(box, draw, { total: TOTAL, still: 0 });
	}
});