/**
 * 絵本のページの動き：「01｜物語のはじまり」（3ページ目）の雲と草
 * 2026-11-17 作成
 *            （同日 2回目：動いた雲の後ろに、元の雲の形がうすく明るく残って見えたのを直す。
 *              3D FlipBook は PDF の絵を元の色より少し暗く表示する（背景 #faf6eb → 約 #f5f1e7）が、
 *              HTML の部品は元の色のまま表示されるため、PDF の雲を隠す色が背景より明るく見えていた。
 *              隠す色・雲の色を、本の中で表示される PDF の色に合わせた）
 * 2026-11-18 修正：雲を見えやすくした（真っ白にした。PDF の雲も同じ絵に描き替える）。
 *            雲の左右・上下のゆれを大きくした。家の横の草2本が、風でゆらゆら揺れるようにした
 *            （同日 2回目：草の揺れを大きくした。いちばん上 ±6 → ±11、葉 5 度 → 約 8.6 度）
 *
 * ページ編集の HTML 部品：<div class="tiera-anim" data-anim="clouds"></div>（箱はページ全体）
 *
 * 動き
 * - 左右2つの雲が、それぞれ左右にただよい、上下にもふわふわゆれる（2つは逆向きに、違う速さで動く）。
 *   雲のまるい部分（3つずつ）がそれぞれ少しふくらんだり縮んだりする
 * - 家の左右の草が、根元を軸に風でゆらゆら揺れる（上ほど大きく曲がる。葉も少しずつ揺れる。2本は違う速さ）
 * - 動き始めはゆっくり（最初の場面は PDF の絵と同じ位置・形）
 * - 背景と同じ色で PDF の雲・草を隠し、その上に同じ形を描く（形は PDF の図形そのまま）
 * - 動きを減らす設定の端末では、PDF と同じ位置で止めて表示する
 * - HTML 部品に data-tone="a"／"b"／"c" を付けると、雲の見せ方を切り替えられる
 * - HTML 部品に data-grass="6" のように付けると、草のいちばん上の揺れ幅を変えられる（葉の角度も同じ割合で変わる）
 */
