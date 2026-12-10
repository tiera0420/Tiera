<?php
/**
 * Lightning Child theme functions
 *
 * @package lightning
 */

/************************************************
 * 独自CSSファイルの読み込み処理
 *
 * 主に CSS を SASS で 書きたい人用です。 素の CSS を直接書くなら style.css に記載してかまいません.
 */

// 独自のCSSファイル（assets/css/）を読み込む場合は true に変更してください.
$my_lightning_additional_css = true;

if ( $my_lightning_additional_css ) {
	// 公開画面側のCSSの読み込み.
	add_action(
		'wp_enqueue_scripts',
		function() {
			wp_enqueue_style(
				'my-lightning-custom',
				get_stylesheet_directory_uri() . '/assets/css/style.css',
				array( 'lightning-design-style' ),
				filemtime( dirname( __FILE__ ) . '/assets/css/style.css' )
			);
		}
	);
	// 編集画面側のCSSの読み込み.
	add_action(
		'enqueue_block_editor_assets',
		function() {
			wp_enqueue_style(
				'my-lightning-editor-custom',
				get_stylesheet_directory_uri() . '/assets/css/editor.css',
				array( 'wp-edit-blocks', 'lightning-gutenberg-editor' ),
				filemtime( dirname( __FILE__ ) . '/assets/css/editor.css' )
			);
		}
	);
}

/************************************************
 * 独自の処理を必要に応じて書き足します
 */

//jQuery読み込み
function loading_jquery() {
	wp_enqueue_script('jquery');
}
add_action( 'wp_enqueue_scripts', 'loading_jquery' );

/************************************************
 * 子テーマの style.css（全ページ共通のCSS）を確実に読み込む
 * - Lightning の更新などで読み込まれなくなっても効くように、ここで読み込む
 * - URL の末尾にファイルの更新日時を付けるので、差し替えると
 *   スマホなどに古いファイルが残らず、すぐに新しいものが読まれる
 */
add_action( 'wp_enqueue_scripts', function () {
	$path = get_stylesheet_directory() . '/style.css';
	wp_enqueue_style(
		'tiera-child-style',
		get_stylesheet_uri(),
		[],
		file_exists( $path ) ? filemtime( $path ) : null
	);
}, 20 );

/************************************************
 * tiera のロゴ（2026-11-25）
 * 左上のメニュー・WordPress のログイン画面・Members のログイン画面で使う。
 * 子テーマの images/tiera-logo-2026-11-18.png（新しいロゴ）があればそれ、なければ前のロゴ。
 * 新しいロゴは前のロゴと同じ 371×371 で、文字のまわりの透明な余白の割合も同じ（上 24.5％・左 4％）なので、
 * 大きさ・位置の指定（style.css の --logo-pad-top など）はそのままでよい。
 * ロゴを替えるときは、同じ名前で上書きするか、下のファイル名を直す
 */
function tiera_logo_url() {
	$new = '/images/tiera-logo-2026-11-18.png';
	$path = get_stylesheet_directory() . $new;
	if ( file_exists( $path ) ) {
		return add_query_arg( 'ver', filemtime( $path ), get_stylesheet_directory_uri() . $new );
	}
	return content_url( '/uploads/2026/05/cropped-Photoroom_20250911_234830-e1778992784705.png' );
}

// Members のログイン画面（style.css の .tiera-login::before）のロゴも同じ画像に
add_action( 'wp_enqueue_scripts', function () {
	wp_add_inline_style( 'tiera-child-style', '.tiera-login::before{background-image:url("' . esc_url( tiera_logo_url() ) . '") !important;}' );
}, 21 );

/************************************************
 * バインダー型フォーム：CSS読み込み と 昼夜切り替え
 */

/**
 * 本文に「binder-desk」を含むページだけ CSS を読み込む
 */
function tiera_page_has_binder() {
	if ( ! is_singular() ) {
		return false;
	}
	$post = get_post();
	return $post && strpos( $post->post_content, 'binder-desk' ) !== false;
}

/**
 * binder-form.css は全てのページで読み込む（中身は「binder-desk」のあるページにしか効かない）
 * ※ メンテナンス画面（LightStart）のように、ページの判定がうまくいかない表示でも
 *   バインダーの見た目になるようにするため
 */
add_action( 'wp_enqueue_scripts', function () {
	$path = get_stylesheet_directory() . '/binder-form.css';
	wp_enqueue_style(
		'tiera-binder-form',
		get_stylesheet_directory_uri() . '/binder-form.css',
		[],
		file_exists( $path ) ? filemtime( $path ) : null // 更新するとキャッシュも自動で切り替わる
	);
}, 20 );

/**
 * 昼／夜の判定
 * - 見ている人の端末の時刻で判定（9:00〜17:29 を昼。2026-11-13 に 6:00〜17:59 から変更）
 *   ※ ホーム画面の js/home-top.js にも同じ時刻を書いているので、変えるときは両方を直す
 * - <head> の最初で実行するので、ページ表示時に画像がちらつかない
 * - 開いたまま時間をまたいでも 1 分ごとに確認して切り替わる
 * - ホーム画面の照明で昼／夜を選んでいたら、時刻より優先する
 *   （同じタブの中だけ有効。タブを閉じると時刻での判定に戻る）
 * - 全てのページで実行（バインダーのないページでは何も変わらない）
 * - 2026-12-02：絵本の扉（js/anim/door.js）から新しいタブで Recruit を開いたときは、URL に付いた
 *   「?tiera_dt=day」「?tiera_dt=night」（扉を押したときに選んでいた昼・夜）を、そのタブの選択として覚える。
 *   付いていた「tiera_dt」は、すぐに URL から消す（画面は読み込み直さない）
 */
add_action( 'wp_head', function () {
	?>
	<script>
	(function () {
		var DAY_START = 9 * 60;          // 昼になる時刻（9:00。0:00 からの分）
		var NIGHT_START = 17 * 60 + 30;  // 夜になる時刻（17:30）
		var KEY = 'tiera-daytime';
		// 2026-12-02：新しいタブに引き継いだ昼・夜（?tiera_dt=day|night）を受け取る
		try {
			var m = /[?&]tiera_dt=(day|night)(?:&|$)/.exec(location.search);
			if (m) {
				sessionStorage.setItem(KEY, m[1]);
				var q = location.search.replace(/([?&])tiera_dt=(?:day|night)(&|$)/, function (s, a, b) { return b ? a : ''; });
				history.replaceState(history.state, '', location.pathname + q + location.hash);
			}
		} catch (e) {}
		function chosen() {
			try {
				var v = sessionStorage.getItem(KEY);
				return (v === 'day' || v === 'night') ? v : null;
			} catch (e) { return null; }
		}
		function apply() {
			var d = new Date();
			var m = d.getHours() * 60 + d.getMinutes();
			document.documentElement.setAttribute(
				'data-daytime',
				chosen() || ((m < DAY_START || m >= NIGHT_START) ? 'night' : 'day')
			);
		}
		apply();
		setInterval(apply, 60 * 1000);
	})();
	</script>
	<?php
}, 1 );

/************************************************
 * 全てのページ（ホームも含む）に、左上のロゴメニューを表示
 * メニューの項目と並び順は、下の $links で変える
 *
 * 2026-11-19 追加：項目の下に小さいリスト（サブメニュー）を出せるようにした
 * - $links の 3 つ目に [ 項目名 => [ リンク先, 今いるページかどうか ] ] を書くと、その項目の下に小さく並ぶ
 * - パソコン：親の項目（About us）にカーソルを当てると開く（Tab キーで選んだときも開く）
 * - スマホ・タブレット（カーソルのない端末）：最初から開いた状態
 * - 見た目は style.css の「左上のロゴメニュー：小さいリスト」
 * 2026-11-24：About us の下の「会社概要」を削除（About us を押すと会社概要が出るようになったため）。
 *   小さいリストの仕組みは残してあるので、また使うときは 3 つ目を書き足せばよい
 * 2026-11-25：About us の小さいリストに「Into-the-Story」（押すと About us が開いて絵本が開く）
 * 2026-11-25（3回目）：表示を「Into the Story」に。文字の大きさを About us などと同じに（下の wp_add_inline_style）
 * 2026-11-25（2回目）：スマホ・タブレット（指で操作する端末）は、小さいリストを最初は閉じておく。
 *   About us を1回押すと小さいリスト（Into-the-Story）が開き、もう一度押すと About us（会社概要）へ移る。
 *   メニューを閉じると、小さいリストも閉じた状態に戻る。パソコンは今までどおり（カーソルを当てると開く）。
 *   見た目はすぐ下の wp_add_inline_style（style.css の「スマホ・タブレット：最初から開いた状態」を上書きする）
 * 2026-11-30：About us にカーソルを当てた（PC）・About us を1回押した（スマホ）ときに、Into the Story の左にも●（下の wp_add_inline_style）
 */
function tiera_page_has_home_menu() {
	if ( ! is_singular() ) {
		return false;
	}
	$post = get_post();
	return $post && strpos( $post->post_content, 'link-area' ) !== false;
}

/**
 * スマホ・タブレットの小さいリスト（2026-11-25 2回目）
 * style.css の後に読み込まれるので、style.css の「最初から開いた状態」より優先される。
 * 指で操作する端末の判定（hover: none / pointer: coarse）は style.css・下のスクリプトと同じ
 */
