/**
 * 絵本のページの動き：「09｜変わっていく勇気」（11ページ目）の道しるべの矢印
 * 2026-11-18 作成（2回目：矢印の高さは変えず、示す向きが上下に変わる形に。柱を軸に矢印が回る形にした）
 *            （3回目：A 柱ごと回る に決定。回る合間にも1本ずつ向きが上下に変わる。白い留め具は、回って矢印が
 *              横向きに近づくほどうすくなり、正面に戻るとふわっと現れる）
 *            （4回目：柱ごと回るのは半回転（180度）ずつ、ときどき1回転に。止まるときは必ず3本とも正面を向いて柱の手前にあり、
 *              白い留め具が見える（留め具は矢印の表にも裏にもあるものとする）。中途半端な角度で止まると、
 *              矢印が柱の後ろに入ったまま止まって留め具が隠れ、違和感があったため）
 *            （5〜7回目：白い留め具の見せ方を何度か変えた。8回目：速さを選べるようにした（SLOW／data-slow））
 * 2026-11-19 9回目：一番上（緑）と一番下（むらさき）の矢印を、最初から柱の後ろ側（裏側）にした。
 *            白い留め具は矢印の表側だけにある（裏側にはない）。矢印は柱の手前（表側）か後ろ（裏側）に留めてあり、
 *            柱が半回転すると、手前の矢印は後ろへ、後ろの矢印は手前へ回る。
 *            PDF の11ページ目も、緑・むらさきを柱の後ろにした絵に描き替える（files/tools/pdf-page11-back-arrows.py）
 * 2026-11-24 10回目（上の人の確認「木の柱に線と凹みがある。回転とつじつまが合っていない。線が消えたり凹みが回転しない」）：
 *   - 凹み：PDF の柱のふちの1ピクセルほどのにじみが、PDF の矢印を隠す帯（背景の色）のある高さだけ消え、
 *     柱のふちが段になって「凹み」に見えていた（矢印が動いても段は元の高さのまま）。
 *     柱のまわりを背景の色の輪（EDGE_COVER）で一度消してから、柱をふちのにじみ（EDGE_SOFT）ごと描き直し、
 *     どの高さでも同じふちにした（地面の楕円にかかる下の端 GROUND_Y より下はそのまま）
 *   - 線：回っている間だけ木目がうっすら見えて、止まると消えていた。2つの形を選べるようにした（data-grain）
 *       off … A 線なし（木目を出さない。柱はいつも無地）
 *       on  … B 木目がいつもあり、柱と一緒に回る（60度おき6本。正面側だけ見え、止まると最初と同じ並びに戻る）。
 *              選ぶなら PDF の柱にも同じ線を描く
 * 2026-11-25 11回目（上の人の確認 11/24 追記「白い鋲が緑のものだけ真ん中にない」）：
 *   緑の矢印の留め具（nail）が、矢印の帯の上下のまん中より約 10 上にあった（ピンク・むらさきは約 2 上）。
 *   ピンク・むらさきと同じ所（横は x 385.92、縦は帯のまん中より約 1.8 上）に移した： [391.84, 448.32] → [385.92, 455.4]。
 *   緑は最初は柱の後ろ（留め具は見えない）なので、PDF は変えなくてよい
 *
 * ページ編集の HTML 部品：<div class="tiera-anim" data-anim="signpost"></div>（箱はページ全体）
 *
 * 動き
 * - 矢印は柱（縦の軸）に、手前（表側）か後ろ（裏側）に留めてある。最初（PDF）は ピンク＝手前、緑・むらさき＝後ろ
 * - 柱ごと回って、矢印の左右の向きを変える。半回転すると、手前の矢印は後ろへ、後ろの矢印は手前へ回る
 *   （横から見たように、回っている間は矢印の長さが縮んで見える。柱の後ろにある間は柱に隠れる）
 * - 回るのと一緒に、示す向きが斜め上・斜め下に変わる（矢印の高さ＝柱に留めた位置は変わらない）
 * - 回る合間にも、1本ずつランダムに、示す向きが上下に変わる（柱ごと回る 1回のあいだに 1〜2本）
 * - 白い留め具は矢印の表側だけにあり、柱の手前にある矢印にだけ見える（矢印と一緒に回って細くなり、後ろに回ると見えない）
 * - 矢印どうしが重ならない向きだけを選ぶ（動いている途中も重ならない）。ときどき PDF と同じ向きに戻る
 * - くり返しの区切りはなく、ずっと動き続ける。ページが表示されるたびに、PDF と同じ絵から始まる
 * - 動きを減らす設定の端末では、PDF と同じ絵で止めて表示する
 *
 * HTML 部品に付けて設定を変えることもできる（付けなければ下の初期値）
 *   data-grain="off|on"  … 柱の線（上の 10回目）
 *   data-mode="axis"     … 動き方。axis＝柱ごと回る／each＝1本ずつ柱のまわりを回る
 *   data-slow="1.5"      … ゆっくりにする倍率（初期値は SLOW）
 *
 * 色について：3D FlipBook は PDF の絵を元の色より少し暗く（約 98%）表示し、HTML の部品は元の色のまま表示する。
 * PDF の絵と重なる色は、本の中で見える色（PDF の色 × 0.981）にしてある
 */
