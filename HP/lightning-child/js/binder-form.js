/**
 * バインダー型フォーム（Snow Monkey Forms）の追加機能
 * - メールアドレスと【確認用】が一致しないときは、次の画面に進ませない
 *   （NAME が「email」と「email-confirm」の項目があるフォームだけで動く）
 * - 項目名の「(必須)」を、赤い「必須」のマークに置き換える
 * - 「①入力画面-②確認画面-③完了画面」より下の部分を <div class="tiera-form-scroll"> でまとめ、
 *   そこだけスクロールさせる（見た目は binder-form.css）（2026-11-11）
 * - 文章のページ（Privacy Policy・Maintenance）も、見出しより下を <div class="tiera-form-scroll"> でまとめ、
 *   見出しは固定して、その下だけスクロールさせる（2026-11-13）
 *   Contents（「Homeに戻る」のあるページ）と Members（ログイン）は紙に収まるので対象外
 * - フォームの「同意する」の上にプライバシーポリシーの全文を入れ、最後までスクロールしたら同意できるようにする（2026-11-13）
 * - スマホで入力中にキーボードが出ても、バインダーが小さくならないようにする（2026-11-13）
 * - 「必須」マークは項目名・説明の前に付ける（2026-11-13）
 * - 確認画面で、入力のなかった項目に「未入力」と表示する（2026-11-16）
 * - 完了画面の「Homeに戻る」をフォームの外に移し、Privacy Policy と同じ位置にする（2026-11-16）
 * - About us の会社概要（.tiera-profile）：「物語をよんでみる」で絵本を開く、会社概要の枠の細いスクロールバー（2026-11-24）
 * - 送信が終わったら完了ページ（フォームのページの URL に「?tiera_sent=1」）へ移す（2026-11-24。functions.php と組）
 * - 「送信」を押したときのちらつきをなくす（2026-11-30）
 *   ① 送信中（data-screen="loading"）に、スクロールを一番上へ戻さない
 *   ② 送信が終わったら、ページを読み込み直さずに、その場の完了画面をそのまま見せ、アドレスだけ「?tiera_sent=1」に変える
 *      （戻る・再読み込みのときは今までどおり完了ページ）
 * 置き場所：lightning-child/js/binder-form.js（functions.php で読み込み）
 */