add_action( 'wp_enqueue_scripts', function () {
	$css = '@media (hover: none), (pointer: coarse) {'
		// 閉じているとき：小さいリストを隠す（押したときに付く :hover・:focus-within でも開かない）
		. '.tiera-nav .tiera-nav__group:not(.is-sub-open) .tiera-nav__sub{display:none !important;}'
		// 開いたとき（About us を1回押したとき）
		. '.tiera-nav .tiera-nav__group.is-sub-open .tiera-nav__sub{display:block;animation:tiera-nav-sub-in 0.2s ease;}'
		// 閉じているときの About us は、ほかの項目と同じ上下の余白（開いたときだけ小さいリストを詰めて並べる）
		. '.tiera-nav__menu .tiera-nav__group:not(.is-sub-open) > a{padding-bottom:10px;}'
		. '}'
		. '@media (hover: none) and (max-width: 900px), (pointer: coarse) and (max-width: 900px) {'
		. '.tiera-nav__menu .tiera-nav__group:not(.is-sub-open) > a{padding-bottom:8.5px;}'
		. '}'
		// 2026-11-25（3回目）：小さいリスト（Into the Story）の文字を About us などと同じ大きさに（PC 20px／スマホ 18px）。
		// 右へ下げる位置・少し薄い色はそのまま。行の高さもほかの項目と同じ
		. '.tiera-nav__menu .tiera-nav__sub a{font-size:20px;line-height:1.3;}'
		. '@media (max-width: 900px) {'
		. '.tiera-nav__menu .tiera-nav__sub a{font-size:18px;line-height:1.2;}'
		. '}'
		// 2026-11-25（4回目）：Into the Story を About us とまったく同じ見た目に（ユーザーの指示）。
		// 文字の左の位置・大きさ・色・左の点・カーソルを当てたときの動きを、ほかの項目と同じにする。
		// 違うのは「最初は隠れている」ことだけ（PC は About us にカーソルを当てると出る、スマホは About us を1回押すと出る）。
		// About us との間に線は引かない（2026-11-25 5回目。線はまとまり（About us＋Into the Story）の下だけ）
		. '.tiera-nav__sub{padding-bottom:0 !important;}'
		. '.tiera-nav__menu .tiera-nav__group > a{padding-bottom:10px !important;}'
		. '.tiera-nav__menu .tiera-nav__sub a{padding:10px 22px 10px 26px !important;border-top:none !important;color:var(--nav-ink) !important;}'
		. '.tiera-nav__menu .tiera-nav__sub a::before{left:9px !important;width:8px !important;height:8px !important;}'
		. '.tiera-nav__menu .tiera-nav__sub a:hover,.tiera-nav__menu .tiera-nav__sub a:focus-visible{color:var(--nav-accent) !important;padding-left:32px !important;}'
		// 2026-11-30：About us にカーソルを当てたとき（PC）・About us を1回押して小さいリストが開いたとき（スマホ）に、
		// Into the Story の左にも●を付ける（ユーザーの指示）。●の形・位置は About us と同じ（すぐ上の ::before）。
		// 文字の色・位置は変えない（Into the Story そのものにカーソルを当てたときは、今までどおり色も変わる）
		. '.tiera-nav__menu .tiera-nav__group:hover .tiera-nav__sub a::before,'
		. '.tiera-nav__menu .tiera-nav__group:focus-within .tiera-nav__sub a::before,'
		. '.tiera-nav__menu .tiera-nav__group.is-sub-open .tiera-nav__sub a::before{transform:translateY(-50%) scale(1);}'
		// 2026-11-30（2回目）：PC では、About us・Into the Story のどちらにカーソルを当てている間も、About us の●も出したままにする
		// （ユーザーの指示。前は Into the Story へ移ると About us の●が消えていた）。スマホは今のまま（OK をもらった）
		. '@media (hover: hover) and (pointer: fine) {'
		. '.tiera-nav__menu .tiera-nav__group:hover > a::before,'
		. '.tiera-nav__menu .tiera-nav__group:focus-within > a::before{transform:translateY(-50%) scale(1);}'
		. '}'
		. '@media (max-width: 900px) {'
		. '.tiera-nav__menu .tiera-nav__group > a{padding-bottom:8.5px !important;}'
		. '.tiera-nav__menu .tiera-nav__sub a{padding:8.5px 22px 8.5px 26px !important;}'
		. '.tiera-nav__menu .tiera-nav__sub a:hover,.tiera-nav__menu .tiera-nav__sub a:focus-visible{padding-left:26px !important;}'
		. '}';
	wp_add_inline_style( 'tiera-child-style', $css );
}, 21 );

add_action( 'wp_footer', function () {
	if ( is_admin() ) {
		return;
	}
	$logo  = tiera_logo_url();   // 2026-11-25 新しいロゴに（上の tiera_logo_url）
	// 項目名 => [ リンク先, 今いるページかどうか, 小さいリスト（なくてよい） ]
	$links = [
		'Home'     => [ home_url( '/?page_id=1255' ), is_page( 1255 ) || is_front_page() ],
		'About us' => [ home_url( '/?page_id=1622' ), is_page( 1622 ), [
			// 2026-11-25 追加：About us の小さいリストに「Into-the-Story」（前の「会社概要」と同じ形）。
			// About us を開いて、そのまま絵本を開く（#story を見て、下の About us 用スクリプトが絵本の表紙を押す）
			// 2026-11-25（3回目）：表示を「Into the Story」に（ハイフンをやめて半角スペース）
			'Into the Story' => [ home_url( '/?page_id=1622#story' ), false ],
		] ],
		'Recruit'  => [ home_url( '/entry/' ), is_page( 'entry' ) ],
		'Contact'  => [ home_url( '/inquiry/' ), is_page( 'inquiry' ) ],
		'Contents' => [ home_url( '/contents/' ), is_page( 'contents' ) ],
		'Members'  => [ home_url( '/members-login/' ), is_page( 'members-login' ) ],
		'Privacy Policy' => [ home_url( '/privacy-policy/' ), is_page( 'privacy-policy' ) ], // 2026-11-12 追加
	];
	?>
	<div class="tiera-nav">
		<button type="button" class="tiera-nav__btn" aria-label="メニューを開く" aria-controls="tieraNavMenu" aria-expanded="false">
			<img src="<?php echo esc_url( $logo ); ?>" alt="">
		</button>
		<nav class="tiera-nav__menu" id="tieraNavMenu" aria-label="サイトメニュー">
			<?php foreach ( $links as $label => $link ) : ?>
				<?php if ( ! empty( $link[2] ) ) : ?>
					<div class="tiera-nav__group">
						<a href="<?php echo esc_url( $link[0] ); ?>"<?php echo $link[1] ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $label ); ?></a>
						<div class="tiera-nav__sub">
							<?php foreach ( $link[2] as $sub_label => $sub ) : ?>
								<a href="<?php echo esc_url( $sub[0] ); ?>"<?php echo $sub[1] ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $sub_label ); ?></a>
							<?php endforeach; ?>
						</div>
					</div>
				<?php else : ?>
					<a href="<?php echo esc_url( $link[0] ); ?>"<?php echo $link[1] ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $label ); ?></a>
				<?php endif; ?>
			<?php endforeach; ?>
		</nav>
	</div>
	<script>
	(function () {
		var nav = document.querySelector('.tiera-nav');
		if (!nav) return;
		var btn = nav.querySelector('.tiera-nav__btn');
		var groups = nav.querySelectorAll('.tiera-nav__group');

		// ---------- スマホ・タブレットの小さいリスト（2026-11-25 2回目） ----------
		// 指で操作する端末では、親の項目（About us）の1回目のタップで小さいリストを開き、2回目でページへ移る。
		// 判定は style.css・上の wp_add_inline_style と同じ（押したときに毎回確かめる）
		var TOUCH_MQ = '(hover: none), (pointer: coarse)';
		function isTouch() {
			return !!(window.matchMedia && window.matchMedia(TOUCH_MQ).matches);
		}
		function parentLink(g) {
			for (var i = 0; i < g.children.length; i++) {
				if (g.children[i].tagName === 'A') return g.children[i];
			}
			return null;
		}
		function closeSubs() {
			for (var i = 0; i < groups.length; i++) {
				groups[i].classList.remove('is-sub-open');
				var a = parentLink(groups[i]);
				if (a && isTouch()) a.setAttribute('aria-expanded', 'false');
			}
		}
		for (var gi = 0; gi < groups.length; gi++) {
			(function (g) {
				var a = parentLink(g);
				if (!a) return;
				a.addEventListener('click', function (e) {
					if (!isTouch() || g.classList.contains('is-sub-open')) return; // パソコン・2回目はそのままページへ
					e.preventDefault();                                          // 1回目：ページへは移らず、小さいリストを開く
					closeSubs();
					g.classList.add('is-sub-open');
					a.setAttribute('aria-expanded', 'true');
				});
			})(groups[gi]);
		}

		function setOpen(open) {
			nav.classList.toggle('is-open', open);
			btn.setAttribute('aria-expanded', open ? 'true' : 'false');
			closeSubs();   // 開くとき・閉じるときは、小さいリストを閉じた状態にもどす（2026-11-25 2回目）
		}
		closeSubs();
		btn.addEventListener('click', function (e) {
			e.stopPropagation();
			setOpen(!nav.classList.contains('is-open'));
		});
		// メニューの外をクリック、または Esc キーで閉じる
		document.addEventListener('click', function (e) {
			if (!nav.contains(e.target)) setOpen(false);
		});
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape') { setOpen(false); btn.focus(); }
		});
		// 「戻る」でページに戻ったとき（ブラウザが前の画面を残していたとき）は、メニューを閉じた状態に（2026-11-25 2回目）
		window.addEventListener('pageshow', function (e) {
			if (e.persisted) setOpen(false);
		});
		// パソコン（マウスのある端末）では、マウスがメニューから外れたら少しして閉じる
		// スマホ・タブレットは今までどおり、メニューの外をタップすると閉じる
		var CLOSE_DELAY = 300;   // マウスが外れてから閉じるまで（ミリ秒）
		var hasMouse = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
		if (hasMouse) {
			var timer = null;
			var cancelClose = function () { clearTimeout(timer); timer = null; };
			var closeLater = function (delay) {
				cancelClose();
				timer = setTimeout(function () { setOpen(false); }, delay);
			};
			nav.addEventListener('mouseenter', cancelClose);
			nav.addEventListener('mouseleave', function () {
				if (nav.classList.contains('is-open')) closeLater(CLOSE_DELAY);
			});
			// 開いた直後にマウスがメニューの上にないとき（ロゴの端を押したときなど）も閉じる
			btn.addEventListener('click', function () {
				setTimeout(function () {
					if (nav.classList.contains('is-open') && !nav.matches(':hover')) closeLater(CLOSE_DELAY + 500);
				}, 50);
			});
		}
	})();
	</script>
	<?php
} );