tieraAnim.register('signpost', {
	// 動かす範囲：ページ全体（座標はページ全体を 793.76×1122.56 としたもの）
	area: { left: 0, top: 0, width: 100, height: 100 },

	build: function (box, api, el) {
		/* ===================== 設定 ===================== */
		var MODE = 'axis';            // 試作で A 柱ごと回る／B 1本ずつ回る を比べて A に決定（2026-11-18）
		var GRAIN = 'off';            // 柱の線：off＝A 線なし／on＝B いつもあって一緒に回る（2026-11-24 見比べ中）
		var SLOW = 1;                // ゆっくりにする倍率（動く秒数・止まる秒数に掛ける。1＝最初の速さ）
		var FIRST = 1.2;             // 動き出してから、最初に動くまでの秒数（PDF と同じ絵のまま）
		var TILT = 22;               // 示す向きの上下（度。PDF の向きから±）
		var TILT_MIN = 8;            // 1回の動きで、最低これだけは向きの上下を変える
		var FACE = 0.6;              // 止まっているときの矢印の見える長さ（元の長さに対する割合）の下限。真横から見すぎない
		var HOME = 0.2;              // PDF と同じ向きに戻る割合
		var GAP = 7;                 // 矢印どうしのすき間（これより近づく向きは選ばない）
		var BOUND = { x0: 140, x1: 655, y0: 365, y1: 748 };   // 矢印が出てよい範囲（題名・地面・本文にかからない）
		var AXIS = { turn: [180, 180], sec: [0.8, 0.9], pause: [0.8, 1.6] };   // 柱ごと：回る角度（度）・秒数（基本＋180度あたり）・止まる秒数
		var FULL = 0.25;             // 柱ごと：1回転（360度）する割合（ほかは半回転）
		var NOD = { count: [1, 2], sec: 0.9, pause: [0.5, 1.0] };   // 回る合間に向きだけ上下に変える：回数・秒数・止まる秒数
		var EACH = { turn: [60, 240], sec: [0.7, 0.8], pause: [0.4, 0.9] };    // 1本ずつ：同じく
		// 柱のふち（10回目）
		var EDGE_COVER = 5;          // 柱のまわりを背景の色で消す輪の太さ（ふちの外へ 2.5）
		var EDGE_SOFT = { w: 1.4, op: 0.5 };   // 描き直す柱のふちのにじみ（PDF の柱のにじみに近い見え方）
		var GROUND_Y = 756;          // これより下（地面の楕円にかかる所）は消さない（矢印はここまで来ない）
		// 木目（B）：60度おき 6本。半回転・1回転のどちらで止まっても最初と同じ並びになる
		var GRAIN_N = 6, GRAIN_W = 2.0, GRAIN_OP = 1, GRAIN_IN = 0.86;   // 本数・太さ・濃さ・柱の半分の幅に対する位置

		var md = el && el.getAttribute('data-mode');
		if (md === 'axis' || md === 'each') MODE = md;
		var gr = el && el.getAttribute('data-grain');
		if (gr === 'on' || gr === 'off') GRAIN = gr;
		var sl = el && parseFloat(el.getAttribute('data-slow'));
		if (sl >= 0.5 && sl <= 4) SLOW = sl;
		// 速さの倍率を、動く秒数・止まる秒数に掛ける（最初に動き出すまでの FIRST はそのまま）
		[AXIS, EACH].forEach(function (o) {
			o.sec = [o.sec[0] * SLOW, o.sec[1] * SLOW];
			o.pause = [o.pause[0] * SLOW, o.pause[1] * SLOW];
		});
		NOD.sec *= SLOW;
		NOD.pause = [NOD.pause[0] * SLOW, NOD.pause[1] * SLOW];
		var P = MODE === 'axis' ? AXIS : EACH;

		/* ===================== 色（本の中で見える色） ===================== */
		var C = {
			bg: '#f5f1e7',     // 背景（PDF #faf6eb）
			post: '#b9a38b',   // 柱（PDF #bda78e）
			grain: '#c4b099',  // 柱の木目（B。PDF #c8b49c。柱より少し明るい線）
			dot: '#f4f0e6'     // 留め具（PDF #f9f5ea）
		};

		/* ===================== 形（PDF の図形） ===================== */
		var POST = 'M376.32 389.44C376.32 387.04 378.4 384.96 380.8 384.96L398.72 384.96C401.28 384.96 403.2 387.04 403.2 389.44L403.2 767.52C403.2 770.08 401.28 772 398.72 772L380.8 772C378.4 772 376.32 770.08 376.32 767.52Z';
		var PX = 389.76, PR = 13.44;   // 柱のまん中の x・半分の幅（回る軸）
		var POST_Y = [384.96, 772];
		var DOT_R = 7.68;
		// 矢印（PDF で描かれている順：ピンク → むらさき → 緑。後のものが上）。nail＝留め具の中心、dir＝PDF で向いている側（1 右・-1 左）
		// side＝柱のどちら側に留めてあるか（1 手前＝表側・留め具が見える／-1 後ろ＝裏側）
		var ARROWS = [
			{ color: '#e0b7a3', nail: [385.92, 513.76], dir: 1,  side: 1,    // ピンク PDF #e4bba6
			  pts: [[348.48, 501.92], [552.16, 484], [550.72, 467.36], [587.2, 497.92], [556.64, 534.24], [555.2, 517.44], [351.36, 535.36]] },
			{ color: '#d5c7e0', nail: [385.92, 622.56], dir: -1, side: -1,   // むらさき PDF #d9cbe4
			  pts: [[181.92, 606.72], [219.36, 575.2], [217.92, 592.48], [417.76, 609.92], [414.72, 644.32], [214.88, 626.88], [213.44, 644.16]] },
			{ color: '#9cb5ab', nail: [385.92, 455.4], dir: -1, side: -1,    // 緑 PDF #9fb8ae（2026-11-25：留め具を帯のまん中へ。元は [391.84, 448.32]）
			  pts: [[254.4, 440.8], [292.96, 410.72], [290.72, 427.84], [414.24, 443.2], [409.92, 477.6], [286.56, 462.24], [284.32, 479.36]] }
		];
		function pathOf(pts) { return 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join('L') + 'Z'; }

		/* ===================== 絵を作る ===================== */
		// PDF の矢印を背景の色で隠す（少し大きめに）→ 柱のまわりを背景の色の輪で消す（地面より上）→ 後ろの矢印
		// → 柱（ふちのにじみ → 塗り。PDF と同じ形）＋木目 → 手前の矢印（留め具付き）
		var NS = api.NS, cid = api.uid('tts-post'), eid = api.uid('tts-edge');
		var svg = '<svg viewBox="0 0 793.76 1122.56" preserveAspectRatio="none" aria-hidden="true"><defs>' +
			'<clipPath id="' + cid + '"><path d="' + POST + '"/></clipPath>' +
			'<clipPath id="' + eid + '"><rect x="0" y="0" width="793.76" height="' + GROUND_Y + '"/></clipPath></defs>';
		ARROWS.forEach(function (a) {
			svg += '<path d="' + pathOf(a.pts) + '" fill="' + C.bg + '" stroke="' + C.bg + '" stroke-width="8" stroke-linejoin="round"/>';
		});
		svg += '<path d="' + POST + '" fill="none" stroke="' + C.bg + '" stroke-width="' + EDGE_COVER + '" clip-path="url(#' + eid + ')"/>';
		svg += '<g class="tts-back"></g>';
		svg += '<path d="' + POST + '" fill="none" stroke="' + C.post + '" stroke-width="' + EDGE_SOFT.w + '" opacity="' + EDGE_SOFT.op + '"/>';
		svg += '<path d="' + POST + '" fill="' + C.post + '"/>';
		svg += '<g clip-path="url(#' + cid + ')">';
		var nG = GRAIN === 'on' ? GRAIN_N : 0;
		for (var k = 0; k < nG; k++) svg += '<rect class="tts-grain" x="' + (-GRAIN_W / 2) + '" y="' + POST_Y[0] + '" width="' + GRAIN_W + '" height="' + (POST_Y[1] - POST_Y[0]) + '" fill="' + C.grain + '" opacity="0"/>';
		svg += '</g><g class="tts-front"></g></svg>';
		box.innerHTML = svg;
		var gBack = box.querySelector('.tts-back'), gFront = box.querySelector('.tts-front');
		var grains = box.querySelectorAll('.tts-grain');
		var groups = ARROWS.map(function (a) {
			var g = document.createElementNS(NS, 'g');
			var p = document.createElementNS(NS, 'path');
			p.setAttribute('d', pathOf(a.pts)); p.setAttribute('fill', a.color);
			var c = document.createElementNS(NS, 'ellipse');
			c.setAttribute('cx', a.nail[0]); c.setAttribute('cy', a.nail[1]); c.setAttribute('rx', DOT_R); c.setAttribute('ry', DOT_R); c.setAttribute('fill', C.dot);
			g.appendChild(p);
			g.appendChild(c);   // 留め具は矢印の表側に付いている（矢印と一緒に回る。手前にあるときだけ見せる）
			var front = a.side > 0;
			if (!front) c.setAttribute('display', 'none');
			(front ? gFront : gBack).appendChild(g);
			return { g: g, dot: c, front: front };
		});

		var rand = api.rand;
		function rad(d) { return d * Math.PI / 180; }

		/* ===================== 向き（pose）と形 ===================== */
		// pose：az＝柱のまわりの回転（度。0 が PDF の向き）／th＝示す向きの上下（度）
		// 見える形：留め具の高さを軸に th だけ回し、横方向を cos(az) 倍に縮める（柱を軸に回ったように見える）。
		// 矢印は柱の表面（手前か後ろ）に留めてあるので、回ると留めた所が柱の表面に沿って横へ動く（shift）
		function shift(a, p) { return a.side * PR * Math.sin(rad(p.az)); }
		function placed(a, p) {
			var r = rad(p.th), c = Math.cos(r), s = Math.sin(r), sx = Math.cos(rad(p.az)), ny = a.nail[1], cx = PX + shift(a, p);
			return a.pts.map(function (q) {
				var x = q[0] - PX, y = q[1] - ny;
				return [cx + (x * c - y * s) * sx, ny + x * s + y * c];
			});
		}
		// 柱の手前にあるか（留めた所が見る人の側にあるか）。止まっているとき（az が 180 の倍数）は side × cos(az) が ±1
		function isFront(a, p) { return a.side * Math.cos(rad(p.az)) > 0; }

		// 重なりの判定（多角形のふちを細かく見て、相手の中に入るか・GAP より近いか）
		function inside(pt, poly) {
			var x = pt[0], y = pt[1], ins = false;
			for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
				var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
				if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
			}
			return ins;
		}
		function segDist(p, a, b) {
			var dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
			var u = l ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l : 0;
			u = u < 0 ? 0 : u > 1 ? 1 : u;
			var x = a[0] + u * dx - p[0], y = a[1] + u * dy - p[1];
			return Math.sqrt(x * x + y * y);
		}
		function edgePts(poly) {
			var out = [];
			for (var i = 0; i < poly.length; i++) {
				var a = poly[i], b = poly[(i + 1) % poly.length];
				var n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4));
				for (var k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
			}
			return out;
		}
		function near(pa, pb) {
			var ea = edgePts(pa), eb = edgePts(pb), i, j;
			for (i = 0; i < ea.length; i++) {
				if (inside(ea[i], pb)) return true;
				for (j = 0; j < pb.length; j++) if (segDist(ea[i], pb[j], pb[(j + 1) % pb.length]) < GAP) return true;
			}
			for (i = 0; i < eb.length; i++) if (inside(eb[i], pa)) return true;
			return false;
		}
		function inBound(poly) {
			for (var i = 0; i < poly.length; i++) {
				var p = poly[i];
				if (p[0] < BOUND.x0 || p[0] > BOUND.x1 || p[1] < BOUND.y0 || p[1] > BOUND.y1) return false;
			}
			return true;
		}
		// 3本の pose がそろって大丈夫か（範囲の中・重ならない）
		function fine(ps) {
			var polys = ARROWS.map(function (a, i) { return placed(a, ps[i]); });
			for (var i = 0; i < 3; i++) {
				if (!inBound(polys[i])) return false;
				for (var j = i + 1; j < 3; j++) if (near(polys[i], polys[j])) return false;
			}
			return true;
		}

		/* ===================== 動きの途中 ===================== */
		function easeInOut(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
		// 少しだけ行き過ぎて戻る（止まるときに「カタン」と落ち着く感じ）。BACK を大きくすると行き過ぎが大きくなる
		var BACK = 0.8;
		function easeBack(u) {
			var c2 = BACK * 1.525;
			return u < 0.5 ? (Math.pow(2 * u, 2) * ((c2 + 1) * 2 * u - c2)) / 2
			               : (Math.pow(2 * u - 2, 2) * ((c2 + 1) * (u * 2 - 2) + c2) + 2) / 2;
		}
		// 動き mv の途中（u＝0〜1）の3本の pose
		function mid(mv, u) {
			var e = easeInOut(u), k = easeBack(u);
			return mv.from.map(function (f, i) {
				var to = mv.to[i];
				return { az: f.az + (to.az - f.az) * e, th: f.th + (to.th - f.th) * k };
			});
		}

		/* ===================== 予定 ===================== */
		var poses, move, nextT, lastT = -1, lastIdx = -1, nods = 0;
		function home() { return { az: 0, th: 0 }; }
		function reset() {
			poses = ARROWS.map(home);
			move = null;
			nextT = FIRST;
			lastIdx = -1;
			nods = 0;
		}
		function faceOk(az) { return Math.abs(Math.cos(rad(az))) >= FACE; }
		function newTilt(th) {
			for (var n = 0; n < 20; n++) { var v = rand(-TILT, TILT); if (Math.abs(v - th) >= TILT_MIN) return v; }
			return -th;
		}
		function tryMove(t0, to, turn) {
			var mv = { from: poses, to: to, t0: t0, dur: P.sec[0] + P.sec[1] * Math.abs(turn) / 180 };
			for (var n = 1; n <= 14; n++) if (!fine(mid(mv, n / 14))) return null;
			return mv;
		}
		function plan(t0) {
			var tr, to, turn, mv;
			if (MODE === 'axis' && nods > 0) {
				// 回る合間：1本だけ、示す向きを上下に変える（前と違う矢印）
				nods--;
				var ord = [0, 1, 2].filter(function (i) { return i !== lastIdx; });
				if (Math.random() < 0.5) ord.reverse();
				for (var q = 0; q < ord.length; q++) {
					for (tr = 0; tr < 20; tr++) {
						to = poses.slice();
						to[ord[q]] = { az: poses[ord[q]].az, th: newTilt(poses[ord[q]].th) };
						mv = { from: poses, to: to, t0: t0, dur: NOD.sec, i: ord[q], nod: true };
						var good = true;
						for (var n = 1; n <= 10 && good; n++) good = fine(mid(mv, n / 10));
						if (good) return mv;
					}
				}
			}
			if (MODE === 'axis') {
				// 柱ごと：3本とも同じだけ回る（いつも同じ向きに回る）
				var az = poses[0].az, atHome = Math.abs(((az % 360) + 360) % 360) < 0.01;
				for (tr = 0; tr < 60; tr++) {
					if (!atHome && tr < 3 && Math.random() < HOME) {
						turn = Math.ceil((az + 90) / 360) * 360 - az;   // 次の「PDF と同じ向き」まで回る
						to = ARROWS.map(function () { return { az: az + turn, th: 0 }; });
					} else {
						turn = Math.random() < FULL ? 360 : 180;   // 止まるときは必ず正面（柱の手前・留め具が見える）
						to = poses.map(function (p) { return { az: az + turn, th: newTilt(p.th) }; });
					}
					if ((mv = tryMove(t0, to, turn))) { nods = Math.round(rand(NOD.count[0] - 0.49, NOD.count[1] + 0.49)); return mv; }
				}
				return null;
			}
			// 1本ずつ：前と違う矢印を選んで回す（回る向きは毎回ランダム）
			var order = [0, 1, 2].filter(function (i) { return i !== lastIdx; });
			if (Math.random() < 0.5) order.reverse();
			for (var o = 0; o < order.length; o++) {
				var i = order[o], f = poses[i];
				var fHome = Math.abs(((f.az % 360) + 360) % 360) < 0.01 && Math.abs(f.th) < 0.01;
				for (tr = 0; tr < 40; tr++) {
					var nt;
					if (!fHome && tr < 3 && Math.random() < HOME) {
						var base = Math.round(f.az / 360) * 360;
						turn = base - f.az;
						nt = { az: base, th: 0 };
					} else {
						turn = rand(P.turn[0], P.turn[1]) * (Math.random() < 0.5 ? -1 : 1);
						if (!faceOk(f.az + turn)) continue;
						nt = { az: f.az + turn, th: newTilt(f.th) };
					}
					to = poses.slice(); to[i] = nt;
					if ((mv = tryMove(t0, to, turn))) { mv.i = i; return mv; }
				}
			}
			return null;
		}

		/* ===================== ある時刻の絵を描く ===================== */
		function setArrow(i, p) {
			var a = ARROWS[i], o = groups[i], ny = a.nail[1];
			var sx = Math.cos(rad(p.az));
			if (Math.abs(sx - 1) < 1e-9 && p.th === 0) o.g.removeAttribute('transform');   // PDF と同じ絵
			else o.g.setAttribute('transform', 'translate(' + (PX + shift(a, p)).toFixed(2) + ' ' + ny + ') scale(' + sx.toFixed(4) + ' 1) rotate(' + p.th.toFixed(3) + ') translate(' + (-PX) + ' ' + (-ny) + ')');
			var fr = isFront(a, p);
			if (fr !== o.front) {
				o.front = fr;
				// 手前・後ろの入れ替え（真横を向いて細くなった瞬間なので、入れ替わりは見えない）。
				// 留め具は表側にだけあるので、手前にあるときだけ見せる。重なり順はどちらの側でも PDF と同じ
				if (fr) o.dot.removeAttribute('display'); else o.dot.setAttribute('display', 'none');
				groups.forEach(function (q) { (q.front ? gFront : gBack).appendChild(q.g); });
			}
		}
		// 木目（B）：柱の回転 az に合わせて、60度おきの線が柱の表面を横へ流れる。正面側（cos > 0）だけ見え、
		// 柱の端に近づくほど細く・うすくなって端で消える（反対の端から現れる）
		function setGrain(az) {
			for (var k = 0; k < grains.length; k++) {
				var a = rad(az + k * 360 / GRAIN_N), c = Math.cos(a);
				var op = c > 0 ? GRAIN_OP * Math.min(1, c * 2.5) : 0;
				grains[k].setAttribute('transform', 'translate(' + (PX + PR * GRAIN_IN * Math.sin(a)).toFixed(3) + ' 0) scale(' + Math.max(0.05, c).toFixed(3) + ' 1)');
				grains[k].setAttribute('opacity', op > 0.005 ? op.toFixed(3) : 0);
			}
		}
		function draw(t) {
			if (t === 0 || t < lastT) reset();
			lastT = t;
			for (var guard = 0; guard < 50; guard++) {
				if (move && t >= move.t0 + move.dur) {
					poses = move.to;
					if (move.i !== undefined) lastIdx = move.i;
					var pz = move.nod || nods > 0 ? NOD.pause : P.pause;
					nextT = move.t0 + move.dur + rand(pz[0], pz[1]);
					move = null;
					continue;
				}
				if (!move && t >= nextT) {
					move = plan(nextT);
					if (!move) nextT += 0.5;
					continue;
				}
				break;
			}
			var ps = poses;
			if (move && t >= move.t0) ps = mid(move, (t - move.t0) / move.dur);
			for (var i = 0; i < ARROWS.length; i++) setArrow(i, ps[i]);
			if (grains.length) setGrain(MODE === 'axis' ? ps[0].az : 0);
		}

		/* ===================== 動かす ===================== */
		reset();
		api.loop(box, draw, { still: 0 });
	}
});