tieraAnim.register('clouds', {
	// 動かす範囲：ページ全体（座標はページ全体を 793.76×1122.56 としたもの）
	area: { left: 0, top: 0, width: 100, height: 100 },

	build: function (box, api, el) {
		/* ===================== 設定 ===================== */
		// 雲ごとに：左右のゆれ幅・1往復の秒数、上下のゆれ幅・秒数、ふくらむ秒数（3つのまるい部分それぞれ）
		var CLOUDS = [
			{ dx: 30,  px: 8.0, dy: 10, py: 3.6, puff: [3.1, 3.7, 3.4] },   // 左の雲（はじめは右・下へ）
			{ dx: -26, px: 9.5, dy: 9, py: 4.2, puff: [3.5, 3.0, 3.9] }    // 右の雲（はじめは左・下へ）
		];
		var PUFF = 0.04;      // まるい部分のふくらみ（大きさの割合）
		var RAMP = 2.0;       // 動き始めてから、ゆれが全部の大きさになるまでの秒数

		// 雲の見せ方（PDF にも同じ形・色で描く。本の中では DIM を掛けた色で描く）
		//   fill＝雲の色、line／lineW＝外まわりの線の色・太さ（0 なら線なし）、shadow／shadowY＝雲の下の影の色・ずらす量（0 なら影なし）
		var TONES = {
			a: { fill: '#ffffff', line: '', lineW: 0, shadow: '', shadowY: 0 },                 // 真っ白
			b: { fill: '#ffffff', line: '#e6dac4', lineW: 2.5, shadow: '', shadowY: 0 },        // 真っ白＋うすい線で縁どり
			c: { fill: '#ffffff', line: '', lineW: 0, shadow: '#efe6d5', shadowY: 7 }           // 真っ白＋下にうすい影
		};
		var TONE = 'a';  // 今の設定（2026-11-18 A案に決定）

		// 草：根元を軸に、上の端がゆれる幅（左右）・秒数、葉のゆれる角度（度）
		// （2026-11-18：最初の ±11・9 度 →「抑えて」で ±6・5 度 →「もう少し揺らして」で data-grass で試して ±11・約 8.6 度に決定）
		var GRASS_AMP = 11;
		var GRASS = [
			{ p: 3.4, leafP: 2.1 },   // 左の草
			{ p: 3.9, leafP: 2.4 }    // 右の草
		];
		var LEAF_DEG = 8.6;
		var GRASS_RAMP = 1.5;

		var ga = el && parseFloat(el.getAttribute('data-grass'));
		if (ga > 0) { LEAF_DEG = LEAF_DEG * ga / GRASS_AMP; GRASS_AMP = ga; }

		// 本の中の PDF は元の色より少し暗く表示されるので、部品の色もそれに合わせる（PDF に描く色は元のまま）
		var DIM = 0.981;
		function dim(hex) {
			var n = parseInt(hex.slice(1), 16);
			return 'rgb(' + [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.round(v * DIM); }).join(',') + ')';
		}
		var tone = TONES[(el && el.getAttribute('data-tone')) || TONE] || TONES[TONE];
		var C = { bg: dim('#faf6eb'), cloud: dim(tone.fill), line: tone.line && dim(tone.line), shadow: tone.shadow && dim(tone.shadow), stem: dim('#819c86'), leaf: dim('#9dbba0') };

		/* ===================== 形（PDF の図形そのまま） ===================== */
		// 雲：左の雲3つ → 右の雲3つ
		var BLOBS = [
			"M206.4 444.48 L206.4 434.24 L204.16 426.72 L199.52 419.04 L195.04 411.36 L190.4 406.4 L183.68 401.28 L174.56 398.72 L167.68 398.72 L158.56 398.72 L151.84 401.28 L144.96 406.4 L138.08 411.36 L133.6 419.04 L128.96 426.72 L126.72 434.24 L126.72 444.48 L126.72 452.16 L128.96 459.68 L133.6 469.92 L138.08 474.88 L144.96 480 L151.84 485.12 L158.56 487.68 L167.68 487.68 L174.56 487.68 L183.68 485.12 L190.4 480 L195.04 474.88 L199.52 469.92 L204.16 459.68 L206.4 452.16 L206.4 444.48 Z",
			"M260.96 421.6 L260.96 408.8 L256.48 396.16 L251.84 386.08 L245.12 378.4 L238.24 370.72 L229.12 365.6 L217.76 360.64 L206.4 360.64 L197.28 360.64 L185.92 365.6 L176.8 370.72 L167.68 378.4 L163.2 386.08 L156.32 396.16 L154.08 408.8 L151.84 421.6 L154.08 434.24 L156.32 444.48 L163.2 454.56 L167.68 464.8 L176.8 472.48 L185.92 477.44 L197.28 480 L206.4 482.56 L217.76 480 L229.12 477.44 L238.24 472.48 L245.12 464.8 L251.84 454.56 L256.48 444.48 L260.96 434.24 L260.96 421.6 Z",
			"M297.44 441.92 L297.44 431.68 L295.2 421.6 L290.56 413.92 L286.08 408.8 L279.2 401.28 L272.32 398.72 L263.2 393.6 L254.24 393.6 L247.36 393.6 L238.24 398.72 L231.36 401.28 L224.64 408.8 L220 413.92 L215.52 421.6 L213.28 431.68 L213.28 441.92 L213.28 449.6 L215.52 459.68 L220 467.36 L224.64 474.88 L231.36 480 L238.24 485.12 L247.36 487.68 L254.24 487.68 L263.2 487.68 L272.32 485.12 L279.2 480 L286.08 474.88 L290.56 467.36 L295.2 459.68 L297.44 449.6 L297.44 441.92 Z",
			"M586.72 376.96 L583.84 368.48 L583.84 359.84 L578.24 351.36 L572.64 345.6 L567.04 340 L558.56 337.12 L550.24 334.24 L541.76 331.36 L533.44 334.24 L524.96 337.12 L519.36 340 L510.88 345.6 L508.16 351.36 L502.56 359.84 L499.68 368.48 L499.68 376.96 L499.68 385.6 L502.56 394.08 L508.16 399.84 L510.88 408.32 L519.36 414.08 L524.96 416.8 L533.44 419.68 L541.76 419.68 L550.24 419.68 L558.56 416.8 L567.04 414.08 L572.64 408.32 L578.24 399.84 L583.84 394.08 L583.84 385.6 L586.72 376.96 Z",
			"M645.6 354.24 L642.72 342.88 L640 331.36 L634.4 320 L628.8 311.52 L617.6 305.76 L609.12 300.16 L597.92 297.28 L586.72 294.4 L575.52 297.28 L564.16 300.16 L552.96 305.76 L544.64 311.52 L539.04 320 L533.44 331.36 L527.84 342.88 L527.84 354.24 L527.84 365.6 L533.44 376.96 L539.04 388.32 L544.64 396.96 L552.96 402.56 L564.16 408.32 L575.52 414.08 L586.72 414.08 L597.92 414.08 L609.12 408.32 L617.6 402.56 L628.8 396.96 L634.4 388.32 L640 376.96 L642.72 365.6 L645.6 354.24 Z",
			"M684.8 374.08 L682.08 365.6 L679.2 357.12 L676.48 348.48 L670.88 342.88 L662.4 337.12 L656.8 331.36 L648.32 328.64 L637.12 328.64 L628.8 328.64 L620.32 331.36 L612 337.12 L606.24 342.88 L600.64 348.48 L595.04 357.12 L592.32 365.6 L592.32 374.08 L592.32 382.72 L595.04 391.2 L600.64 399.84 L606.24 408.32 L612 414.08 L620.32 416.8 L628.8 419.68 L637.12 419.68 L648.32 419.68 L656.8 416.8 L662.4 414.08 L670.88 408.32 L676.48 399.84 L679.2 391.2 L682.08 382.72 L684.8 374.08 Z"
		];
		// 草：茎（太さ 3.36 の線。最初の点が根元）と葉4枚。左の草 → 右の草
		var PLANTS = [
			{
				stem: "M124 841.44 L128 820 L126.72 798.72 L122.72 774.72 L118.72 750.72 L114.72 725.44 L113.44 700 L117.44 674.72 L128 649.44",
				leaves: [
					"M133.44 784 L134.72 781.44 L136 778.72 L136 776 L137.44 774.72 L137.44 772 L136 769.44 L136 768 L134.72 766.72 L133.44 766.72 L130.72 765.44 L129.44 766.72 L126.72 766.72 L124 768 L122.72 769.44 L120 772 L118.72 774.72 L117.44 777.44 L116 780 L114.72 781.44 L114.72 784 L114.72 786.72 L114.72 788 L116 790.72 L117.44 792 L118.72 792 L121.44 792 L122.72 792 L125.44 792 L126.72 790.72 L129.44 789.44 L130.72 786.72 L133.44 784 Z",
					"M136 738.72 L134.72 736 L132 734.72 L129.44 733.44 L128 732 L125.44 732 L124 730.72 L121.44 732 L120 732 L118.72 733.44 L117.44 736 L117.44 737.44 L117.44 740 L118.72 742.72 L118.72 745.44 L120 746.72 L122.72 749.44 L124 752 L126.72 753.44 L128 756 L130.72 756 L133.44 757.44 L134.72 757.44 L137.44 757.44 L138.72 756 L140 754.72 L140 753.44 L141.44 750.72 L140 749.44 L140 746.72 L138.72 744 L137.44 741.44 L136 738.72 Z",
					"M122.72 713.44 L124 710.72 L125.44 708 L126.72 705.44 L126.72 702.72 L126.72 701.44 L125.44 698.72 L125.44 697.44 L124 696 L122.72 694.72 L120 694.72 L118.72 694.72 L116 696 L114.72 697.44 L112 698.72 L109.44 701.44 L108 702.72 L106.72 705.44 L105.44 708 L104 710.72 L104 713.44 L104 716 L104 717.44 L105.44 720 L106.72 721.44 L108 721.44 L110.72 721.44 L112 721.44 L114.72 721.44 L116 720 L118.72 717.44 L120 716 L122.72 713.44 Z",
					"M129.44 666.72 L128 664 L126.72 661.44 L124 660 L121.44 658.72 L120 658.72 L117.44 657.44 L116 658.72 L114.72 658.72 L113.44 660 L112 661.44 L112 664 L112 666.72 L112 668 L113.44 670.72 L113.44 673.44 L116 676 L117.44 678.72 L120 680 L121.44 682.72 L124 684 L125.44 684 L128 684 L129.44 684 L130.72 684 L132 682.72 L133.44 680 L133.44 678.72 L133.44 676 L133.44 673.44 L133.44 670.72 L132 668 L129.44 666.72 Z"
				]
			},
			{
				stem: "M661.44 841.44 L664 820 L662.72 798.72 L660 774.72 L654.72 750.72 L650.72 725.44 L649.44 700 L653.44 674.72 L664 649.44",
				leaves: [
					"M669.44 784 L670.72 781.44 L672 778.72 L673.44 776 L673.44 774.72 L673.44 772 L673.44 769.44 L672 768 L670.72 766.72 L669.44 766.72 L668 765.44 L665.44 766.72 L662.72 766.72 L661.44 768 L658.72 769.44 L657.44 772 L654.72 774.72 L653.44 777.44 L652 780 L652 781.44 L650.72 784 L650.72 786.72 L652 788 L652 790.72 L653.44 792 L654.72 792 L657.44 792 L658.72 792 L661.44 792 L664 790.72 L665.44 789.44 L668 786.72 L669.44 784 Z",
					"M672 738.72 L670.72 736 L668 734.72 L666.72 733.44 L664 732 L661.44 732 L660 730.72 L657.44 732 L656 732 L654.72 733.44 L654.72 736 L654.72 737.44 L654.72 740 L654.72 742.72 L656 745.44 L657.44 746.72 L658.72 749.44 L661.44 752 L662.72 753.44 L665.44 756 L666.72 756 L669.44 757.44 L672 757.44 L673.44 757.44 L674.72 756 L676 754.72 L677.44 753.44 L677.44 750.72 L677.44 749.44 L676 746.72 L676 744 L674.72 741.44 L672 738.72 Z",
					"M658.72 713.44 L660 710.72 L661.44 708 L662.72 705.44 L662.72 702.72 L662.72 701.44 L662.72 698.72 L661.44 697.44 L660 696 L658.72 694.72 L657.44 694.72 L654.72 694.72 L653.44 696 L650.72 697.44 L648 698.72 L646.72 701.44 L644 702.72 L642.72 705.44 L641.44 708 L641.44 710.72 L640 713.44 L640 716 L641.44 717.44 L641.44 720 L642.72 721.44 L645.44 721.44 L646.72 721.44 L648 721.44 L650.72 721.44 L653.44 720 L654.72 717.44 L657.44 716 L658.72 713.44 Z",
					"M666.72 666.72 L664 664 L662.72 661.44 L660 660 L658.72 658.72 L656 658.72 L654.72 657.44 L652 658.72 L650.72 658.72 L649.44 660 L648 661.44 L648 664 L648 666.72 L648 668 L649.44 670.72 L650.72 673.44 L652 676 L653.44 678.72 L656 680 L658.72 682.72 L660 684 L662.72 684 L664 684 L666.72 684 L668 684 L669.44 682.72 L669.44 680 L670.72 678.72 L670.72 676 L670.72 673.44 L669.44 670.72 L668 668 L666.72 666.72 Z"
				]
			}
		];

		/* ===================== 絵を作る ===================== */
		var NS = api.NS, s = '';
		var hideW = 6 + tone.lineW * 2;
		BLOBS.forEach(function (d) {      // PDF の雲（縁どり・影も）を隠す
			s += '<path d="' + d + '" fill="' + C.bg + '" stroke="' + C.bg + '" stroke-width="' + hideW + '" stroke-linejoin="round"/>';
			if (tone.shadowY) s += '<path d="' + d + '" transform="translate(0 ' + tone.shadowY + ')" fill="' + C.bg + '" stroke="' + C.bg + '" stroke-width="6" stroke-linejoin="round"/>';
		});
		PLANTS.forEach(function (p) {     // PDF の草を隠す（ぼけ・ずれを見込んで太めに）
			s += '<path d="' + p.stem + '" fill="none" stroke="' + C.bg + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>';
			p.leaves.forEach(function (d) { s += '<path d="' + d + '" fill="' + C.bg + '" stroke="' + C.bg + '" stroke-width="5" stroke-linejoin="round"/>'; });
		});
		// 雲：影 → 縁どり（3つのまるい部分を太い線で描き、外まわりだけが見える）→ 白い雲 の順に重ねる
		for (var c = 0; c < 2; c++) {
			s += '<g class="tcl-cloud">';
			if (tone.shadowY) for (var b = 0; b < 3; b++) s += '<g class="tcl-blob" data-j="' + b + '"><path d="' + BLOBS[c * 3 + b] + '" transform="translate(0 ' + tone.shadowY + ')" fill="' + C.shadow + '"/></g>';
			if (tone.lineW) for (b = 0; b < 3; b++) s += '<path class="tcl-blob" data-j="' + b + '" d="' + BLOBS[c * 3 + b] + '" fill="' + C.line + '" stroke="' + C.line + '" stroke-width="' + tone.lineW * 2 + '" stroke-linejoin="round"/>';
			for (b = 0; b < 3; b++) s += '<path class="tcl-blob" data-j="' + b + '" d="' + BLOBS[c * 3 + b] + '" fill="' + C.cloud + '"/>';
			s += '</g>';
		}
		PLANTS.forEach(function () {
			s += '<g class="tcl-plant"><path class="tcl-stem" fill="none" stroke="' + C.stem + '" stroke-width="3.36"/>' +
				'<path class="tcl-leaf" fill="' + C.leaf + '"/><path class="tcl-leaf" fill="' + C.leaf + '"/>' +
				'<path class="tcl-leaf" fill="' + C.leaf + '"/><path class="tcl-leaf" fill="' + C.leaf + '"/></g>';
		});
		box.innerHTML = '<svg viewBox="0 0 793.76 1122.56" aria-hidden="true">' + s + '</svg>';

		// 図形の点（数字の組）を取り出す
		function nums(d) { return d.match(/-?[\d.]+/g).map(Number); }
		function bounds(d) {
			var n = nums(d), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
			for (var i = 0; i + 1 < n.length; i += 2) {
				x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]);
				y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]);
			}
			return { x0: x0, x1: x1, y0: y0, y1: y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
		}
		// 図形を「命令の文字」と「点の列」に分けておき、点を動かして作り直す
		function parse(d) {
			var cmds = d.match(/[MLCZ][^MLCZ]*/g);
			return cmds.map(function (seg) {
				var n = seg.slice(1).match(/-?[\d.]+/g);
				var pts = [];
				if (n) for (var i = 0; i + 1 < n.length; i += 2) pts.push([+n[i], +n[i + 1]]);
				return { c: seg[0], pts: pts };
			});
		}
		function build(segs, fn) {
			return segs.map(function (sg) {
				return sg.c + sg.pts.map(function (p) { var q = fn(p[0], p[1]); return q[0].toFixed(2) + ' ' + q[1].toFixed(2); }).join(' ');
			}).join(' ');
		}

		var cloudEls = box.querySelectorAll('.tcl-cloud');
		var clouds = CLOUDS.map(function (cf, i) {
			var blobs = Array.prototype.map.call(cloudEls[i].querySelectorAll('.tcl-blob'), function (e) {
				var j = +e.getAttribute('data-j'), bb = bounds(BLOBS[i * 3 + j]);
				return { el: e, j: j, cx: bb.cx, cy: bb.cy };
			});
			return { g: cloudEls[i], cf: cf, blobs: blobs };
		});

		var plantEls = box.querySelectorAll('.tcl-plant');
		var plants = PLANTS.map(function (p, i) {
			var stemSegs = parse(p.stem);
			var sp = nums(p.stem), pts = [];
			for (var k = 0; k + 1 < sp.length; k += 2) pts.push([sp[k], sp[k + 1]]);
			var base = pts[0], top = Math.min.apply(null, pts.map(function (q) { return q[1]; }));
			// 葉の付け根：葉の中心の高さで、茎がある x
			function stemX(y) {
				for (var k = 0; k + 1 < pts.length; k++) {
					var a = pts[k], b2 = pts[k + 1];
					if ((y <= a[1] && y >= b2[1]) || (y >= a[1] && y <= b2[1])) {
						var r = (y - a[1]) / ((b2[1] - a[1]) || 1);
						return a[0] + (b2[0] - a[0]) * r;
					}
				}
				return base[0];
			}
			var leafEls = plantEls[i].querySelectorAll('.tcl-leaf');
			return {
				cf: GRASS[i], base: base, len: base[1] - top,
				stemEl: plantEls[i].querySelector('.tcl-stem'), stemSegs: stemSegs,
				leaves: p.leaves.map(function (d, j) {
					var bb = bounds(d);
					return { el: leafEls[j], segs: parse(d), px: stemX(bb.cy), py: bb.cy, side: bb.cx > stemX(bb.cy) ? 1 : -1 };
				})
			};
		});

		var TAU = Math.PI * 2;
		function smooth(x) { return x * x * (3 - 2 * x); }

		/* ===================== ある時刻の絵を描く ===================== */
		function draw(t) {
			var k = smooth(api.clamp(t / RAMP));         // 動き始めはゆっくり（t=0 は PDF と同じ）
			clouds.forEach(function (p) {
				var cf = p.cf;
				var x = cf.dx * Math.sin(TAU * t / cf.px) * k;
				var y = cf.dy * Math.sin(TAU * t / cf.py) * k;
				p.g.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')');
				p.blobs.forEach(function (b) {
					var sc = 1 + PUFF * Math.sin(TAU * t / cf.puff[b.j]) * k;
					b.el.setAttribute('transform', 'translate(' + b.cx + ' ' + b.cy + ') scale(' + sc.toFixed(4) + ') translate(' + (-b.cx) + ' ' + (-b.cy) + ')');
				});
			});

			var kg = smooth(api.clamp(t / GRASS_RAMP));
			plants.forEach(function (pl, i) {
				var cf = pl.cf;
				// 風：ゆっくりした大きなゆれに、少し速い小さなゆれを重ねて、規則的に見えないようにする
				var w = Math.sin(TAU * t / cf.p) * 0.75 + Math.sin(TAU * t / (cf.p * 0.53) + 1.3 + i) * 0.25;
				var A = GRASS_AMP * w * kg;
				function bend(x, y) {                     // 根元からの高さの2乗に比例して横にずらす（上ほど大きく曲がる）
					var h = (pl.base[1] - y) / pl.len;
					if (h <= 0) return [x, y];
					return [x + A * h * h, y + Math.abs(A) * 0.04 * h * h];
				}
				pl.stemEl.setAttribute('d', build(pl.stemSegs, bend));
				pl.leaves.forEach(function (lf, j) {
					// 葉は付け根を軸に少し回る（茎の曲がりにつられる分＋葉ごとのゆれ）
					var deg = (A * 0.6 + LEAF_DEG * Math.sin(TAU * t / cf.leafP + j * 1.7) * kg) * lf.side;
					var r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
					lf.el.setAttribute('d', build(lf.segs, function (x, y) {
						var dx = x - lf.px, dy = y - lf.py;
						return bend(lf.px + dx * cs - dy * sn, lf.py + dx * sn + dy * cs);
					}));
				});
			});
		}

		/* ===================== 動かす ===================== */
		api.loop(box, draw, { still: 0 });
	}
});