/************************************************
 * パンくずリスト・アーカイブ・フッターを消すページ
 * - バインダーのページ（お問い合わせ・採用応募）
 * - ホーム画面
 * - Members のログイン画面（本文に「tiera-login」を含むページ）
 * - 下の配列に書いたページID（会社説明 など）
 * 対象のページの body に「tiera-clean」クラスを付け、style.css で非表示にする
 */
/**
 * 本文に「tiera-login」を含むページ（Members のログイン画面）か判定
 */
function tiera_page_has_login() {
	if ( ! is_singular() ) {
		return false;
	}
	$post = get_post();
	return $post && strpos( $post->post_content, 'tiera-login' ) !== false;
}

add_filter( 'body_class', function ( $classes ) {
	$clean_pages = [ 1622 ]; // 会社説明（About us）。増やすときは [ 1622, 123 ] のように追加

	if ( tiera_page_has_binder() || tiera_page_has_home_menu() || tiera_page_has_login() || ( $clean_pages && is_page( $clean_pages ) ) ) {
		$classes[] = 'tiera-clean';
	}
	if ( tiera_page_has_login() ) {
		$classes[] = 'tiera-login-page'; // WordPress のログイン画面と同じ見た目にする（style.css）
	}
	if ( is_page( 'privacy-policy' ) ) {
		$classes[] = 'tiera-privacy-page'; // js/binder-form.js が「Homeに戻る」ボタンを付ける（2026-11-13）
	}
	return $classes;
} );

/************************************************
 * ホーム画面のJS（背景の昼夜切り替え）
 * 本文に「link-area」を含むページだけ読み込む
 */
add_action( 'wp_enqueue_scripts', function () {
	if ( ! is_singular() ) {
		return;
	}
	$post = get_post();
	if ( ! $post || strpos( $post->post_content, 'link-area' ) === false ) {
		return;
	}
	$path = get_stylesheet_directory() . '/js/home-top.js';
	wp_enqueue_script(
		'tiera-home-top',
		get_stylesheet_directory_uri() . '/js/home-top.js',
		[],
		file_exists( $path ) ? filemtime( $path ) : null,
		true // ページの最後で読み込む
	);
} );

/************************************************
 * ホーム画面（スマホ）：画像と画面の間のすき間（2026-11-26）
 * - スマホの画像（1080×1919）は、モニター（Recruit〜Contact）が切れないように画面の幅に合わせて出すので、
 *   画面のほうが縦に長いと、画像の上と下にすき間ができる。
 *   今までは、すき間に同じ画像を画面いっぱいに広げてぼかし、暗くした絵を出していた（暗い帯に見えていた）。
 *   これを、画像の上の端・下の端のごく細い帯を、向きを変えずに縦に引きのばして少しぼかした絵にする
 *   （天井・床がそのまま続いて見える。11/26 1回目の「鏡」は向きが逆に見えたのでやめた）。
 *   画像とのつなぎ目は、画像の端をほんの少し透かしてなじませる
 * - 右にすき間が出る件：ページが画面より少しでも横に広いと、スマホの Chrome はページ全体を縮めて表示する
 *   （右と下に何もない所ができる）。ホームでは横にはみ出した部分を切り、縮めて表示されないようにする
 * - 追加CSS の「2. ホーム画面」の指定（.full-image::before）より強い指定にして上書きする（追加CSS は直さなくてよい）。
 *   スマホの判定は追加CSS・js/home-top.js と同じ。PC の画像（左右のすき間）は今までどおり
 * - 元に戻すときは、この add_action のまとまりを消す
 */
add_action( 'wp_enqueue_scripts', function () {
	$sp  = '(max-width: 768px) and (hover: none), (max-width: 768px) and (pointer: coarse), (max-width: 768px) and (pointer: none)';
	$css = 'html:has(.full-image),html:has(.full-image) body{overflow-x:clip;}'
		. 'html:has(.full-image) body{position:relative;}'   // 位置を決めた部品（はみ出しの元になりやすい）も切るため
		. '@media ' . $sp . '{'
		.   'html body .full-image{--home-h:calc(var(--ih) * var(--s));--home-w:calc(var(--iw) * var(--s));--home-feather:clamp(0px, var(--oy) * 0.6, 12px);'
		.     '--home-gap-b:max(0px, 100cqh - var(--oy) - var(--home-h));--home-stretch:6;}'
		// 上下のすき間：画像の端のごく細い帯を、向きを変えずに縦へ引きのばした絵（少しぼかす）。
		// 2026-11-26（2回目）：1回目は上下さかさま（鏡）にしていたが、向きが逆に見えて不自然だったのでやめた。
		// 画像を縦に --home-stretch 倍した絵の、上の端（上のすき間）・下の端（下のすき間）だけを見せる。
		// ぼかしの端が暗くならないよう、絵は画面の外へ 30px・画像の下へ 12px はみ出させる（画像の下は画像で隠れる）。
		// 前の「画像を画面いっぱいに広げてぼかした絵」（追加CSS の ::before）は、上のすき間の絵に置きかえる
		.   'html body .full-image::before,html body .full-image::after{'
		.     'content:"";position:absolute;z-index:0;inset:auto;pointer-events:none;'
		.     'left:calc(var(--ox) - 20px);width:calc(var(--home-w) + 40px);'
		.     'background:var(--home-bg, none) no-repeat;'
		.     'background-size:var(--home-w) calc(var(--home-h) * var(--home-stretch));'
		.     'filter:blur(6px);transform:none;'
		.   '}'
		.   'html body .full-image::before{top:-30px;height:max(0px, var(--oy) + 42px);background-position:50% 0;}'
		.   'html body .full-image::after{top:calc(var(--oy) + var(--home-h) - 12px);height:max(0px, var(--home-gap-b) + 42px);background-position:50% 100%;}'
		// 画像・クリック範囲・Copyright は、①②より手前に
		.   'html body .full-image > *{z-index:1;}'
		.   'html body .full-image > .home-copyright{z-index:3;}'
		// 画像のつなぎ目：上下の端をほんの少し透かしてなじませる（すき間の 6 割まで・最大 12px。すき間がなければ 0）
		.   'html body .full-image #imgA,html body .full-image #imgB{'
		.     '-webkit-mask-image:linear-gradient(to bottom, transparent 0, #000 var(--home-feather), #000 calc(100% - var(--home-feather)), transparent 100%);'
		.             'mask-image:linear-gradient(to bottom, transparent 0, #000 var(--home-feather), #000 calc(100% - var(--home-feather)), transparent 100%);'
		.   '}'
		. '}';
	wp_add_inline_style( 'tiera-child-style', $css );
}, 21 );

/************************************************
 * Snow Monkey Forms（お問い合わせ・採用応募）の追加機能
 */

/**
 * フォーム用のJS（メールアドレスの一致チェック）を、バインダーのページだけ読み込む
 */
add_action( 'wp_enqueue_scripts', function () {
	if ( ! tiera_page_has_binder() ) {
		return;
	}
	$path = get_stylesheet_directory() . '/js/binder-form.js';
	wp_enqueue_script(
		'tiera-binder-form',
		get_stylesheet_directory_uri() . '/js/binder-form.js',
		[],
		file_exists( $path ) ? filemtime( $path ) : null,
		true
	);
}, 20 );

/**
 * Home ボタン（2026-11-25 4回目）
 * - js/tiera-home-button.js：
 *   ①「Homeに戻る」を「Home」に（Contents の段落・Privacy Policy・完了画面）
 *   ② Recruit・Contact の入力画面で、確認ボタンの左に「Home」。確認ボタンの「確認画面へ」を「確認画面」に
 *      2026-11-26：確認画面の「戻る」→「入力画面」、「送信する」→「送信」
 *   ③ About us の会社概要：会社概要の枠の下に「Home」（枠は少し低くなる。ボタンは動かない）
 *   ④ Members：紙の下に「Home」。2026-11-26：Home は固定し、見出しと Home の間だけスクロール
 * - 見た目はすぐ下の wp_add_inline_style（binder-form.css の後に読み込むので、こちらが優先される）。
 *   2026-11-25（11回目）：形は四角・大きさは「確認画面」「送信」ボタンと同じ（ユーザーの指示）。
 *   （6回目にいったん丸いボタンに戻していた）。色はどこもこげ茶
 *   2026-11-25（5回目）：フォームの「確認画面」「送信」ボタンもこげ茶・角 3px にしたが、13回目に元の白地に戻した
 *   2026-11-26（18〜20回目）：確認画面の「未入力」の色・送信後のがたつき・Members のスクロール
 *   2026-12-02（22回目）：確認画面の「入力画面」ボタンの色を Home と同じに（上の人の確認）
 * - 404 の画面（404.php）の「Home」は、404.php の中に直接書いてある（見た目はここの指定が効く）
 * やめるときは js/tiera-home-button.js を消す（見た目の指定は残っても、ボタンがなければ何もしない）
 */
