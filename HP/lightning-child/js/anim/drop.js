/**
 * 絵本のページの動き：「07｜となりの席」（9ページ目）ボールを U に入れる遊び
 * 2026-11-18 作成（ボールが順番に落ちて消える形）… 2026-11-19 5回目「＋」の輝き
 * 2026-11-24 6回目：イラストを新しい絵（パワーポイント）に変えて作り直した … 9回目：スイッチを「レバー」に
 * 2026-11-25 10回目：上の人の確認（11/24 追記）の No.36〜43 に対応
 *   - No.36 U に入ったボールは消えたまま。3つとも入れたら、3つそろって上にふわっと戻る（復活）
 *   - No.37 板を広く（68 → 96）、全体の幅も広く（ボール・板・U・レバーの列の間 約 99 → 120）。ボールの大きさはそのまま
 *     絵の高さは、ほかのページとそろえた（絵全体を 38 下げた。文字の位置はどのページも同じで、変えていない）
 *     そのあと（09:22）ボールと板だけ少し上げた（段の間をそろえる。レバー・U・人はそのまま）
 *   - No.38 まん中の板に乗ったボールは止まらず、ボールの重みで板がゆっくり傾いて、ゆっくり転がり落ちる
 *   - No.39 ページの「＋」3つ（光る）はなくした（PDF からも消す）。ねらった U に入ったときに、U のまわりに「＋」が3つ光る
 *   - No.41 レバーを 1.35 倍に（位置も少し下へ）
 *   - No.42 押したレバーは倒れたまま（そのボールが消えている間はずっと）。3つ復活したときに3本そろって起きる。
 *           ボールが動いている間は、ほかのレバーも押せない（前の「押したのを覚えておいて次に落とす」はやめた）
 *   - No.43 人を左右に置く。ねらった U に入ったら ばんざい、外れたら（グレーの U）首を傾ける
 *   - PDF の絵は、この動きの最初の場面（t=0）と同じ絵に描き替える（pdf-page9-seesaw.py）。
 *     動く物は、PDF の同じ位置を背景の色で隠してから描く（今までと同じやり方）
 * 2026-11-25 11回目（夕方）：人の位置を変えた
 *   - 青＝左のレバーの左・緑＝右のレバーの右。首（体の上）がレバーの土台の高さ（土台のまん中 y 785）に来るように下げた
 *   - むらさき＝緑の人の右下（本文の1〜2行目の右）。首を傾けるときは、緑と同じく左へ
 *   - PDF の9ページ目も同じ位置に描き替えた（PDF と同時に差し替える）
 * 2026-11-25 12回目（17:40）：緑とむらさきの位置を入れ替えて、緑を消した
 *   - 人は2人：青＝左のレバーの左・むらさき＝右のレバーの右（どちらも首がレバーの土台の高さ）。PDF も同じ（同時に差し替える）
 * 2026-12-02 13回目（ユーザーの指示）：3つ目のボールが消えたら、花火を1つ上げる
 *   - （15回目で変更。下の 15回目を参照）3つとも、ねらった U（色の付いた U）に入ったら成功：花火が色とりどりに開く（ボールの色と「＋」の色）。人は ばんざい
 *   - 1つでもグレーの U に入ったら失敗：花火は上がるが、色が出ない（開く所で、煙がふわっと広がって消えるだけ）。人は首を傾ける
 *   - 花火が終わってから、今までどおり3つのボールが上にふわっと戻る（そのぶん戻るのが遅くなる）
 *   - 花火は、まん中の板の下から上がり（板の後ろを通る）、ピンク（赤）のボールのあった所で開く。PDF の絵は変えない
 *   - 設定は下の FW_…（FW_ON を false にすると花火なし＝前と同じ）
 * 2026-12-02 14回目（ユーザーの指示）：花火の開く所を、ピンク（赤）のボールのまん中に（前は少し下）。
 *   失敗のときは煙だけにした（灰色の火花は出さない）
 * 2026-12-02 15回目（ユーザーの指示）：成功した数で、花火の輪の大きさ（広がり）を変える（粒の数は同じ）
 *   - 1個：今の 0.6 倍の広さ／2個：今の大きさ／3個：今の 1.4 倍の広さ（FW_SCALE）。どれも色付き。人は ばんざい
 *   - 0個（全部グレーの U）：失敗。煙だけ。人は首を傾ける
 *   - 煙は2案（FW_SMOKE）。'B'＝ぽふっ（上がった玉が灰色になってしぼみ、少し落ちてから濃い煙がもくもく）／'A'＝もくもく（灰色の雲が4つ、ふくらみながら上へ）
 * 2026-12-02 16回目（ユーザーの指示）：煙を、丸の重なりではなく1つの雲の形に（丸どうしの境目をなくし、外側だけ縁取り）。
 *   同じ丸を2回描く：①縁の色で少し太く（線）→ ②中の色で上に重ねる。重なった所の線は②で隠れ、外側の縁だけが残る。
 *   薄くするのは煙のまとまりごと（丸ごとに薄くすると、重なりが濃く見えて境目が出るため）
 *
 * ページ編集の HTML 部品：<div class="tiera-anim" data-anim="drop"></div>（箱はページ全体。今までと同じ）
 * 土台 js/tiera-anim.js は 2026-11-18 夕方の版を使う
 *
 * 動き
 * - 板3枚は、いつもシーソーのように小さく上下している
 * - レバーを押すと、レバーが右へ倒れて（倒れたまま）、その色のボールが落ちてくる。同時に、片方の U がボールと同じ色になり、
 *   もう片方はグレーになる（色の付いた U がねらう器）
 * - 板を触ると傾く。上の段の板はいつも内側（まん中）へ傾く。まん中の板は、触った位置（左半分・右半分）の側が下がる
 * - 上の段の板に落ちたボールは止まり、板を触ると転がる。まん中の板に落ちたボールは、乗った側へ板がゆっくり傾いて転がり落ちる
 *   （まん中の板を触れば、反対側へも落とせる）。まん中の板から落ちたボールは、その側の U に入る
 * - U に入ったボールは U ごと左右にゆらゆら揺れて、少しすると消える（消えたまま）
 *   ねらった U に入ったとき：U のまわりに「＋」が3つ光り、人が ばんざい。グレーの U に入ったとき：人が首を傾ける
 * - 3つ目が消えたら花火（13回目）→ 3つのボールが上の元の位置にふわっと戻り、倒れていたレバーも3本そろって起きる
 * - （見本ありにしたときだけ）触っていないときは、見本として自動で流れる（黄→左・ピンク→右・緑→左 → 復活 → …）
 * - ページが表示されるたびに、PDF と同じ絵（板は水平・ボールは上・U は 左＝黄／右＝グレー・レバーはまっすぐ）から始める
 * - 動きを減らす設定の端末では、PDF と同じ絵で止めて表示する
 *
 * HTML 部品に付けて設定を変えることもできる（付けなければ下の初期値）
 *   data-auto="on"      … 自動の見本を出す（初期値は見本なし）
 *
 * 色について：3D FlipBook は PDF の絵を元の色より少し暗く（約 98%）表示し、HTML の部品は元の色のまま表示する。
 * PDF の絵と重なる色は、本の中で見える色（PDF の色 × 0.981）にしてある
 */