(function () {
  "use strict";

  var MESSAGE = "メールアドレスが一致しません。2つの入力欄をご確認ください。";

  function fields(form) {
    return {
      email: form.querySelector('input[name="email"]'),
      confirm: form.querySelector('input[name="email-confirm"]')
    };
  }

  function clearError(form) {
    var old = form.querySelector(".tiera-email-error");
    if (old) old.remove();
    var f = fields(form);
    if (f.confirm) f.confirm.removeAttribute("aria-invalid");
  }

  function showError(form, confirmInput) {
    clearError(form);
    var p = document.createElement("p");
    p.className = "tiera-email-error";
    p.id = "tiera-email-error";
    p.setAttribute("role", "alert");
    p.textContent = MESSAGE;
    confirmInput.insertAdjacentElement("afterend", p);
    confirmInput.setAttribute("aria-invalid", "true");
    confirmInput.setAttribute("aria-describedby", "tiera-email-error");
    confirmInput.focus();
  }

  // 一致していれば true。項目がないフォームでは何もしない（true）
  function check(form) {
    if (!form || !form.classList.contains("snow-monkey-form")) return true;
    var f = fields(form);
    if (!f.email || !f.confirm) return true;
    var a = f.email.value.trim();
    var b = f.confirm.value.trim();
    if (a === "" || b === "") return true; // 未入力は Snow Monkey Forms の「必須」チェックに任せる
    if (a.toLowerCase() === b.toLowerCase()) {
      clearError(form);
      return true;
    }
    if (f.confirm.type !== "hidden") showError(form, f.confirm);
    return false;
  }

  function block(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
  }

  // Snow Monkey Forms の処理より先に動くよう、キャプチャで受け取る
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest('.snow-monkey-form [data-action]');
    if (!btn || btn.getAttribute("data-action") === "back") return;
    if (!check(btn.closest("form"))) block(e);
  }, true);

  document.addEventListener("submit", function (e) {
    if (!check(e.target)) block(e);
  }, true);

  // ---------- 送信が終わったら完了ページへ（2026-11-24。2026-11-30 に読み込み直さない形に） ----------
  // 完了画面の URL を持たないと、スマホで送信後にほかのページへ移ってから「戻る」で戻ったとき、
  // ページが読み込み直されて入力画面になる（PC はブラウザが前の画面を残すので完了画面）。
  // functions.php がフォームに付けた完了ページの URL（data-tiera-done-url）を使う。
  // 2026-11-30：前は location.replace で完了ページを読み込み直していたため、
  //   「紙の中が空になる → バインダーごと消える → 完了画面がふわっと出る」とちらついていた。
  //   今は、その場に Snow Monkey Forms が描いた完了画面をそのまま見せ、アドレスだけを完了ページの URL に置き換える
  //   （history.replaceState。ページは読み込み直さない）。
  //   アドレスが完了ページになっているので、ほかのページから「戻る」・再読み込みのときは、今までどおり完了ページが開く。
  //   履歴は置き換えなので、完了画面で「戻る」を押すと、フォームの前に見ていたページに戻る（今までと同じ）。
  //   data-tiera-done-url を外すのは、functions.php の「完了ページへ移るまで、その場の完了画面を隠す」指定を外すため。
  //   replaceState が使えないブラウザだけ、今までどおり読み込み直す。
  // URL が付いていないフォーム（functions.php が古いまま）は、今までどおりその場で完了画面
  document.addEventListener("smf.complete", function (e) {
    var form = e.target;
    var url = form && form.getAttribute && form.getAttribute("data-tiera-done-url");
    if (!url) return;
    if (window.history && typeof window.history.replaceState === "function") {
      try {
        window.history.replaceState(window.history.state, "", url);
        form.removeAttribute("data-tiera-done-url");
        refresh();   // 「Homeに戻る」をいつもの位置へ（描き終わりを待たずに並べる）
        return;
      } catch (err) { /* 読み込み直す形にする */ }
    }
    try { window.location.replace(url); } catch (err) { window.location.href = url; }
  }, true);   // キャプチャで受け取る（Snow Monkey Forms の合図が上に伝わらない作りでも届く）

  // 完了ページ（functions.php が出す <div class="tiera-form-done" data-screen="complete">）に
  // 「snow-monkey-form」のクラスを付けて、今までの完了画面と同じ見た目・配置にする（binder-form.css はそのまま）。
  // Snow Monkey Forms の JS はページを読み込んだ最初にフォームを探すので、そのあとに付ける
  // （最初から付いていると、フォームと思って入力画面を読み込もうとするため）
  function prepareDoneView() {
    var list = document.querySelectorAll(".tiera-form-done");
    for (var i = 0; i < list.length; i++) list[i].classList.add("snow-monkey-form");
  }

  // ---------- 必須のマーク ----------
  // 項目名の「(必須)」「（必須）」を、赤い「必須」のマークに置き換える
  // （管理画面の項目名は「(必須)」のままでよい）
  var REQUIRED = /[(（]必須[)）]/;
  function addRequiredBadges() {
    var forms = document.querySelectorAll(".snow-monkey-form");
    for (var f = 0; f < forms.length; f++) {
      var walker = document.createTreeWalker(forms[f], NodeFilter.SHOW_TEXT, null);
      var targets = [];
      var node;
      while ((node = walker.nextNode())) {
        if (REQUIRED.test(node.nodeValue) && !(node.parentNode && node.parentNode.closest("input, textarea, select, option, .tiera-required"))) {
          targets.push(node);
        }
      }
      for (var i = 0; i < targets.length; i++) {
        var t = targets[i];
        var parts = t.nodeValue.split(REQUIRED);
        var frag = document.createDocumentFragment();
        // 「必須」マークは項目名の前に置く（2026-11-13。それまでは後ろ）
        var badge = document.createElement("span");
        badge.className = "tiera-required";
        badge.textContent = "必須";
        frag.appendChild(badge);
        var text = parts.join("").replace(/^\s+|\s+$/g, "");
        if (text) frag.appendChild(document.createTextNode(text));
        t.parentNode.replaceChild(frag, t);
      }
    }
  }

  // ---------- 確認画面の「未入力」（2026-11-16） ----------
  // 確認画面（data-screen="confirm"）で、入力した内容が空の項目に「未入力」と表示する。
  // 表示だけで、送信される内容は変わらない（メールの「未入力」は functions.php が入れる）
  var EMPTY_TEXT = "未入力";
  // 要素の中に文字があるか（「未入力」の表示そのものは数えない）
  function hasText(el) {
    var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) {
      if (n.parentNode && n.parentNode.closest(".tiera-empty")) continue;
      if (n.nodeValue.replace(/[\s　]/g, "")) return true;
    }
    return false;
  }
  function markEmptyOnConfirm() {
    var forms = document.querySelectorAll(".snow-monkey-form");
    for (var f = 0; f < forms.length; f++) {
      var isConfirm = forms[f].getAttribute("data-screen") === "confirm";
      var items = forms[f].querySelectorAll(".smf-item");
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var old = item.querySelector(".tiera-empty");
        if (!isConfirm || item.querySelector('[name="email-confirm"]')) {   // 確認画面以外・確認用メールアドレス（非表示）は何もしない
          if (old) old.remove();
          continue;
        }
        var ctrl = item.querySelector(".smf-item__controls") || item.querySelector(".smf-item__col--controls");
        if (!ctrl) continue;
        if (hasText(ctrl)) {
          if (old) old.remove();
        } else if (!old) {
          var span = document.createElement("span");
          span.className = "tiera-empty";
          span.textContent = EMPTY_TEXT;
          (ctrl.querySelector(".smf-placeholder") || ctrl).appendChild(span);
        }
      }
    }
  }

  // ---------- ①②③より下だけスクロール ----------
  // フォームの中で、「①入力画面-②確認画面-③完了画面」（.smf-progress-tracker）より後ろの部品を
  // まとめて <div class="tiera-form-scroll"> に入れる。画面が切り替わったら、スクロールを一番上に戻す
  function layoutScroll() {
    var forms = document.querySelectorAll(".binder-paper .snow-monkey-form");
    for (var f = 0; f < forms.length; f++) {
      var form = forms[f];
      var tracker = null;
      for (var c = form.firstElementChild; c; c = c.nextElementSibling) {
        if (c.classList.contains("smf-progress-tracker")) { tracker = c; break; }
      }
      if (!tracker) continue;                       // ①②③ がないフォームはそのまま
      var box = null;
      for (c = form.firstElementChild; c; c = c.nextElementSibling) {
        if (c.classList.contains("tiera-form-scroll")) { box = c; break; }
      }
      if (!box) {
        box = document.createElement("div");
        box.className = "tiera-form-scroll";
      }
      if (tracker.nextSibling !== box) tracker.parentNode.insertBefore(box, tracker.nextSibling);
      // ①②③ と box 以外で、フォームの直下にある部品を box の中へ（順番はそのまま）
      var n = box.nextSibling;
      while (n) {
        var next = n.nextSibling;
        box.appendChild(n);
        n = next;
      }
      // ①②③ より前に新しく入った部品（エラー表示など）も box の先頭へ
      var before = [];
      for (n = form.firstChild; n && n !== tracker; n = n.nextSibling) {
        if (n.nodeType === 1 && n.tagName !== "INPUT" && !n.classList.contains("smf-progress-tracker")) before.push(n);
      }
      for (var b = before.length - 1; b >= 0; b--) box.insertBefore(before[b], box.firstChild);

      var screen = form.getAttribute("data-screen") || "";
      // 送信中（loading）は「画面が変わった」と数えない（2026-11-30）。
      // 前は「送信」を押したとたんに確認画面が一番上までスクロールして戻り、ちらついて見えていた
      if (screen !== "loading" && form.__tieraScreen !== screen) {
        form.__tieraScreen = screen;
        box.scrollTop = 0;
      }
    }
  }

  // ---------- 完了画面の「Homeに戻る」を Privacy Policy と同じ位置に（2026-11-16） ----------
  // functions.php が完了画面の文言の最後に付ける「Homeに戻る」を、フォームの外
  // （見出しと同じ入れ物の中、フォームのブロックのすぐ後ろ）に移す。
  // Privacy Policy の「Homeに戻る」と同じ置き方になり、紙の下端からの高さがそろう（見た目は binder-form.css）
  function placeCompleteHomeLink() {
    var forms = document.querySelectorAll('.binder-paper .snow-monkey-form[data-screen="complete"]');
    for (var f = 0; f < forms.length; f++) {
      var form = forms[f];
      var link = form.querySelector(".tiera-home-link");
      if (!link) continue;
      var paper = form.closest(".binder-paper");
      var h2 = paper.querySelector("h2");
      var container = h2 ? h2.parentNode : paper;
      if (!container.contains(form)) continue;
      var top = form;
      while (top.parentNode && top.parentNode !== container) top = top.parentNode;
      link.classList.add("tiera-complete-home");
      top.insertAdjacentElement("afterend", link);
    }
  }

  // ---------- 文章のページ：見出しより下だけスクロール（2026-11-13） ----------
  // 紙（.binder-paper）の最初の見出し（h2）より後ろの部品を、<div class="tiera-form-scroll"> にまとめる。
  // フォーム・ログイン・「Homeに戻る」のある紙は対象外。一度まとめたら何もしない
  function layoutTextScroll() {
    var papers = document.querySelectorAll(".binder-paper");
    for (var p = 0; p < papers.length; p++) {
      var paper = papers[p];
      if (paper.querySelector(".tiera-form-scroll, .snow-monkey-form, .tiera-form-done, .tiera-login, .tiera-home-link")) continue;
      var h2 = paper.querySelector("h2");
      if (!h2 || !h2.nextSibling) continue;
      var box = document.createElement("div");
      box.className = "tiera-form-scroll tiera-text-scroll";
      var n = h2.nextSibling;
      while (n) {
        var next = n.nextSibling;
        box.appendChild(n);
        n = next;
      }
      h2.parentNode.appendChild(box);
      addHomeLink(box);
    }
  }

  // Privacy Policy のページだけ、スクロールする文章の下に「Homeに戻る」ボタンを置く（2026-11-13）
  // （functions.php が body に「tiera-privacy-page」を付ける。リンク先は左上メニューの Home と同じ）
  function addHomeLink(box) {
    if (!document.body.classList.contains("tiera-privacy-page")) return;
    var home = document.querySelector(".tiera-nav__menu a");
    var p = document.createElement("p");
    p.className = "tiera-home-link";
    var a = document.createElement("a");
    a.href = home ? home.href : "/";
    a.textContent = "Homeに戻る";
    p.appendChild(a);
    box.insertAdjacentElement("afterend", p);
  }

  // ---------- プライバシーポリシーを読んでから同意（2026-11-13） ----------
  // functions.php がページの最後に出す <template id="tiera-privacy-text">（Privacy Policy のページの本文）を、
  // 「同意する」の項目（NAME が privacy のチェックボックス）の上の枠に入れる。
  // 枠を最後までスクロールするまで、「同意する」は押せない（灰色）。
  // 一度最後まで読んだら、確認画面から戻ったときなどはそのまま押せる（ページを開き直すと、また読む必要がある）
  var PRIVACY_NOTE = "プライバシーポリシーを最後までお読みいただくと、チェックできるようになります。";
  var BOTTOM_MARGIN = 8;   // 枠の下端からこの px 以内までスクロールしたら「最後まで読んだ」とみなす
  var privacyRead = false;
  var privacyFragment = null;   // 枠に入れる文章（見出しを除いたもの）

  function privacyContent() {
    if (privacyFragment) return privacyFragment.cloneNode(true);
    var tpl = document.getElementById("tiera-privacy-text");
    if (!tpl) return null;
    var holder = document.createElement("div");
    holder.innerHTML = tpl.innerHTML;
    // バインダーの紙の中身だけを使う。見出し（Privacy Policy）・「Homeに戻る」・スクリプトは除く
    var paper = holder.querySelector(".binder-paper") || holder;
    var inner = paper.querySelector(":scope > .wp-block-group__inner-container") || paper;
    var drop = inner.querySelectorAll("h1, h2, script, style, .tiera-home-link");
    for (var i = 0; i < drop.length; i++) drop[i].remove();
    // 念のため、バインダーの部品のクラスが残っていたら外す（フォームの中にバインダーが入らないように）
    var parts = inner.querySelectorAll(".binder-desk, .binder-paper, .binder-book");
    for (i = 0; i < parts.length; i++) parts[i].classList.remove("binder-desk", "binder-paper", "binder-book");
    var frag = document.createDocumentFragment();
    while (inner.firstChild) frag.appendChild(inner.firstChild);
    privacyFragment = frag;
    return frag.cloneNode(true);
  }

  function setPrivacyEnabled(item, on) {
    var boxes = item.querySelectorAll('input[type="checkbox"]');
    for (var i = 0; i < boxes.length; i++) boxes[i].disabled = !on;
    item.classList.toggle("tiera-privacy-locked", !on);
    // 案内の文は、チェックできるようになった後もそのまま表示し続ける（2026-11-13）
    // （消すとフォームの高さが変わり、スクロールの位置がずれるため）
  }

  function checkRead(box, item) {
    if (box.scrollTop + box.clientHeight >= box.scrollHeight - BOTTOM_MARGIN) {
      privacyRead = true;
      setPrivacyEnabled(item, true);
    }
  }

  function setupPrivacy() {
    // 確認画面・完了画面では、枠と案内の文を消す（「同意する」のチェックボックスがない項目の枠は消す）（2026-11-13）
    var old = document.querySelectorAll(".tiera-privacy-box, .tiera-privacy-note");
    for (var k = 0; k < old.length; k++) {
      var it = old[k].closest(".smf-item");
      if (!it || !it.querySelector('input[type="checkbox"][name^="privacy"]')) old[k].remove();
    }

    var inputs = document.querySelectorAll('.binder-paper .snow-monkey-form input[type="checkbox"][name^="privacy"]');
    for (var i = 0; i < inputs.length; i++) {
      var item = inputs[i].closest(".smf-item");
      if (!item) continue;
      var desc = item.querySelector(".smf-item__description");
      // 説明の中の「プライバシーポリシー」のリンクを外して、ただの文字にする（2026-11-13）
      if (desc) {
        var links = desc.querySelectorAll("a");
        for (var l = 0; l < links.length; l++) links[l].replaceWith(document.createTextNode(links[l].textContent));
        // 説明の前に赤い「必須」マークを付ける（ほかの必須の項目と同じマーク）（2026-11-13）
        if (!desc.querySelector(".tiera-required")) {
          var badge = document.createElement("span");
          badge.className = "tiera-required";
          badge.textContent = "必須";
          // 説明の最初の文字のすぐ前（同じ段落の中）に付ける（2026-11-13。それまでは後ろ）
          var tw = document.createTreeWalker(desc, NodeFilter.SHOW_TEXT, null), first = null, tn;
          while ((tn = tw.nextNode())) { if (tn.nodeValue.trim()) { first = tn; break; } }
          if (first) {
            first.nodeValue = first.nodeValue.replace(/^[\s　]+/, "");
            first.parentNode.insertBefore(badge, first);
            first.parentNode.classList && first.parentNode.classList.add("tiera-privacy-desc-line");
          }
          else desc.insertBefore(badge, desc.firstChild);
          desc.classList.add("tiera-privacy-desc");
        }
      }
      if (item.querySelector(".tiera-privacy-box")) continue;           // もう付けてある
      var content = privacyContent();
      if (!content) return;                                             // 文章がないときは何もしない
      var box = document.createElement("div");
      box.className = "tiera-privacy-box";
      box.tabIndex = 0;                                                 // キーボードでもスクロールできる
      box.setAttribute("role", "region");
      box.setAttribute("aria-label", "プライバシーポリシー");
      box.appendChild(content);
      // 枠の高さを、フォームの中のテキストエリア（お問い合わせ内容・ご質問等）と同じにする
      var ta = item.closest("form") && item.closest("form").querySelector("textarea");
      if (ta && ta.offsetHeight > 40) box.style.height = ta.offsetHeight + "px";
      var note = document.createElement("p");
      note.className = "tiera-privacy-note";
      note.textContent = PRIVACY_NOTE;
      // 並び順（2026-11-13）：説明（「…送信してください。」）→ 案内の文 → 枠 → 「同意する」
      // 説明がないときは、項目のいちばん上に 案内の文 → 枠
      if (desc) {
        desc.insertAdjacentElement("afterend", note);
        note.insertAdjacentElement("afterend", box);
      } else {
        item.insertBefore(box, item.firstChild);
        item.insertBefore(note, item.firstChild);
      }
      setPrivacyEnabled(item, privacyRead);
      if (!privacyRead) {
        (function (box, item) {
          box.addEventListener("scroll", function () { checkRead(box, item); }, { passive: true });
          // 文章が短くてスクロールの必要がないときは、すぐに押せるようにする
          setTimeout(function () { checkRead(box, item); }, 300);
          window.addEventListener("resize", function () { if (!privacyRead) checkRead(box, item); });
          // 右下のつまみで枠を広げて、最後まで見えたときも押せるようにする
          if (window.ResizeObserver) new ResizeObserver(function () { if (!privacyRead) checkRead(box, item); }).observe(box);
        })(box, item);
      }
    }
  }

  // ---------- スマホでキーボードが出ても、バインダーを小さくしない（2026-11-13） ----------
  // Android の多くのブラウザやアプリ内ブラウザ（LINE・Gmail など）は、キーボードが出ると画面の高さが縮む。
  // バインダーは画面の高さに合わせて大きさを決めているので、そのままだと入力中にバインダーが小さくなる
  // （iPhone の Safari はキーボードが画面に重なるだけなので、もともと小さくならない）。
  // ① ブラウザに「キーボードは画面に重ねて、ページの高さは変えない」と伝える（interactive-widget=resizes-visual）
  // ② ①に対応していないブラウザ用：入力中に高さだけが縮んだときは、縮む前の高さのまま固定する
  //    （キーボードを閉じたり、画面を横向きにしたりしたら、その画面の高さに合わせ直す）
  function keepBinderSize() {
    // ①
    var meta = document.querySelector('meta[name="viewport"]');
    if (meta) {
      var c = meta.getAttribute("content") || "";
      if (!/interactive-widget/.test(c)) meta.setAttribute("content", (c ? c + ", " : "") + "interactive-widget=resizes-visual");
    }

    // ②
    var desks = document.querySelectorAll(".binder-desk");
    if (!desks.length) return;
    var touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;   // スマホ・タブレットだけ
    var lastWidth = window.innerWidth;
    var lockedH = 0;   // 固定している高さ（0 は固定していない）

    function typing() {
      var el = document.activeElement;
      if (!el) return false;
      if (el.isContentEditable) return true;
      if (el.tagName === "TEXTAREA" || el.tagName === "SELECT") return true;
      if (el.tagName !== "INPUT") return false;
      return !/^(checkbox|radio|submit|button|reset|image|hidden|file|range|color)$/i.test(el.type);
    }
    // CSS どおりの高さ（今の画面の高さ）を測る
    function naturalHeight() {
      for (var i = 0; i < desks.length; i++) desks[i].style.removeProperty("height");
      return desks[0].getBoundingClientRect().height;
    }
    function lock(h) {
      lockedH = h;
      for (var i = 0; i < desks.length; i++) desks[i].style.setProperty("height", h + "px", "important");
    }
    function unlock() {
      lockedH = 0;
      for (var i = 0; i < desks.length; i++) desks[i].style.removeProperty("height");
    }
    function update() {
      var w = window.innerWidth;
      var widthChanged = Math.abs(w - lastWidth) > 1;   // 画面の向きが変わった
      lastWidth = w;
      var h = naturalHeight();
      if (!touch || widthChanged) { unlock(); return; }
      if (lockedH && h < lockedH - 1 && typing()) { lock(lockedH); return; }   // 入力中に縮んだ → 元の高さのまま
      if (typing() && !lockedH) { lock(h); return; }      // 入力を始めたら、今の高さで固定しておく
      if (!typing()) { unlock(); return; }                // 入力が終わったら、画面の高さに合わせ直す
      lock(Math.max(h, lockedH));                         // キーボードを閉じて高さが戻ったときは、大きいほうに
    }

    // 入力欄を押した瞬間（キーボードが出る前）の高さを覚えておく
    document.addEventListener("focusin", function () {
      if (touch && typing() && !lockedH) lock(naturalHeight());
    });
    // 入力欄から離れたら、少し待ってから合わせ直す（次の入力欄にすぐ移ったときは固定したまま）
    document.addEventListener("focusout", function () {
      setTimeout(function () { if (!typing()) update(); }, 300);
    });
    var timer = null;
    window.addEventListener("resize", function () {
      clearTimeout(timer);
      timer = setTimeout(update, 100);
    });
  }

  // ---------- About us の会社概要（2026-11-24） ----------
  // About us の表紙の場所に置いた会社概要（カスタムHTMLの .tiera-profile）の動き
  // ①「物語をよんでみる」（本の絵＋文字）を押すと、見えないように残してある絵本の表紙
  //   （.tiera-story-book の中の 3D FlipBook のショートコード）を押して、今までどおり絵本を開く
  // ② 会社概要の枠が収まらないときだけ、右に細いスクロールバーを出す（つまみはドラッグできる）
  function storyCover(profile) {
    var book = profile.closest(".binder-book") || document;
    var holder = book.querySelector(".tiera-story-book") || book;
    var list = holder.querySelectorAll("img, a, [class*='3d-flip-book']");
    for (var i = 0; i < list.length; i++) {
      if (!profile.contains(list[i])) return list[i];
    }
    return null;
  }
  // ③ 「物語をよんでみる」の本の絵：絵本の2ページ目「作者より｜はじめに」の本（js/anim/book.js）と同じ形・色・動き
  //   （丸の上の開いた本の右のページが、左へ1枚ずつめくれ続ける。1枚 1.1秒、1.6秒ごと。めくるとき少し持ち上がって影が付く）
  //   画面に見えている間だけ動かす。動きを減らす設定の端末では、開いた本で止める
  function setupProfileBook(holder) {
    var NS = "http://www.w3.org/2000/svg";
    var FLIP = 1.1, GAP = 1.6, FIRST = 0.6;
    var C = { bg: "#f0e5d3", page: "#fff9e6", line: "#f3e8cc", edge: "#e6cf9c", shade: "#6b5330" };
    var LEAF_D = "M11 24 H370 V474 H11 Z", MID_Y = 249;
    var LINE_W = [230, 260, 200, 250, 150, 220];
    function linesArt(n, back) {
      var s = "";
      [110, 160, 210, 260, 310, 360].forEach(function (y, i) {
        var w = LINE_W[(i + n) % 6];
        var x = back ? 315 - w : 66;
        s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="10" rx="5" fill="' + C.line + '"/>';
      });
      return s;
    }
    holder.innerHTML =
      '<svg viewBox="-460 -211 920 920" aria-hidden="true" focusable="false">' +
        '<circle cx="0" cy="249" r="456" fill="' + C.bg + '"/>' +   // 2ページ目と同じ丸
        '<path d="' + LEAF_D + '" transform="translate(0 9)" fill="' + C.edge + '"/>' +
        '<path d="' + LEAF_D + '" transform="translate(0 9) scale(-1 1)" fill="' + C.edge + '"/>' +
        '<g class="tp-leaves"></g>' +
      '</svg>';
    var leavesG = holder.querySelector(".tp-leaves");
    function makeSide(n, back) {
      var g = document.createElementNS(NS, "g");
      g.innerHTML = '<path d="' + LEAF_D + '" fill="' + C.page + '" stroke="' + C.page + '" stroke-width="6" stroke-linejoin="round"/>' +
        linesArt(n, back) + '<path class="tp-shade" d="' + LEAF_D + '" fill="' + C.shade + '" opacity="0"/>';
      return g;
    }
    var POOL = 6, pool = [];
    for (var j = 0; j < POOL; j++) {
      var g = document.createElementNS(NS, "g");
      var f = makeSide(j % 6, false), b = makeSide((j + 3) % 6, true);
      g.appendChild(f); g.appendChild(b);
      g.style.display = "none";
      leavesG.appendChild(g);
      pool.push({ g: g, front: f, back: b, shades: g.querySelectorAll(".tp-shade") });
    }
    function leafOf(k) { return pool[((k % POOL) + POOL) % POOL]; }
    function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function ease(x) { return (1 - Math.cos(Math.PI * x)) / 2; }
    function draw(t) {
      var kr = Math.max(0, Math.ceil((t - FIRST) / GAP - 1e-9));
      var kl = Math.max(-1, Math.floor((t - FIRST - FLIP) / GAP + 1e-9));
      pool.forEach(function (lf) { lf.g.style.display = "none"; });
      var movingL = [], movingR = [];
      for (var k = kl; k <= kr; k++) {
        var lf = leafOf(k);
        var x = k === kl ? 1 : k === kr ? 0 : clamp((t - FIRST - k * GAP) / FLIP);
        var p = ease(x), c = Math.cos(Math.PI * p);
        var lift = 1 + 0.05 * Math.sin(Math.PI * p);
        var cs = Math.abs(c) < 0.001 ? 0.001 : c;
        lf.g.setAttribute("transform", "translate(0 " + MID_Y + ") scale(" + cs.toFixed(4) + " " + lift.toFixed(4) + ") translate(0 " + -MID_Y + ")");
        lf.front.style.display = c >= 0 ? "" : "none";
        lf.back.style.display = c >= 0 ? "none" : "";
        var sh = (0.2 * Math.sin(Math.PI * p)).toFixed(3);
        for (var s = 0; s < lf.shades.length; s++) lf.shades[s].setAttribute("opacity", sh);
        lf.g.style.display = "";
        if (k !== kl && k !== kr) (c >= 0 ? movingR : movingL).push(lf);
      }
      [leafOf(kr), leafOf(kl)].concat(movingL, movingR.reverse()).forEach(function (lf) { leavesG.appendChild(lf.g); });
    }
    draw(0);
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // 見えている間だけ動かす（見えなくなったら止め、次に見えたら続きから）
    var shown = true, elapsed = 0, last = null;
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) { shown = es[0].isIntersecting; }).observe(holder);
    }
    (function frame(now) {
      if (!holder.isConnected) return;
      var on = shown && !document.hidden && !document.documentElement.classList.contains("tiera-book-open");
      if (on && last !== null) { elapsed += Math.min(0.1, (now - last) / 1000); draw(elapsed); }
      last = on ? now : null;
      requestAnimationFrame(frame);
    })(performance.now());
  }

  function setupProfile() {
    var profiles = document.querySelectorAll(".tiera-profile");
    for (var p = 0; p < profiles.length; p++) {
      var profile = profiles[p];
      if (profile.__tieraProfile) continue;
      profile.__tieraProfile = true;
      var bookIcon = profile.querySelector(".tp-book");
      if (bookIcon) setupProfileBook(bookIcon);
      // ①
      var story = profile.querySelector(".tp-story");
      if (story) {
        story.addEventListener("click", function (e) {
          var pr = e.currentTarget.closest(".tiera-profile");
          var cover = storyCover(pr);
          if (cover) cover.click();
        });
      }
      // ②
      (function (profile) {
        var sc = profile.querySelector(".tp-scroll");
        var bar = profile.querySelector(".tp-bar");
        var thumb = profile.querySelector(".tp-thumb");
        if (!sc || !bar || !thumb) return;
        function update() {
          var over = sc.scrollHeight - sc.clientHeight > 1;
          profile.classList.toggle("tp-overflow", over);
          if (!over) return;
          var track = bar.clientHeight;
          var h = Math.max(24, track * sc.clientHeight / sc.scrollHeight);
          var top = (track - h) * sc.scrollTop / (sc.scrollHeight - sc.clientHeight);
          thumb.style.height = h + "px";
          thumb.style.transform = "translateY(" + top + "px)";
        }
        sc.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        if (window.ResizeObserver) new ResizeObserver(update).observe(sc);
        // つまみをドラッグしてスクロール
        var drag = null;
        thumb.addEventListener("pointerdown", function (e) {
          drag = { y: e.clientY, top: sc.scrollTop };
          thumb.setPointerCapture(e.pointerId);
          e.preventDefault();
        });
        thumb.addEventListener("pointermove", function (e) {
          if (!drag) return;
          var track = bar.clientHeight - thumb.offsetHeight;
          if (track <= 0) return;
          sc.scrollTop = drag.top + (e.clientY - drag.y) * (sc.scrollHeight - sc.clientHeight) / track;
        });
        function end() { drag = null; }
        thumb.addEventListener("pointerup", end);
        thumb.addEventListener("pointercancel", end);
        update();
        setTimeout(update, 500);   // 文字の読み込みが遅れたとき
      })(profile);
    }
  }

  // 確認画面から戻ったときなど、フォームが描き直されても付け直す
  var queued = false;
  function refresh() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      addRequiredBadges();
      setupPrivacy();
      markEmptyOnConfirm();
      layoutScroll();
      placeCompleteHomeLink();
    });
  }
  function start() {
    prepareDoneView();
    addRequiredBadges();
    setupPrivacy();
    markEmptyOnConfirm();
    layoutScroll();
    placeCompleteHomeLink();
    layoutTextScroll();
    keepBinderSize();
    setupProfile();
    if (window.MutationObserver) {
      new MutationObserver(refresh).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-screen"] });
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }

  // 入力し直したらメッセージを消す
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t && (t.name === "email" || t.name === "email-confirm")) {
      var form = t.closest("form");
      if (form && form.querySelector(".tiera-email-error")) clearError(form);
    }
  });
})();