add_action( 'wp_enqueue_scripts', function () {
	if ( ! tiera_page_has_binder() ) {
		return;
	}
	$path = get_stylesheet_directory() . '/js/tiera-home-button.js';
	if ( file_exists( $path ) ) {
		wp_enqueue_script(
			'tiera-home-button',
			get_stylesheet_directory_uri() . '/js/tiera-home-button.js',
			[ 'tiera-binder-form' ],
			filemtime( $path ),
			true
		);
	}
}, 21 );
add_action( 'wp_enqueue_scripts', function () {
	// 2026-11-25（11回目）：Home は四角に。大きさは「確認画面」「送信」ボタンと同じ（ユーザーの指示）。
	// 値は binder-form.css の確認・戻る・送信ボタン（.smf-action の .smf-button-control__control）と同じ：
	// 幅 8.5em・文字 14px・余白 0.65em 1em・行の高さ 1.4・字間 0.08em・角 3px（高さ約 38px・幅 119px）。
	// 対象：Contents・Privacy Policy・完了画面・404（.tiera-home-link a）、入力画面（.tiera-action-home）、About us（.tp-home a）。
	// （6回目に丸いボタンへ戻していたのを、ふたたび四角に）
	// 2026-12-02（22回目）：確認画面の「入力画面」ボタン（Snow Monkey Forms の「戻る」。data-action="back"）も Home と同じ色に
	//   （上の人の確認「入力画面のボタン色を Home とあわせる」）。前は binder-form.css の こげ茶の地に白い文字。
	//   大きさ・形はもともと Home と同じ。戻すときは、下の3つのまとまりから「[data-action="back"]」の行を消す
	$css = '.binder-paper .tiera-home-link a,'
		. '.binder-paper .smf-complete-content .tiera-home-link a,'
		. '.binder-paper .smf-action .tiera-action-home,'
		. '.binder-paper .snow-monkey-form .smf-action [data-action="back"],'
		. '.tiera-profile .tp-home a,'
		. '.binder-paper .tiera-members-home a{'
		.   'display:inline-block;box-sizing:border-box;width:8.5em;min-width:0;max-width:100%;'
		// 2026-11-30：C 案（淡いベージュ＋茶の線）を試す。線 1px の分だけ上下の余白を 1px 減らし、高さは今までと同じ
		.   'margin:0;padding:calc(0.65em - 1px) 1em;border:1px solid #c4a482 !important;border-radius:3px;'
		// 2026-11-25（17回目）：色を絵本の茶色の人の色（#C4A482）に、文字はこげ茶（#3B2A1A）に（ユーザーの指示「⑤」）。前はこげ茶の地に白い文字
		// 2026-11-30：C 案。地は淡いベージュ #EFE3D0、線は #C4A482、文字はこげ茶 #3B2A1A（夜の色はすぐ下）。
		//   前の色（A 案）に戻すときは、この行を 'background:#c4a482 !important;color:#3b2a1a !important;' に、
		//   上の行の padding を 0.65em 1em・border を none に戻し、すぐ下の「夜」の指定を消す
		.   'background:#efe3d0 !important;color:#3b2a1a !important;'
		.   'font-size:14px !important;font-weight:400;line-height:1.4;letter-spacing:0.08em;'
		.   'text-align:center;white-space:nowrap;text-decoration:none !important;'
		.   'cursor:pointer;transition:opacity 0.2s;'
		. '}'
		. '.binder-paper .tiera-home-link a:hover,'
		. '.binder-paper .smf-action .tiera-action-home:hover,'
		. '.binder-paper .snow-monkey-form .smf-action [data-action="back"]:hover,'
		. '.tiera-profile .tp-home a:hover,'
		. '.binder-paper .tiera-members-home a:hover{opacity:0.85;}'
		// 2026-11-30：C 案の夜の色（紙が夜の色になるので、地を少し濃いベージュに）
		. 'html[data-daytime="night"] .binder-paper .tiera-home-link a,'
		. 'html[data-daytime="night"] .binder-paper .smf-action .tiera-action-home,'
		. 'html[data-daytime="night"] .binder-paper .snow-monkey-form .smf-action [data-action="back"],'
		. 'html[data-daytime="night"] .tiera-profile .tp-home a,'
		. 'html[data-daytime="night"] .binder-paper .tiera-members-home a{'
		.   'background:#e9d6bc !important;color:#3a2616 !important;border-color:#b8956e !important;'
		. '}'
		// 2026-12-02（22回目）：「入力画面」ボタンは Snow Monkey Forms の標準の指定（白地のグラデーション・影など）も付くので打ち消す。
		// 幅は binder-form.css のまま（8.5em。「送信」と同じ）
		. '.binder-paper .snow-monkey-form .smf-action [data-action="back"]{display:block;background-image:none !important;box-shadow:none !important;text-shadow:none !important;}'
		// 入力画面：確認ボタンの左に並べる（.smf-action は横並び。ほかのボタンと同じ扱い）
		. '.binder-paper .smf-action .tiera-action-home{display:block;flex:0 1 auto;margin:0 !important;}'
		// About us：会社概要の枠の下に置く（枠はその分だけ低くなり、ボタンは動かない。Privacy Policy と同じ）
		. '.tiera-profile .tp-home{flex:none;margin:calc(8 * var(--u)) 0 0;text-align:center;line-height:1;}'
		// About us の会社概要：スクロールせずに収まるように、上下の余白を詰める（2026-11-25 10回目）。
		// 詰めた分は、行と行の間に等しく配られる（.tp-list の space-between）。
		// 数字は「パワーポイントの 1pt」（--u）の何倍か。（ ）の中は binder-form.css の元の値
		// 2026-11-25（11回目）：題名「この物語の舞台となる場所。」を少し下へ（枠の線と題名の間 12 → 26）。
		//   下げた分は行と行の間が少し狭くなる（行の間の最低も 0.5em → 0.4em）
		. '.tiera-profile .tp-frame{padding-top:calc(26 * var(--u));}'                                   // 枠の線と題名の間（30。10回目は 12）
		. '.tiera-profile .tp-title{margin:0 0 calc(6 * var(--u)) !important;}'                          // 題名の上（16）・下（10）
		. '.tiera-profile .tp-story{margin-bottom:calc(8 * var(--u));}'                                   // 「物語の世界へ」と会社概要の枠の間（16）
		. '.tiera-profile .tp-scroll{padding-top:calc(16 * var(--u));padding-bottom:calc(16 * var(--u));}' // 会社概要の枠の中の上（30）・下（40）
		. '.tiera-profile .tp-list > div + div{margin-top:0.4em;}'                                        // 行と行の間の最低（0.55。10回目は 0.5）。ふだんは残りの高さで広がる
		// 2026-11-25（12回目）：項目名を折り返さない（スマホで「お問い合わせ」が「お問い合わ／せ」の2段になっていた）。
		// スマホは項目名の列を 5.7em → 6.3em に広げ、その分、項目名と内容の間を 30px → 16px に詰める（内容の幅はほぼ同じ）
		. '.tiera-profile .tp-list dt{white-space:nowrap;}'
		. '@media (max-aspect-ratio: 678/1000), (max-width: 600px) and (pointer: coarse), (max-width: 600px) and (pointer: none){'
		.   '.tiera-profile .tp-list > div{grid-template-columns:6.3em minmax(0, 1fr);}'
		.   '.tiera-profile .tp-list dd{margin-left:16px !important;}'
		. '}'
		// 2026-11-25（13回目）：「確認画面」「送信」のボタンは前の見た目（Snow Monkey Forms の標準の白地に灰色の枠）に戻した（ユーザーの指示）。
		// 5回目にこげ茶・角 3px にしていた指定を消した。大きさは binder-form.css の指定のまま（Home と同じ）。「戻る」はもともとこげ茶
		// 2026-11-25（14回目）：Home の高さを、どの画面も Contact・Recruit の入力画面のボタンと同じに（ユーザーの指示）。
		// 入力画面のボタンの下端は、紙の下端から 2.2em（スクロール部分の下の余白 1.6em＋紙の下の余白 0.6em。em は紙の文字の大きさ）。
		// ・Contents・404（紙の下の余白 2.2em）：ボタンの下の余白 0.4em → 0（約 6px 下へ）
		. '.binder-paper:not(:has(.snow-monkey-form, .tiera-form-scroll)) .tiera-home-link{margin-bottom:0 !important;}'
		// ・Privacy Policy・完了画面（紙の下の余白 0.6em）：ボタンの下の余白 0.2em → 1.6em（約 22px 上へ）
		. '.binder-paper:has(.tiera-text-scroll) .tiera-home-link,'
		. '.binder-paper .tiera-home-link.tiera-complete-home{margin-bottom:1.6em !important;}'
		// ・Members（js/tiera-home-button.js が紙の最後に <div class="tiera-members-home"> を置き、
		//   紙に tiera-members-paper、ログインフォームから紙までの入れ物に tiera-grow を付け、
		//   フォームの入力欄（ログインボタンより前）を <div class="tiera-login-fields"> にまとめる）。
		//   Home は紙の下（Contents と同じく紙の下の余白 2.2em）。そのすぐ上に「ログイン」と「パスワードをお忘れですか？」。
		//   入力欄はこれまでどおり上から並ぶ（間の空きは「ログイン状態を保存する」の下に入る）
		. '.binder-paper.tiera-members-paper{display:flex;flex-direction:column;}'
		// 15回目：Members だけ Home が約 26px 低かった。style.css が Members の紙の下の余白を 0.8em（低い画面は 0.5em）にしていたため。
		// ほかの画面と同じ 2.2em に（style.css の .binder-paper:has(.tiera-login) より強い指定にする）
		. 'body .binder-paper.tiera-members-paper:has(.tiera-login){padding-bottom:2.2em !important;}'
		. '.tiera-members-paper .tiera-grow{display:flex;flex-direction:column;flex:1 0 auto;min-height:0;}'
		. '.tiera-members-paper #loginform .login-submit{margin-top:auto !important;margin-bottom:0 !important;text-align:center !important;}'
		. '.tiera-members-paper .staff-login-lost{margin-top:1.2em !important;margin-bottom:0 !important;}'
		// 16回目：Members の「ログイン」「送信」（再設定用のメール）「パスワードを変更する」のボタンを、
		// Contact・Recruit の「確認画面」ボタンと同じ見た目に（Snow Monkey Forms の標準：白地・灰色の枠・角 3px。
		// 大きさは binder-form.css の確認ボタンと同じ 幅 8.5em・14px・余白 0.65em 1em）。それまでは style.css のこげ茶の丸いボタン。
		// 文字が長い「パスワードを変更する」は幅を文字に合わせて広げる
		. '.binder-paper.tiera-members-paper #loginform .login-submit input[type="submit"],'
		. '.binder-paper.tiera-members-paper #loginform .login-submit input[type="submit"]:hover{'
		.   'display:inline-block !important;box-sizing:border-box !important;width:auto !important;min-width:8.5em !important;max-width:100% !important;min-height:0 !important;'
		.   'margin:0 auto !important;padding:0.65em 1em !important;'
		.   'border:1px solid #ccc !important;border-radius:3px !important;'
		.   'background:#eee linear-gradient(180deg, #fff, #eee) !important;color:#333 !important;'
		.   'box-shadow:none !important;text-shadow:none !important;'
		.   'font-size:14px !important;font-weight:400 !important;line-height:1.4 !important;letter-spacing:0.08em !important;'
		.   'white-space:nowrap;text-align:center;cursor:pointer;opacity:1;transition:opacity 0.2s;'
		. '}'
		. '.binder-paper.tiera-members-paper #loginform .login-submit input[type="submit"]:hover{opacity:0.85;}'
		. '.binder-paper.tiera-members-paper .tiera-members-home{flex:none;margin:auto 0 0 !important;padding-top:1.2em;text-align:center;line-height:1;}'
		// 2026-11-26（20回目）：Members の Home を紙の下に固定し、それより上（見出しの下〜「パスワードをお忘れですか？」）だけスクロール（ユーザーの指示）。
		// 見出し「Members」も固定（Recruit・Contact と同じ）。js/tiera-home-button.js が見出しより後ろを .tiera-members-scroll にまとめる。
		// 紙そのものはスクロールしない。スクロールする部分の中は、今までどおり「ログイン」を下に寄せる
		. 'body .binder-paper.tiera-members-paper{overflow:hidden !important;}'
		. '.tiera-members-paper .tiera-grow{flex:1 1 auto;}'                     // 紙からスクロールする部分まで：縮んでよい（紙に収める）
		. '.tiera-members-paper .tiera-members-scroll{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;'
		.   'overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;'
		.   'scrollbar-width:thin;scrollbar-color:var(--scroll-thumb) transparent;'
		.   'margin-left:-4px;margin-right:-0.6em;padding:0 0.6em 0 4px;}'        // 入力欄のフォーカスの枠が切れないように左 4px・スクロールバーは紙の右寄り（Recruit と同じ）
		. '.tiera-members-paper .tiera-members-scroll .tiera-grow{flex:1 0 auto;}' // スクロールする部分の中：縮めない
		. '.tiera-members-paper .tiera-members-scroll::-webkit-scrollbar{width:6px;}'
		. '.tiera-members-paper .tiera-members-scroll::-webkit-scrollbar-thumb{background:var(--scroll-thumb);border-radius:3px;}'
		// 収まらないとき（is-overflow）だけ、上下を少し薄くして続きがあることを示す（Recruit と同じ）
		. '.tiera-members-paper .tiera-members-scroll.is-overflow{padding-top:0.4em;padding-bottom:1em;'
		.   '-webkit-mask-image:linear-gradient(to bottom, transparent 0, #000 12px, #000 calc(100% - 18px), transparent 100%);'
		.           'mask-image:linear-gradient(to bottom, transparent 0, #000 12px, #000 calc(100% - 18px), transparent 100%);}'
		// まとめたことで外れる style.css の指定（ログイン済みの案内などを中央に）
		. '.binder-paper .tiera-login .tiera-members-scroll > p:not(.staff-login-error){text-align:center;}'
		// 2026-11-30（21回目）：Members の「ログイン」・再設定の「送信」「パスワードを変更する」を、Home の右に横並び（ユーザーの指示。
		// Recruit・Contact の入力画面の「Home｜確認画面」と同じ並び・間 0.8em）。tiera Members（1.5.4）の「Home の上に縦に」を上書きする。
		// 文字の長い「パスワードを変更する」が紙の幅に入らない狭い画面では、2段に折り返す
		. 'body .binder-paper.tiera-members-paper .tiera-members-home{flex-direction:row !important;flex-wrap:wrap !important;}'
		. 'body .binder-paper.tiera-members-paper .tiera-members-home input[type="submit"]{order:1 !important;}'
		// 社員ページの「ログアウト」：js/tiera-home-button.js が「Home」（.tiera-home-link）の中、Home の右へ動かす（「Home｜ログアウト」）。
		// Home の位置は Contents と同じ（紙の下）に戻す（tiera Members の「ログアウトのすぐ下に Home」の指定を上書き）
		. 'html body .binder-paper:not(:has(.snow-monkey-form, .tiera-form-scroll)):has(.tiera-home-link .tiera-logout) .tiera-home-link{margin-top:auto !important;padding-top:1.4em !important;}'
		. 'body .binder-paper .tiera-home-link:has(.tiera-logout){display:flex !important;flex-wrap:wrap;justify-content:center;align-items:center;gap:0.8em;}'
		. 'body .binder-paper .tiera-home-link .tiera-logout{flex:0 0 auto;margin:0 !important;padding:0 !important;line-height:1;}'
		// ログアウトのボタンは今までの見た目（「ログイン」と同じ白地に灰色の枠）。Home の色の指定がかからないようにする
		. 'html body .binder-paper .tiera-home-link .tiera-logout a{'
		.   'display:inline-block !important;box-sizing:border-box !important;width:auto !important;min-width:8.5em !important;margin:0 !important;padding:0.65em 1em !important;'
		.   'border:1px solid #ccc !important;border-radius:3px !important;background:#eee linear-gradient(180deg, #fff, #eee) !important;color:#333 !important;'
		.   'font-size:14px !important;font-weight:400 !important;line-height:1.4 !important;letter-spacing:0.08em !important;'
		. '}'
		// 2026-11-26（18回目）：確認画面の「未入力」を、ほかの項目の内容と同じ色に（ユーザーの指示。前は薄い茶色 --ink-sub）
		. '.binder-paper .tiera-empty{color:var(--ink) !important;}'
		// 2026-11-26（19回目）：「送信」を押したあと、完了画面に変わるときのがたつき（ユーザーの指示）。
		// 送信が終わると、Snow Monkey Forms がその場に完了画面を描き、すぐに js/binder-form.js が完了ページ（?tiera_sent=1）へ移る。
		// そのため「その場の完了画面 → 読み込み直した完了ページ」と2回描き変わり、さらに完了ページでも
		// js/binder-form.js が並べ直すまで一瞬くずれた形が見えていた。
		// （2026-11-30：js/binder-form.js は読み込み直さずに、その場の完了画面を見せる形に変えた。
		//   そのとき data-tiera-done-url を外すので、① は効かなくなる。② は完了ページを開き直したとき用にそのまま使う）
		// ① その場の完了画面（完了ページへ移るフォームのとき）は、①②③より下を見せない（移るまで空白）
		. '.binder-paper .snow-monkey-form[data-tiera-done-url][data-screen="complete"] > :not(.smf-progress-tracker),'
		. '.binder-paper:has(.snow-monkey-form[data-tiera-done-url][data-screen="complete"]) .tiera-home-link,'
		// ② 完了ページ：js/binder-form.js が並べ終えるまで（snow-monkey-form のクラスが付くまで）隠す。
		//   「Home」も、フォームの外（いつもの位置）に移るまで隠す
		. '.binder-paper .tiera-form-done:not(.snow-monkey-form),'
		. '.binder-paper .smf-complete-content .tiera-home-link:not(.tiera-complete-home){'
		.   'visibility:hidden;animation:tiera-show-late 0s linear 2s forwards;'   // JS が動かなかったとき・移れなかったときも 2 秒で出す（!important にすると出なくなる）
		. '}'
		. '@keyframes tiera-show-late{to{visibility:visible;}}'
		// 並べ終えたら、ふわっと出す
		. '.binder-paper .tiera-form-done.snow-monkey-form .tiera-form-scroll,'
		. '.binder-paper:has(.tiera-form-done) .tiera-home-link.tiera-complete-home{animation:tiera-fade-in 0.25s ease;}'
		. '@keyframes tiera-fade-in{from{opacity:0;}to{opacity:1;}}'
		. '@media (prefers-reduced-motion: reduce){'
		.   '.binder-paper .tiera-form-done.snow-monkey-form .tiera-form-scroll,'
		.   '.binder-paper:has(.tiera-form-done) .tiera-home-link.tiera-complete-home{animation:none;}'
		. '}';
	wp_add_inline_style( 'tiera-binder-form', $css );
}, 21 );

