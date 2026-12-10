/**
 * 絵本のページの動き：「05｜道具箱」（7ページ目）のモニターの中のボール
 * 2026-11-18 作成
 * 2026-12-02 モニターを 1.15 倍に（上の人の確認「イラスト真ん中拡大する？」→ 見比べて A 1.15 倍に決定。いったん B 1.25 倍で作ったあと変更）。
 *            PDF の絵も同じ中心（ZOOM_X, ZOOM_Y）・同じ倍率で大きくしてある（files/tools/pdf-2026-12-02.py）。
 *            形・ボールの動きの座標は PDF の元の大きさのまま計算し、描くときに全体を ZOOM 倍する（<g transform>）。
 *            ボールの見た目の速さは今までと同じにする（計算の速さを ZOOM で割る）。
 *            倍率を変えるときは、PDF も同じ倍率で作り直す（片方だけ変えると絵がずれる）
 *
 * ページ編集の HTML 部品：<div class="tiera-anim" data-anim="toolbox"></div>（箱はページ全体）
 *
 * 動き
 * - 画面の中の3つのボール（緑・黄・ピンク）が、ピンボールのように画面のふちやボール同士でぶつかって
 *   跳ね返りながら、ゆっくり飛び交い続ける
 * - ページが表示されるたびに、PDF の絵と同じ位置から、ふわっと動き出す（向きは毎回ランダム）
 * - 動きを減らす設定の端末では、PDF と同じ位置で止めて表示する
 *
 * HTML 部品に付けて設定を変えることもできる（試作の見比べ用。付けなければ下の初期値）
 *   data-speed="30" … ボールの速さ（1秒に進む距離。ページの幅を 793.76 としたときの値）
 *
 * 色について：3D FlipBook は PDF の絵を元の色より少し暗く（約 98%）表示し、HTML の部品は元の色のまま表示する。
 * PDF の絵と重なる色は、本の中で見える色（PDF の色 × 0.981）にしてある
 */
