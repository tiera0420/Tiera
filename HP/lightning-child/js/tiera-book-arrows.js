/**
 * About us の絵本（3D FlipBook）：〈〉・ツールバー・×（閉じる）の置き場所
 * 2026-11-25 作成（修正一覧 No.35「左右の〈〉の位置を絵本に寄せる」）
 *
 * 2026-12-02 21回目（上の人の確認）：
 *   - 表紙・裏表紙のときも、〈〉を見開きのときと同じ位置に置く（CLOSED_AS_OPEN）。前は表紙・裏表紙は本が1ページ分の幅なので、
 *     〈〉が本に寄って、めくると外へ動いていた。見開きのときの位置（開いた本で測った位置）を覚えて使う
 *   - 「×」を「閉じる」、しおりの形のボタンを「目次」という文字のボタンにする（TEXT_LABELS）。
 *     見た目は Home ボタン（C 案）と同じ：地 #EFE3D0・線 #C4A482・文字 #3B2A1A・角 3px。false で今までのアイコンに戻る
 * 2026-11-25 20回目（17:45）：スマホ（画面の幅 SP_WIDTH 以下）では〈〉を出さない（SP_HIDE_ARROWS）。押せる正方形も出さない。
 *   ページはスワイプでめくる。PC は今までどおり
 * 2026-11-25 19回目（17:40）：18回目は押せる範囲がいびつだった（元の〈〉の箱と足した四角の両方が押せた・部品の中の四角が切れることがある）
 *   → 〈〉そのものは押せなくし（pointer-events:none）、本の文書のいちばん上に正方形の透明なボタン（.tiera-hitbox）を1つずつ置く。
 *   押せるのはこの正方形だけ。押したら〈〉のリンクを押したことにする（pointerdown〜click を順に送る）。
 *   正方形：今の〈〉の箱（中の部品も含めた外側）の左端・上下のまん中はそのまま、一辺＝縦と横の長いほう、右へ広げる。
 *   〈 は本の左端の手前（HIT_BOOK_GAP）まで（〈 がもう本に重なっているときは除く）。右に入りきらないとき（スマホの〉など）は正方形のまま左へずらす。
 *   〈〉が見えない（display:none など）ときは正方形も消す。HIT_DEBUG を true にすると正方形がうすい赤で見える（確かめる用）
 * 2026-11-25 17回目（17:15）：表紙・裏表紙からめくるとき〈〉が点滅することがあった → 位置が確定する（めくっている紙がなくなり、
 *   計算した位置が SETTLE_MS 変わらない）まで〈〉を出さない。スマホの目次の行間を 5 → 2.5（SP_TOC_GAP）
 * 2026-11-25 16回目（17:10）：スマホでは目次を画面のまん中に（SP_TOC_CENTER）、目次の行間を広げる（SP_TOC_GAP）
 * 2026-11-25 15回目（17:05）：スマホの表紙（開いた直後）でブックマークが上・×が下にずれていた。表紙の大きさを画面の高さだけで
 *   見積もっていたため（スマホは幅で決まる）。幅の上限（PAGE_W）も入れて見積もる
 * 2026-11-25 14回目（17:05）：スマホで目次を開いたとき、ブックマークのボタンが目次の前に出ていた（目次の箱と認める幅が狭すぎた）
 * 2026-11-25 13回目（17:00）：ブックマークを×と同じ白抜きに（TOC_WHITE）、しおりの形を大きく（TOC_ICON）
 * 2026-11-25 12回目（16:55）：ブックマークのボタンを 横 40px・高さ 50px に（TOC_BTN_W・TOC_BTN_H で別々に変えられる）
 * 2026-11-25 11回目（16:45）：目次の×の位置を見出し（「目次」の文字）にそろえる。ブックマークのボタンが本の後ろに隠れた件
 *   （目次の箱を広すぎる箱と取り違えて、ボタンを全部切り取っていた）→ 画面の半分より広い箱は使わない。重なりは 目次 → ブックマーク → 本
 * 2026-11-25 10回目（16:30）：目次の右上の×を大きく（TOC_X_SIZE）。ブックマークのボタンを×くらいの大きさに（TOC_BTN）。
 *   目次が開いている間は、ブックマークのボタンを目次の後ろに（目次と重なる所を clip-path で切り取る）
 * 2026-11-25 9回目（16:25）：表紙のとき本が下がらず、ブックマークが本に重なっていた（表紙は本の位置を画面の上下のまん中と
 *   見積もっていたが、プラグインは本を少し上寄りに置いている）。上寄りの分を PAGE_SHIFT（開いた本で測れたらその値）で見積もる
 * 2026-11-25 8回目（16:20）：ブックマークを画面の上のまん中に。本を少し下げて画面の上下のまん中に（本の iframe ごと translate）。
 *   ×は本の下の空きのまん中
 * 2026-11-25 6回目（16:10。修正一覧 No.50〜53）
 *   - ツールバーはブックマーク（目次・しおり）のボタンだけにする（ページ送り・ページ番号は隠す。中の数字は読める）
 *   - ブックマークのボタンを、本の右下（本の右端にそろえ、高さは今までのツールバーと同じ＝本のすぐ下）に置く
 *   - ×（閉じる）を、画面の左右のまん中・下（今までツールバーがあった高さ）に置く
 *   - 〈〉を「本のすぐ横」と「画面の端」の間ぐらい（ARROW_MID）に。大きさを ARROW_SCALE 倍に
 *   どれも CSS の translate（と scale）でずらすだけ。プラグインの置き方は変えない。
 *   本の位置が測れないときは、今までどおりの位置
 *
 * 今まで：〈〉はプラグインの作りのまま、本の表示部分（画面）の左右の端の近くにあった
 *        （サイトの 3D FlipBook では本の iframe の中の .widControls > .prev.hbtn／.next.hbtn。
 *          中は a.cmdBigBackward／a.cmdBigForward と i.fa-angle-left／right。2026-11-25 にコンソールで確認）。
 *
 * 本の位置の知り方
 * - 本は canvas に描かれていて、位置を直接は知れない。
 * - ページに重ねている絵本のアニメーションの部品の箱（.tiera-anim-fit。js/tiera-anim.js がページ全体の大きさにしている）は、
 *   本のページと同じ場所・大きさで表示されるので、その四角から本の左右の端を知る。
 * - 本は左右のまん中（背）が画面のまん中に来るので、まん中から遠いほうの端に左右そろえて置く。
 * - 表紙・裏表紙（閉じた本）は1ページだけ画面のまん中。ツールバーのページ番号で見分ける（表紙にはページの箱がない）。
 * - めくっている途中の紙（傾いた四角）は使わない。測った値が 2 回続けて同じときだけ動かす。
 *
 * 2026-11-25 5回目：閉じた本を触ったら（押す・キー・ホイール）すぐ〈〉を消し、開いて位置が変わったら置き直して出す
 * 2026-11-25 4回目：〈〉がページに重なっている間と、置く位置が変わってから置き直すまでは〈〉を消す
 * 2026-11-25 3回目：表紙・裏表紙のときも本の横に。ページの大きさは測れたときの値を覚えて使う
 * 2026-11-25 2回目：サイトの作り（.widControls .prev）でも探す。動かし方を translate に
 *
 * 置き場所：lightning-child/js/tiera-book-arrows.js（functions.php が About us のページだけ読み込む）
 * やめるとき：このファイルを消す（functions.php はファイルがなければ何もしない）
 */