/**
 * フォームの中にプライバシーポリシーの全文を埋め込む（2026-11-13）
 * - Recruit・Contact（バインダーのページで、フォームのあるページ）のページの最後に、
 *   Privacy Policy のページ（スラッグ privacy-policy）の本文を <template id="tiera-privacy-text"> として出す。
 *   画面には表示されない。js/binder-form.js がこれを「同意する」の上の枠に入れる
 * - Privacy Policy のページを直せば、フォームの中の文章も自動で変わる
 * - ページが下書きでも文章を出す（2026-11-13 決定）。ページがないときは何もしない
 */
add_action( 'wp_footer', function () {
	if ( ! tiera_page_has_binder() || is_page( 'privacy-policy' ) ) {
		return;
	}
	$post = get_post();
	if ( ! $post || strpos( $post->post_content, 'snow-monkey-form' ) === false ) {
		return; // フォームのないページ
	}
	if ( tiera_is_sent_view() ) {
		return; // 完了ページ（2026-11-24）には「同意する」がないので出さない
	}
	$privacy = get_page_by_path( 'privacy-policy' );
	if ( ! $privacy || 'trash' === $privacy->post_status ) {
		return;
	}
	$html = do_blocks( $privacy->post_content );
	echo '<template id="tiera-privacy-text">' . wp_kses_post( $html ) . '</template>';
} );

/**
 * メールアドレスと【確認用】が一致しないときは送信しない（サーバー側でも念のため確認）
 * NAME が「email-confirm」の項目があるフォームだけが対象
 * ※ 通常は JS で入力画面のうちに止まるので、ここに来ることはほぼない
 */
add_filter( 'snow_monkey_forms/spam/validate', function ( $valid, $responser, $setting ) {
	if ( false === $valid || is_wp_error( $valid ) ) {
		return $valid;
	}
	$confirm = $responser->get( 'email-confirm' );
	if ( null === $confirm || ! is_string( $confirm ) ) {
		return $valid;
	}
	$email = $responser->get( 'email' );
	$email = is_string( $email ) ? $email : '';
	if ( strtolower( trim( $email ) ) !== strtolower( trim( $confirm ) ) ) {
		return new WP_Error( 'tiera_email_mismatch', 'メールアドレスが一致しません。' );
	}
	return $valid;
}, 10, 3 );