tieraAnim.register('drop', {
	// 動かす範囲：ページ全体（座標はページ全体を 793.76×1122.56 としたもの）
	area: { left: 0, top: 0, width: 100, height: 100 },

	build: function (box, api, el) {
		var doc = api.doc || document;

		/* ===================== 設定 ===================== */
		var G = 900;              // 重力（大きいほど速く落ちる）
		var ROLL = 5 / 7;         // 板の上を転がるときの速さの割合（転がる玉）
		var LAND = 0.45;          // 板に落ちたとき、板に沿った速さが残る割合
		var FRICTION = 260;       // 上の段の板がほぼ水平のときに止まる強さ
		var STICK = 6;            // 上の段の板の傾きがこの角度（度）より小さいと、ボールは止まったまま
		var TILT = 22;            // 触ったときに傾く角度（度）：まん中の板
		var UP_BOOST = 2.0;       // 上の段の板を転がる勢いの倍率（まん中の板の中ほどまで飛べるように）
		var TILT_UP = 30;         // 同じく上の段の板
		var WEIGHT = 7;           // No.38 まん中の板：ボールが乗ると、その側へこの角度（度）までゆっくり傾く
		var WEIGHT_IN = 1.1;      //   傾ききるまでの秒数（ゆっくり）
		var M_LAND = 0.25;        //   まん中の板に落ちたときの勢いを弱める割合（勢いで反対の端まで転がり抜けないように）
		var TAP_HOLD = 0.8;       // 傾いたままの秒数（ボールが乗っている間は、降りるまでのばす。最大 TAP_MAX）
		var TAP_MAX = 2.6;
		var SPRING = 170, DAMP = 11;   // 板の動き（ばね）。シーソーのように少し行き過ぎて戻る
		var BOB = 2.5, BOB_P = 2.8;    // いつもの上下（度・1往復の秒数）
		var FIRST_WAIT = 1.0;     // 自動の見本：ページが表示されてから最初のレバーまで
		var AUTO_TAP = 0.55;      // 自動の見本：ボールが板の上で止まってから板が傾くまで
		var BETWEEN = 0.9;        // 自動の見本：ボールが消えてから次のレバーまで
		var BACK_TO_AUTO = 12;    // 触るのをやめてから自動の見本に戻るまでの秒数
		var HELP_AFTER = 8;       // （見本ありのとき）遊んでいる途中、ボールが板の上で止まったまま、この秒数触らなければ自動で傾ける
		var IN_U = 1.7;           // U に入ってから消え始めるまで（この間ゆらゆら揺れる）
		var FADE_OUT = 0.4, FADE_IN = 0.6;
		var REVIVE_WAIT = 0.7;    // No.36 3つ目が消えてから、3つそろって戻り始めるまで（花火なしのとき）
		var ROCK_DEG = [8, 13];   // U の揺れの大きさ（度。入ってきた勢いで変わる）
		var ROCK_T = 0.95, ROCK_TAU = 0.75;   // 揺れの1往復の秒数・おさまる速さ
		var LEVER_DEG = 28;       // レバーが倒れる角度（度。＋で右へ倒れる）
		var LEVER_IN = 0.1, LEVER_BACK = 0.35;   // 倒れる・起きる 秒数（No.42 倒れたら復活まで倒れたまま）
		// 花火（13回目）
		var FW_ON = true;         // false で花火なし（前と同じ）
		var FW_WAIT = 0.25;       // 3つ目が消えてから上がり始めるまで
		var FW_RISE = 0.85;       // 上がるのにかかる秒数
		var FW_Y0 = 735;          // 上がり始める高さ（まん中の板の下）
		var FW_SCALE = { 1: 0.6, 2: 1.0, 3: 1.4 };   // 15回目：成功した数 → 花火の輪の広さ（2個＝今の大きさ）
		var FW_SMOKE = 'B';       // 15回目：失敗の煙 'B'＝ぽふっ／'A'＝もくもく
		var FW_OK_LIFE = 1.8;     // 成功：開いてから消えるまで
		var FW_NG_LIFE = 1.6;     // 失敗（煙）：開く高さに着いてから消えるまで
		var FW_AFTER = 0.35;      // 花火が消えてから、ボールが戻り始めるまで
		var AUTO = !!(el && el.getAttribute('data-auto') === 'on');
		var SEQ = [{ k: 'y', side: 'L' }, { k: 'p', side: 'R' }, { k: 'g', side: 'L' }];   // 自動の見本の順番とねらう U

		/* ===================== 色（本の中で見える色） ===================== */
		var C = {
			bg: '#f5f1e7',       // 背景（PDF #faf6eb）
			plank: '#b9a38b',    // 板・レバーの台（PDF #bda68e）
			lever: '#9d866e',    // レバーの棒・台の溝（PDF #a08970）
			gray: '#a3a3a3',     // グレーの U（PDF #a6a6a6）
			plus: '#e5c380',     // 「＋」（PDF #e9c782）
			rocket: '#c9b79c',   // 花火の玉（上がっていくとき。成功・失敗とも同じ）
			smokeA: '#c9c4bb', smokeAEdge: '#9a948a',   // 失敗の煙 A（もくもく）：中・縁
			smokeB: '#b0aaa1', smokeBEdge: '#7f7a72',   // 失敗の煙 B（ぽふっ）：中・縁
			dud: '#8f8a82'      // B：灰色になってしぼむ玉
		};

		/* ===================== 形（ページの座標） ===================== */
		var XL = 276.9, XM = 396.9, XR = 516.9;   // 列（左・まん中・右）。ページのまん中は 396.88
		// 絵全体を下げる量：ほかのページと絵の高さをそろえる（絵の上端 385・下端 790・まん中 588。ほかのページは まん中 約 585〜595）
		var DY = 38;
		// 2026-11-25 09:22 ボールと板だけ、もう少し上へ（レバー・U・人はそのまま）。段の間を そろえて、下の段の詰まりをほぐす
		//   ボールの中心 410.2 → 382、上の段の板 544.5 → 520、まん中の板 608 → 592（絵の上端 約 357・まん中 約 573）
		var BALL_Y = 382, UP_Y = 520, MID_Y = 592;
		var FW_Y1 = BALL_Y;       // 花火の開く所：ピンク（赤）のボールのまん中（x は XM。14回目。前は少し下の 445）
		var R = 24.7;   // ボールの半径（今までと同じ）
		var BALLS = {
			y: { x: XL, y: BALL_Y, color: '#dfc38b', name: '黄色' },       // PDF #e3c78e
			p: { x: XM, y: BALL_Y, color: '#e0b7a3', name: 'ピンク' },     // PDF #e4bba6
			g: { x: XR, y: BALL_Y, color: '#a2b9a7', name: '緑' }          // PDF #a5bdaa
		};
		var PL = 96, PT = 13.36, PRC = 2.23;   // 板の長さ・厚み・角の丸み
		var BOARDS = {
			L: { cx: XL, cy: UP_Y, inward: 1, name: '左の板' },
			R: { cx: XR, cy: UP_Y, inward: -1, name: '右の板' },
			M: { cx: XM, cy: MID_Y, inward: 0, name: 'まん中の板' }
		};
		// U：下半分の楕円の線（線の太さ UW）。cx, cy は楕円の中心（U の口の高さ）
		var URX = 36.2, URY = 35.0, UW = 10.67;
		var US = {
			L: { cx: XL, cy: 630.0 + DY, color: BALLS.y.color },
			R: { cx: XR, cy: 630.0 + DY, color: C.gray }
		};
		var UIN = URY - UW / 2 - R;     // U の中でボールの中心が動ける半径（約 5）
		var UOUT = URY + UW / 2;        // U の外側の半径（転がる揺れの横の動き）
		// レバー：bx, by は前のスイッチの中心にあたる位置。形は前と同じで LS 倍
		var LS = 1.35, LY = 738 + DY;   // 2026-11-25 09:08 もう少し下へ（712 → 738）
		var SW = { y: { bx: XL, by: LY }, p: { bx: XM, by: LY }, g: { bx: XR, by: LY } };
		// レバーの形（bx, by から、LS 倍する前）：台 x ±15・y +3〜+10.5、軸 y +5、棒 幅 4・y -15〜+5、握り 中心 y -17・半径 7.5
		var LV = { pivot: 5, stickTop: -15, stickW: 4, knobY: -17, knobR: 7.5 };
		// ねらった U に入ったときの「＋」3つ（U の中心からの位置・大きさ）。ページの「＋」と同じ形（長さ 22.67・太さ 2.95）
		var SPARK = [[-52, -32, 1], [2, -60, 0.8], [52, -32, 0.9]];
		// 人（PDF の人の図形。cx＝体のまん中・bot＝体の下・top＝体の上。色は本の中で見える色）
		var PEOPLE = {"blue":{"cx":255.35,"bot":797.38,"top":743.91,"w":44.92,"parts":[{"k":"body","c":"#7eb4c1","lw":2.0,"d":"M247.46 797.38L263.24 797.38L266.85 797.38L269.26 796.06L271.78 794.86L274.19 792.45L275.40 791.24L276.61 788.83L277.81 786.42L277.81 782.81L277.81 757.28L277.81 754.87L276.61 752.46L275.40 749.94L274.19 747.53L271.78 746.32L269.26 745.12L266.85 743.91L263.24 743.91L247.46 743.91L243.85 743.91L241.33 745.12L238.92 746.32L236.51 747.53L235.30 749.94L234.09 752.46L232.89 754.87L232.89 757.28L232.89 782.81L232.89 786.42L234.09 788.83L235.30 791.24L236.51 792.45L238.92 794.86L241.33 796.06L243.85 797.38L247.46 797.38Z"},{"k":"fill","c":"#e7c4a7","lw":2.0,"d":"M275.40 729.34L274.19 725.72L272.99 722.00L271.78 718.38L269.26 715.97L266.85 713.56L263.24 711.15L259.62 709.95L255.90 709.95L251.08 709.95L247.46 711.15L243.85 713.56L241.33 715.97L238.92 718.38L237.71 722.00L236.51 725.72L235.30 729.34L236.51 732.95L237.71 736.57L238.92 740.29L241.33 743.91L243.85 746.32L247.46 747.53L251.08 748.73L255.90 748.73L259.62 748.73L263.24 747.53L266.85 746.32L269.26 743.91L271.78 740.29L272.99 736.57L274.19 732.95L275.40 729.34Z"},{"k":"fill","c":"#4c5751","lw":2.0,"d":"M255.90 718.38L275.40 718.38L274.19 714.77L272.99 711.15L271.78 708.74L269.26 706.22L266.85 703.81L263.24 702.61L259.62 701.40L255.90 701.40L251.08 701.40L247.46 702.61L243.85 703.81L241.33 706.22L238.92 708.74L237.71 711.15L236.51 714.77L235.30 718.38L255.90 718.38Z"},{"k":"fill","c":"#334a47","lw":2.0,"d":"M249.87 729.34L249.87 729.34L249.87 729.34L249.87 728.13L249.87 728.13L248.67 728.13L248.67 728.13L248.67 728.13L248.67 728.13L247.46 728.13L247.46 728.13L247.46 728.13L247.46 728.13L247.46 728.13L247.46 729.34L246.26 729.34L246.26 729.34L246.26 729.34L247.46 730.54L247.46 730.54L247.46 730.54L247.46 730.54L247.46 730.54L247.46 730.54L248.67 730.54L248.67 730.54L248.67 730.54L248.67 730.54L249.87 730.54L249.87 730.54L249.87 730.54L249.87 729.34L249.87 729.34Z"},{"k":"fill","c":"#334a47","lw":2.0,"d":"M264.44 729.34L264.44 729.34L263.24 729.34L263.24 728.13L263.24 728.13L263.24 728.13L263.24 728.13L263.24 728.13L262.03 728.13L262.03 728.13L262.03 728.13L262.03 728.13L260.83 728.13L260.83 728.13L260.83 729.34L260.83 729.34L260.83 729.34L260.83 729.34L260.83 730.54L260.83 730.54L260.83 730.54L262.03 730.54L262.03 730.54L262.03 730.54L262.03 730.54L263.24 730.54L263.24 730.54L263.24 730.54L263.24 730.54L263.24 730.54L263.24 730.54L264.44 729.34L264.44 729.34Z"},{"k":"stroke","c":"#b37f6e","lw":0.99,"d":"M249.87 735.36L249.87 736.57L251.08 736.57L251.08 737.88L252.28 737.88L252.28 739.09L253.49 739.09L254.69 739.09L255.90 739.09L255.90 739.09L257.21 739.09L258.42 739.09L258.42 737.88L259.62 737.88L260.83 736.57L260.83 736.57L260.83 735.36"}]},"purple":{"cx":359.43,"bot":796.24,"top":744.97,"w":43.08,"parts":[{"k":"body","c":"#9ca5cf","lw":0.99,"d":"M350.71 796.24L366.99 796.24L369.30 796.24L371.62 796.24L374.03 795.09L376.34 792.77L378.66 790.36L379.81 788.05L379.81 785.73L380.97 783.42L380.97 758.94L379.81 756.63L379.81 753.16L378.66 750.85L376.34 749.70L374.03 747.28L371.62 746.12L369.30 746.12L366.99 744.97L350.71 744.97L348.40 746.12L346.08 746.12L343.67 747.28L341.36 749.70L339.04 750.85L337.89 753.16L337.89 756.63L337.89 758.94L337.89 783.42L337.89 785.73L337.89 788.05L339.04 790.36L341.36 792.77L343.67 795.09L346.08 796.24L348.40 796.24L350.71 796.24Z"},{"k":"fill","c":"#e7c4a7","lw":0.99,"d":"M377.50 732.15L377.50 727.53L376.34 724.06L374.03 721.75L371.62 718.17L369.30 715.86L365.84 714.71L362.37 713.55L358.80 712.40L355.33 713.55L351.86 714.71L348.40 715.86L346.08 718.17L343.67 721.75L341.36 724.06L340.20 727.53L340.20 732.15L340.20 735.72L341.36 739.19L343.67 742.66L346.08 744.97L348.40 747.28L351.86 749.70L355.33 750.85L358.80 750.85L362.37 750.85L365.84 749.70L369.30 747.28L371.62 744.97L374.03 742.66L376.34 739.19L377.50 735.72L377.50 732.15Z"},{"k":"fill","c":"#4c5751","lw":0.99,"d":"M358.80 720.59L377.50 720.59L377.50 718.17L376.34 714.71L374.03 712.40L371.62 708.93L369.30 707.77L365.84 705.36L362.37 705.36L358.80 704.20L355.33 705.36L351.86 705.36L348.40 707.77L346.08 708.93L343.67 712.40L341.36 714.71L340.20 718.17L340.20 720.59L358.80 720.59Z"},{"k":"fill","c":"#334a47","lw":0.99,"d":"M354.17 732.15L353.02 730.99L353.02 730.99L353.02 730.99L353.02 730.99L353.02 730.99L353.02 729.84L351.86 729.84L351.86 729.84L351.86 729.84L351.86 729.84L351.86 730.99L350.71 730.99L350.71 730.99L350.71 730.99L350.71 730.99L350.71 732.15L350.71 732.15L350.71 732.15L350.71 732.15L350.71 733.30L351.86 733.30L351.86 733.30L351.86 733.30L351.86 733.30L351.86 733.30L353.02 733.30L353.02 733.30L353.02 733.30L353.02 732.15L353.02 732.15L353.02 732.15L354.17 732.15Z"},{"k":"fill","c":"#334a47","lw":0.99,"d":"M366.99 732.15L366.99 730.99L366.99 730.99L366.99 730.99L366.99 730.99L366.99 730.99L365.84 729.84L365.84 729.84L365.84 729.84L365.84 729.84L364.68 729.84L364.68 730.99L364.68 730.99L364.68 730.99L364.68 730.99L364.68 730.99L364.68 732.15L364.68 732.15L364.68 732.15L364.68 732.15L364.68 733.30L364.68 733.30L364.68 733.30L365.84 733.30L365.84 733.30L365.84 733.30L365.84 733.30L366.99 733.30L366.99 733.30L366.99 732.15L366.99 732.15L366.99 732.15L366.99 732.15Z"},{"k":"stroke","c":"#b37f6e","lw":0.95,"d":"M353.02 738.03L354.17 739.19L354.17 739.19L354.17 740.34L355.33 740.34L356.49 740.34L356.49 741.50L357.64 741.50L358.80 741.50L360.06 741.50L361.21 741.50L361.21 740.34L362.37 740.34L363.53 740.34L363.53 739.19L363.53 739.19L364.68 738.03"}]},"green":{"cx":456.5,"bot":796.06,"top":743.27,"w":44.35,"parts":[{"k":"body","c":"#a5bb81","lw":0.95,"d":"M447.52 796.06L464.28 796.06L466.66 796.06L469.15 794.87L471.53 793.68L473.91 791.19L476.29 790.00L477.48 787.62L477.48 785.24L478.67 781.67L478.67 756.47L477.48 754.09L477.48 751.71L476.29 749.22L473.91 746.84L471.53 745.65L469.15 744.46L466.66 743.27L464.28 743.27L447.52 743.27L445.14 743.27L442.76 744.46L440.38 745.65L437.89 746.84L435.51 749.22L434.32 751.71L434.32 754.09L434.32 756.47L434.32 781.67L434.32 785.24L434.32 787.62L435.51 790.00L437.89 791.19L440.38 793.68L442.76 794.87L445.14 796.06L447.52 796.06Z"},{"k":"fill","c":"#e7c4a7","lw":0.95,"d":"M475.10 728.88L475.10 725.31L473.91 721.74L471.53 718.07L469.15 715.69L466.66 713.31L463.09 710.93L459.52 709.74L455.95 709.74L452.28 709.74L448.71 710.93L445.14 713.31L442.76 715.69L440.38 718.07L437.89 721.74L436.70 725.31L436.70 728.88L436.70 732.45L437.89 736.13L440.38 739.70L442.76 743.27L445.14 745.65L448.71 746.84L452.28 748.03L455.95 748.03L459.52 748.03L463.09 746.84L466.66 745.65L469.15 743.27L471.53 739.70L473.91 736.13L475.10 732.45L475.10 728.88Z"},{"k":"fill","c":"#4c5751","lw":0.95,"d":"M455.95 718.07L475.10 718.07L475.10 714.50L473.91 710.93L471.53 708.55L469.15 706.06L466.66 703.68L463.09 702.49L459.52 701.30L455.95 701.30L452.28 701.30L448.71 702.49L445.14 703.68L442.76 706.06L440.38 708.55L437.89 710.93L436.70 714.50L436.70 718.07L455.95 718.07Z"},{"k":"fill","c":"#334a47","lw":0.95,"d":"M451.09 728.88L449.90 728.88L449.90 728.88L449.90 727.69L449.90 727.69L449.90 727.69L449.90 727.69L448.71 727.69L448.71 727.69L448.71 727.69L448.71 727.69L448.71 727.69L447.52 727.69L447.52 727.69L447.52 728.88L447.52 728.88L447.52 728.88L447.52 728.88L447.52 730.07L447.52 730.07L447.52 730.07L448.71 730.07L448.71 730.07L448.71 730.07L448.71 730.07L448.71 730.07L449.90 730.07L449.90 730.07L449.90 730.07L449.90 730.07L449.90 730.07L449.90 728.88L451.09 728.88Z"},{"k":"fill","c":"#334a47","lw":0.95,"d":"M464.28 728.88L464.28 728.88L464.28 728.88L464.28 727.69L464.28 727.69L464.28 727.69L463.09 727.69L463.09 727.69L463.09 727.69L463.09 727.69L461.90 727.69L461.90 727.69L461.90 727.69L461.90 727.69L461.90 728.88L461.90 728.88L461.90 728.88L461.90 728.88L461.90 730.07L461.90 730.07L461.90 730.07L461.90 730.07L461.90 730.07L463.09 730.07L463.09 730.07L463.09 730.07L463.09 730.07L464.28 730.07L464.28 730.07L464.28 730.07L464.28 730.07L464.28 728.88L464.28 728.88Z"},{"k":"stroke","c":"#b37f6e","lw":0.97,"d":"M449.90 734.83L451.09 736.13L451.09 736.13L451.09 737.32L452.28 737.32L453.57 738.51L453.57 738.51L454.76 738.51L455.95 738.51L457.14 738.51L458.33 738.51L458.33 738.51L459.52 737.32L460.71 737.32L460.71 736.13L460.71 736.13L461.90 734.83"}]}};
		// 人の置き方（体のまん中の x・体の下の y）
		// 2026-11-25 夕方（11回目）：青＝左のレバーの左・緑＝右のレバーの右。首（体の上）がレバーの土台のまん中（y 785）に来る高さ（体の下 838）
		//   むらさき＝緑の人の右下（体のまん中 x 700・体の下 900。本文の1〜2行目の右）
		// 2026-11-25 17:40（12回目）：緑とむらさきを入れ替えて緑を消した → 青（左）とむらさき（右のレバーの右）の2人
		var PLACE = { blue: [172, 838], purple: [622, 838] };

		/* ===================== 絵を作る ===================== */
		function f2(v) { return (+v).toFixed(2); }
		function uPath(u) {
			return 'M' + f2(u.cx - URX) + ' ' + f2(u.cy) + 'A' + URX + ' ' + URY + ' 0 0 0 ' + f2(u.cx + URX) + ' ' + f2(u.cy);
		}
		function plusPath(x, y, s) {
			var a = 11.33 * s, b = 12 * s;
			return 'M' + f2(x - a) + ' ' + f2(y) + 'H' + f2(x + a) + 'M' + f2(x) + ' ' + f2(y - b) + 'V' + f2(y + b);
		}
		var svg = '<svg viewBox="0 0 793.76 1122.56" aria-hidden="true">';
		// PDF のボール・板・U・レバー・人を背景の色で隠す（PDF の絵はこの動きの最初の場面と同じ）
		'ypg'.split('').forEach(function (k) {
			svg += '<circle cx="' + BALLS[k].x + '" cy="' + BALLS[k].y + '" r="' + (R + 3) + '" fill="' + C.bg + '"/>';
		});
		['L', 'R', 'M'].forEach(function (k) {
			var b = BOARDS[k];
			svg += '<rect x="' + f2(b.cx - PL / 2 - 3) + '" y="' + f2(b.cy - PT / 2 - 3) + '" width="' + f2(PL + 6) + '" height="' + f2(PT + 6) + '" rx="5" fill="' + C.bg + '"/>';
		});
		['L', 'R'].forEach(function (k) {
			svg += '<path d="' + uPath(US[k]) + '" fill="none" stroke="' + C.bg + '" stroke-width="' + (UW + 7) + '" stroke-linecap="round"/>';
		});
		'ypg'.split('').forEach(function (k) {
			var s = SW[k];
			svg += '<rect x="' + f2(s.bx - 16 * LS) + '" y="' + f2(s.by - 26 * LS) + '" width="' + f2(32 * LS) + '" height="' + f2(38.5 * LS) + '" rx="5" fill="' + C.bg + '"/>';
		});
		Object.keys(PLACE).forEach(function (n) {
			var pe = PEOPLE[n], at = PLACE[n], x = at[0], yb = at[1], h = pe.bot - pe.top;
			// 人：髪の上（体の上から 43 上）〜体の下、体の幅 +6（下は +2.5 まで。本文の1行目の上端 842 にかからないように）
			svg += '<rect x="' + f2(x - pe.w / 2 - 3) + '" y="' + f2(yb - h - 46) + '" width="' + f2(pe.w + 6) + '" height="' + f2(h + 48.5) + '" rx="6" fill="' + C.bg + '"/>';
		});
		// 花火（13回目）：板より後ろに描く（上がっていく玉が、まん中の板の後ろを通る）。中身は動かすときに作る
		svg += '<g class="ttd-fw" style="display:none"></g>';
		// 板（まん中が軸のシーソー）
		['L', 'R', 'M'].forEach(function (k) {
			svg += '<g class="ttd-board-' + k + '" transform="translate(' + BOARDS[k].cx + ' ' + BOARDS[k].cy + ')">' +
				'<rect x="' + (-PL / 2) + '" y="' + (-PT / 2) + '" width="' + PL + '" height="' + PT + '" rx="' + PRC + '" fill="' + C.plank + '"/></g>';
		});
		// ボール（U より後ろ：U の中に入ったとき、U のふちが手前に見える）
		'ypg'.split('').forEach(function (k) {
			svg += '<circle class="ttd-ball-' + k + '" cx="' + BALLS[k].x + '" cy="' + BALLS[k].y + '" r="' + R + '" fill="' + BALLS[k].color + '"/>';
		});
		// U と、ねらった U に入ったときの「＋」3つ
		['L', 'R'].forEach(function (k) {
			var u = US[k];
			svg += '<g class="ttd-u-' + k + '"><path d="' + uPath(u) + '" fill="none" stroke="' + u.color + '" stroke-width="' + UW + '"/></g>';
			svg += '<g class="ttd-spark-' + k + '">' + SPARK.map(function (q) {
				var x = u.cx + q[0], y = u.cy + q[1];
				return '<path data-x="' + f2(x) + '" data-y="' + f2(y) + '" opacity="0" d="' + plusPath(x, y, q[2]) + '" stroke="' + C.plus + '" stroke-width="2.95" fill="none"/>';
			}).join('') + '</g>';
		});
		// レバー（LS 倍）：棒＋握り（ボールの色・白い光の線）→ 台 → 台の溝（押すと軸を中心に右へ倒れる）
		'ypg'.split('').forEach(function (k) {
			var s = SW[k];
			svg += '<g transform="translate(' + s.bx + ' ' + s.by + ') scale(' + LS + ')">' +
				'<g class="ttd-cap-' + k + '">' +
				'<rect x="' + (-LV.stickW / 2) + '" y="' + LV.stickTop + '" width="' + LV.stickW + '" height="' + (LV.pivot - LV.stickTop) + '" rx="2" fill="' + C.lever + '"/>' +
				'<circle cx="0" cy="' + LV.knobY + '" r="' + LV.knobR + '" fill="' + BALLS[k].color + '"/>' +
				'<path d="M-4.5 -18.5A4.8 4.8 0 0 1 -0.5 -22.3" fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/></g>' +
				'<rect x="-15" y="3" width="30" height="7.5" rx="2.5" fill="' + C.plank + '"/>' +
				'<rect x="-5" y="3" width="10" height="2.6" rx="1.3" fill="' + C.lever + '"/></g>';
		});
		// 人：腕（体の後ろ。下ろしているときは体に隠れて見えない）→ 体 → 頭（顔・髪・目・口）
		Object.keys(PLACE).forEach(function (n) {
			var pe = PEOPLE[n], at = PLACE[n];
			var dx = at[0] - pe.cx, dy = at[1] - pe.bot, body = pe.parts[0];
			var sx = pe.w / 2 - 6, sy = pe.top + 13;   // 肩（腕の付け根）
			var arm = function (side) {
				return '<g class="ttd-arm" data-side="' + side + '" data-x="' + f2(pe.cx + side * sx) + '" data-y="' + f2(sy) + '">' +
					'<rect x="' + f2(pe.cx + side * sx - 4.6) + '" y="' + f2(sy - 4) + '" width="9.2" height="27" rx="4.6" fill="' + body.c + '"/>' +
					'<circle cx="' + f2(pe.cx + side * sx) + '" cy="' + f2(sy + 23) + '" r="5" fill="' + pe.parts[1].c + '"/></g>';
			};
			svg += '<g transform="translate(' + f2(dx) + ' ' + f2(dy) + ')"><g class="ttd-person-' + n + '">' + arm(-1) + arm(1) +
				'<path d="' + body.d + '" fill="' + body.c + '"/>' +
				'<g class="ttd-head" data-x="' + f2(pe.cx) + '" data-y="' + f2(pe.top + 2) + '">' +
				pe.parts.slice(1).map(function (p) {
					return p.k === 'stroke' ? '<path d="' + p.d + '" fill="none" stroke="' + p.c + '" stroke-width="' + p.lw + '" stroke-linejoin="round"/>' :
						'<path d="' + p.d + '" fill="' + p.c + '"/>';
				}).join('') + '</g></g></g>';
		});
		svg += '</svg>';
		box.innerHTML = svg;

		Object.keys(BALLS).forEach(function (k) {
			var b = BALLS[k];
			b.k = k; b.x0 = b.x; b.y0 = b.y; b.el = box.querySelector('.ttd-ball-' + k);
			SW[k].el = box.querySelector('.ttd-cap-' + k);
		});
		Object.keys(BOARDS).forEach(function (k) { BOARDS[k].k = k; BOARDS[k].el = box.querySelector('.ttd-board-' + k); });
		['L', 'R'].forEach(function (k) {
			US[k].k = k;
			US[k].g = box.querySelector('.ttd-u-' + k);
			US[k].path = US[k].g.firstChild;
			US[k].sparks = Array.prototype.slice.call(box.querySelector('.ttd-spark-' + k).childNodes);
			US[k].color0 = US[k].color;
		});
		var MEN = Object.keys(PLACE).map(function (n) {
			var g = box.querySelector('.ttd-person-' + n);
			// 首を傾ける向き：左の人（青）は右へ、右の人（むらさき）は左へ
			return { g: g, head: g.querySelector('.ttd-head'), arms: Array.prototype.slice.call(g.querySelectorAll('.ttd-arm')), lean: n === 'blue' ? 1 : -1 };
		});

		/* ===================== 花火の部品（13回目・15回目） ===================== */
		// 成功：色とりどりの火花（外の輪 16・内の輪 8）。それぞれに小さな尾（少し遅れてついてくる点）。輪の広さは成功した数で変わる
		// 失敗：煙の玉 5つ（A は 4つ使う）と、B のしぼむ玉
		var NS = api.NS || 'http://www.w3.org/2000/svg';
		var fwG = box.querySelector('.ttd-fw');
		function mkc(attrs) {
			var e = doc.createElementNS(NS, 'circle');
			for (var k in attrs) e.setAttribute(k, attrs[k]);
			fwG.appendChild(e);
			return e;
		}
		var OK_COLORS = [BALLS.y.color, BALLS.p.color, BALLS.g.color, C.plus];
		var FW = { trail: mkc({ r: 2.2, fill: C.rocket, opacity: 0.5 }), rocket: mkc({ r: 3.6, fill: C.rocket }), ok: [], puffs: [], dud: null };
		(function () {
			var i, a;
			for (i = 0; i < 16; i++) {   // 外の輪
				a = 2 * Math.PI * i / 16;
				FW.ok.push({ a: a, d: 96, r: 5.2, tail: mkc({ r: 3, fill: OK_COLORS[i % 4], opacity: 0 }), dot: mkc({ r: 5.2, fill: OK_COLORS[i % 4], opacity: 0 }) });
			}
			for (i = 0; i < 8; i++) {    // 内の輪（少しずらす）
				a = 2 * Math.PI * (i + 0.5) / 8;
				FW.ok.push({ a: a, d: 50, r: 4, tail: mkc({ r: 2.4, fill: OK_COLORS[(i + 2) % 4], opacity: 0 }), dot: mkc({ r: 4, fill: OK_COLORS[(i + 2) % 4], opacity: 0 }) });
			}
			// 煙の玉（中心からのずれ x・y と大きさの割合）。A は前の4つ、B は5つ
			var PUFF = FW_SMOKE === 'A' ? [[0, 0, 1], [-16, 6, 0.8], [15, 4, 0.85], [3, -12, 0.75]] : [[0, 0, 1], [-14, 8, 0.75], [14, 6, 0.8], [-4, -10, 0.7], [10, -14, 0.55]];
			// 16回目：煙は1つの雲の形に。①縁（線）の丸 → ②中の丸 の順に重ね、まとまり（FW.smokeG）ごと薄くする
			var A = FW_SMOKE === 'A';
			FW.smokeG = doc.createElementNS(NS, 'g');
			FW.smokeG.setAttribute('opacity', 0);
			var edgeG = doc.createElementNS(NS, 'g'), fillG = doc.createElementNS(NS, 'g');
			edgeG.setAttribute('fill', A ? C.smokeA : C.smokeB);
			edgeG.setAttribute('stroke', A ? C.smokeAEdge : C.smokeBEdge);
			edgeG.setAttribute('stroke-width', '2.6');
			fillG.setAttribute('fill', A ? C.smokeA : C.smokeB);
			FW.smokeG.appendChild(edgeG); FW.smokeG.appendChild(fillG); fwG.appendChild(FW.smokeG);
			PUFF.forEach(function (q) {
				var e1 = doc.createElementNS(NS, 'circle'), e2 = doc.createElementNS(NS, 'circle');
				edgeG.appendChild(e1); fillG.appendChild(e2);
				FW.puffs.push({ x: q[0], y: q[1], s: q[2], edge: e1, el: e2 });
			});
			FW.dud = mkc({ r: 4.5, fill: C.dud, opacity: 0 });   // B：灰色になってしぼむ玉
		})();

		var clamp = api.clamp, DEG = Math.PI / 180;
		function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
		function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
		function mix(a, b, f) {
			var A = hex(a), B = hex(b);
			return '#' + [0, 1, 2].map(function (i) { var v = Math.round(A[i] + (B[i] - A[i]) * f); return (v < 16 ? '0' : '') + v.toString(16); }).join('');
		}

		/* ===================== 触れる所（透明なボタン） ===================== */
		var queue = [];   // 押された操作（次のコマで動きに反映する）
		var hits = [];    // 触れる所（ページが見えていない間は Tab で選べないようにする）
		if (!doc.getElementById('ttd-hit-css')) {
			var st = doc.createElement('style');
			st.id = 'ttd-hit-css';
			st.textContent =
				'.ttd-hit{position:absolute;display:block;pointer-events:auto;cursor:pointer;background:transparent;border:0;padding:0;margin:0;' +
				'-webkit-tap-highlight-color:transparent;touch-action:manipulation;outline:none;border-radius:8px;}' +
				'.ttd-hit[aria-disabled="true"]{cursor:default;}' +
				'.ttd-hit:focus-visible{box-shadow:0 0 0 2px #c2a573;}';
			(doc.head || doc.documentElement).appendChild(st);
		}
		function hit(x0, y0, x1, y1, label, act) {
			var b = doc.createElement('button');
			b.type = 'button';
			b.className = 'ttd-hit';
			b.setAttribute('aria-label', label);
			b.style.left = (x0 / 793.76 * 100) + '%';
			b.style.top = (y0 / 1122.56 * 100) + '%';
			b.style.width = ((x1 - x0) / 793.76 * 100) + '%';
			b.style.height = ((y1 - y0) / 1122.56 * 100) + '%';
			box.appendChild(b);
			hits.push(b);
			// この上で押し始めた操作は本に伝えない（ページがめくれないように）。見えていない間は本にまかせる
			['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'mouseup', 'touchend', 'wheel'].forEach(function (type) {
				b.addEventListener(type, function (e) {
					if (!api.isShown(box)) return;
					e.stopPropagation();
					if (type === 'pointerdown') act(e);
				}, { passive: true });
			});
			b.addEventListener('click', function (e) {
				if (!api.isShown(box)) return;
				e.stopPropagation();
				if (e.detail === 0) act(null);   // キーボード（Enter・スペース）で押したとき
			});
			return b;
		}
		// 動きを減らす設定の端末では、絵は止まったままなので触れる所も置かない（本のめくりのじゃまをしない）
		// レバーの触れる所：握りから台の下まで（倒れた握りも入る幅）
		if (!api.reduce) 'ypg'.split('').forEach(function (k) {
			var s = SW[k];
			s.hit = hit(s.bx - 22, s.by - 42, s.bx + 30, s.by + 18, BALLS[k].name + 'のボールを落とすレバー', function () { queue.push({ type: 'press', k: k }); });
		});
		if (!api.reduce) ['L', 'R'].forEach(function (k) {
			var b = BOARDS[k];
			hit(b.cx - PL / 2 - 8, b.cy - 40, b.cx + PL / 2 + 8, b.cy + 26, b.name + 'を傾ける', function () { queue.push({ type: 'tap', k: k }); });
		});
		if (!api.reduce) (function () {
			var b = BOARDS.M;
			hit(b.cx - PL / 2 - 8, b.cy - 38, b.cx, b.cy + 24, 'まん中の板の左を下げる', function () { queue.push({ type: 'tap', k: 'M', side: 'L' }); });
			hit(b.cx, b.cy - 38, b.cx + PL / 2 + 8, b.cy + 24, 'まん中の板の右を下げる', function () { queue.push({ type: 'tap', k: 'M', side: 'R' }); });
		})();

		/* ===================== 動きの計算（1/240 秒きざみ） ===================== */
		var STEP = 1 / 240, HB = PT / 2 + R;   // HB：板の中心の線から、乗っているボールの中心まで
		var S;   // 今の状態（ページが表示されるたびに作り直す）
		function reset() {
			S = { T: 0, lastT: 0, mode: AUTO ? 'auto' : 'manual', lastInput: -1e9, seq: 0, nextAt: FIRST_WAIT, active: null, target: 'L', reviveAt: -1, acc: 0,
				cheerAt: -10, cheer: '',
				hits: 0, fwAt: -1, fwOk: false, fwN: 0 };   // 13回目：ねらった U に入った数・花火の上がり始め・成功か
			Object.keys(BOARDS).forEach(function (k) {
				var b = BOARDS[k];
				b.th = 0; b.om = 0; b.tapTh = 0; b.tapUntil = -1; b.tapMax = -1;
				b.phase = { L: 0, R: Math.PI * 0.85, M: Math.PI * 0.4 }[k];
			});
			Object.keys(BALLS).forEach(function (k) {
				var b = BALLS[k];
				b.state = 'top'; b.x = b.x0; b.y = b.y0; b.u = null;
				b.vx = 0; b.vy = 0; b.op = 1; b.sc = 1;
			});
			['L', 'R'].forEach(function (k) {
				var u = US[k];
				u.from = u.color0; u.to = u.color0; u.cAt = -10; u.changed = false;
				u.rockAt = -10; u.rockA = 0; u.sparkAt = -10;
			});
			Object.keys(SW).forEach(function (k) { SW[k].down = false; SW[k].at = -10; });
		}

		function setTarget(side, color) {
			['L', 'R'].forEach(function (k) {
				var u = US[k], c = k === side ? color : C.gray;
				var now = uColor(u);
				if (now === c && u.to === c) return;
				u.from = now; u.to = c; u.cAt = S.T; u.changed = true;
			});
			S.target = side;
		}
		function uColor(u) {
			var f = clamp((S.T - u.cAt) / 0.35);
			return f >= 1 ? u.to : mix(u.from, u.to, ease(f));
		}

		// レバーを押せるか（No.42：ボールが動いている間・復活の途中・倒れたままのレバーは押せない）
		function canPress(k) { return !S.active && S.reviveAt < 0 && !SW[k].down && BALLS[k].state === 'top'; }
		function press(k, side) {
			if (!canPress(k)) return false;
			var b = BALLS[k];
			SW[k].down = true; SW[k].at = S.T;
			setTarget(side, b.color);
			// レバーを押す前に触って傾いていた板は、水平に戻す（傾いたままの板にボールが落ちて、触っていないのに U まで転がっていかないように）
			Object.keys(BOARDS).forEach(function (bk) { var bd = BOARDS[bk]; bd.tapUntil = Math.min(bd.tapUntil, S.T); bd.tapMax = -1; });
			b.board = null; b.from = null;
			b.state = 'wait'; b.at = S.T + 0.12;           // レバーが倒れてから落ち始める
			b.byAuto = S.mode === 'auto';                  // 見本のボール（途中で触られても、最後まで見本として動かす）
			S.active = b;
			return true;
		}
		function tap(k, side) {
			var b = BOARDS[k];
			b.tapTh = (k === 'M' ? (side === 'L' ? -TILT : TILT) : b.inward * TILT_UP) * DEG;
			b.tapUntil = S.T + TAP_HOLD; b.tapMax = S.T + TAP_MAX;
		}

		// 板の上の辺に沿った向き u と、上向きの法線 n
		function frame(b) { var c = Math.cos(b.th), s = Math.sin(b.th); return { ux: c, uy: s, nx: s, ny: -c }; }

		// 板の端の角の丸みの中心（dir：1＝右の端・-1＝左の端）。ボールはここを中心に回って落ちる
		function corner(m, dir) {
			var F = frame(m);
			return [m.cx + dir * (PL / 2 - PRC) * F.ux + (PT / 2 - PRC) * F.nx, m.cy + dir * (PL / 2 - PRC) * F.uy + (PT / 2 - PRC) * F.ny];
		}

		// 飛んでいる間、ねらった所（tx, ty）に落ちるよう、横の速さを少しずつ整える（途中で急に向きを変えない）
		function steer(b, dt) {
			if (!b.aim) return;
			var dy = b.aim.y - b.y;
			if (dy <= 2) return;
			var T = (-b.vy + Math.sqrt(b.vy * b.vy + 2 * G * dy)) / G;
			if (!(T > 0.02)) return;
			var e = b.aim.x - (b.x + b.vx * T);
			var ax = Math.max(-900, Math.min(900, 2 * e / (T * T)));
			b.vx += ax * dt;
		}

		function step(dt) {
			var T = S.T;
			// 板：ばねで目標の角度へ（触られている間は TILT、まん中の板にボールが乗っている間はその側へゆっくり、ふだんは小さな上下）
			Object.keys(BOARDS).forEach(function (k) {
				var bd = BOARDS[k];
				var ball = S.active, on = ball && (ball.state === 'on' || ball.state === 'pivot') && ball.board === bd;
				if (on && T < bd.tapMax) bd.tapUntil = Math.max(bd.tapUntil, T + 0.3);
				if (on && T < bd.tapUntil) ball.mSide = 0;   // 触られている間は触った向き。離したら、その時の位置で向きを決め直す
				var ramp = clamp(T / 1.5), target;
				if (T < bd.tapUntil) target = bd.tapTh;
				else if (on && k === 'M') {
					// No.38 ボールの重みで、乗っている側へゆっくり傾く（まん中に乗ったときは、ねらった U の側へ）
					// 傾く向きは、乗った位置（または触られたあとの位置）で一度だけ決める（転がっている途中で向きを変えない）
					if (!ball.mSide) { ball.mSide = Math.abs(ball.s) > 8 ? (ball.s > 0 ? 1 : -1) : (S.target === 'L' ? -1 : 1); ball.mAt = T; ball.mFrom = bd.th; }
					var side = ball.mSide;
					target = ball.mFrom + (side * WEIGHT * DEG - ball.mFrom) * ease(clamp((T - ball.mAt) / WEIGHT_IN));
				}
				else target = BOB * DEG * ramp * Math.sin(2 * Math.PI * T / BOB_P + bd.phase);
				bd.om += (SPRING * (target - bd.th) - DAMP * bd.om) * dt;
				bd.th += bd.om * dt;
			});

			var b = S.active;
			if (b) stepBall(b, dt);
			// No.36 3つとも消えたら、そろって戻る（13回目：花火があるときは、花火が終わってから）
			if (S.reviveAt >= 0 && S.T >= S.reviveAt) revive();
			S.T += dt;
		}

		function revive() {
			S.reviveAt = -1;
			S.hits = 0; S.fwAt = -1;   // 13回目：次の回の数え直し
			Object.keys(BALLS).forEach(function (k) {
				var b = BALLS[k];
				b.state = 'appear'; b.at = S.T; b.x = b.x0; b.y = b.y0; b.u = null;
				SW[k].down = false; SW[k].at = S.T;
			});
			setTarget('L', BALLS.y.color);   // U の色も最初（左＝黄・右＝グレー）に戻す
		}

		function stepBall(b, dt) {
			var T = S.T, f, bd;
			if (b.state === 'wait') {
				if (T >= b.at) { b.state = 'fall'; b.vx = 0; b.vy = 0; b.aim = null; b.from = null; b.leftAt = -10; }
				return;
			}
			if (b.state === 'fall') {
				b.vy += G * dt;
				steer(b, dt);
				b.x += b.vx * dt; b.y += b.vy * dt;
				// 板に落ちた？
				var landed = ['L', 'R', 'M'].some(function (k) {
					var m = BOARDS[k];
					if (m === b.from && T - b.leftAt < 0.2) return false;
					var F = frame(m), rx = b.x - m.cx, ry = b.y - m.cy;
					var s = rx * F.ux + ry * F.uy, h = rx * F.nx + ry * F.ny;
					var vn = b.vx * F.nx + b.vy * F.ny;
					if (!(h <= HB && h > HB - 30 && vn < 0)) return false;
					var edge = PL / 2 - PRC;
					if (Math.abs(s) > edge) {
						// 板の端の角にかかった：角を中心に回りながら落ちていく（角をすり抜けないように）
						if (Math.abs(s) > PL / 2 + R * 0.7) return false;
						var dir = s > 0 ? 1 : -1, P = corner(m, dir), dx = b.x - P[0], dy = b.y - P[1];
						if (dx * dx + dy * dy > (R + PRC) * (R + PRC)) return false;
						b.board = m; b.dir = dir; b.rho = R + PRC; b.state = 'pivot';
						b.psi = Math.atan2(dx, -dy);
						b.psiV = (b.vx * Math.cos(b.psi) + b.vy * Math.sin(b.psi)) * LAND / b.rho;
						b.aim = null;
						return true;
					}
					b.state = 'on'; b.board = m; b.s = s; b.v = (b.vx * F.ux + b.vy * F.uy) * LAND * (k === 'M' ? M_LAND : 1); b.restAt = -1; b.mSide = 0;
					m.om += 1.6e-4 * s * (-vn);   // ボールが乗った重みで、板が少しゆれる
					b.aim = null;
					return true;
				});
				if (landed) return;
				// U に入った？
				['L', 'R'].some(function (k) {
					var u = US[k], dx = b.x - u.cx;
					if (!(Math.abs(dx) < 26 && b.y >= u.cy + Math.sqrt(Math.max(0, UIN * UIN - dx * dx)) - 0.5 && b.vy > 0)) return false;
					enterU(b, u);
					return true;
				});
				if (b.state === 'fall' && b.y > 760 + DY) { b.state = 'out'; b.at = T; }   // どこにも入らなかった（念のため）
				return;
			}
			if (b.state === 'on') {
				bd = b.board;
				var F2 = frame(bd), a = ROLL * G * F2.uy * (bd.k === 'M' ? 1 : UP_BOOST);
				if (bd.k !== 'M' && Math.abs(bd.th) < STICK * DEG) {          // 上の段の板がほぼ水平：止まる
					var dv = FRICTION * dt;
					b.v = Math.abs(b.v) <= dv ? 0 : b.v - dv * (b.v > 0 ? 1 : -1);
				} else {
					b.v += a * dt;
				}
				b.s += b.v * dt;
				b.x = bd.cx + b.s * F2.ux + HB * F2.nx; b.y = bd.cy + b.s * F2.uy + HB * F2.ny;
				if (b.v === 0) { if (b.restAt < 0) b.restAt = T; } else b.restAt = -1;
				var edge = PL / 2 - PRC;
				if (b.s > edge || b.s < -edge) {             // 板の端：角を中心に回りながら落ちていく
					b.dir = b.s > 0 ? 1 : -1;
					b.state = 'pivot';
					b.rho = R + PRC;
					b.psi = bd.th; b.psiV = b.v / b.rho;
				}
				return;
			}
			if (b.state === 'pivot') {
				bd = b.board;
				var P3 = corner(bd, b.dir), px = P3[0], py = P3[1];
				b.psiV += ROLL * G / b.rho * Math.sin(b.psi) * dt * (bd.k === 'M' ? 1 : UP_BOOST);
				b.psi += b.psiV * dt;
				if ((b.dir > 0 && b.psi < bd.th) || (b.dir < 0 && b.psi > bd.th)) {
					// 角から板の上へ戻ってきた（角に落ちて内側へ転がったとき）：板の上を転がる
					b.state = 'on'; b.s = b.dir * (PL / 2 - PRC); b.v = b.psiV * b.rho; b.restAt = -1;
					return;
				}
				b.x = px + b.rho * Math.sin(b.psi); b.y = py - b.rho * Math.cos(b.psi);
				if (b.psiV * b.psiV * b.rho >= G * Math.cos(b.psi) || Math.abs(b.psi) > 1.4) {
					b.vx = b.rho * b.psiV * Math.cos(b.psi); b.vy = b.rho * b.psiV * Math.sin(b.psi);
					b.state = 'fall'; b.from = bd; b.leftAt = T;
					// ねらう所：上の板からはまん中の板の中ほど、まん中の板からはその側の U
					if (bd.k === 'M') {
						var u = US[b.dir < 0 ? 'L' : 'R'];
						b.aim = { x: u.cx, y: u.cy + UIN };
					} else {
						b.aim = { x: BOARDS.M.cx - bd.inward * 22, y: BOARDS.M.cy - HB };
					}
				}
				return;
			}
			if (b.state === 'inU') {
				var e = T - b.inAt;
				if (e >= IN_U) { b.state = 'out'; b.at = T; }
				return;
			}
			if (b.state === 'out') {
				f = clamp((T - b.at) / FADE_OUT);
				b.op = 1 - ease(f); b.sc = 1 - 0.3 * f;
				if (f >= 1) {
					// No.36 消えたまま（レバーも倒れたまま）。3つとも消えたら、少しして3つそろって戻る
					b.state = 'gone'; b.op = 0; S.active = null; S.nextAt = T + BETWEEN;
					if (Object.keys(BALLS).every(function (k) { return BALLS[k].state === 'gone'; })) {
						if (FW_ON) {
							// 13回目：3つ目が消えた → 花火。花火が終わってから戻る
							S.fwAt = T + FW_WAIT;
							S.fwN = Math.min(3, S.hits);   // 15回目：成功した数（1〜3 は色付きの花火、0 は煙）
							S.fwOk = S.fwN >= 1;
							S.reviveAt = S.fwAt + FW_RISE + (S.fwOk ? FW_OK_LIFE : FW_NG_LIFE) + FW_AFTER;
						} else {
							S.reviveAt = T + REVIVE_WAIT;
						}
					}
				}
				return;
			}
		}
		// 復活の途中のボール（S.active ではないので、ここで進める）
		function stepAppear() {
			Object.keys(BALLS).forEach(function (k) {
				var b = BALLS[k];
				if (b.state !== 'appear') return;
				var f = clamp((S.T - b.at) / FADE_IN);
				b.op = ease(f); b.sc = 0.7 + 0.3 * ease(f);
				if (f >= 1) { b.state = 'top'; b.op = 1; b.sc = 1; S.nextAt = Math.max(S.nextAt, S.T + BETWEEN); }
			});
		}

		function enterU(b, u) {
			b.state = 'inU'; b.inAt = S.T; b.u = u; b.aim = null;
			// 入ってきた横の勢いで、U が揺れ始める向き・大きさを決める（いつも少しは揺れる）
			var dir = b.vx >= 0 ? 1 : -1, sp = Math.min(1, Math.abs(b.vx) / 160);
			u.rockAt = S.T; u.rockA = dir * (ROCK_DEG[0] + (ROCK_DEG[1] - ROCK_DEG[0]) * sp) * DEG;
			var p = ballInU(b, u, S.T);
			b.offX = b.x - p[0]; b.offY = b.y - p[1];
			// ねらった U：「＋」3つと ばんざい／グレーの U：首を傾ける
			if (u.k === S.target) { u.sparkAt = S.T + 0.12; S.cheer = 'yes'; S.hits++; }   // 13回目：ねらった U に入った数
			else S.cheer = 'no';
			S.cheerAt = S.T + 0.15;
		}
		// U の揺れ：転がるゆりかごのように、傾くと同じ向きに少し転がる
		function rock(u, T) {
			var e = T - u.rockAt;
			if (e < 0 || e > 6) return 0;
			return u.rockA * Math.exp(-e / ROCK_TAU) * Math.sin(2 * Math.PI * e / ROCK_T);
		}
		function ballInU(b, u, T) {
			var e = T - b.inAt, phi = rock(u, T);
			// ボールは U の中で、U より少し遅れて左右に転がる
			var psi = -1.1 * Math.exp(-e / ROCK_TAU) * Math.sin(2 * Math.PI * e / ROCK_T - 0.9) * (u.rockA > 0 ? 1 : -1);
			return [u.cx + UOUT * phi + UIN * Math.sin(psi), u.cy + UIN * Math.cos(psi)];
		}

		/* ===================== 自動の見本・遊んでいるときの手助け ===================== */
		function control() {
			var T = S.T, b = S.active;
			// 押された操作（押せないときのレバーは、何も起きない）
			while (queue.length) {
				var q = queue.shift();
				if (q.type === 'press') {
					if (!canPress(q.k)) continue;
					S.mode = 'manual'; S.lastInput = T;
					press(q.k, Math.random() < 0.5 ? 'L' : 'R');
				} else { S.mode = 'manual'; S.lastInput = T; tap(q.k, q.side); }
			}
			var auto = S.mode === 'auto';
			if (!auto && AUTO && !b && T - S.lastInput > BACK_TO_AUTO) { S.mode = 'auto'; auto = true; S.nextAt = Math.max(S.nextAt, T + BETWEEN); }
			if (auto && !b && T >= S.nextAt) {
				// 見本：まだ上にあるボールを、順番に落とす
				for (var i = 0; i < SEQ.length; i++) {
					var sq = SEQ[(S.seq + i) % SEQ.length];
					if (canPress(sq.k)) { press(sq.k, sq.side); S.seq = (S.seq + i + 1) % SEQ.length; break; }
				}
				return;
			}
			// ボールが上の段の板の上で止まったら、板を傾ける（見本のとき・見本ありで遊んでいて手が止まったとき）
			var help = auto || (b && b.byAuto) || (AUTO && T - S.lastInput > HELP_AFTER);
			if (b && help && b.state === 'on' && b.restAt >= 0 && T - b.restAt > AUTO_TAP && T >= b.board.tapUntil) {
				tap(b.board.k, S.target);
			}
		}

		/* ===================== 花火を描く（13回目・15回目） ===================== */
		function hide(e) { e.setAttribute('opacity', 0); }
		function renderFireworks(T) {
			if (!FW_ON || S.fwAt < 0 || T < S.fwAt) { if (fwG.style.display !== 'none') fwG.style.display = 'none'; return; }
			fwG.style.display = '';
			var e = T - S.fwAt;
			var i, p, x, y;
			// 上がっていく玉（少しゆらゆら）と、うすい尾（成功・失敗とも同じ）
			if (e < FW_RISE) {
				var k = 1 - Math.pow(1 - e / FW_RISE, 2.2);   // 上へ行くほど遅くなる
				var ry = FW_Y0 + (FW_Y1 - FW_Y0) * k, rx = XM + 2.2 * Math.sin(e * 22);
				FW.rocket.setAttribute('cx', f2(rx)); FW.rocket.setAttribute('cy', f2(ry)); FW.rocket.setAttribute('opacity', 1);
				FW.trail.setAttribute('cx', f2(XM + 2.2 * Math.sin((e - 0.05) * 22))); FW.trail.setAttribute('cy', f2(ry + 14)); FW.trail.setAttribute('opacity', 0.45);
			} else { hide(FW.rocket); hide(FW.trail); }
			var b = e - FW_RISE;   // 開く高さに着いてからの秒
			// 成功：色とりどりに開き、少し下がりながら消える。輪の広さは成功した数（FW_SCALE）
			var sc = FW_SCALE[S.fwN] || 1;
			for (i = 0; i < FW.ok.length; i++) {
				p = FW.ok[i];
				if (!S.fwOk || b < 0 || b > FW_OK_LIFE) { hide(p.dot); hide(p.tail); continue; }
				var spread = 1 - Math.exp(-b / 0.22), drop = 26 * b * b;
				var op = b < 1.0 ? 1 : 1 - clamp((b - 1.0) / (FW_OK_LIFE - 1.0));
				x = XM + Math.cos(p.a) * p.d * sc * spread; y = FW_Y1 + Math.sin(p.a) * p.d * sc * spread + drop;
				p.dot.setAttribute('cx', f2(x)); p.dot.setAttribute('cy', f2(y));
				p.dot.setAttribute('r', f2(p.r * (0.6 + 0.4 * op)));
				p.dot.setAttribute('opacity', op.toFixed(3));
				var spread2 = 1 - Math.exp(-Math.max(0, b - 0.07) / 0.22);   // 尾：少し遅れてついてくる
				p.tail.setAttribute('cx', f2(XM + Math.cos(p.a) * p.d * sc * spread2)); p.tail.setAttribute('cy', f2(FW_Y1 + Math.sin(p.a) * p.d * sc * spread2 + drop * 0.8));
				p.tail.setAttribute('opacity', (op * 0.55).toFixed(3));
			}
			// 失敗：煙
			var smokeOn = !S.fwOk && b >= 0 && b <= FW_NG_LIFE;
			if (smokeOn && FW_SMOKE === 'B' && b < 0.25) {
				// B：玉が灰色になって、しぼみながら少し落ちる（「ぽ…」）
				var d = b / 0.25;
				FW.dud.setAttribute('cx', XM); FW.dud.setAttribute('cy', f2(FW_Y1 + 8 * d * d));
				FW.dud.setAttribute('r', f2(4.5 * (1 - 0.3 * d))); FW.dud.setAttribute('opacity', 1);
			} else hide(FW.dud);
			var s0 = FW_SMOKE === 'B' ? 0.25 : 0;   // 煙が出始める時刻（B はしぼんだあと）
			var se = b - s0, sl = FW_NG_LIFE - s0;
			if (!smokeOn || se < 0) FW.smokeG.setAttribute('opacity', 0);
			else {
				var kk = clamp(se / sl), g = 1 - Math.exp(-se / (FW_SMOKE === 'B' ? 0.3 : 0.35));
				// 薄くするのはまとまりごと（16回目）
				FW.smokeG.setAttribute('opacity', ((FW_SMOKE === 'B' ? 0.9 : 0.8) * (1 - kk * kk)).toFixed(3));
				FW.puffs.forEach(function (q) {
					var cx, cy, r;
					if (FW_SMOKE === 'B') {   // 「ふっ」：濃い煙がもくもく出て、ゆっくり上へ流れて消える
						cx = XM + q.x * (0.5 + g) + 6 * kk; cy = FW_Y1 + 8 + q.y * (0.5 + g) - 26 * kk;
						r = (8 + 20 * g) * q.s;
					} else {                 // A：灰色の雲がふくらみながら上へ、少し右へ流れる
						cx = XM + q.x * (0.6 + g) + 10 * kk; cy = FW_Y1 + q.y * (0.6 + g) - 22 * kk;
						r = (10 + 22 * g) * q.s;
					}
					[q.edge, q.el].forEach(function (c) { c.setAttribute('cx', f2(cx)); c.setAttribute('cy', f2(cy)); c.setAttribute('r', f2(r)); });
				});
			}
			// 開いた瞬間に、人が ばんざい（成功）／首を傾ける（失敗）
			if (b >= 0 && S.cheerAt < S.fwAt + FW_RISE) { S.cheer = S.fwOk ? 'yes' : 'no'; S.cheerAt = S.fwAt + FW_RISE + 0.05; }
		}

		/* ===================== 絵に反映 ===================== */
		function render() {
			var T = S.T;
			Object.keys(BOARDS).forEach(function (k) {
				var bd = BOARDS[k];
				bd.el.setAttribute('transform', 'translate(' + bd.cx + ' ' + bd.cy + ') rotate(' + (bd.th / DEG).toFixed(3) + ')');
			});
			Object.keys(BALLS).forEach(function (k) {
				var b = BALLS[k], x = b.x, y = b.y;
				if ((b.state === 'inU' || b.state === 'out') && b.u) {
					var p = ballInU(b, b.u, T), d = Math.exp(-(T - b.inAt) / 0.07);
					x = p[0] + b.offX * d; y = p[1] + b.offY * d;
				}
				b.el.setAttribute('cx', f2(x));
				b.el.setAttribute('cy', f2(y));
				b.el.setAttribute('r', f2(R * b.sc));
				b.el.setAttribute('opacity', b.op >= 1 ? 1 : Math.max(0, b.op).toFixed(3));
			});
			['L', 'R'].forEach(function (k) {
				var u = US[k], phi = rock(u, T);
				u.g.setAttribute('transform', Math.abs(phi) < 1e-4 ? '' :
					'translate(' + f2(UOUT * phi) + ' 0) rotate(' + (phi / DEG).toFixed(3) + ' ' + u.cx + ' ' + u.cy + ')');
				u.path.setAttribute('stroke', uColor(u));
				// 色を変えたあとは線を少し太くする（PDF の元の色のふちがのぞかないように）。t=0 は PDF と同じ太さ
				u.path.setAttribute('stroke-width', u.changed ? UW + 1.4 : UW);
				// 「＋」3つ：少しずつずらして ぽっと出て、2回またたいて消える
				u.sparks.forEach(function (pp, i) {
					var e = T - u.sparkAt - i * 0.1;
					var so = e < 0 ? 0 : e < 0.18 ? e / 0.18 : e < 1.3 ? 0.7 + 0.3 * Math.cos(2 * Math.PI * (e - 0.18) / 0.55) : 1 - clamp((e - 1.3) / 0.35);
					pp.setAttribute('opacity', clamp(so).toFixed(3));
					if (so > 0) {
						var x = +pp.getAttribute('data-x'), y = +pp.getAttribute('data-y');
						var sc = e < 0.18 ? 0.3 + 0.7 * ease(e / 0.18) : 1;
						pp.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + sc.toFixed(3) + ') translate(' + (-x) + ' ' + (-y) + ')');
					}
				});
			});
			// レバー：押すと軸を中心に右へ倒れて、倒れたまま。復活のときにゆっくり起きる
			Object.keys(SW).forEach(function (k) {
				var s = SW[k], e = T - s.at;
				var p = s.down ? (e < 0 ? 0 : ease(clamp(e / LEVER_IN))) : (s.at < 0 ? 0 : 1 - ease(clamp(e / LEVER_BACK)));
				s.el.setAttribute('transform', p > 0 ? 'rotate(' + (LEVER_DEG * p).toFixed(2) + ' 0 ' + LV.pivot + ')' : '');
				if (s.hit) s.hit.setAttribute('aria-disabled', canPress(k) ? 'false' : 'true');
			});
			renderFireworks(T);   // 13回目
			// 人：ばんざい（腕が上がって2回ぴょんと跳ねる）／首を傾ける（左の人は右へ、右の人は左へ）
			var e = T - S.cheerAt, yes = S.cheer === 'yes';
			var P = e < 0 ? 0 : e < 0.22 ? ease(e / 0.22) : e < 1.5 ? 1 : 1 - ease(clamp((e - 1.5) / 0.4));
			MEN.forEach(function (m) {
				var arm = yes ? P : 0, tilt = yes ? 0 : P;
				var hop = yes && e > 0 && e < 1.0 ? Math.abs(Math.sin(Math.PI * e / 0.5)) * 6 : 0;
				m.g.setAttribute('transform', hop > 0.01 ? 'translate(0 ' + (-hop).toFixed(2) + ')' : '');
				m.arms.forEach(function (a) {
					var side = +a.getAttribute('data-side');
					a.setAttribute('transform', arm > 0 ? 'rotate(' + (side * -150 * arm).toFixed(2) + ' ' + a.getAttribute('data-x') + ' ' + a.getAttribute('data-y') + ')' : '');
				});
				m.head.setAttribute('transform', tilt > 0 ? 'rotate(' + (m.lean * 16 * tilt).toFixed(2) + ' ' + m.head.getAttribute('data-x') + ' ' + m.head.getAttribute('data-y') + ')' : '');
			});
		}

		/* ===================== 動かす ===================== */
		reset();
		// t はページが表示されてからの経過秒。t が戻ったら（開き直した）最初から
		function draw(t) {
			if (t === 0 || t < S.lastT) { reset(); queue.length = 0; }
			// 端数は次のコマへ持ちこす（時間がずれていかないように）。1コマで進めるのは 0.25 秒まで
			S.acc = Math.min(S.acc + (t - S.lastT), 0.25);
			var n = Math.floor(S.acc / STEP + 1e-6);
			S.acc -= n * STEP;
			for (var i = 0; i < n; i++) {
				control();
				step(STEP);
				stepAppear();
			}
			S.lastT = t;
			var ti = t === 0 ? '-1' : '0';               // 見えていない間（t=0）は Tab で選べない
			if (hits.length && hits[0].getAttribute('tabindex') !== ti) hits.forEach(function (h) { h.setAttribute('tabindex', ti); });
			render();
		}
		box.__ttd = function () { S.boards = BOARDS; S.balls = BALLS; S.sw = SW; return S; };   // 確かめる用
		api.loop(box, draw, { still: 0 });
	}
});