(function () {
	'use strict';

	/* ===================== 設定 ===================== */
	var ARROW_MOVE = true;   // 〈〉を本の横に寄せる
	var ARROW_GAP = 16;      // 「本のすぐ横」の位置での、本の端と〈〉の間（px）
	var ARROW_MID = 0.5;     // 〈〉の位置：0＝画面の端（プラグインの元の位置）、1＝本のすぐ横、0.5＝その間（6回目）
	var ARROW_SCALE = 1.4;   // 〈〉の大きさ（1＝元の大きさ）（6回目）
	var ARROW_EDGE = 20;     // 画面の端からこれより内側に置く（プラグインの元の位置）
	var CLOSED_AS_OPEN = true; // 21回目：表紙・裏表紙のときも、〈〉を見開きのときと同じ位置に（false で前のとおり本に寄せる）
	var TEXT_LABELS = true;  // 21回目：「×」を「閉じる」、しおりの形を「目次」の文字のボタンに（false で今までのアイコン）
	var CLOSE_LABEL = '閉じる';
	var TOC_LABEL = '目次';
	// 文字のボタンの見た目（Home ボタンの C 案と同じ色。functions.php の「Home ボタン」）
	var LABEL_CSS = 'display:inline-block;box-sizing:border-box;min-width:6.5em;margin:0;padding:0.55em 1.2em;' +
		'border:1px solid #c4a482;border-radius:3px;background:#efe3d0;color:#3b2a1a;' +
		'font-family:inherit;font-size:15px;font-weight:400;line-height:1.4;letter-spacing:0.08em;text-align:center;white-space:nowrap;' +
		'text-shadow:none;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer;';
	var BAR_MOVE = true;     // ブックマーク（目次）のボタンを画面の上のまん中に（8回目。6回目は本の右下）
	                         //   本の iframe の中のツールバーは見えなくし、ページ本体に同じ働きのボタンを置く
	                         //   （本の iframe の上の端より上には、iframe の中の部品を出せないため）
	var TOC_BTN_W = 40;      // ブックマークのボタンの横幅（px。12回目：52 → 40）。文字のボタン（TEXT_LABELS）のときは文字に合わせる
	var TOC_BTN_H = 50;      // ブックマークのボタンの高さ（px。12回目：52 → 50）。同上
	var TOC_WHITE = false;   // 13回目：×と同じ白抜き（白いしおりの形に影。白い四角はなし）。false で白い四角に灰色のしおり
	var TOC_ICON = 0.5;      // しおりの形の大きさ（ボタンの横幅に対する割合。13回目：0.36 → 0.5。白抜きにするなら 0.8 くらい）
	var TOC_X_SIZE = 28;     // 目次の右上の×の大きさ（px。10回目）
	var SP_WIDTH = 768;      // 16回目：この幅以下をスマホとみなす（functions.php の SP_MAX_WIDTH と同じ）
	var SP_TOC_CENTER = true;// 16回目：スマホでは目次を画面のまん中に出す
	var SP_TOC_GAP = 2.5;    // スマホの目次の行の上下に足す余白（px。行の間はこの 2 倍広がる。0 で元のまま。17回目：5 → 2.5）
	var SETTLE_MS = 500;     // 17回目：表紙・裏表紙からめくるとき（またはそこへ戻るとき）、本が止まってからこの時間〈〉を出さない
	var BOOK_DOWN = true;    // 本を少し下げて、画面の上下のまん中に置く（8回目。上にブックマーク、下に×の場所を同じだけ空ける）
	var CLOSE_MOVE = true;   // ×（閉じる）を画面の下のまん中に（6回目）
	var CLOSE_SEL = '.cmd-close';   // ×（ページ本体にある。binder-form.css で大きく・白くしている）
	var PAGE_RATIO = 793.76 / 1122.56;   // ページの縦横比（PDF の大きさ。幅 ÷ 高さ）
	var RATIO_TOL = 0.08;    // 傾いていないページとみなす縦横比のずれ
	var STEP = 100;          // 測る間隔（ミリ秒）
	var BUSY_MS = 2500;      // 閉じた本を触ってから、開かなかったときに〈〉を出し直すまで（ミリ秒）
	var PAGE_H = 0.86;       // ページの高さ ÷ 本の画面の高さ（まだ測れていないときの見積もり。サイトのスクショ 815/951 から）
	var PAGE_W = 0.9;        // 15回目：ページの幅 ÷ 本の画面の幅の上限（スマホは幅で決まる。スマホのスクショ 908/1008 から）
	var PAGE_SHIFT = -20;    // 本の上下の中心が、画面の上下のまん中からどれだけ上か（px。まだ測れていないときの見積もり）
	                         // （プラグインは本の下にツールバーの場所を空けるので、本は少し上寄り。サイトのスクショ：上 45・下 85）
	var SP_HIDE_ARROWS = true; // 20回目：スマホ（画面の幅 SP_WIDTH 以下）では〈〉を消す（false で今までどおり出す）
	var HIT_SQUARE = true;   // 19回目：〈〉の押せる範囲を、右へ広げた正方形1つに（false で元の押せる範囲）
	var HIT_BOOK_GAP = 4;    // 〈 の押せる範囲は、本の左端からこの px 手前まで
	var HIT_DEBUG = false;   // true で押せる範囲をうすい赤で見せる（確かめる用。サイトでは false に）
	var DEBUG = false;
	var PREV_SEL = '.widControls .prev, .flip-book .view .prev';
	var NEXT_SEL = '.widControls .next, .flip-book .view .next';

	var top = window;
	function log() { if (DEBUG && top.console) top.console.log.apply(top.console, ['[tiera-arrows]'].concat([].slice.call(arguments))); }

	var CSS =
		// 位置が決まるまでは〈〉を見せない（最初に端に出てから動くのを見せない。最初に測った時に置いて出す）。動きは付けない
		'html.tiera-arrows-wait .widControls .prev,html.tiera-arrows-wait .widControls .next,' +
		'html.tiera-arrows-wait .flip-book .view .prev,html.tiera-arrows-wait .flip-book .view .next{opacity:0 !important;}' +
		'.tiera-arrow{transition-property:opacity !important;}' +
		// 20回目：スマホでは〈〉を消す（JS が本の文書の html に tiera-sp-noarrows を付ける。押せる正方形は arrowShown で消える）
		'html.tiera-sp-noarrows .widControls .prev,html.tiera-sp-noarrows .widControls .next,' +
		'html.tiera-sp-noarrows .flip-book .view .prev,html.tiera-sp-noarrows .flip-book .view .next{display:none !important;}' +
		// 19回目：〈〉そのものは押せなくし、押せるのは正方形のボタン（.tiera-hitbox）だけにする
		(HIT_SQUARE ? '.tiera-arrow,.tiera-arrow *{pointer-events:none !important;}' +
			'.tiera-hitbox{position:fixed;left:0;top:0;z-index:2147483000;margin:0;padding:0;border:0;box-sizing:border-box;cursor:pointer;' +
			'pointer-events:auto;-webkit-tap-highlight-color:transparent;touch-action:manipulation;background:' + (HIT_DEBUG ? 'rgba(255,0,0,.3)' : 'transparent') + ';}' : '') +
		// 〈〉の大きさ（6回目）
		(ARROW_SCALE !== 1 ? '.tiera-arrow{scale:' + ARROW_SCALE + ' !important;}' : '') +
		// ツールバー（8回目）：見えなくして押せないようにする（場所はそのまま。ページ番号は表紙・裏表紙の見分けに使う）。
		// ブックマークは、ページ本体に置くボタン（.tiera-toc-btn）からツールバーの目次のボタンを押す
		(BAR_MOVE ? '.widToolbar{opacity:0 !important;pointer-events:none !important;}' : '') +
		// 目次の右上の×（10回目）：JS が見つけて tiera-toc-x を付ける
		'.tiera-toc-x,.tiera-toc-x *{font-size:' + TOC_X_SIZE + 'px !important;line-height:1 !important;}' +
		'.tiera-toc-x{display:inline-block !important;width:auto !important;height:auto !important;padding:4px 6px !important;cursor:pointer;}' +
		// スマホの目次の行間（16回目）：JS が目次の箱に tiera-toc-panel を付ける
		(SP_TOC_GAP ? '@media (max-width:' + SP_WIDTH + 'px){.tiera-toc-panel li,.tiera-toc-panel a:not(li a){padding-top:' + SP_TOC_GAP + 'px !important;padding-bottom:' + SP_TOC_GAP + 'px !important;}}' : '');

	// ページ本体（×のある文書）に足す CSS：置き場所が決まるまで×を見せない
	var TOP_CSS = 'html.tiera-close-wait ' + CLOSE_SEL + '{opacity:0 !important;}' +
		// ブックマーク（目次）のボタン（8回目）。13回目：×と同じ白抜き（TOC_WHITE）、しおりの形を大きく（TOC_ICON）
		'.tiera-toc-btn{position:fixed;left:0;top:0;z-index:2147483000;display:none;box-sizing:border-box;width:' + TOC_BTN_W + 'px;height:' + TOC_BTN_H + 'px;margin:0;padding:0;' +
		'border:0;border-radius:6px;cursor:pointer;line-height:0;' +
		(TOC_WHITE ? 'background:transparent;color:#fff;box-shadow:none;opacity:.9;}' : 'background:#fff;color:#444;box-shadow:0 1px 4px rgba(0,0,0,.25);}') +
		'.tiera-toc-btn.is-shown{display:block;}' +
		// しおりの形：横幅はボタンの TOC_ICON 倍、高さはその 8/7（ボタンの高さを超えない）
		'.tiera-toc-btn svg{display:block;margin:auto;width:' + Math.min(Math.round(TOC_BTN_W * TOC_ICON), Math.round(TOC_BTN_H * TOC_ICON * 0.875)) + 'px;height:auto;' +
		(TOC_WHITE ? 'filter:drop-shadow(0 1px 6px rgba(0,0,0,.6));' : '') + '}' +
		(TOC_WHITE ? '.tiera-toc-btn:hover{opacity:1;}' : '.tiera-toc-btn:hover{background:#f2f2f2;}') +
		'.tiera-toc-btn:focus-visible{outline:2px solid #fff;outline-offset:2px;}' +
		// 21回目：文字のボタン（「目次」「閉じる」）。binder-form.css の「×を大きく・白く」（.page-id-1622 .cmd-close）より強い指定
		(TEXT_LABELS ?
			'html body .tiera-toc-btn.tiera-label{width:auto;height:auto;border-radius:3px;line-height:1.4;' + LABEL_CSS.replace('display:inline-block;', '') + '}' +   // 出す・隠すは is-shown のまま
			'html body .tiera-toc-btn.tiera-label:hover,html body ' + CLOSE_SEL + '.tiera-label:hover{background:#efe3d0;opacity:.9;}' +
			// 「×」の文字・アイコンは隠し、「閉じる」の文字を出す（中の作りが文字でもアイコンでも同じに見えるように）
			'html body ' + CLOSE_SEL + '.tiera-label{width:auto !important;height:auto !important;font-size:0 !important;line-height:0 !important;padding:0 !important;' +
			'color:transparent !important;text-shadow:none !important;background:none !important;opacity:1 !important;}' +
			'html body ' + CLOSE_SEL + '.tiera-label > *{display:none !important;}' +
			'html body ' + CLOSE_SEL + '.tiera-label::after{content:none !important;}' +
			'html body ' + CLOSE_SEL + '.tiera-label::before{content:"' + CLOSE_LABEL + '" !important;' + LABEL_CSS.replace(/;/g, ' !important;') + '}' +
			'html body ' + CLOSE_SEL + '.tiera-label:focus-visible{outline:2px solid #fff;outline-offset:2px;}'
			: '');

	/* ===================== 本の文書（本の iframe の中） ===================== */
	// 本の文書と、その文書の左上がページ本体の画面のどこにあるか（ox, oy）
	function bookDocs() {
		var list = [];
		(function walk(d, depth, ox, oy, frame) {
			try { if (d.querySelector(PREV_SEL)) list.push({ doc: d, ox: ox, oy: oy, frame: frame }); } catch (e) {}
			if (depth >= 3) return;
			var fs = d.querySelectorAll('iframe');
			for (var i = 0; i < fs.length; i++) {
				try {
					var cd = fs[i].contentDocument;
					if (!cd || !cd.documentElement) continue;
					var fr = fs[i].getBoundingClientRect();
					walk(cd, depth + 1, ox + fr.left + fs[i].clientLeft, oy + fr.top + fs[i].clientTop, frame || fs[i]);
				} catch (e) {}
			}
		})(top.document, 0, 0, 0, null);
		return list;
	}

	// ページの箱の四角（本の文書の画面の位置に直したもの）。箱が中の iframe にあるときも探す
	function pageBoxes(doc, dx, dy, depth, out) {
		var bs = doc.querySelectorAll('.tiera-anim-fit');
		for (var i = 0; i < bs.length; i++) {
			var r = bs[i].getBoundingClientRect();
			if (r.width < 40 || r.height < 40) continue;
			out.push({ l: r.left + dx, r: r.right + dx, t: r.top + dy, b: r.bottom + dy, w: r.width, h: r.height });
		}
		if (depth >= 2) return;
		var fs = doc.querySelectorAll('iframe');
		for (var j = 0; j < fs.length; j++) {
			try {
				var cd = fs[j].contentDocument;
				if (!cd || !cd.documentElement) continue;
				var fr = fs[j].getBoundingClientRect();
				pageBoxes(cd, dx + fr.left + fs[j].clientLeft, dy + fr.top + fs[j].clientTop, depth + 1, out);
			} catch (e) {}
		}
	}

	/* ===================== ページ番号（表紙・裏表紙を見分ける） ===================== */
	// ツールバーの数字：いちばん初めの数字＝今のページ、いちばん大きい数字＝全部のページ数
	// （6回目：ページ番号は隠しているが、input の値・文字は読める）
	function pageInfo(doc) {
		var bar = doc.querySelector('.widToolbar');
		if (!bar) return null;
		var nums = [];
		var ins = bar.querySelectorAll('input');
		for (var i = 0; i < ins.length; i++) { var m = /\d+/.exec(ins[i].value || ''); if (m) nums.push(+m[0]); }
		var els = bar.querySelectorAll('*');
		for (var j = 0; j < els.length; j++) {
			if (els[j].children.length) continue;
			var t = (els[j].textContent || '').trim();
			if (/^\d+$/.test(t)) nums.push(+t);
		}
		if (!nums.length) return null;
		return { cur: nums[0], total: Math.max.apply(null, nums) };
	}

	/* ===================== 〈〉を置く ===================== */
	// 〈〉がどれかのページの箱（傾いた紙も）に重なっているか（4px の余裕を見る）
	function overlaps(list, el) {
		var r = el.getBoundingClientRect(), m = 4;
		if (!r.width) return false;
		for (var i = 0; i < list.length; i++) {
			var b = list[i];
			if (r.right + m > b.l && r.left - m < b.r && r.bottom + m > b.t && r.top - m < b.b) return true;
		}
		return false;
	}
	// 〈〉を見つけたらすぐ隠す（位置が決まってから出す）
	function setup(doc) {
		var st = doc.__tieraArrows;
		if (st) return st;
		st = doc.__tieraArrows = { last: null, placed: null, dxP: 0, dxN: 0, t0: Date.now() };
		var s = doc.createElement('style');
		s.id = 'tiera-arrows-css';
		s.textContent = CSS;
		(doc.head || doc.documentElement).appendChild(s);
		doc.documentElement.classList.add('tiera-arrows-wait');
		// 閉じた本（表紙・裏表紙）のときに本を触ったら、すぐ〈〉を消す（2026-11-25 5回目）。
		// 21回目：表紙・裏表紙でも見開きと同じ位置に置くとき（CLOSED_AS_OPEN）は、開いても位置が変わらないので消さない
		var busy = function (e) {
			if (CLOSED_AS_OPEN || !st.closed || !(st.dxP || st.dxN) || !ARROW_MOVE) return;
			if (e.type === 'pointermove' && !e.buttons) return;
			st.busyUntil = Date.now() + BUSY_MS;
			doc.documentElement.classList.add('tiera-arrows-wait');
		};
		['pointerdown', 'mousedown', 'touchstart', 'keydown', 'wheel', 'pointermove'].forEach(function (t) {
			doc.addEventListener(t, busy, { capture: true, passive: true });
		});
		return st;
	}
	/* ===================== 〈〉の押せる範囲：正方形のボタン（19回目） ===================== */
	// 〈〉の箱と中の部品をまとめた外側の四角（本の文書の画面で）
	function outerRect(el) {
		var r = el.getBoundingClientRect(), L = r.left, T = r.top, R = r.right, B = r.bottom;
		var cs = el.querySelectorAll('*');
		for (var i = 0; i < cs.length; i++) {
			var c = cs[i].getBoundingClientRect();
			if (!c.width || !c.height) continue;
			L = Math.min(L, c.left); T = Math.min(T, c.top); R = Math.max(R, c.right); B = Math.max(B, c.bottom);
		}
		return { left: L, top: T, right: R, bottom: B, width: R - L, height: B - T };
	}
	// 〈〉が見えているか（display:none・visibility:hidden・大きさなし は見えていない。位置待ちの opacity:0 は見えている扱い＝今までどおり押せる）
	function arrowShown(el) {
		if (!el || !el.isConnected || !el.getClientRects().length) return false;
		var w = el.ownerDocument.defaultView;
		for (var e = el; e && e.nodeType === 1; e = e.parentElement) {
			var cs = w.getComputedStyle(e);
			if (cs.display === 'none' || cs.visibility === 'hidden') return false;
		}
		return true;
	}
	// 正方形のボタンを押したら、〈〉のリンクを押したことにする（プラグインが click 以外で受けていても届くよう、順に送る）
	function pressArrow(el) {
		var a = el.querySelector('a') || el, doc = a.ownerDocument, w = doc.defaultView;
		var r = a.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2;
		var o = { bubbles: true, cancelable: true, view: w, clientX: x, clientY: y, button: 0 };
		try { if (w.PointerEvent) a.dispatchEvent(new w.PointerEvent('pointerdown', Object.assign({ pointerId: 1, isPrimary: true, buttons: 1 }, o))); } catch (e) {}
		a.dispatchEvent(new w.MouseEvent('mousedown', Object.assign({ buttons: 1 }, o)));
		try { if (w.PointerEvent) a.dispatchEvent(new w.PointerEvent('pointerup', Object.assign({ pointerId: 1, isPrimary: true, buttons: 0 }, o))); } catch (e) {}
		a.dispatchEvent(new w.MouseEvent('mouseup', o));
		a.dispatchEvent(new w.MouseEvent('click', o));
	}
	function hitBox(el, maxRight) {
		var doc = el.ownerDocument, k = /next/.test(el.className) ? 'next' : 'prev';
		var hb = doc.__tieraHit && doc.__tieraHit[k];
		if (!hb || !hb.isConnected) {
			doc.__tieraHit = doc.__tieraHit || {};
			hb = doc.__tieraHit[k] = doc.createElement('div');
			hb.className = 'tiera-hitbox tiera-hitbox-' + k;
			hb.setAttribute('aria-hidden', 'true');   // キーボード・読み上げは今までどおり〈〉のリンクで
			// この上で押し始めた操作は本に伝えない（ページをめくるドラッグが始まらないように）。押したら〈〉を押したことにする
			['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'mouseup', 'touchend', 'pointermove', 'mousemove', 'touchmove'].forEach(function (t) {
				hb.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true });
			});
			hb.addEventListener('click', function (e) {
				e.preventDefault(); e.stopPropagation();
				var cur = doc.querySelector(k === 'next' ? NEXT_SEL : PREV_SEL);
				if (cur) pressArrow(cur);
			});
			doc.body.appendChild(hb);
		}
		if (!arrowShown(el)) { hb.style.display = 'none'; return; }
		var R = outerRect(el);
		if (!R.width || !R.height) { hb.style.display = 'none'; return; }
		var side = Math.max(R.width, R.height);
		// 右の限り：〈 がもう本に重なっているとき（スマホでプラグインの元の位置のまま）は、本の手前で止めない
		var lim = maxRight < R.right ? Math.max(R.left + side, R.right) : maxRight;
		// 右に入りきらないときは、正方形のまま左へずらす（画面の左端より左には出さない）
		var x0 = Math.max(0, Math.min(R.left, lim - side));
		var y0 = (R.top + R.bottom) / 2 - side / 2;
		var key = [x0, y0, side].map(function (v) { return v.toFixed(1); }).join(',');
		hb.style.display = '';
		if (hb.__key === key) return;
		hb.__key = key;
		hb.style.width = side.toFixed(1) + 'px';
		hb.style.height = side.toFixed(1) + 'px';
		hb.style.transform = 'translate(' + x0.toFixed(1) + 'px,' + y0.toFixed(1) + 'px)';
		log('押せる範囲', k, Math.round(x0), Math.round(y0), Math.round(side));
	}
	function shift(el, dx, dy) {
		dy = dy || 0;
		if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) el.style.removeProperty('translate');
		else el.style.setProperty('translate', dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px', 'important');
	}

	/* ===================== ブックマーク（目次）のボタンを画面の上のまん中に（8回目） ===================== */
	// ページ本体にボタンを1つ作り、押したら本のツールバーの目次のボタン（.cmdToc）を押す
	var tocBtn = null, tocDoc = null, tocInfo = null, tocCur = null;
	function ensureTopCss() {
		var d = top.document;
		if (d.getElementById('tiera-close-css')) return;
		var s = d.createElement('style');
		s.id = 'tiera-close-css';
		s.textContent = TOP_CSS;
		(d.head || d.documentElement).appendChild(s);
	}
	function tocButton() {
		if (tocBtn && tocBtn.isConnected) return tocBtn;
		ensureTopCss();
		var d = top.document;
		tocBtn = d.createElement('button');
		tocBtn.type = 'button';
		tocBtn.className = 'tiera-toc-btn';
		if (TEXT_LABELS) {
			tocBtn.classList.add('tiera-label');
			tocBtn.textContent = TOC_LABEL;   // 21回目：文字のボタン
		} else {
			tocBtn.setAttribute('aria-label', '目次');
			tocBtn.title = '目次';
			tocBtn.innerHTML = '<svg viewBox="0 0 14 16" aria-hidden="true"><path d="M1 0h12v16l-6-4.2L1 16z" fill="currentColor"/></svg>';
		}
		tocBtn.addEventListener('click', function (e) {
			e.preventDefault();
			e.stopPropagation();
			var b = tocDoc && tocDoc.querySelector('.widToolbar .cmdToc');
			if (b) b.click();
		});
		d.body.appendChild(tocBtn);
		return tocBtn;
	}
	// ボタンの大きさ（文字のボタンは文字に合わせた大きさ。測れないときは設定の値）
	function tocSize(b) {
		var w = b.offsetWidth || TOC_BTN_W, h = b.offsetHeight || TOC_BTN_H;
		return { w: w, h: h };
	}
	// ボタンの中心を (x, y)（ページ本体の画面で）に置く。高さが入りきらないときは小さくする
	function placeToc(doc, x, y, room) {
		if (!BAR_MOVE) return;
		var b = tocButton();
		tocDoc = doc;
		tocInfo = tocCur;
		b.classList.add('is-shown');   // 先に出して大きさを測る（同じ描画の中で置くので、動いて見えない）
		var z = tocSize(b);
		var sc = room && room < z.h + 8 ? Math.max(0.5, (room - 8) / z.h) : 1;
		b.style.transform = 'translate(' + (x - z.w / 2).toFixed(1) + 'px,' + (y - z.h / 2).toFixed(1) + 'px)' + (sc < 1 ? ' scale(' + sc.toFixed(3) + ')' : '');
		b.__tieraScale = sc;
	}

	/* ===================== 目次（10回目） ===================== */
	// 目次の見出し（「目次」の文字。functions.php が「Table of contents」から書き換えている）と、目次の箱
	var TOC_TITLE_RE = /^(table of contents|目次)$/i;
	function tocParts(doc) {
		var st = doc.__tieraToc || (doc.__tieraToc = {});
		if (!st.title || !st.title.isConnected) {
			st.title = null;
			if (!doc.body || Date.now() - (st.searched || 0) < 300) return null;   // 探すのは 0.3 秒に1回まで
			st.searched = Date.now();
			var w = doc.createTreeWalker(doc.body, 4, null), n;
			while ((n = w.nextNode())) {
				if (TOC_TITLE_RE.test((n.nodeValue || '').trim()) && n.parentElement && !n.parentElement.closest('.widToolbar')) { st.title = n.parentElement; break; }
			}
			st.panel = null; st.x = null;
		}
		if (!st.title) return null;
		// 目次の箱：見出しから上にたどって、高さ 150px 以上になった所。
		// 11回目：画面の半分より広い・画面とほぼ同じ高さの箱は目次の箱ではない（本の表示部分など）ので使わない
		//   （10回目はそれを目次の箱と取り違えて、ブックマークのボタンが全部切り取られ、本の後ろに隠れたように見えた）
		if (!st.panel || !st.panel.isConnected || !st.panelOk) {
			st.panel = null; st.panelOk = false;
			var el = st.title, vw = doc.defaultView.innerWidth, vh = doc.defaultView.innerHeight;
			for (var up = 0; up < 8 && el && el !== doc.body; up++) {
				var r = el.getBoundingClientRect();
				if (r.height >= 150) {
					// 14回目：スマホでは目次が画面の約7割の幅になり、0.6 では目次の箱と認めず、ボタンが目次の前に出ていた。
					//   画面とほぼ同じ大きさ（横 9 割以上・縦 95% 以上）の箱だけを除く
					if (r.width < vw * 0.9 && r.height < vh * 0.95) { st.panel = el; st.panelOk = true; el.classList.add('tiera-toc-panel'); }
					break;
				}
				el = el.parentElement;
			}
		}
		// 右上の×：見出しの近く（3段まで上の箱の中）で、class に close が入るか「×」の文字の、いちばん小さい部品
		if (!st.x || !st.x.isConnected) {
			st.x = null;
			var box = st.title, best = null, bestA = 1e9;
			for (var k = 0; k < 3 && box && box !== doc.body; k++) {
				var cs = box.querySelectorAll('a, button, span, div, i');
				for (var i = 0; i < cs.length; i++) {
					var c = cs[i];
					var cls = (typeof c.className === 'string') ? c.className : '';
					var txt = (c.textContent || '').trim();
					if (!(/close|times/i.test(cls) || txt === '×' || txt === '✕')) continue;
					if (!c.getClientRects().length) continue;
					var cr = c.getBoundingClientRect(), a = cr.width * cr.height;
					if (a > 0 && a < bestA) { best = c; bestA = a; }
				}
				if (best) break;
				box = box.parentElement;
			}
			if (best) {
				// アイコン（i）なら、押せる親（a・button・span）に付ける
				var target = best.tagName === 'I' && best.parentElement && /^(A|BUTTON|SPAN)$/.test(best.parentElement.tagName) ? best.parentElement : best;
				target.classList.add('tiera-toc-x');
				st.x = target;
			}
		}
		return st;
	}
	// 目次が開いているか（見出しが見えていて、目次の箱が画面の中にある）
	function tocOpen(t) {
		var ti = t.title;
		if (!ti || !ti.getClientRects().length) return false;
		try { if (ti.checkVisibility && !ti.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false; } catch (e) {}
		var r = t.panel.getBoundingClientRect(), w = ti.ownerDocument.defaultView;
		return r.width > 0 && r.right > 0 && r.left < w.innerWidth && r.bottom > 0 && r.top < w.innerHeight;
	}
	// 目次の右上の×の位置を見出しにそろえる（11回目）：上下は「目次」の文字のまん中、右は見出しの左の余白と同じだけ内側
	function alignTocX(t) {
		var x = t.x, ti = t.title, p = t.panel;
		if (!x || !x.isConnected || !x.getClientRects().length) return;
		var xr = x.getBoundingClientRect(), tr = ti.getBoundingClientRect(), pr = p.getBoundingClientRect();
		var dx0 = x.__tieraDx || 0, dy0 = x.__tieraDy || 0;
		var pad = Math.max(4, tr.left - pr.left);                       // 見出しの左の余白
		var dx = (pr.right - pad) - (xr.right - dx0);
		var dy = (tr.top + tr.bottom) / 2 - ((xr.top + xr.bottom) / 2 - dy0);
		if (Math.abs(dx) > 40 || Math.abs(dy) > 40) return;           // 大きく動かすことになるときは、見つけた部品が違うので動かさない
		if (Math.abs(dx - dx0) >= 0.5 || Math.abs(dy - dy0) >= 0.5) {
			x.style.setProperty('translate', dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px', 'important');
			x.__tieraDx = dx; x.__tieraDy = dy;
		}
	}
	// スマホでは目次を画面のまん中に（16回目）。左右・上下とも、見えている画面のまん中に目次の箱の中心をそろえる
	function centerToc(p) {
		if (!SP_TOC_CENTER) return;
		var dx0 = p.__tieraDx || 0, dy0 = p.__tieraDy || 0, dx = 0, dy = 0;
		if (top.innerWidth <= SP_WIDTH) {
			var r = p.getBoundingClientRect();
			var fr = tocInfo.frame ? tocInfo.frame.getBoundingClientRect() : { left: tocInfo.ox, top: tocInfo.oy };
			var cx = top.innerWidth / 2 - fr.left, cy = top.innerHeight / 2 - fr.top;   // 画面のまん中（本の文書の画面で）
			dx = cx - ((r.left + r.right) / 2 - dx0);
			dy = cy - ((r.top + r.bottom) / 2 - dy0);
		}
		if (Math.abs(dx - dx0) >= 0.5 || Math.abs(dy - dy0) >= 0.5) {
			if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) p.style.removeProperty('translate');
			else p.style.setProperty('translate', dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px', 'important');
			p.__tieraDx = dx; p.__tieraDy = dy;
		}
	}
	// 目次が開いている間は、ブックマークのボタンを目次の後ろにする（目次と重なる所を切り取る。そこを押すと目次に届く）
	function tocClip() {
		try {
			var b = tocBtn;
			if (!b || !b.classList.contains('is-shown') || !tocDoc || !tocInfo) { if (b) b.style.removeProperty('clip-path'); return; }
			var t = tocParts(tocDoc);
			var p = t && t.panel;
			if (!p || !tocOpen(t)) { b.style.removeProperty('clip-path'); return; }
			centerToc(p);
			alignTocX(t);
			var pr = p.getBoundingClientRect(), br = b.getBoundingClientRect();
			var fr = tocInfo.frame ? tocInfo.frame.getBoundingClientRect() : { left: tocInfo.ox, top: tocInfo.oy };
			var ox = tocInfo.frame ? fr.left + tocInfo.frame.clientLeft : tocInfo.ox, oy = tocInfo.frame ? fr.top + tocInfo.frame.clientTop : tocInfo.oy;
			var L = pr.left + ox, T = pr.top + oy, Rr = pr.right + ox, B = pr.bottom + oy;
			if (Rr <= br.left || L >= br.right || B <= br.top || T >= br.bottom) { b.style.removeProperty('clip-path'); return; }
			var sc = b.__tieraScale || 1, z = tocSize(b), s1 = Math.max(z.w, z.h);
			var x1 = (L - br.left) / sc, y1 = (T - br.top) / sc, x2 = (Rr - br.left) / sc, y2 = (B - br.top) / sc;
			var f = function (v) { return v.toFixed(1); };
			b.style.setProperty('clip-path', "path(evenodd, 'M-20 -20H" + (s1 + 20) + "V" + (s1 + 20) + "H-20Z M" + f(x1) + " " + f(y1) + "H" + f(x2) + "V" + f(y2) + "H" + f(x1) + "Z')");
		} catch (e) {}
	}
	(function loop() {
		tocClip();
		(window.requestAnimationFrame || function (f) { setTimeout(f, 50); })(loop);
	})();
	function hideToc() {
		if (tocBtn) tocBtn.classList.remove('is-shown');
	}

	/* ===================== ×（閉じる）を画面の下のまん中に（6回目） ===================== */
	// ×はページ本体の文書にある。左右は画面のまん中、上下は本の下の空きのまん中（cy）。
	// 本の下に入りきらないときは小さくする（最小 0.6 倍）
	// 21回目：TEXT_LABELS のときは「閉じる」の文字のボタンにする（tiera-label を付ける。見た目は TOP_CSS）
	function labelClose(el) {
		if (!TEXT_LABELS || el.classList.contains('tiera-label')) return;
		el.classList.add('tiera-label');
		el.setAttribute('role', 'button');
		el.setAttribute('aria-label', CLOSE_LABEL);
		el.setAttribute('title', CLOSE_LABEL);
		if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
		el.addEventListener('keydown', function (e) {
			if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
		});
	}
	function placeClose(cy, room) {
		if (!CLOSE_MOVE) return;
		ensureTopCss();
		var d = top.document;
		var els = d.querySelectorAll(CLOSE_SEL);
		for (var i = 0; i < els.length; i++) {
			var el = els[i];
			labelClose(el);
			if (!el.getClientRects().length) continue;
			var r = el.getBoundingClientRect();
			var sc = el.__tieraScale || 1;
			var h0 = r.height / sc;                         // 元の高さ
			var nsc = Math.max(0.6, Math.min(1, room ? (room - 4) / h0 : 1));
			if (Math.abs(nsc - sc) > 0.01) {
				if (nsc >= 0.999) el.style.removeProperty('scale'); else el.style.setProperty('scale', nsc.toFixed(3), 'important');
				el.__tieraScale = nsc;
			}
			// scale は中心を軸にするので、中心の位置は変わらない
			var dx0 = el.__tieraDx || 0, dy0 = el.__tieraDy || 0;
			var cx0 = (r.left + r.right) / 2 - dx0, cy0 = (r.top + r.bottom) / 2 - dy0;
			var dx = top.innerWidth / 2 - cx0, dy = cy - cy0;
			if (Math.abs(dx - dx0) >= 0.5 || Math.abs(dy - dy0) >= 0.5) {
				shift(el, dx, dy);
				el.__tieraDx = dx; el.__tieraDy = dy;
			}
			el.__tieraPlaced = true;
		}
		d.documentElement.classList.remove('tiera-close-wait');
	}
	// ×が出たら、置き場所が決まるまで隠す。決まらなくても CLOSE_LIMIT ミリ秒たったら必ず出す（×が押せなくならないように）
	var CLOSE_LIMIT = 3000;
	function watchClose() {
		if (!CLOSE_MOVE) return;
		ensureTopCss();
		var d = top.document;
		var el = d.querySelector(CLOSE_SEL);
		if (el) labelClose(el);
		if (!el || el.__tieraPlaced) return;
		if (!el.__tieraSeen) el.__tieraSeen = Date.now();
		d.documentElement.classList.toggle('tiera-close-wait', Date.now() - el.__tieraSeen < CLOSE_LIMIT);
	}

	function place(info) {
		var doc = info.doc;
		var prev = doc.querySelector(PREV_SEL);
		var next = doc.querySelector(NEXT_SEL);
		if (!prev || !next) return;
		var win = doc.defaultView, root = doc.documentElement;

		var st = setup(doc);
		// プラグインが〈〉を作り直したときも印を付け直す
		if (!prev.classList.contains('tiera-arrow')) { prev.classList.add('tiera-arrow'); st.dxP = 0; st.placed = null; }
		if (!next.classList.contains('tiera-arrow')) { next.classList.add('tiera-arrow'); st.dxN = 0; st.placed = null; }
		function show() { root.classList.remove('tiera-arrows-wait'); }
		// 20回目：スマホでは〈〉を消す（画面の幅はページ本体で見る。向きを変えたときも毎回見直す）
		var spNo = SP_HIDE_ARROWS && top.innerWidth <= SP_WIDTH;
		if (root.classList.contains('tiera-sp-noarrows') !== spNo) root.classList.toggle('tiera-sp-noarrows', spNo);
		if (spNo && HIT_SQUARE && doc.__tieraHit) { ['prev', 'next'].forEach(function (k) { if (doc.__tieraHit[k]) doc.__tieraHit[k].style.display = 'none'; }); }
		function hide() { root.classList.add('tiera-arrows-wait'); }

		var vw = win.innerWidth, vh = win.innerHeight;
		if (vw < 100 || vh < 100) return;   // 本を閉じている
		var cx = vw / 2;

		// 傾いていないページの箱：高さ（ページの大きさ）と、まん中から遠いほうの端までの長さ、ページの下端
		var list = [], far = 0, ph = 0, pb = 0, pt = 1e9;
		pageBoxes(doc, 0, 0, 0, list);
		for (var i = 0; i < list.length; i++) {
			var b = list[i];
			if (Math.abs(b.w / b.h - PAGE_RATIO) > RATIO_TOL) continue;   // めくっている途中の紙
			ph = Math.max(ph, b.h);
			var mx = (b.l + b.r) / 2;
			if (mx < 0 || mx > vw) continue;                            // 画面の外のページ（シングルページの反対側など）
			far = Math.max(far, cx - b.l, b.r - cx);
			pb = Math.max(pb, b.b);
			pt = Math.min(pt, b.t);
		}
		// ページの大きさを覚えておく（画面の高さに対する割合。本を開き直したときも使う）
		// 表紙・裏表紙（閉じた本）：1ページだけが画面のまん中。開いているとき：背がまん中で、左右に1ページずつ
		var pi = pageInfo(doc);
		// ページ番号がまだ出ていないときは、閉じた本か開いた本か分からないので待つ（2 秒たったら開いた本として置く）
		if (!pi && st.placed === null && Date.now() - st.t0 < 2000) return;
		var closed = !!(pi && (pi.cur <= 1 || pi.cur >= pi.total));
		if (ph) top.__tieraPageH = ph / vh;
		// 15回目：見積もりは「高さで決まる大きさ」と「幅で決まる大きさ」の小さいほう
		//   （スマホの表紙では高さだけで見積もって本を大きく見誤り、ブックマークが上・×が下にずれていた）
		var pageH = ph || Math.min((top.__tieraPageH || PAGE_H) * vh, PAGE_W * vw / PAGE_RATIO);
		var pageW = pageH * PAGE_RATIO;
		st.closed = closed;
		// 21回目：開いた本で測った「まん中から本の端まで」を、画面の高さに対する割合で覚える（表紙・裏表紙でも同じ位置に置くため）
		if (!closed && far && pi) top.__tieraHalfR = far / vh;
		var halfOpen = top.__tieraHalfR ? top.__tieraHalfR * vh : pageW;
		var asOpen = closed && CLOSED_AS_OPEN;
		var half = closed ? (asOpen ? halfOpen : pageW / 2) : (far || pageW);
		// 本の上端・下端（本の文書の画面で）。開いた本はページの箱から測り、上寄りの分を覚えておく。
		// 表紙（ページの箱がない）は、覚えた分（まだなら PAGE_SHIFT）だけ上寄りとして見積もる
		// （9回目：前は表紙を画面の上下のまん中と見積もっていたので、表紙のとき本が下がらず、ブックマークが本に重なった）
		var bookTop, bookBottom;
		if (pt < 1e9 && pb && !closed) {
			bookTop = pt; bookBottom = pb;
			top.__tieraPageShift = (pt + pb) / 2 - vh / 2;
		} else {
			var mid = vh / 2 + (top.__tieraPageShift != null ? top.__tieraPageShift : PAGE_SHIFT);
			bookTop = mid - pageH / 2; bookBottom = mid + pageH / 2;
		}

		if (!st.logged) {
			st.logged = true;
			if (top.console) top.console.log('[tiera-arrows] 〈〉あり・ページの箱 ' + list.length + '・ページ ' + (pi ? pi.cur + '/' + pi.total : '不明') + '・本の半分 ' + Math.round(half) + 'px・ツールバー ' + (doc.querySelector('.widToolbar') ? 'あり' : 'なし') + '・× ' + (top.document.querySelector(CLOSE_SEL) ? 'あり' : 'なし'));
		}
		// 位置が変わるときは 2 回続けて同じ値になってから動かす（めくっている間は動かさない）。最初の1回はすぐ置く
		// 21回目：表紙・裏表紙でも見開きと同じ位置に置くときは、開いた本と同じ印（'o'）にする（めくっても置き直さない）
		var key0 = (closed && !asOpen ? 'c' : 'o') + Math.round(half);
		var same = st.last !== null && st.last === key0;
		// 17回目：表紙・裏表紙からめくるとき・そこへ戻るときは、〈〉の位置が変わる。めくっている紙（傾いた箱）がなくなり、
		//   位置の計算が SETTLE_MS 変わらなくなるまで、〈〉を出さない（途中で一度出て、また消える＝点滅していた）
		var now = Date.now();
		if (!same) st.changedAt = now;
		if (st.placed !== null && st.key0 && key0 !== st.key0 && (key0.charAt(0) === 'c' || st.key0.charAt(0) === 'c')) st.trans = true;
		var flipping = false;
		for (var q = 0; q < list.length; q++) if (Math.abs(list[q].w / list[q].h - PAGE_RATIO) > RATIO_TOL) { flipping = true; break; }
		if (flipping) st.changedAt = now;
		var settled = now - (st.changedAt || 0) >= SETTLE_MS;
		st.last = key0;
		var moved = !!(st.dxP || st.dxN);
		var over = moved && (overlaps(list, prev) || overlaps(list, next));
		if (st.placed !== null && (over || key0 !== st.key0 || st.trans)) hide();
		// 19回目：押せる範囲（正方形）。〈 は本の左端の手前まで、〉は画面の右端まで
		if (HIT_SQUARE) { st.hitL = cx - half - HIT_BOOK_GAP; st.hitR = vw; }
		if (st.placed !== null && (!same || (st.trans && !settled))) return;

		// 〈〉：ずらす前の位置（今ずらしている分を引く）
		var pr = prev.getBoundingClientRect(), nr = next.getBoundingClientRect();
		var p0 = pr.left - st.dxP, n0 = nr.left - st.dxN;
		var dxP = 0, dxN = 0;
		if (ARROW_MOVE) {
			var pl = cx - half - ARROW_GAP - pr.width;   // 本のすぐ横に置いたときの〈 の左端
			var nl = cx + half + ARROW_GAP;              // 同じく〉の左端
			dxP = pl - p0; dxN = nl - n0;
			if (dxP < 0 || dxN > 0 || pl < ARROW_EDGE || nl + nr.width > vw - ARROW_EDGE) {
				// 本の横に入らない（または元の位置のほうが本に近い）：今までどおり
				dxP = 0; dxN = 0;
			}
			dxP *= ARROW_MID; dxN *= ARROW_MID;          // 画面の端と本のすぐ横の間（6回目）
		}
		var key = Math.round(dxP) + ',' + Math.round(dxN);
		if (st.placed !== key) {
			shift(prev, dxP);
			shift(next, dxN);
			st.dxP = dxP; st.dxN = dxN; st.placed = key;
			over = !!(dxP || dxN) && (overlaps(list, prev) || overlaps(list, next));
			log('置いた', closed ? '閉じた本' : '開いた本', '本の半分', Math.round(half), '〈 ずらし', Math.round(dxP), '〉ずらし', Math.round(dxN));
		}
		if (key0 !== st.key0) st.busyUntil = 0;          // 開いた・閉じた：置き直したので出してよい
		st.key0 = key0;
		st.trans = false;                                 // ここまで来たら位置は確定（17回目）
		var busyNow = !!(st.busyUntil && Date.now() < st.busyUntil);
		if (over || busyNow) hide(); else show();
		if (HIT_SQUARE) { hitBox(prev, st.hitL); hitBox(next, st.hitR); }

		// 本を下げる（8回目）：本の iframe ごと下にずらし、本を画面の上下のまん中に置く
		// （プラグインは本の下にツールバーの場所を空けて、本を上寄りに置いている。上にブックマークを置くので、上下を同じだけ空ける）
		var frame = info.frame, d0 = st.down || 0, down = 0;
		if (BOOK_DOWN && frame) {
			down = Math.max(0, ((vh - bookBottom) - bookTop) / 2);
			if (Math.abs(down - d0) >= 0.5) {
				if (down < 0.5) frame.style.removeProperty('translate');
				else frame.style.setProperty('translate', '0px ' + down.toFixed(1) + 'px', 'important');
				st.down = down;
			} else down = d0;
		}
		var oy = info.oy - d0 + down;                     // 本の文書の上端の、ページ本体の画面での位置

		// ブックマークのボタン：画面の上のまん中（画面の上端と本の上端の間）
		var bt = oy + bookTop;                            // 本の上端（ページ本体の画面で）
		tocCur = info;
		placeToc(doc, info.ox + cx, bt / 2, bt);
		tocParts(doc);   // 目次の×を大きくする（目次を開いたときに×を見つけて印を付ける）
		// 本の iframe を下げると、上に空いた所が iframe の外になる。iframe の地の色が付いているときは、同じ色で埋める
		if (frame) {
			var bg = '';
			try { bg = doc.defaultView.getComputedStyle(doc.body).backgroundColor; } catch (e) {}
			if (!bg || /rgba\(.*,\s*0\)$|transparent/.test(bg)) { try { bg = doc.defaultView.getComputedStyle(doc.documentElement).backgroundColor; } catch (e) {} }
			if (down >= 0.5 && bg && !/rgba\(.*,\s*0\)$|transparent/.test(bg)) frame.style.setProperty('box-shadow', '0 ' + (-down).toFixed(1) + 'px 0 0 ' + bg, 'important');
			else frame.style.removeProperty('box-shadow');
		}

		// ×：画面の下のまん中（本の下端と画面の下端の間）
		var topVh = top.innerHeight, bb = oy + bookBottom;
		placeClose((bb + topVh) / 2, topVh - bb > 20 ? topVh - bb : 0);
	}

	// 重なりの確かめだけは、画面を描くたびに行う（めくれ始めた紙に〈〉が一瞬でも見えないように）
	function guard(doc) {
		if (doc.__tieraArrowsGuard) return;
		doc.__tieraArrowsGuard = true;
		var w = doc.defaultView, raf = (w && w.requestAnimationFrame) ? w.requestAnimationFrame.bind(w) : null;
		if (!raf) return;
		(function frame() {
			try {
				var st = doc.__tieraArrows;
				if (st && st.placed !== null && ARROW_MOVE && (st.dxP || st.dxN)) {
					var prev = doc.querySelector(PREV_SEL), next = doc.querySelector(NEXT_SEL);
					if (prev && next) {
						var list = [];
						pageBoxes(doc, 0, 0, 0, list);
						if (overlaps(list, prev) || overlaps(list, next)) doc.documentElement.classList.add('tiera-arrows-wait');
					}
				}
			} catch (e) {}
			raf(frame);
		})();
	}

	function tick() {
		var ds = bookDocs();
		for (var i = 0; i < ds.length; i++) {
			try { place(ds[i]); guard(ds[i].doc); } catch (e) { log(e); }
		}
		if (!ds.length) hideToc();
		watchClose();
		watchFrames(top.document, 0);
	}

	// 本の iframe の中身ができた瞬間（画面に描かれる前）に〈〉を隠して置くため、iframe の中の変化を見張る。
	// 最初に置けたら見張りをやめる（あとは STEP ごとに測るだけ）
	function watchFrames(d, depth) {
		if (depth >= 3 || !win0.MutationObserver) return;
		var fs = d.querySelectorAll('iframe');
		for (var i = 0; i < fs.length; i++) {
			try {
				var cd = fs[i].contentDocument;
				if (!cd || !cd.documentElement || cd.__tieraArrowsObs) continue;
				cd.__tieraArrowsObs = true;
				(function (doc) {
					var mo = new win0.MutationObserver(function () {
						try {
							if (!doc.querySelector(PREV_SEL)) return;
							var all = bookDocs();
							for (var k = 0; k < all.length; k++) if (all[k].doc === doc) place(all[k]);
							if (doc.__tieraArrows && doc.__tieraArrows.placed !== null) mo.disconnect();
						} catch (e) {}
					});
					mo.observe(doc.documentElement, { childList: true, subtree: true });
				})(cd);
				watchFrames(cd, depth + 1);
			} catch (e) {}
		}
	}
	var win0 = window;
	if (win0.MutationObserver && document.body) {
		new win0.MutationObserver(function () { watchFrames(top.document, 0); }).observe(document.body, { childList: true, subtree: true });
	}
	tick();
	setInterval(tick, STEP);
})();