/**
 * 完了画面の最後に「Homeに戻る」ボタンを追加
 */
add_filter( 'snow_monkey_forms/complete/message', function ( $message ) {
	// 2026-11-25（4回目）：「Homeに戻る」→「Home」
	return $message . '<p class="tiera-home-link"><a href="' . esc_url( home_url( '/?page_id=1255' ) ) . '">Home</a></p>';
}, 10, 1 );

/**
 * 送信が終わったら「完了ページ」へ移す（2026-11-24）
 * - Snow Monkey Forms は同じページの中で 入力画面→確認画面→完了画面 を切り替えるため、
 *   送信後にほかのページへ移ってから「戻る」で戻ると、スマホは読み込み直して入力画面になっていた
 *   （PC はブラウザが前の画面を残しておくので完了画面）。
 * - そこで、一般的なサイトと同じく完了画面に専用の URL を持たせる。
 *   完了ページ ＝ フォームのページの URL に「?tiera_sent=1」を付けたもの（新しい固定ページは作らない）
 *   ① フォームに、完了ページの URL（data-tiera-done-url）を付けておく
 *   ② 送信が終わったら、js/binder-form.js がその URL へ移す（今の履歴を置き換えるので、
 *      完了ページで「戻る」を押すと、フォームの前に見ていたページに戻る）
 *      2026-11-30：js/binder-form.js は読み込み直さず、アドレスだけその URL に置き換える（その場の完了画面をそのまま見せる）
 *   ③ 完了ページでは、フォームの代わりに完了画面（①②③・完了画面の文言・「Homeに戻る」）をここで出す。
 *      文言は今までどおりフォームの「送信後に表示されるテキスト」から読むので、管理画面で直せばそのまま変わる
 * - 完了ページは検索結果に出さない（noindex）
 * - js/binder-form.js が古いままのときは①があっても移さず、今までどおりその場で完了画面になる
 */
define( 'TIERA_SENT_PARAM', 'tiera_sent' );

/**
 * 完了ページを表示しているか
 */
function tiera_is_sent_view() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	return isset( $_GET[ TIERA_SENT_PARAM ] ) && '1' === $_GET[ TIERA_SENT_PARAM ];
}

/**
 * 完了画面の HTML（Snow Monkey Forms の完了画面と同じ形）
 * - 外側は <div class="tiera-form-done" data-screen="complete">。
 *   「snow-monkey-form」のクラスは js/binder-form.js が付ける
 *   （最初から付けると、Snow Monkey Forms の JS がフォームと思って入力画面を読み込もうとするため）
 * フォームの設定が読めないときは空の文字（そのときはいつものフォームを出す）
 */
function tiera_form_complete_html( $form_id ) {
	$store = '\Snow_Monkey\Plugin\Forms\App\DataStore';
	if ( ! class_exists( $store ) ) {
		return '';
	}
	$setting = $store::get( $form_id );
	if ( ! $setting || ! $setting->get( 'complete_content' ) ) {
		return '';
	}
	$responser_class = '\Snow_Monkey\Plugin\Forms\App\Model\Responser';
	$responser       = class_exists( $responser_class ) ? new $responser_class( array() ) : null;
	// 完了画面の文言（「Homeに戻る」は上の snow_monkey_forms/complete/message が付ける）
	$message = apply_filters( 'snow_monkey_forms/complete/message', $setting->get( 'complete_content' ), $responser, $setting );

	// 入力画面と同じ見た目のクラス（smf-form--business など）を使う
	$form_class = 'smf-form';
	if ( preg_match( '/class="([^"]*\bsmf-form\b(?!-)[^"]*)"/', (string) $setting->get( 'input_content' ), $m ) ) {
		$form_class = $m[1];
	}
	$confirm = (bool) $setting->get( 'use_confirm_page' );

	ob_start();
	?>
<div class="tiera-form-done" data-screen="complete">
	<?php if ( $setting->get( 'use_progress_tracker' ) ) : ?>
		<ol class="smf-progress-tracker" aria-label="<?php esc_attr_e( 'Progress tracker', 'snow-monkey-forms' ); ?>">
			<li class="smf-progress-tracker__item smf-progress-tracker__item--input" aria-current="false">
				<div class="smf-progress-tracker__item__number"><?php echo esc_html_x( '1', 'progress-tracker', 'snow-monkey-forms' ); ?></div>
				<div class="smf-progress-tracker__item__text"><?php echo esc_html_x( 'Input screen', 'progress-tracker', 'snow-monkey-forms' ); ?></div>
			</li>
			<?php if ( $confirm ) : ?>
				<li class="smf-progress-tracker__item smf-progress-tracker__item--confirm" aria-current="false">
					<div class="smf-progress-tracker__item__number"><?php echo esc_html_x( '2', 'progress-tracker', 'snow-monkey-forms' ); ?></div>
					<div class="smf-progress-tracker__item__text"><?php echo esc_html_x( 'Confirm screen', 'progress-tracker', 'snow-monkey-forms' ); ?></div>
				</li>
			<?php endif; ?>
			<li class="smf-progress-tracker__item smf-progress-tracker__item--complete" aria-current="true">
				<div class="smf-progress-tracker__item__number"><?php echo $confirm ? esc_html_x( '3', 'progress-tracker', 'snow-monkey-forms' ) : esc_html_x( '2', 'progress-tracker', 'snow-monkey-forms' ); ?></div>
				<div class="smf-progress-tracker__item__text"><?php echo esc_html_x( 'Complete screen', 'progress-tracker', 'snow-monkey-forms' ); ?></div>
			</li>
		</ol>
	<?php endif; ?>
	<div class="<?php echo esc_attr( $form_class ); ?>">
		<div class="smf-complete-content"><?php echo wp_kses_post( $message ); ?></div>
	</div>
</div>
	<?php
	return ob_get_clean();
}

add_filter( 'render_block_snow-monkey-forms/snow-monkey-form', function ( $content, $block ) {
	if ( is_admin() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || ! is_singular() ) {
		return $content; // 管理画面のプレビューなどはそのまま
	}
	$form_id = isset( $block['attrs']['formId'] ) ? absint( $block['attrs']['formId'] ) : 0;
	if ( ! $form_id || '' === trim( (string) $content ) ) {
		return $content;
	}
	// ③ 完了ページ：フォームの代わりに完了画面
	if ( tiera_is_sent_view() ) {
		$done = tiera_form_complete_html( $form_id );
		return $done ? $done : $content;
	}
	// ① フォームに完了ページの URL を付ける
	$url = add_query_arg( TIERA_SENT_PARAM, '1', get_permalink() );
	return preg_replace_callback(
		'/<form(?=[^>]*\bclass="snow-monkey-form")/',
		function () use ( $url ) {
			return '<form data-tiera-done-url="' . esc_url( $url ) . '"';
		},
		$content,
		1
	);
}, 10, 2 );

// 完了ページは検索結果に出さない
add_filter( 'wp_robots', function ( $robots ) {
	if ( tiera_is_sent_view() ) {
		$robots['noindex']  = true;
		$robots['nofollow'] = true;
	}
	return $robots;
} );

/**
 * メール本文で、入力がなかった項目に「未入力」と入れる
 * 本文の「【項目名】」の次の行が空のとき、そこに「未入力」を入れる
 * （管理者宛メール・自動返信メールの両方）
 */
function tiera_fill_empty_mail_values( $args ) {
	if ( isset( $args['body'] ) && is_string( $args['body'] ) ) {
		$body = str_replace( "\r\n", "\n", $args['body'] );
		$args['body'] = preg_replace( '/^(【[^】\n]+】)[ \t　]*\n[ \t　]*(?=\n|$)/mu', "$1\n未入力", $body );
	}
	return $args;
}
add_filter( 'snow_monkey_forms/administrator_mailer/args', 'tiera_fill_empty_mail_values' );
add_filter( 'snow_monkey_forms/auto_reply_mailer/args', 'tiera_fill_empty_mail_values' );

/************************************************
 * WordPress のログイン画面（wp-login.php）
 * 画面はそのまま使い、WordPress のロゴだけを tiera のロゴに変える
 * 2026-11-25：新しいロゴ（上の tiera_logo_url。子テーマの images/tiera-logo-2026-11-18.png）に
 */
add_action( 'login_enqueue_scripts', function () {
	$logo = tiera_logo_url();
	?>
	<style>
		.login h1 a {
			width: 250px !important;
			height: 120px !important;
			background-image: url("<?php echo esc_url( $logo ); ?>") !important;
			background-size: contain !important;
			background-position: center !important;
			background-repeat: no-repeat !important;
		}
	</style>
	<?php
} );
// ロゴのリンク先をこのサイトのホームに、文字（読み上げ用）を tiera に
add_filter( 'login_headerurl', function () {
	return home_url( '/?page_id=1255' );
} );
add_filter( 'login_headertext', function () {
	return 'tiera';
} );

/************************************************
 * About us（3D FlipBook）：本に足す動きのファイルを、About us のページだけ読み込む
 * - js/tiera-book-arrows.js（2026-11-25）：左右の〈〉（前へ・次へ）を本のすぐ横に寄せる
 * - js/tiera-book-flip.js（2026-11-24）：ページをめくる操作を足す。うまく動かず見送り、サーバーからは消した
 * - js/tiera-book-back.js（2026-11-30）：絵本を開いている間、スマホの「戻る」（端のスワイプ）で絵本を閉じる（ページは離れない）
 * どちらも、ファイルがなければ何もしない（やめるときはファイルを消すだけでよい。このファイルは直さなくてよい）
 */
add_action( 'wp_enqueue_scripts', function () {
	if ( ! is_page( 1622 ) ) {
		return;
	}
	foreach ( [ 'tiera-book-arrows', 'tiera-book-flip', 'tiera-book-back' ] as $name ) {
		$path = get_stylesheet_directory() . '/js/' . $name . '.js';
		if ( ! file_exists( $path ) ) {
			continue; // ファイルを置く前でも、ページはそのまま動く
		}
		wp_enqueue_script(
			$name,
			get_stylesheet_directory_uri() . '/js/' . $name . '.js',
			[],
			filemtime( $path ),
			true
		);
	}
}, 20 );