tieraAnim.register('toolbox', {
	// 動かす範囲：ページ全体（座標はページ全体を 793.76×1122.56 としたもの）
	area: { left: 0, top: 0, width: 100, height: 100 },
	// 2026-12-02：絵の倍率と、大きくするときの中心（PDF の描き替えと同じ値）
	ZOOM: 1.15, ZOOM_X: 398.24, ZOOM_Y: 588.92,

	build: function (box, api, el) {
		/* ===================== 設定 ===================== */
		var SPEED = 60;        // ボールの速さ（1秒に進む距離。見た目の速さ）。画面の横幅は約 327。試作で A 25／B 40／C 60 を比べて C に決定（2026-11-18）
		var START = 1.0;       // 動き出してから、この秒数をかけて速さを上げる（ふわっと動き出す）
		var MIN_ANGLE = 20;    // 動き出す向きが、真横・真上下からこの角度（度）以上ずれるようにする

		var sp = el && parseFloat(el.getAttribute('data-speed'));
		if (sp > 0 && sp < 400) SPEED = sp;
		var Z = this.ZOOM, ZX = this.ZOOM_X, ZY = this.ZOOM_Y;
		SPEED = SPEED / Z;     // 2026-12-02：描くときに Z 倍になるので、計算では Z で割っておく（見た目の速さは今までと同じ）

		/* ===================== 色（本の中で見える色） ===================== */
		var C = {
			frame: '#9dc1c6',    // モニターのふち（PDF #a0c5ca）
			screen: '#f5f2e9',   // 画面（PDF #faf7ee）
			stand: '#41564e'     // 支え（PDF #425850）
		};

		/* ===================== 形（PDF の図形。大きくする前の座標） ===================== */
		var FRAME = 'M208.64 463.2C208.64 440.16 227.36 421.44 250.4 421.44L545.92 421.44C569.12 421.44 587.84 440.16 587.84 463.2L587.84 630.56C587.84 653.76 569.12 672.48 545.92 672.48L250.4 672.48C227.36 672.48 208.64 653.76 208.64 630.56Z';
		var SCREEN = 'M234.56 482.72C234.56 465.44 248.48 451.36 265.92 451.36L530.56 451.36C547.84 451.36 561.92 465.44 561.92 482.72L561.92 608C561.92 625.28 547.84 639.2 530.56 639.2L265.92 639.2C248.48 639.2 234.56 625.28 234.56 608Z';
		var STAND = 'M365.12 671.2L434.24 671.2L434.24 674L365.12 674Z';   // 支えの上の端（PDF ではふちの上に重ねて描いてある。ふちの線がはみ出す所だけ）
		var R = 24;            // ボールの半径
		// ボール：PDF の位置（中心）と色（本の中で見える色）
		var BALLS = [
			{ x: 313.12, y: 516.48, color: '#91b59a' },   // 緑（PDF #94b89d）
			{ x: 397.80, y: 592.48, color: '#e3bd7c' },   // 黄（PDF #e7c17e）
			{ x: 493.80, y: 541.60, color: '#dca694' }    // ピンク（PDF #e0a997）
		];
		// ボールの中心が動ける範囲（画面の内側からボールの半径＋少しの余白。
		// 画面の角の丸み（半径 約 17）はボールより小さいので、四角で跳ね返せば角にめり込まない）
		var GAP = 1.5;
		var MINX = 234.56 + R + GAP, MAXX = 561.92 - R - GAP;
		var MINY = 451.36 + R + GAP, MAXY = 639.2 - R - GAP;

		/* ===================== 絵を作る ===================== */
		// ふち・画面は PDF と同じ形で描き直し、PDF のボールを隠す（ページ6と同じやり方）。
		// ふちの線がはみ出す支えの上の端も、PDF と同じく上から描き直す
		var zoom = 'matrix(' + Z + ' 0 0 ' + Z + ' ' + (ZX * (1 - Z)).toFixed(3) + ' ' + (ZY * (1 - Z)).toFixed(3) + ')';
		function shape(d, color) { return '<path d="' + d + '" fill="' + color + '" stroke="' + color + '" stroke-width="0.96"/>'; }
		var svg = '<svg viewBox="0 0 793.76 1122.56" aria-hidden="true"><g transform="' + zoom + '">' + shape(FRAME, C.frame) + shape(SCREEN, C.screen) +
			'<path d="' + STAND + '" fill="' + C.stand + '"/>';
		BALLS.forEach(function (b) { svg += '<circle cx="' + b.x + '" cy="' + b.y + '" r="' + R + '" fill="' + b.color + '"/>'; });
		svg += '</g></svg>';
		box.innerHTML = svg;
		var dots = Array.prototype.slice.call(box.querySelectorAll('circle'));

		/* ===================== 動きの計算 ===================== */
		var balls = [], simT = 0, STEP = 1 / 240;
		function reset() {
			simT = 0;
			balls = BALLS.map(function (b) {
				var a;
				do { a = Math.random() * Math.PI * 2; }
				while (Math.abs(Math.sin(2 * a)) < Math.sin(MIN_ANGLE * 2 * Math.PI / 180));   // 真横・真上下に近い向きは選び直す
				return { x: b.x, y: b.y, vx: Math.cos(a) * SPEED, vy: Math.sin(a) * SPEED };
			});
		}
		function ease(x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); }
		function step(dt) {
			var f = ease(simT / START);   // 動き出しはゆっくり
			balls.forEach(function (b) {
				b.x += b.vx * f * dt; b.y += b.vy * f * dt;
				if (b.x < MINX) { b.x = 2 * MINX - b.x; b.vx = Math.abs(b.vx); }
				if (b.x > MAXX) { b.x = 2 * MAXX - b.x; b.vx = -Math.abs(b.vx); }
				if (b.y < MINY) { b.y = 2 * MINY - b.y; b.vy = Math.abs(b.vy); }
				if (b.y > MAXY) { b.y = 2 * MAXY - b.y; b.vy = -Math.abs(b.vy); }
			});
			// ボール同士：同じ重さの球の跳ね返り（ぶつかった向きの速さを入れ替える）
			for (var i = 0; i < balls.length; i++) for (var j = i + 1; j < balls.length; j++) {
				var p = balls[i], q = balls[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.sqrt(dx * dx + dy * dy);
				if (d >= 2 * R || d === 0) continue;
				var nx = dx / d, ny = dy / d;
				var over = (2 * R - d) / 2;   // 重なった分を押し戻す
				p.x -= nx * over; p.y -= ny * over; q.x += nx * over; q.y += ny * over;
				var rel = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny;
				if (rel <= 0) continue;       // 離れていくところなら何もしない
				p.vx -= rel * nx; p.vy -= rel * ny; q.vx += rel * nx; q.vy += rel * ny;
			}
			simT += dt;
		}
		function draw(t) {
			if (t === 0 || t < simT) reset();
			var n = 0;
			while (simT + STEP <= t && n++ < 2400) step(STEP);   // 長く止まっていたときも 10 秒分まで
			if (simT + STEP <= t) simT = t;
			balls.forEach(function (b, k) {
				dots[k].setAttribute('cx', b.x.toFixed(2));
				dots[k].setAttribute('cy', b.y.toFixed(2));
			});
		}

		/* ===================== 動かす ===================== */
		reset();
		api.loop(box, draw, { onStart: reset });
	}
});