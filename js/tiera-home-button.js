/**
 * Home ボタン（2026-11-25）
 * 置き場所：lightning-child/js/tiera-home-button.js（functions.php で、バインダーのページだけ読み込む）
 * 見た目は functions.php の「Home ボタン」の wp_add_inline_style（四角・確認／送信ボタンと同じ大きさ）
 *
 * ①「Homeに戻る」を「Home」に
 *   Contents の段落（管理画面の文字は「Homeに戻る」のままでよい）、Privacy Policy（js/binder-form.js が付ける）
 *   ※ 完了画面は functions.php、404 の画面は 404.php が、はじめから「Home」で出す
 * ② Recruit・Contact の入力画面：確認ボタンの左に「Home」を置く。確認ボタンの「確認画面へ」を「確認画面」に
 *   （確認画面・完了画面には出さない。入力のまちがいで入力画面に戻ったときは出す）
 *   2026-11-26：確認画面のボタンの文字も変える。「戻る」→「入力画面」、「送信する」→「送信」
 *   （「戻る」という文字はなるべく使わない、とのこと）
 *   ボタンの文字は Snow Monkey Forms のフォームの設定でも変えられる。設定で変えたら、ここは何もしない
 *   2026-12-02：確認画面から「入力画面」で戻ったときに Home が消えていた（上の人の確認）。
 *   戻ったときの入力画面は data-screen が「back」になるのに、Home を出す画面に「back」が入っていなかったため。
 *   Home を出さない画面（確認・完了・エラー）を決めて、それ以外の画面では出すようにした（送信中の「loading」は今のまま）
 * ③ About us の会社概要：会社概要の枠の下に「Home」を置く（枠はその分だけ低くなり、ボタンは動かない。
 *   Privacy Policy と同じく、枠の中だけスクロールする）
 * ④ Members（2026-11-25 追加）：紙のいちばん下に「Home」を置く（ほかの画面の Home と同じ高さ）。
 *   ログインの画面では「ログイン」ボタンと「パスワードをお忘れですか？」を Home のすぐ上に下ろす。
 *   そのために、ログインボタンより前の入力欄を <div class="tiera-login-fields"> にまとめ、
 *   ログインフォームから紙までの入れ物に「tiera-grow」、紙に「tiera-members-paper」を付ける（見た目は functions.php）。
 *   パスワードの再設定の画面・ログイン済みの画面でも、Home は紙の下に出る。
 *   再設定の申請画面のボタン「再設定用のメールを送信」は「送信」に（ボタンの見た目は functions.php。確認画面のボタンと同じ）
 *   2026-11-26：Home は紙の下に固定し、見出し「Members」と Home の間だけスクロールする（低い画面のとき）。
 *   見出しより後ろを <div class="tiera-members-scroll"> にまとめる。中身が収まらないときだけ「is-overflow」を付ける
 *   （上下を少し薄くして、続きがあることを示す。見た目は functions.php）
 *   2026-11-27：「ログイン」「送信」「パスワードを変更する」のボタンを、紙の下の Home のところへ動かす
 *   （並べ方は tiera Members の CSS。1.5.4 から Home の上に縦に＝社員ページの「ログアウト／Home」と同じ）。ボタンをフォームの外へ出すので、
 *   ボタンに form 属性（フォームの id）を付けて、外からでも送信できるようにする。
 *   見た目は tiera Members プラグイン（1.5.2〜）の <style>
 *   2026-11-30：ボタンは Home の右に横並び（Recruit・Contact の入力画面の「Home｜確認画面」と同じ）。
 *   並べ方は functions.php の inline style（tiera Members の「縦に並べる」指定を上書き。プラグインは変えない）
 * ⑤ 社員ページの「ログアウト」（2026-11-30 追加）：[staff_logout] の <div class="tiera-logout"> を、
 *   同じ紙の「Home」（.tiera-home-link）の中、Home の右へ動かす（「Home｜ログアウト」の横並び。見た目は functions.php）
 * Snow Monkey Forms は画面が切り替わるたびにフォームを描き直すので、変化を見張って付け直す
 * （2026-11-26：描き直した直後、画面に出る前に付け直す。前は1コマだけ元の文字が見えることがあった）
 */