/************************************************
 * About us（3D FlipBook）：本のツールバー・目次の調整
 * 本の表示部分は iframe の中に作られるため、追加CSSが届かない。
 * そこで、iframe の中へ直接 CSS を差し込む。
 * 隠す：拡大・縮小、共有、検索、全画面、3点リーダー
 * 残す：目次（しおり）、ページ送り、ページ番号
 * 目次（Table of contents）：見出しを「目次」に変え、タブ（Bookmarks / Thumbnails / Search）は隠す
 * （defaultTab を Bookmarks にしてあるので、ブックマークの一覧だけが見出しの下に並ぶ）
 * スマホ（画面幅 768px 以下）では、本が開いたら「シングルページ」を自動でオンにする
 * （3D FlipBook の activeForMobile がスマホと判定しないことがあるため）
 *
 * 2026-11-11 追加
 * - 元のツールバーが一瞬映らないように：本の iframe は、CSS を差し込み終わるまで隠しておく
 *   （iframe の中の変化も直接見張るので、差し込みの遅れがなくなる。
 *     うまく判定できなかったときも、REVEAL_LIMIT ミリ秒たったら必ず表示する）
 * - 目次で項目を選んだら、目次を自動で閉じる
 *
 * 2026-11-11 追加（2回目）
 * - 本の音（開く音・めくる音）を止める（MUTE_SOUND）。音のオン・オフのボタン（cmdSounds）も隠す
 *
 * 2026-11-17 追加
 * - 絵本のページのアニメーション：ページ編集の HTML 部品に <div class="tiera-anim" data-anim="…"> があれば、
 *   その文書（本の iframe の中）に js/tiera-anim.js（共通の土台）を読み込む（loadAnim）。
 *   土台が、表示されたページの分だけ js/anim/名前.js を読み込む。
 *   ファイルの場所と更新日時（キャッシュ対策）は TIERA_ANIM_FILES で土台に渡す
 *
 * 2026-11-19 追加
 * - 目次の「｜」の位置をそろえる（tocAlign）。項目名を「｜」の前（作者より・01 など）と後ろに分け、
 *   前の部分を同じ幅の枠（TOC_HEAD_WIDTH）に入れる。管理画面のしおりの名前はそのままでよい
 *   （「|」「｜」「│」のどれでも、前後の空白があってもなくても同じ見た目になる）
 */
