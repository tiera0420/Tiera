/**
 * 絵本のページの動き：「12｜会いにきてください」（14ページ目）の2匹のちょうちょ ＋ 扉のリンク
 * 2026-11-18 作成
 * 2026-11-18 夕方：文章の「この扉から」を、採用応募のページ（/tiera-homepage/entry/）へのリンクにした（2回目）
 * 2026-11-19 3〜4回目：ちょうちょの飛ぶ範囲を wide に。リンクは新しいタブで開く。下線・マウスを乗せたときの背景の色をなくした。
 *            「この扉」の文字の色が8人の服の色に変わる形にした
 * 2026-11-19 5回目：「この扉」の文字を、4ページ目「02｜扉をひらく」と同じ色の小さな扉の絵にした（A 扉＋ふち に決定。中の人はなし）
 *   - PDF の14ページ目を描き替える（files/tools/pdf-page14-door.py）：文章の1・2行目を少し上へ、「選んでみてください。」を下へ
 *     （2行目との間を約2倍に）、「この扉」を消して扉の絵（ピンクのふち・扉・ノブ）を描き、「から」を扉の右へ（大きさはそのまま）
 *   - カーソルを合わせると、扉が4ページ目と同じく手前に 115 度開いて戸口が見える。離すと閉じる
 *   - 押すと採用応募のページが新しいタブで開く（今までと同じ）。押せる範囲は扉＋「から」
 * 2026-11-19 6回目：
 *   - 扉をページのまん中に。ピンクの壁を左右に広げた形（C 壁を広げた に決定。A 今のふち／B ふちなし は不採用）
 *     「から」は壁の右から全角1字あけ、壁の上下のまん中にそろえる（PDF の描き替えは pdf-page14-door.py 2回目）
 *   - 扉の向こうの色を #e4ece2 に（前は真っ白）
 *   - 扉が自動で開け閉めする。速さ・動き方は4ページ目「02｜扉をひらく」（door.js）と同じ
 *     （閉じて 1.5秒 → 約 1.8秒で開く → 開いたまま 3秒 → 約 1.5秒で閉じる → くり返し。1周 約 7.7秒）
 *   - カーソルを合わせると、そのときの開き具合からすぐ開く（DOOR.open 秒）。離すと閉じ（DOOR.close 秒）、
 *     閉じきったら自動の動きを最初（閉じた扉）から始める
 * 2026-11-19 7回目：
 *   - 開いたとき扉が少し上にあがって見える・扉の下に扉の色が残る、を直す
 *     ・絵（svg）を preserveAspectRatio="none" にした。サイトではページの箱の縦横の比が PDF と少し違い、
 *       初期値（meet）だとページの下のほうで絵が PDF より約 2px 上にずれていた（戸口の下に PDF の扉が細く残った）
 *     ・開くときに扉の上の端が上がる・下の端が下がる動き（4ページ目の手前に引く形）をなくした。扉は戸口の高さのまま
 * 2026-11-24 8回目（上の人の確認から。PDF の描き替えは files/tools/pdf-2026-11-24-text.py）：
 *   - 文章の並びを右ページ（15ページ目）にそろえた：1行目を右の1行目、「選んでみてください。」を右の4行目と同じ高さに。
 *     2行目「採用選考に進むか会社をのぞいてみるか。」は消した
 *   - 扉の前に「この」を付けた（「この␣[扉]␣から」。字と壁の間は全角1字）。扉の絵は 0.8 倍にして、1行目と4行目のまん中に置く
 *   - 押せる範囲を「この」＋扉＋「から」に
 *   - ちょうちょの羽の色を、7ページ目「05｜道具箱」の黄色のボールと同じ #e7c17e に（PDF も同じ色に描き替え）
 *
 * ページ編集の HTML 部品：<div class="tiera-anim" data-anim="butterfly"></div>（箱はページ全体。今までのまま）
 *
 * 動き
 * - ちょうちょ：PDF と同じ絵（羽を開いたちょうちょ2匹）から始まり、羽をぱたぱたさせながら、元の位置のまわりをふわふわ飛ぶ
 *   （羽ばたきは羽を体のまん中へ向けて細くする。飛ぶ道筋は、ゆっくりした波をいくつか重ねたもの。2匹はばらばら）
 *   ときどき羽を開いたまま少しすべるように飛ぶ。動き出しは START 秒かけて大きくなる
 * - 扉：PDF と同じ閉じた扉から始まり、自動で開け閉めをくり返す。ページが見えなくなったら閉じた扉に戻す
 * - 動きを減らす設定の端末では、ちょうちょは PDF と同じ絵で止め、扉は閉じたまま（カーソルを合わせたときだけ、途中を見せずに開く）
 *
 * リンク
 * - 「この」・扉・「から」の上に、透明な押せる範囲（<a>）を重ねる。押すと、採用応募のページが新しいタブで開く（target="_blank"）
 * - マウスを乗せると扉が開く（カーソルは指の形）。キーボードで選んだときは枠が出て、扉も開く
 * - リンクの上で押し始めた操作は本に伝えない（押してもページがめくれない）
 * - 3D FlipBook は表示していないページの部品も透明にして残しているので、見えていない間は押しても何もしない
 * - スマホなどカーソルのない端末では、触るとそのままリンクが開く（扉は自動の開け閉めのまま）
 *
 * 設定の切り替え：HTML 部品に
 *   data-flap="slow|normal|fast"（羽ばたきの速さ）・data-range="small|normal|wide"（飛ぶ範囲）
 *   data-href="…"（リンク先。付けなければ /tiera-homepage/entry/）・data-link="off"（リンクをなくす）
 *   data-door="off"（扉を動かさない。リンクは残る）・data-auto="off"（自動の開け閉めをなくす。カーソルで開くのは残る）
 *
 * PDF の図形（14ページ目）：羽はどちらも楕円（横 8.64・縦 12）2枚、色 #e7c17e（2026-11-24 から。前は #e7c8a9）。木・ベンチとは重ならない
 *   左上のちょうちょ：羽の中心 (241.12, 509.6)・(256.48, 509.6)。右のちょうちょ：(608.8, 589.6)・(624.16, 589.6)
 *   扉の絵の位置・大きさは下の DOOR（pdf-2026-11-24-text.py と同じ数字）
 *
 * 色について：3D FlipBook は PDF の絵を元の色より少し暗く（約 98%）表示し、HTML の部品は元の色のまま表示する。
 * PDF の絵と重なる色は PDF の色 × 0.981 にして描く（扉の向こうの色は PDF と重ならないので、決めた色のまま）
 */
