/**
 * 絵本（About us の 3D FlipBook）のページに重ねるアニメーション：共通の土台
 * 2026-11-17 作成（それまでの js/tiera-book-anim.js を、土台とページごとのファイルに分けた）
 *            （同日 2回目：ページを開いた瞬間に、途中まで進んだ動きが一瞬見えたのを直す。
 *              3D FlipBook は部品を「透明にして」隠しておき、ページを開くとふわっと表示する。
 *              透明の間も見えていると判定して動きが進んでいたため、透明な間は止めて最初の場面にしておく）
 * 2026-11-18 HTML 部品の位置・大きさを、コードでページ全体にぴったり合わせるようにした。
 *            （管理画面で手で置くと、部品がページから少しはみ出すことがあり、3ページ目ではページの絵全体が
 *              約1.5%小さく表示された。部品の箱 div.fb3d-block.fb3d-html を、上・左 0、幅・高さ 100% に直す。
 *              管理画面では、部品をページの内側に置いておけばよく、手での微調整はいらない）
 * 2026-11-18 夕方：「＋」が付いたり消えたりする動き（2・5・8ページ目と同じもの）を、共通の部品 api.twinkle にした
 *            （15ページ目から使う。2・5・8ページ目のファイルは今までどおり自分の中の同じ処理で動く）
 *
 * しくみ
 * - functions.php（About us の処理）が、本の iframe の中にこのファイルを読み込む
 * - このファイルが、ページ編集の HTML 部品 <div class="tiera-anim" data-anim="名前"></div> を探し、
 *   js/anim/名前.js を読み込んで、そのページの動きを組み立てる
 *   （開かれたページの分だけ読み込む。同じ名前のファイルは1回だけ）
 * - 部品の箱（3D FlipBook の div.fb3d-block）をページ全体の大きさに合わせる
 *   （部品に data-fit="off" か data-area を付けると合わせない。管理画面で置いた位置・大きさのまま）
 * - ページが見えている間だけ動かし、見えなくなったら止める（次に見えたら最初から）
 *
 * ページごとのファイル（js/anim/名前.js）の書き方
 *   tieraAnim.register('名前', {
 *     area: { left: 23.34, top: 33.83, width: 53.28, height: 37.67 },  // 動かす範囲（ページ全体に対する %）
 *     build: function (box, api) { ... }                                // box の中に絵を作って動かす
 *   });
 *   - HTML 部品の箱はページ全体の大きさになる（上のとおりコードで合わせる）。box は area の位置・大きさに置かれる
 *   - 部品に data-area="box" を付けると、area を使わず箱いっぱいを box にする（箱を絵の範囲に合わせて置いたとき。
 *     このときは箱をページ全体に合わせない）
 *   - api：下の「ページごとのファイルが使えるもの」
 */