(function () {
  "use strict";

  var LABEL = "Home";
  var OLD_LABEL = /^\s*Homeに戻る\s*$/;
  // フォームのボタンの文字（data-action ごとに 元の文字 → 新しい文字）
  var BUTTON_LABELS = {
    confirm:  ["確認画面へ", "確認画面"],
    back:     ["戻る", "入力画面"],       // 2026-11-26
    complete: ["送信する", "送信"]        // 2026-11-26
  };
  var LOST_OLD = "再設定用のメールを送信";   // Members の再設定の申請画面のボタン（tiera Members プラグインの文字）
  var LOST_NEW = "送信";
  // 2026-12-02：Home を「出さない」画面（data-screen）。これ以外の画面（入力画面・入力のまちがい「invalid」・
  // 確認画面から戻った入力画面「back」など）では出す。送信中（loading）は、出す・消すを変えない
  var NOT_INPUT_SCREENS = ["confirm", "complete", "systemerror"];
  var KEEP_SCREENS = ["loading"];

  // リンク先は左上メニューの Home と同じ
  function homeUrl() {
    var a = document.querySelector(".tiera-nav__menu a");
    return a ? a.href : "/tiera-homepage/?page_id=1255";
  }
  function makeLink(className) {
    var a = document.createElement("a");
    if (className) a.className = className;
    a.href = homeUrl();
    a.textContent = LABEL;
    return a;
  }

  // ①
  function renameLinks() {
    var list = document.querySelectorAll(".tiera-home-link a");
    for (var i = 0; i < list.length; i++) {
      if (OLD_LABEL.test(list[i].textContent)) list[i].textContent = LABEL;
    }
  }

  // ② ボタンの文字（文字だけが元の文字と同じときに置きかえる。ほかの文字は変えない）
  function renameButtons(root) {
    for (var act in BUTTON_LABELS) {
      if (!BUTTON_LABELS.hasOwnProperty(act)) continue;
      var from = BUTTON_LABELS[act][0], to = BUTTON_LABELS[act][1];
      var btns = root.querySelectorAll('[data-action="' + act + '"]');
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        if (b.tagName === "INPUT") {
          if (b.value.trim() === from) b.value = to;
          continue;
        }
        var tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null), n;
        while ((n = tw.nextNode())) {
          if (n.nodeValue.trim() === from) n.nodeValue = n.nodeValue.replace(from, to);
        }
      }
    }
  }
  function formHome() {
    var forms = document.querySelectorAll(".binder-paper .snow-monkey-form");
    for (var f = 0; f < forms.length; f++) {
      var form = forms[f];
      if (form.classList.contains("tiera-form-done")) continue;   // 完了ページ
      var action = form.querySelector(".smf-action");
      if (!action) continue;
      renameButtons(action);
      var btn = null;
      for (var c = action.firstElementChild; c; c = c.nextElementSibling) {
        if (c.classList.contains("tiera-action-home")) { btn = c; break; }
      }
      var screen = form.getAttribute("data-screen") || "";
      if (KEEP_SCREENS.indexOf(screen) !== -1) continue;          // 送信中はそのまま
      // 2026-12-02：入力画面かどうかは「確認・完了・エラーではない」で決める（確認画面から戻ったときの「back」も入力画面）
      // 入力画面には、入力欄（.smf-action の中の「確認画面」ボタン）がある。念のため、確認画面のボタン（送信）があるときは出さない
      var isInput = NOT_INPUT_SCREENS.indexOf(screen) === -1 && !action.querySelector('[data-action="complete"]');
      if (isInput && !btn) {
        action.insertBefore(makeLink("tiera-action-home"), action.firstChild);
      } else if (!isInput && btn) {
        btn.remove();
      }
    }
  }

  // ③（.binder-book の中の <p> は binder-form.css で隠されるので、<div> にする）
  function profileHome() {
    var frames = document.querySelectorAll(".tiera-profile .tp-frame");
    for (var i = 0; i < frames.length; i++) {
      if (frames[i].querySelector(".tp-home")) continue;
      var box = frames[i].querySelector(".tp-box");
      var div = document.createElement("div");
      div.className = "tp-home";
      div.appendChild(makeLink(""));
      if (box) box.insertAdjacentElement("afterend", div);
      else frames[i].appendChild(div);
    }
  }

  // ④ Members
  // 見出し（h2）より後ろを <div class="tiera-members-scroll"> にまとめる（2026-11-26）。一度まとめたら何もしない
  function membersScroll(login) {
    var box = login.querySelector(".tiera-members-scroll");
    if (box) return box;
    var h2 = login.querySelector("h2");
    if (!h2 || !h2.parentNode || !h2.nextSibling) return null;
    box = document.createElement("div");
    box.className = "tiera-members-scroll";
    var n = h2.nextSibling;
    while (n) {
      var next = n.nextSibling;
      box.appendChild(n);
      n = next;
    }
    h2.parentNode.appendChild(box);
    return box;
  }
  function membersOverflow() {
    var list = document.querySelectorAll(".tiera-members-scroll");
    for (var i = 0; i < list.length; i++) {
      var box = list[i];
      var over = box.scrollHeight - box.clientHeight > 1;
      if (box.classList.contains("is-overflow") !== over) box.classList.toggle("is-overflow", over);
    }
  }
  function membersHome() {
    var login = document.querySelector(".binder-paper .tiera-login");
    if (!login) return;
    var paper = login.closest(".binder-paper");
    if (!paper) return;
    paper.classList.add("tiera-members-paper");
    membersScroll(login);
    // Home（紙のいちばん下）
    var home = paper.querySelector(".tiera-members-home");
    if (!home) {
      home = document.createElement("div");
      home.className = "tiera-members-home";
      home.appendChild(makeLink(""));
    }
    if (paper.lastElementChild !== home) paper.appendChild(home);
    // ログインフォーム：入力欄をまとめ、ログインボタンを下へ
    var form = paper.querySelector("#loginform");
    if (form) {
      // 再設定の申請画面のボタン「再設定用のメールを送信」→「送信」（2026-11-25）
      var sends = form.querySelectorAll('input[type="submit"]');
      for (var k = 0; k < sends.length; k++) {
        if (sends[k].value === LOST_OLD) sends[k].value = LOST_NEW;
      }
      var submit = form.querySelector(":scope > .login-submit");
      if (submit && !form.querySelector(":scope > .tiera-login-fields")) {
        var fields = document.createElement("div");
        fields.className = "tiera-login-fields";
        while (form.firstChild && form.firstChild !== submit) fields.appendChild(form.firstChild);
        form.insertBefore(fields, submit);
      }
      for (var el = form; el && el !== paper; el = el.parentElement) {
        if (!el.classList.contains("tiera-grow")) el.classList.add("tiera-grow");
      }
      // 送信のボタンを、紙の下の Home のところへ（2026-11-27。並べ方はプラグインの CSS、2026-11-30 から functions.php で Home の右に）。
      // ボタンだけを動かす（同じ入れ物の中の redirect_to などの見えない欄は、フォームの中に残す）
      var btn = form.querySelector('input[type="submit"]');
      if (btn) {
        if (!form.id) form.id = "loginform";
        btn.setAttribute("form", form.id);
        home.appendChild(btn);
      }
    } else {
      // ログイン済みの画面など（フォームがない）：まとめた部分から紙までを縦に並べる
      var sc = login.querySelector(".tiera-members-scroll");
      for (var e2 = sc; e2 && e2 !== paper; e2 = e2.parentElement) {
        if (!e2.classList.contains("tiera-grow")) e2.classList.add("tiera-grow");
      }
    }
    membersOverflow();
  }

  // ⑤ 社員ページの「ログアウト」を Home の右へ（2026-11-30）
  function logoutRow() {
    var list = document.querySelectorAll(".binder-paper .tiera-logout");
    for (var i = 0; i < list.length; i++) {
      var lo = list[i];
      if (lo.parentElement && lo.parentElement.classList.contains("tiera-home-link")) continue;   // もう動かした
      var paper = lo.closest(".binder-paper");
      var home = paper && paper.querySelector(".tiera-home-link");
      if (!home) continue;                       // Home がない紙はそのまま（今までどおり縦）
      home.appendChild(lo);
    }
  }

  function run() {
    renameLinks();
    formHome();
    profileHome();
    membersHome();
    logoutRow();
  }
  function start() {
    run();
    if (window.MutationObserver) {
      // 変化があったらすぐ（画面に出る前に）付け直す。付け直しで変化がなくなれば止まる
      new MutationObserver(run).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-screen"] });
    }
    var t = null;
    window.addEventListener("resize", function () {
      clearTimeout(t);
      t = setTimeout(membersOverflow, 100);
    });
    window.addEventListener("load", membersOverflow);   // 画像認証の画像などが読み込まれたあと
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();