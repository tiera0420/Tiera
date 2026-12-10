<?php
/**
 * 404（ページが見つからない）の画面 ― tiera のバインダーのデザイン（2026-11-13）
 *
 * 次の場合に表示される：
 * - 非公開・下書きのページを、ログインしていない人が開いたとき（WordPress は 404 として扱う）
 * - 削除したページ・間違った URL を開いたとき
 *
 * 置き場所：子テーマのフォルダ（style.css・functions.php と同じ場所）に「404.php」として置く。
 * Lightning の 404 画面（パンくず・サイドバー・フッター付き）の代わりに、このファイルが使われる。
 * 見た目は Contents のページと同じ（binder-form.css・style.css）。左上のメニュー・昼夜の切り替えもそのまま動く。
 * 2026-11-25：「Homeに戻る」→「Home」（四角いボタン。見た目は functions.php の「Home ボタン」）
 *
 * 文言を変えるときは、下の $title・$lines を書き換える。
 */

$title = 'Not Found';
$lines = [
	'お探しのページは見つかりませんでした。',
	'公開を終了したか、移動・削除された可能性があります。',
];

// ブラウザのタブの名前を英語にそろえる（他のページと同じく「Not Found – サイト名」）
add_filter( 'document_title_parts', function ( $parts ) use ( $title ) {
	$parts['title'] = $title;
	return $parts;
} );
// パンくず・フッターなどを消すクラス（style.css）と、この画面の目印
add_filter( 'body_class', function ( $classes ) {
	$classes[] = 'tiera-clean';
	$classes[] = 'tiera-404-page';
	return $classes;
} );
?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<?php wp_head(); ?>
<style>
	/* この画面だけの調整：ページの余白をなくし、バインダーを画面いっぱいに */
	body.tiera-404-page { margin: 0; }
	body.tiera-404-page .binder-desk { margin: 0 !important; }
	/* 説明の2行目は少し小さく、薄い色に */
	.tiera-404-page .binder-paper .tiera-404-note { color: var(--ink-sub); font-size: 0.9em; }
	.tiera-404-page .binder-paper .tiera-404-text { text-align: center; }
</style>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<main class="binder-desk">
	<div class="binder-paper">
		<h2><?php echo esc_html( $title ); ?></h2>
		<div class="tiera-404-text">
			<?php foreach ( $lines as $i => $line ) : ?>
				<p<?php echo $i > 0 ? ' class="tiera-404-note"' : ''; ?>><?php echo esc_html( $line ); ?></p>
			<?php endforeach; ?>
		</div>
		<p class="tiera-home-link"><a href="<?php echo esc_url( home_url( '/?page_id=1255' ) ); ?>">Home</a></p>
	</div>
</main>
<?php wp_footer(); ?>
</body>
</html>