(function () {
	var win = window, doc = document;
	if (win.tieraAnim) return;

	var CSS =
		'.tiera-anim{position:relative;width:100%;height:100%;pointer-events:none;overflow:visible;}' +
		'.tiera-anim-box{position:absolute;}' +
		'.tiera-anim[data-area="box"] .tiera-anim-box,.tiera-anim[data-area="circle"] .tiera-anim-box{left:0 !important;top:0 !important;width:100% !important;height:100% !important;}' +
		'.tiera-anim-box svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;}' +
		// 部品の箱をページ全体に合わせる（3D FlipBook が箱に書く style より優先させる）
		'.tiera-anim-fit{top:0 !important;left:0 !important;right:auto !important;bottom:auto !important;' +
		'width:100% !important;height:100% !important;margin:0 !important;transform:none !important;}';

	function addCss() {
		if (doc.getElementById('tiera-anim-css')) return;
		var s = doc.createElement('style');
		s.id = 'tiera-anim-css';
		s.textContent = CSS;
		(doc.head || doc.documentElement).appendChild(s);
	}

	// 部品の箱（div.fb3d-block）をページ全体に合わせる
	function fit(el) {
		if (el.getAttribute('data-fit') === 'off') return;
		if (el.hasAttribute('data-area')) return;   // 箱を絵の範囲に合わせて置いた部品（data-area="box"／"circle"）はそのまま
		var block = el.closest ? el.closest('.fb3d-block') : null;
		if (block) block.classList.add('tiera-anim-fit');
	}

	/* ===================== ページごとのファイルが使えるもの（api） ===================== */
	var reduce = !!(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
	function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
	function rand(a, b) { return a + Math.random() * (b - a); }
	// 画面に出ているか（本の中で今のページが表示されているか）
	// 3D FlipBook は、表示していないページの部品を透明（opacity）にして残しておくので、
	// 親までさかのぼって透明さも調べる（半分より透明なら「見えていない」）
	var MIN_OPACITY = 0.5;
	function isShown(el) {
		if (doc.hidden || !el.isConnected) return false;
		if (!el.getClientRects().length) return false;
		var r = el.getBoundingClientRect();
		if (r.width < 10 || r.height < 10) return false;
		var cs = win.getComputedStyle(el);
		if (cs.visibility === 'hidden' || cs.display === 'none') return false;
		var op = 1;
		for (var p = el; p && p.nodeType === 1; p = p.parentElement) {
			op *= parseFloat(win.getComputedStyle(p).opacity) || 0;
			if (op < MIN_OPACITY) return false;
		}
		return true;
	}
	// 見えている間だけ draw(経過秒) を毎フレーム呼ぶ。
	// - 見えていない間は draw(0)（最初の場面）にして止めておく。ページを開いて部品がふわっと表示されるときも、
	//   最初の場面から見える（PDF の絵を最初の場面と同じにしておけば、切り替わりが見えない）
	// - 見え始めてから START_HOLD 秒は最初の場面のまま待ち、そこから動き始める
	// - total を渡すと、その秒数でくり返す。onStart を渡すと、動き始めるたびに呼ぶ（「＋」を最初の状態に戻すなど）
	// - 動きを減らす設定の端末では draw(still) を1回だけ呼ぶ（still の初期値 0）
	var START_HOLD = 0.3;
	function loop(host, draw, opt) {
		opt = opt || {};
		if (reduce) { draw(opt.still || 0); return; }
		var base = null, atStart = false;
		function reset() {
			base = null;
			if (!atStart) { draw(0); atStart = true; }
		}
		reset();
		(function frame() {
			if (!host.isConnected) return;                  // 部品が消えたら終わり
			if (isShown(host)) {
				var now = win.performance.now();
				if (base === null) {
					base = now + START_HOLD * 1000;
					if (opt.onStart) { try { opt.onStart(); } catch (e) {} }
				}
				if (now >= base) {
					var t = (now - base) / 1000;
					draw(opt.total ? t % opt.total : t);
					atStart = false;
				}
				win.requestAnimationFrame(frame);
			} else {
				reset();
				setTimeout(frame, 100);
			}
		})();
	}
	// ページが見えている間だけ、sec 秒後に fn を呼ぶ（見えていなければ待つ）。部品が消えたら呼ばない
	function later(host, sec, fn) {
		setTimeout(function () {
			if (!host.isConnected) return;
			if (!isShown(host)) { later(host, 0.5, fn); return; }
			fn();
		}, sec * 1000);
	}

	// 「＋」がランダムに付いたり消えたりする動き（2・5・8ページ目と同じ。2026-11-18 に共通の部品にした）
	//   var tw = api.twinkle([要素, 要素, …]);   … 「＋」の要素（path など）を渡す
	//   draw(t) の中で tw.draw(t) を呼ぶ        … 経過秒から、それぞれの opacity を決める
	// - t=0（ページが表示されたとき）と、t が戻ったとき（開き直した）は、全部付いた状態（PDF と同じ）から始める
	// - 全部が同時に消えることはない（最後の1つは消さない）
	// - 秒数を変えるときは opt に { on: [見えている秒数], off: [消えている秒数], fade: 付く・消える秒数 }
	var TWINKLE = { on: [1.0, 3.0], off: [0.6, 2.0], fade: 0.35 };
	function twinkle(els, opt) {
		opt = opt || {};
		var ON = opt.on || TWINKLE.on, OFF = opt.off || TWINKLE.off, FADE = opt.fade || TWINKLE.fade;
		function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
		var ps = [], lastT = -1;
		function reset() {
			ps = els.map(function () { return { on: true, at: -10, next: rand(ON[0], ON[1]) }; });
		}
		function draw(t) {
			if (t < lastT || t === 0) reset();
			lastT = t;
			ps.forEach(function (p) {
				while (t >= p.next) {
					var onCount = ps.filter(function (q) { return q.on; }).length;
					if (p.on && onCount <= 1) { p.next += rand(0.5, 1.2); continue; }   // 最後の1つは消さない
					p.on = !p.on; p.at = p.next;
					p.next += p.on ? rand(ON[0], ON[1]) : rand(OFF[0], OFF[1]);
				}
			});
			ps.forEach(function (p, i) {
				var f = ease(clamp((t - p.at) / FADE));
				els[i].setAttribute('opacity', (p.on ? f : 1 - f).toFixed(3));
			});
		}
		reset();
		return { draw: draw, reset: reset };
	}

	var uid = 0;
	var api = {
		win: win, doc: doc, NS: 'http://www.w3.org/2000/svg',
		reduce: reduce, clamp: clamp, rand: rand, isShown: isShown, loop: loop, later: later, twinkle: twinkle,
		uid: function (prefix) { return (prefix || 'tiera-anim') + '-' + (++uid); }   // 同じページに同じ id を作らないため
	};

	/* ===================== 登録と組み立て ===================== */
	var registry = {};   // 名前 → { area, build }
	var loading = {};    // 読み込み中・読み込み済みのファイル

	// ファイルの場所：functions.php が TIERA_ANIM_FILES（名前 → URL）を渡す。
	// 渡されていないときは、このファイルと同じ場所の anim/名前.js
	var self = doc.getElementById('tiera-anim-js') || doc.currentScript;
	var baseUrl = self && self.src ? self.src.replace(/[^\/?#]*([?#].*)?$/, '') : '';
	function fileUrl(name) {
		var map = win.TIERA_ANIM_FILES || {};
		return map[name] || (baseUrl + 'anim/' + name + '.js');
	}
	function load(name) {
		if (loading[name] || !/^[a-z0-9_-]+$/i.test(name)) return;
		loading[name] = true;
		var s = doc.createElement('script');
		s.src = fileUrl(name);
		s.onload = scan;
		(doc.head || doc.documentElement).appendChild(s);
	}

	function build(el, def) {
		el.__tieraAnim = true;
		var box = doc.createElement('div');
		box.className = 'tiera-anim-box';
		var a = def.area || { left: 0, top: 0, width: 100, height: 100 };
		box.style.left = a.left + '%';
		box.style.top = a.top + '%';
		box.style.width = a.width + '%';
		box.style.height = a.height + '%';
		el.appendChild(box);
		try { def.build(box, api, el); } catch (e) { if (win.console) win.console.error('[tiera-anim]', e); }
	}

	function scan() {
		var els = doc.querySelectorAll('.tiera-anim[data-anim]');
		if (!els.length) return;
		addCss();
		Array.prototype.forEach.call(els, function (el) {
			fit(el);   // 3D FlipBook が箱を作り直しても合わせ直す（組み立て済みの部品も毎回）
			if (el.__tieraAnim) return;
			var name = el.getAttribute('data-anim');
			if (registry[name]) build(el, registry[name]);
			else load(name);
		});
	}

	win.tieraAnim = {
		api: api,
		register: function (name, def) {
			registry[name] = def;
			scan();
		}
	};

	scan();
	// 3D FlipBook はページを表示するたびに部品を作り直すことがあるので、見張って組み立てる
	if (win.MutationObserver && doc.body) {
		var queued = false;
		new MutationObserver(function () {
			if (queued) return;
			queued = true;
			win.requestAnimationFrame(function () { queued = false; scan(); });
		}).observe(doc.body, { childList: true, subtree: true });
	}
	setInterval(scan, 1000);
})();