add_action( 'wp_footer', function () {
	if ( ! is_page( 1622 ) ) {
		return;
	}
	// 絵本のアニメーション（2026-11-17）：共通の土台と、ページごとのファイル（js/anim/*.js）の URL
	$anim_path  = get_stylesheet_directory() . '/js/tiera-anim.js';
	$anim_src   = add_query_arg( 'ver', file_exists( $anim_path ) ? filemtime( $anim_path ) : '1', get_stylesheet_directory_uri() . '/js/tiera-anim.js' );
	$anim_files = [];
	foreach ( (array) glob( get_stylesheet_directory() . '/js/anim/*.js' ) as $file ) {
		$name = basename( $file, '.js' );
		if ( preg_match( '/^[a-z0-9_-]+$/i', $name ) ) {
			$anim_files[ $name ] = esc_url_raw( add_query_arg( 'ver', filemtime( $file ), get_stylesheet_directory_uri() . '/js/anim/' . $name . '.js' ) );
		}
	}
	?>
	<script>
	(function () {
		// ---------- 目次の「｜」の位置をそろえる（2026-11-19） ----------
		var TOC_HEAD_WIDTH = '4.2em';   // 「｜」の前の枠の幅（「作者より」の4文字が入る幅）
		var TOC_HEAD_ALIGN = 'right';   // 枠の中の寄せ方：'right'＝「｜」の直前にそろえる／'left'＝左端にそろえる
		var TOC_SEP = '｜';             // 表示する区切りの文字（管理画面の文字がばらばらでもこの文字にそろえる）

		var CSS =
			'.widToolbar li:has(> .cmdZoomIn),' +
			'.widToolbar li:has(> .cmdZoomOut),' +
			'.widToolbar li:has(> .cmdDefaultZoom),' +
			'.widToolbar li:has(> .cmdShare),' +
			'.widToolbar li:has(> .cmdSearchBtn),' +
			'.widToolbar li:has(> .cmdFullScreen),' +
			'.widToolbar li.widSettings,' +
			'.widToolbar .cmdZoomIn,' +
			'.widToolbar .cmdZoomOut,' +
			'.widToolbar .cmdDefaultZoom,' +
			'.widToolbar .cmdShare,' +
			'.widToolbar .cmdSearchBtn,' +
			'.widToolbar .cmdFullScreen,' +
			'.widToolbar li:has(> .cmdSounds),' +
			'.widToolbar .cmdSounds' +
			'{display:none !important;}' +
			// 目次の「｜」の前の枠（2026-11-19）
			'.tiera-toc-head{display:inline-block;width:' + TOC_HEAD_WIDTH + ';text-align:' + TOC_HEAD_ALIGN + ';white-space:nowrap;vertical-align:baseline;}' +
			'.tiera-toc-sep{display:inline-block;white-space:nowrap;}';

		var SP_MAX_WIDTH = 768;    // この幅以下をスマホとみなす
		var REVEAL_LIMIT = 4000;   // 本を隠しておく最長の時間（ミリ秒）。これを過ぎたら必ず表示する
		var TOC_CLOSE_DELAY = 300; // 目次の項目を選んでから閉じるまでの時間（ミリ秒）
		var ANIM_JS = <?php echo wp_json_encode( esc_url_raw( $anim_src ) ); ?>; // 絵本のアニメーション：共通の土台（2026-11-17）
		var ANIM_FILES = <?php echo wp_json_encode( (object) $anim_files ); ?>;   // 同：ページごとのファイル（名前 → URL）

		// ---------- 本の音（開く音・ページをめくる音）を止める ----------
		// 本の設定で音を消せなかったときのための処理。音を出したくなったら MUTE_SOUND を false に
		var MUTE_SOUND = true;
		function mute(win) {
			try {
				if (!MUTE_SOUND || !win || win.__tieraMuted) return;
				win.__tieraMuted = true;
				// 音声ファイルの再生を、何もしない処理に置き換える
				if (win.HTMLMediaElement && win.HTMLMediaElement.prototype) {
					win.HTMLMediaElement.prototype.play = function () {
						try { this.muted = true; } catch (e) {}
						return win.Promise ? win.Promise.resolve() : undefined;
					};
				}
				// Web Audio で鳴らす場合は、音量を 0 にする
				var AC = win.AudioContext || win.webkitAudioContext;
				if (AC && AC.prototype && AC.prototype.createGain && !AC.prototype.__tieraMuted) {
					AC.prototype.__tieraMuted = true;
					var desc = Object.getOwnPropertyDescriptor(AC.prototype, 'destination') ||
						(win.BaseAudioContext && Object.getOwnPropertyDescriptor(win.BaseAudioContext.prototype, 'destination'));
					if (desc && desc.get) {
						var getDest = desc.get;
						Object.defineProperty(AC.prototype, 'destination', {
							configurable: true,
							get: function () {
								if (!this.__tieraGain) {
									this.__tieraGain = this.createGain();
									this.__tieraGain.gain.value = 0;
									this.__tieraGain.connect(getDest.call(this));
								}
								return this.__tieraGain;
							}
						});
					}
				}
			} catch (e) {}
		}
		mute(window);

		function inject(doc) {
			try {
				if (doc && doc.defaultView) mute(doc.defaultView);
				if (!doc || !doc.documentElement || doc.getElementById('tiera-fb3d-css')) return;
				var style = doc.createElement('style');
				style.id = 'tiera-fb3d-css';
				style.textContent = CSS;
				(doc.head || doc.documentElement).appendChild(style);
			} catch (e) {}
		}

		// ---------- 絵本のページのアニメーション（2026-11-17） ----------
		// ページ編集の HTML 部品（<div class="tiera-anim" data-anim="…">）がある文書に、
		// js/tiera-anim.js（共通の土台）を1回だけ読み込む。部品が iframe の中の iframe にある場合も探す
		function loadAnim(doc, depth) {
			try {
				if (!doc || !doc.documentElement) return;
				if (doc.querySelector('.tiera-anim[data-anim]') && !doc.getElementById('tiera-anim-js')) {
					if (doc.defaultView) doc.defaultView.TIERA_ANIM_FILES = ANIM_FILES;
					var s = doc.createElement('script');
					s.id = 'tiera-anim-js';
					s.src = ANIM_JS;
					(doc.head || doc.documentElement).appendChild(s);
				}
				if ((depth || 0) >= 2) return;
				var inner = doc.querySelectorAll('iframe');
				for (var i = 0; i < inner.length; i++) {
					try { loadAnim(inner[i].contentDocument, (depth || 0) + 1); } catch (e) {}
				}
			} catch (e) {}
		}

		// スマホでは、本が開いたら「シングルページ」のボタンを1回だけ押す
		function singlePage(doc) {
			try {
				if (!doc || doc.__tieraSinglePageDone) return;
				if (window.innerWidth > SP_MAX_WIDTH) return;
				var btn = doc.querySelector('.cmdSinglePage');
				if (!btn) return;                       // まだ本ができていない
				doc.__tieraSinglePageDone = true;
				setTimeout(function () {                // 本の準備が終わるのを少し待つ
					if (!btn.classList.contains('active')) btn.click();
				}, 800);
			} catch (e) {}
		}

		// ---------- 目次：見出しを「目次」に、タブを隠す ----------
		var TITLE_RE = /^(table of contents|目次)$/i;   // 目次の見出しの文字（書き換え前・後）
		var TAB_HIDE = ['Bookmarks', 'Thumbnails', 'Search'];

		// 目次の見出しの文字（テキスト）を探す
		function findTocTitle(doc) {
			var walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, null);
			var node;
			while ((node = walker.nextNode())) {
				if (TITLE_RE.test(node.nodeValue.trim())) return node;
			}
			return null;
		}
		function tocTabs(doc) {
			try {
				if (!doc || !doc.body) return;
				// 見出しの文字を書き換える（× ボタンなどと同じ箱に入っていても文字だけ変える）
				var title = findTocTitle(doc);
				if (title && title.nodeValue.trim() !== '目次') title.nodeValue = '目次';
				// タブを隠す（タブが並んでいる帯ごと隠す）
				var els = doc.body.querySelectorAll('a, li, span, button, div');
				for (var i = 0; i < els.length; i++) {
					var el = els[i];
					if (el.children.length) continue;          // 文字だけの部品が対象
					var t = (el.textContent || '').trim();
					if (TAB_HIDE.indexOf(t) === -1) continue;
					var li  = el.closest('li');
					var bar = li && li.parentElement && /^(UL|OL)$/.test(li.parentElement.tagName) ? li.parentElement : null;
					var target = bar || li || el.closest('a, button') || el;
					target.style.setProperty('display', 'none', 'important');
				}
			} catch (e) {}
		}

		// ---------- 目次の「｜」の位置をそろえる（2026-11-19） ----------
		// 目次の項目（a・li の中の文字）が「前の部分｜後ろの部分」のとき、
		// <span class="tiera-toc-head">前の部分</span><span class="tiera-toc-sep">｜</span>後ろの部分 に分ける。
		// 前の部分は同じ幅の枠に入るので、「｜」が縦にそろう。分けた後の文字には「｜」が残らないので、2回分けることはない
		// （本が目次を作り直したときは、見張りがもう一度分ける）
		var TOC_ITEM_RE = /^\s*([^|｜│┃]{1,8}?)\s*[|｜│┃]\s*(\S[\s\S]*?)\s*$/;
		function tocAlign(doc) {
			try {
				if (!doc || !doc.body) return;
				var walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, null);
				var hits = [], node, m;
				while ((node = walker.nextNode())) {
					var p = node.parentElement;
					if (!p || !p.closest || !p.closest('a, li')) continue;   // 目次の項目だけ
					if (p.closest('.widToolbar, .tiera-anim, script, style')) continue;
					if ((m = TOC_ITEM_RE.exec(node.nodeValue))) hits.push([node, m]);
				}
				for (var i = 0; i < hits.length; i++) {
					var n = hits[i][0], mm = hits[i][1];
					var head = doc.createElement('span');
					head.className = 'tiera-toc-head';
					head.textContent = mm[1];
					var sep = doc.createElement('span');
					sep.className = 'tiera-toc-sep';
					sep.textContent = TOC_SEP;
					var rest = doc.createTextNode(mm[2]);
					var parent = n.parentNode;
					parent.insertBefore(head, n);
					parent.insertBefore(sep, n);
					parent.insertBefore(rest, n);
					parent.removeChild(n);
				}
			} catch (e) {}
		}

		// ---------- 目次で項目を選んだら、目次を閉じる ----------
		function isShown(el) {
			return !!(el && el.getClientRects().length);
		}
		function closeToc(doc, titleEl) {
			// 1) 見出しの近くにある「閉じる」ボタン（× など）を押す
			var box = titleEl;
			for (var up = 0; up < 3 && box && box !== doc.body; up++) {
				var cands = box.querySelectorAll('a, button, span, div, i');
				for (var i = 0; i < cands.length; i++) {
					var c = cands[i];
					var cls = (typeof c.className === 'string') ? c.className : '';
					var txt = (c.textContent || '').trim();
					if (isShown(c) && (/close/i.test(cls) || txt === '×' || txt === '✕')) {
						c.click();
						return;
					}
				}
				box = box.parentElement;
			}
			// 2) 見つからなければ、ツールバーの目次ボタンをもう一度押して閉じる
			var tocBtn = doc.querySelector('.widToolbar .cmdToc');
			if (tocBtn) tocBtn.click();
		}
		function watchTocClick(doc) {
			if (!doc || doc.__tieraTocClose) return;
			doc.__tieraTocClose = true;
			doc.addEventListener('click', function (e) {
				try {
					var t = e.target;
					if (!t || !t.closest) return;
					if (t.closest('.widToolbar')) return;              // ツールバーのボタンは対象外
					var title = findTocTitle(doc);
					var titleEl = title && title.parentElement;
					if (!titleEl || !isShown(titleEl)) return;         // 目次が開いていない
					if (titleEl.contains(t)) return;                   // 見出し・× ボタン自体は対象外
					var item = t.closest('a, li');
					if (!item || !(item.textContent || '').trim()) return; // 文字のある項目だけ
					// 押した項目と目次の見出しが、同じ目次の箱の中にあるか（6段まで遡って確認）
					var box = titleEl, inToc = false;
					for (var up = 0; up < 6 && box && box !== doc.body; up++) {
						box = box.parentElement;
						if (box && box !== doc.body && box.contains(t)) { inToc = true; break; }
					}
					if (!inToc) return;
					setTimeout(function () {
						if (isShown(titleEl)) closeToc(doc, titleEl);
					}, TOC_CLOSE_DELAY);
				} catch (err) {}
			}, false);
		}

		// ---------- 1つの文書（ページ本体・本の iframe）への処理 ----------
		function handle(doc) {
			inject(doc);
			singlePage(doc);
			tocTabs(doc);
			tocAlign(doc);
			watchTocClick(doc);
			loadAnim(doc);
		}
		// 変化があったら、次の描画の前にまとめて1回だけ処理する
		function observe(doc) {
			try {
				if (!doc || !doc.body || doc.__tieraObserved || !window.MutationObserver) return;
				doc.__tieraObserved = true;
				var queued = false;
				new MutationObserver(function () {
					if (queued) return;
					queued = true;
					var raf = (doc.defaultView && doc.defaultView.requestAnimationFrame) || window.requestAnimationFrame;
					raf(function () { queued = false; handle(doc); });
				}).observe(doc.body, { childList: true, subtree: true });
			} catch (e) {}
		}

		// ---------- 本の iframe：CSS を差し込み終わるまで隠しておく ----------
		function reveal(frame) {
			if (frame.__tieraRevealed) return;
			frame.__tieraRevealed = true;
			frame.style.removeProperty('visibility');
		}
		function readyToShow(doc) {
			// 差し込んだ CSS があり、ツールバーができている（＝隠すボタンが隠れている）
			return !!(doc && doc.getElementById('tiera-fb3d-css') && doc.querySelector('.widToolbar'));
		}
		function setupFrame(frame) {
			if (frame.__tieraFrame) return;
			frame.__tieraFrame = true;
			frame.style.setProperty('visibility', 'hidden', 'important');
			setTimeout(function () { reveal(frame); }, REVEAL_LIMIT); // 念のため、必ず表示する
			function onDoc() {
				try {
					var doc = frame.contentDocument;
					if (!doc) { reveal(frame); return; } // 中を見られない iframe（別のサイト）はそのまま表示
					handle(doc);
					observe(doc);
					if (readyToShow(doc)) reveal(frame);
				} catch (e) { reveal(frame); }
			}
			frame.addEventListener('load', onDoc);   // iframe の中身が読み込まれたらすぐ
			onDoc();
		}

		function scan() {
			handle(document);
			var frames = document.querySelectorAll('iframe');
			for (var i = 0; i < frames.length; i++) {
				setupFrame(frames[i]);
				try {
					var doc = frames[i].contentDocument;
					if (doc) {
						handle(doc);
						observe(doc);
						if (readyToShow(doc)) reveal(frames[i]);
					}
				} catch (e) {}
			}
		}
		scan();
		// 本は表紙をクリックしてから作られるので、見張って処理する
		if (window.MutationObserver) {
			new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
		}
		setInterval(scan, 700);

		// ---------- 本が開いている間は、後ろの閉じた表紙を隠す（2026-11-12） ----------
		// 本の iframe が画面に出ているかを見て、<html> に「tiera-book-open」を付け外しする（見た目は binder-form.css）
		function bookIsOpen() {
			var frames = document.querySelectorAll('iframe');
			for (var i = 0; i < frames.length; i++) {
				var r = frames[i].getBoundingClientRect();
				if (r.width > 200 && r.height > 200 && frames[i].getClientRects().length) return true;
			}
			return false;
		}
		function updateOpen() {
			document.documentElement.classList.toggle('tiera-book-open', bookIsOpen());
		}
		updateOpen();
		setInterval(updateOpen, 200);                       // 開いた・閉じたをすぐに反映する
		document.addEventListener('click', function () { setTimeout(updateOpen, 50); }, true);

		// ---------- 案内バーの「Into-the-Story」：About us を開いたら、そのまま絵本を開く（2026-11-25） ----------
		// リンク先は About us の URL に「#story」を付けたもの。#story があれば、会社概要の「物語の世界へ」と同じく、
		// 見えないように残してある絵本の表紙（.tiera-story-book の中）を押す。
		// 本の準備ができる前に押しても開かないことがあるので、開いたか確かめて、開かなければ少し待って押し直す（3回まで）。
		// #story は押したらすぐ URL から消す（本を閉じたあと、もう一度「Into-the-Story」を押しても開くように）
		function storyCover() {
			var holder = document.querySelector('.tiera-story-book');
			return holder ? holder.querySelector("img, a, [class*='3d-flip-book']") : null;
		}
		function openStoryFromHash() {
			if (location.hash !== '#story') return;
			try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
			var nav = document.querySelector('.tiera-nav');
			if (nav) nav.classList.remove('is-open');
			var tries = 0, clicks = 0;
			(function attempt() {
				if (bookIsOpen()) return;                                  // 開いた
				var cover = storyCover();
				if (cover && document.readyState === 'complete') {
					if (clicks >= 3) return;
					clicks++;
					cover.click();
					setTimeout(attempt, 2500);                             // 開くまで少し待って確かめる
				} else if (++tries < 40) {
					setTimeout(attempt, 250);                              // 表紙・ページの読み込みを待つ（最長 10 秒）
				}
			})();
		}
		if (document.readyState === 'complete') openStoryFromHash();
		else window.addEventListener('load', openStoryFromHash);
		window.addEventListener('hashchange', openStoryFromHash);       // About us を見ている間に「Into-the-Story」を押したとき
	})();
	</script>
	<?php
} );