(function () {
	tieraAnim.register('butterfly', {
		area: { left: 0, top: 0, width: 100, height: 100 },

		build: function (box, api, el) {
			/* ===================== 設定 ===================== */
			var FLAPS = { slow: 2.0, normal: 3.0, fast: 4.5 };            // 羽ばたき（1秒に何回）
			var RANGES = { small: [14, 9], normal: [30, 18], wide: [48, 26] };   // 飛ぶ範囲（左右・上下の大きさ）
			var FLAP = FLAPS[el.getAttribute('data-flap')] || FLAPS.slow;     // 初期値：A ゆっくり（2026-11-18 決定）
			var RANGE = RANGES[el.getAttribute('data-range')] || RANGES.wide;   // 初期値：wide（2026-11-19 決定）
			var DEPTH = 0.78;          // 羽を閉じたときの細さ（1 で線になる）
			var BOB = 1.6;             // 羽ばたきに合わせた小さな上下
			var TILT = 9;              // 進む向きに合わせた傾き（度。いちばん大きいとき）
			var START = 1.2;           // 動き出しの秒数
			var GLIDE = { every: [3.5, 7], sec: [0.5, 0.9] };   // 羽を開いたまますべる：間隔・長さ
			var DIM = 0.981;

			// 扉（ページ全体を 793.76×1122.56 とした座標。pdf-2026-11-24-text.py と同じ数字。2026-11-24 に 0.8 倍・上へ）
			var DOOR = {
				x0: 380.36, y0: 894.85, x1: 413.40, y1: 949.89, // 扉（左が蝶番）。ページのまん中（x 396.88）
				knob: { x: 407.08, y: 922.37, r: 2.4 },         // ノブ
				openDeg: 115,      // 開く角度（4ページ目と同じ）
				// カーソルを合わせたとき
				open: 0.7,         // 開くのにかかる秒数（閉じた扉から開ききるまで）
				close: 0.55,       // 閉じるのにかかる秒数（開ききった扉から閉じるまで）
				// 自動の開け閉め（4ページ目 door.js と同じ。開く・閉じるは 78.5 度のときの秒数で、115 度では k 倍）
				waitClosed: 1.5, autoOpen: 1.6, waitOpen: 3.0, autoClose: 1.3,
				// 色（PDF の色。4ページ目と同じ）
				door: '#f8f0d8', knobColor: '#e7c17e', inside: '#e4ece2', shade: '#7a6040', edge: '#e7dbbc'
			};
			var USE_DOOR = el.getAttribute('data-door') !== 'off';
			var USE_AUTO = el.getAttribute('data-auto') !== 'off';

			// リンク（「この」＋扉＋「から」）
			var LINK = {
				href: el.getAttribute('data-href') || '/tiera-homepage/entry/',
				label: '採用応募のページへ（新しいタブで開きます）',
				// 押せる範囲：「この」（x 278.4〜）から「から」（〜x 515.4）、壁（y 885.3〜949.9）より少し広め。
				// 前後の行（1行目の字の下 約 868・「選んでみてください。」の字の上 約 969）にはかからない
				hit: { x: 270.35, y: 876.0, w: 253.06, h: 84.0 },
				color: '#c6a875'                            // キーボードで選んだときの枠の色（8ページ目の弧と同じ。× 0.981 して描く）
			};
			var USE_LINK = el.getAttribute('data-link') !== 'off';

			function rgb(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
			function hexOf(c) { return '#' + c.map(function (v) { var s = Math.round(v).toString(16); return s.length < 2 ? '0' + s : s; }).join(''); }
			function dim(hex) { return hexOf(rgb(hex).map(function (v) { return v * DIM; })); }

			/* ===================== 形（PDF の図形） ===================== */
			var WING = '#e7c17e', BG = '#faf6eb';   // 羽の色：7ページ目の黄色のボールと同じ（2026-11-24）
			// 羽の path は、ちょうちょのまん中 (0, 0) を基準にした PDF の形（左の羽・右の羽）
			var WL = 'M-16.32 0 C-16.32 -6.72 -12.48 -12 -7.68 -12 C-2.88 -12 0.96 -6.72 0.96 0 C0.96 6.56 -2.88 12 -7.68 12 C-12.48 12 -16.32 6.56 -16.32 0 Z';
			var WR = 'M-0.96 0 C-0.96 -6.72 2.88 -12 7.68 -12 C12.48 -12 16.32 -6.72 16.32 0 C16.32 6.56 12.48 12 7.68 12 C2.88 12 -0.96 6.56 -0.96 0 Z';
			var BUGS = [{ x: 248.8, y: 509.6 }, { x: 616.48, y: 589.6 }];

			/* ===================== 絵を作る ===================== */
			// 扉：戸口（開いている間だけ）→ 扉 → 影 → 厚み → ノブ。閉じているときは PDF の扉と同じ形・同じ色
			// ちょうちょ：PDF のちょうちょを背景の色の丸（ふちはぼかす）で隠す → 動くちょうちょ
			var gC = api.uid('ttb-cover');
			// preserveAspectRatio="none"：ページの箱の縦横の比が PDF と少し違っても、PDF と同じように箱いっぱいに伸ばす
			// （初期値の meet だと、比が違うとき上下にすき間ができ、ページの下のほうで絵が PDF より上にずれる）
			var svg = '<svg viewBox="0 0 793.76 1122.56" preserveAspectRatio="none" aria-hidden="true"><defs>' +
				'<radialGradient id="' + gC + '"><stop offset="0.72" stop-color="' + dim(BG) + '"/><stop offset="1" stop-color="' + dim(BG) + '" stop-opacity="0"/></radialGradient></defs>';
			if (USE_DOOR) {
				svg += '<g class="ttb-door">' +
					'<rect class="ttb-in" x="' + DOOR.x0 + '" y="' + DOOR.y0 + '" width="' + (DOOR.x1 - DOOR.x0).toFixed(2) + '" height="' + (DOOR.y1 - DOOR.y0).toFixed(2) + '" fill="' + DOOR.inside + '" style="display:none"/>' +
					'<path class="ttb-dr" fill="' + dim(DOOR.door) + '" />' +
					'<path class="ttb-sh" fill="' + DOOR.shade + '" opacity="0"/>' +
					'<path class="ttb-ed" fill="' + dim(DOOR.edge) + '" style="display:none"/>' +
					'<ellipse class="ttb-kn" fill="' + dim(DOOR.knobColor) + '"/>' +
					'</g>';
			}
			BUGS.forEach(function (b) { svg += '<circle cx="' + b.x + '" cy="' + b.y + '" r="31" fill="url(#' + gC + ')"/>'; });
			BUGS.forEach(function () {
				svg += '<g class="ttb-bug"><g class="ttb-l"><path d="' + WL + '" fill="' + dim(WING) + '"/></g>' +
					'<g class="ttb-r"><path d="' + WR + '" fill="' + dim(WING) + '"/></g></g>';
			});
			box.innerHTML = svg + '</svg>';
			var els = box.querySelectorAll('.ttb-bug');
			BUGS.forEach(function (b, i) { b.g = els[i]; b.l = els[i].querySelector('.ttb-l'); b.r = els[i].querySelector('.ttb-r'); });

			var rand = api.rand, clamp = api.clamp;
			function smooth(u) { u = clamp(u); return u * u * (3 - 2 * u); }
			function ease3(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
			function easeOpen(x) { return 1 - Math.pow(1 - x, 2.4); }   // 4ページ目と同じ（開き始めを速く）

			/* ===================== 扉 ===================== */
			// f：開き具合 0〜1（角度 = openDeg × f）
			var door = null;
			if (USE_DOOR) {
				door = {
					inside: box.querySelector('.ttb-in'), path: box.querySelector('.ttb-dr'), shade: box.querySelector('.ttb-sh'),
					edge: box.querySelector('.ttb-ed'), knob: box.querySelector('.ttb-kn'),
					f: 0, hover: 0, tw: null, base: 0, lastT: -1, drawn: -1
				};
			}
			var X0 = DOOR.x0, Y0 = DOOR.y0, W = DOOR.x1 - DOOR.x0, H = DOOR.y1 - DOOR.y0;
			var F = H / 274.88;                                  // 4ページ目の扉に対する大きさ
			// 扉の上下の端は動かさない（4ページ目は手前に引くと上の端が少し上がるが、小さい扉では「上にあがる」ように見えるのでなくした）
			var EDGE_TOP = 0, EDGE_BOTTOM = 0, THICK = 7 * F, SHADE = 0.13;   // 厚み・暗さは4ページ目と同じ
			var THETA = DOOR.openDeg * Math.PI / 180;
			// 自動の時間割（4ページ目 door.js と同じ計算）
			var K = 0.75 + 0.25 * DOOR.openDeg / 78.5;
			var A_OPEN = DOOR.autoOpen * K, A_CLOSE = DOOR.autoClose * K;
			var A_TOTAL = DOOR.waitClosed + A_OPEN + DOOR.waitOpen + A_CLOSE;
			function autoF(t) {
				t = t % A_TOTAL;
				if (t < DOOR.waitClosed) return 0;
				t -= DOOR.waitClosed;
				if (t < A_OPEN) return ease3(easeOpen(clamp(t / A_OPEN)));
				t -= A_OPEN;
				if (t < DOOR.waitOpen) return 1;
				return 1 - ease3(clamp((t - DOOR.waitOpen) / A_CLOSE));
			}
			function drawDoor(f) {
				if (!door || f === door.drawn) return;
				door.drawn = f;
				var th = THETA * f, c = Math.cos(th), s = Math.sin(th);
				var xr = X0 + W * c, yt = Y0 + EDGE_TOP * s, yb = DOOR.y1 - EDGE_BOTTOM * s;
				var d = 'M' + X0 + ' ' + Y0 + 'L' + xr.toFixed(2) + ' ' + yt.toFixed(2) + 'L' + xr.toFixed(2) + ' ' + yb.toFixed(2) + 'L' + X0 + ' ' + DOOR.y1 + 'Z';
				door.path.setAttribute('d', d);
				door.shade.setAttribute('d', d);
				door.shade.setAttribute('opacity', (SHADE * s).toFixed(3));
				var tk = THICK * s, sx = c >= 0 ? tk : -tk;
				if (tk > 0.05) {
					door.edge.setAttribute('d', 'M' + xr.toFixed(2) + ' ' + yt.toFixed(2) + 'L' + (xr + sx).toFixed(2) + ' ' + (yt + tk * 0.25).toFixed(2) + 'L' + (xr + sx).toFixed(2) + ' ' + (yb - tk * 0.1).toFixed(2) + 'L' + xr.toFixed(2) + ' ' + yb.toFixed(2) + 'Z');
					door.edge.style.display = '';
				} else door.edge.style.display = 'none';
				var u = (DOOR.knob.x - X0) / W, v = (DOOR.knob.y - Y0) / H;
				var top = Y0 + EDGE_TOP * s * u, bot = DOOR.y1 - EDGE_BOTTOM * s * u;
				door.knob.setAttribute('cx', (X0 + W * c * u).toFixed(2));
				door.knob.setAttribute('cy', (top + (bot - top) * v).toFixed(2));
				door.knob.setAttribute('rx', (DOOR.knob.r * Math.max(Math.abs(c), 0.05)).toFixed(2));
				door.knob.setAttribute('ry', (DOOR.knob.r * (bot - top) / H).toFixed(2));
				door.inside.style.display = f > 0 ? '' : 'none';   // 閉じているときは戸口を出さない（ふちのにじみを PDF と同じに）
			}
			// ページの時刻 t ごとに呼ぶ（api.loop の draw から）。t=0・t が戻ったとき（ページを開き直した）は閉じた扉から
			function stepDoor(t) {
				if (!door) return;
				if (t === 0 || t < door.lastT) { door.f = 0; door.hover = 0; door.tw = null; door.base = 0; door.lastT = t; drawDoor(0); return; }
				var dt = door.lastT < 0 ? 0 : t - door.lastT;
				door.lastT = t;
				if (door.tw) {
					var tw = door.tw;
					tw.t += dt;
					var u = tw.d > 0 ? clamp(tw.t / tw.d) : 1;
					door.f = tw.from + (tw.to - tw.from) * ease3(u);
					if (u >= 1) {
						door.tw = null;
						if (tw.to === 0) door.base = t;   // 閉じきったら、自動の動きを閉じた扉から始め直す
					}
				} else if (door.hover) door.f = 1;
				else door.f = USE_AUTO ? autoF(t - door.base) : 0;
				drawDoor(door.f);
			}
			// カーソルが乗った（1）・離れた（0）
			function setDoor(v) {
				if (!door) return;
				v = v && api.isShown(box) ? 1 : 0;
				if (v === door.hover) return;
				door.hover = v;
				if (api.reduce) { door.f = v; drawDoor(v); return; }   // 動きを減らす設定：途中を見せずに切り替える
				door.tw = { from: door.f, to: v, t: 0, d: v ? (1 - door.f) * DOOR.open : door.f * DOOR.close };
			}
			drawDoor(0);

			/* ===================== リンク ===================== */
			if (USE_LINK) {
				var doc = api.doc;
				if (!doc.getElementById('ttb-link-css')) {
					var st = doc.createElement('style');
					st.id = 'ttb-link-css';
					st.textContent =
						'.ttb-link{position:absolute;display:block;pointer-events:auto;cursor:pointer;border-radius:8px;' +
						'background:transparent;-webkit-tap-highlight-color:transparent;outline:none;}' +
						'.ttb-link:focus-visible{box-shadow:0 0 0 2px ' + dim(LINK.color) + ';}';
					(doc.head || doc.documentElement).appendChild(st);
				}
				var HT = LINK.hit, PW = 793.76, PH = 1122.56;
				var a = doc.createElement('a');
				a.className = 'ttb-link';
				a.href = LINK.href;
				a.target = '_blank';
				a.rel = 'noopener';
				a.setAttribute('aria-label', LINK.label);
				a.style.left = (HT.x / PW * 100) + '%';
				a.style.top = (HT.y / PH * 100) + '%';
				a.style.width = (HT.w / PW * 100) + '%';
				a.style.height = (HT.h / PH * 100) + '%';
				box.appendChild(a);
				// リンクの上で押し始めた操作は本に伝えない（ページがめくれないように）。見えていない間は本にまかせる
				['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'mouseup', 'touchend', 'wheel'].forEach(function (type) {
					a.addEventListener(type, function (e) {
						if (api.isShown(box)) e.stopPropagation();
					}, { passive: true });
				});
				a.addEventListener('click', function (e) {
					if (!api.isShown(box)) { e.preventDefault(); return; }
					e.stopPropagation();
				});
				// カーソル（マウス・ペン）が乗ったら開く。指で触ったときは開かない（そのままリンクが開く）
				a.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') setDoor(1); });
				a.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch' && doc.activeElement !== a) setDoor(0); });
				a.addEventListener('focus', function () { setDoor(1); });
				a.addEventListener('blur', function () { setDoor(0); });
			}

			/* ===================== 道筋・羽ばたきの予定 ===================== */
			// 道筋：横・縦それぞれ、ゆっくりした sin を2つ重ねる（t=0 で 0。向きと速さはページを開くたびにランダム）
			function reset() {
				BUGS.forEach(function (b) {
					function wave() {
						var s = Math.random() < 0.5 ? -1 : 1;
						return [{ a: 0.65 * s, w: rand(0.45, 0.7) }, { a: 0.35 * (Math.random() < 0.5 ? -1 : 1), w: rand(0.9, 1.4) }];
					}
					b.wx = wave(); b.wy = wave();
					b.fk = rand(0.9, 1.1);   // 羽ばたきの速さの個体差
					// 羽を開いたまますべる時間帯 [始まり, 終わり]
					b.glides = []; var t = rand(GLIDE.every[0], GLIDE.every[1]) * 0.6;
					for (var n = 0; n < 60; n++) { var d = rand(GLIDE.sec[0], GLIDE.sec[1]); b.glides.push([t, t + d]); t += d + rand(GLIDE.every[0], GLIDE.every[1]); }
				});
			}
			function wv(list, t) { return list.reduce(function (s, k) { return s + k.a * Math.sin(k.w * t); }, 0); }
			function wd(list, t) { return list.reduce(function (s, k) { return s + k.a * k.w * Math.cos(k.w * t); }, 0); }
			// 羽ばたきの位相（すべる間は進まない。前後 0.15 秒でなめらかに止まる・動き出す）
			function phase(b, t) {
				var p = t, R = 0.15;
				b.glides.forEach(function (g) {
					if (t <= g[0] - R) return;
					var a = g[0] - R, e = g[1] + R, tt = Math.min(t, e);
					// [a, e] の間で速さを 1 → 0 → 1（台形）にした分だけ遅らせる
					function lost(x) {
						if (x <= a) return 0;
						if (x <= g[0]) { var u = (x - a) / R; return R * u * u / 2; }
						if (x <= g[1]) return R / 2 + (x - g[0]);
						var v = (x - g[1]) / R; return R / 2 + (g[1] - g[0]) + R * (v - v * v / 2);
					}
					p -= lost(tt);
				});
				return p;
			}

			/* ===================== ある時刻の絵を描く ===================== */
			var lastT = -1;
			function draw(t) {
				if (t === 0 || t < lastT) reset();
				lastT = t;
				stepDoor(t);
				var ramp = smooth(t / START);
				BUGS.forEach(function (b) {
					// 飛ぶ位置（ゆっくり始まる）
					var tt = t * ramp;   // 動き出しは道筋の進みもゆっくり
					var dx = RANGE[0] * ramp * wv(b.wx, tt), dy = RANGE[1] * ramp * wv(b.wy, tt);
					var vx = RANGE[0] * wd(b.wx, tt);
					// 羽ばたき：s＝羽の横の大きさ（1＝開いている）。下げる動きで少し上へ
					var ph = 2 * Math.PI * FLAP * b.fk * phase(b, t);
					var close = 0.5 - 0.5 * Math.cos(ph);
					var s = 1 - DEPTH * ramp * close;
					dy -= BOB * ramp * Math.sin(ph);
					var tilt = TILT * ramp * Math.max(-1, Math.min(1, vx / 25));
					if (t === 0) { dx = dy = tilt = 0; s = 1; }
					b.g.setAttribute('transform', 'translate(' + (b.x + dx).toFixed(2) + ' ' + (b.y + dy).toFixed(2) + ') rotate(' + tilt.toFixed(2) + ')');
					var sc = s >= 0.999 ? '' : 'scale(' + s.toFixed(3) + ' 1)';
					b.l.setAttribute('transform', sc); b.r.setAttribute('transform', sc);
				});
			}

			/* ===================== 動かす ===================== */
			reset();
			api.loop(box, draw, { still: 0 });
		}
	});
})();