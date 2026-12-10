/**
 * ホーム画面：背景の昼夜切り替え・左上メニュー
 * functions.php から（lightning-child/js/home-top.js）、本文に「link-area」を含むページだけ読み込みます。
 * （カスタムHTMLブロックにJSを書くと、WordPressが中身を書き換えて
 *   動かなくなることがあるため、ファイルに分けています）
 * 2026-11-12：照明が複数になったので、どの照明（.light）を押しても昼夜が切り替わるように
 * 2026-11-13：昼の時間を 9:00〜17:29 に（functions.php の判定と同じ）
 * 2026-11-24：PC（マウスで操作する画面）では、拡大したり窓を細くしたりしても、ずっと PC の画像にする
 *             （それまでは画面の幅だけで判定していたので、拡大するとスマホの画像になっていた）。
 *             判定は追加CSSの「パソコン」の @media と同じ（PC_QUERY）。変えるときは両方を直す
 * 2026-11-26：スマホの画像を、上下に 240px ずつ延ばした画像（1080×2399）に
 *             （縦に長いスマホで、画像の上下にすき間が出ていたため。Photoshop の生成塗りつぶしで天井・床を延長）。
 *             追加CSS のスマホの数字（--ih と、クリック範囲の --y）も一緒に直す。前の画像に戻すときは両方を戻す
 * 2026-12-02：PC で照明をマウスで押したあと、キーボードのボタンを押すと照明のまわりに白い枠が出ていた（上の人の確認）。
 *             マウス・指で押したときは、押したあとに照明の選択（フォーカス）を外す（blur）。
 *             キーボード（Tab キー）で照明を選んだときは、今までどおり白い枠が出る（どこを選んでいるか分かるように）
 */
(function () {
  // ---- 設定 -------------------------------------------------
  var UPLOADS = "/tiera-homepage/wp-content/uploads/";
  var images = {
    pc: {
      day:   UPLOADS + "2026/11/home_day_new.png",
      night: UPLOADS + "2026/11/PC_top_night.png"   // 2026-11-25：管理者が差し替え（それまで 2026/10/PC_top_night4.png）
    },
    sp: {
      // 2026-11-26：上下に延ばした画像（それまで 2026/08/SP_top_day.png・2026/11/SP_top_night_v11.png）
      day:   UPLOADS + "2026/11/SP_top_day_tall.png",
      night: UPLOADS + "2026/11/SP_top_night_tall.png"
    }
  };
  // 昼の時間（時・分）。functions.php の昼夜判定と必ず同じにする
  var DAY_START_H = 9,    DAY_START_M = 0;    // この時刻から昼（9:00）
  var NIGHT_START_H = 17, NIGHT_START_M = 30; // この時刻から夜（17:30）
  // PC の画像にする画面：幅 769px 以上、またはマウスで操作する画面（拡大・細い窓でも PC のまま）
  // ※ 追加CSSの「パソコン」の @media と必ず同じにする
  var PC_QUERY = "(min-width: 769px), (hover: hover) and (pointer: fine)";
  var SP_MAX_WIDTH = 768;   // 古いブラウザ（上の判定が使えないとき）用
  // 押すと昼夜が切り替わる照明（ホームのカスタムHTMLブロックの class）
  var LIGHT_SELECTOR = ".link-area .light, .link-area .light1";
  // -----------------------------------------------------------

  var KEY = "tiera-daytime"; // お問い合わせ・採用応募のページと共有する名前

  var state = 0;          // 0 = 昼, 1 = 夜
  var userToggled = false; // 照明をクリックして切り替えたか
  var currentDevice = null;

  // 照明で選んだ昼・夜を、同じタブの中で他のページに引き継ぐ
  function saveChoice() {
    try { sessionStorage.setItem(KEY, state === 0 ? "day" : "night"); } catch (e) {}
  }
  function loadChoice() {
    try {
      var v = sessionStorage.getItem(KEY);
      if (v === "day" || v === "night") {
        state = v === "day" ? 0 : 1;
        userToggled = true;
      }
    } catch (e) {}
  }

  function $(id) { return document.getElementById(id); }

  function deviceType() {
    if (window.matchMedia) return window.matchMedia(PC_QUERY).matches ? "pc" : "sp";
    return window.innerWidth <= SP_MAX_WIDTH ? "sp" : "pc";
  }

  function showState() {
    $("imgA").style.opacity = state === 0 ? 1 : 0;
    $("imgB").style.opacity = state === 0 ? 0 : 1;
    // 画面との隙間を埋める、ぼかした背景にも同じ画像を使う
    var box = document.querySelector(".full-image");
    var src = (state === 0 ? $("imgA") : $("imgB")).getAttribute("src");
    if (box) box.style.setProperty("--home-bg", src ? 'url("' + src + '")' : "none");
    // 左上メニューの紙の色なども、すぐに昼・夜に合わせる
    document.documentElement.setAttribute("data-daytime", state === 0 ? "day" : "night");
  }

  // 画像の読み込み（PC/スマホが切り替わったときだけ読み直す）
  function loadImages() {
    var type = deviceType();
    if (type === currentDevice) return;
    currentDevice = type;
    $("imgA").src = images[type].day;
    $("imgB").src = images[type].night;
    showState();
  }

  // 時刻で昼・夜を判定（照明をクリックした後は、その選択を優先）
  function applyTime() {
    if (userToggled) return;
    var d = new Date();
    var m = d.getHours() * 60 + d.getMinutes();   // 0:00 からの分
    // ※ WordPress が「かつ」の記号を書き換えてしまうことがあるため、「または」で判定する
    state = (m < DAY_START_H * 60 + DAY_START_M || m >= NIGHT_START_H * 60 + NIGHT_START_M) ? 1 : 0;
    showState();
  }

  // 照明クリックで切り替え（クロスフェード）
  window.toggleDayNight = function () {
    userToggled = true;
    state = state === 0 ? 1 : 0;
    showState();
    saveChoice();
  };

  function init() {
    // どの照明を押しても切り替わる
    var lights = document.querySelectorAll(LIGHT_SELECTOR);
    for (var i = 0; i < lights.length; i++) {
      lights[i].addEventListener("click", function (e) {
        e.preventDefault();
        window.toggleDayNight();
        // 2026-12-02：マウス・指で押したときは選択を外す（このあとキーボードを押しても白い枠が出ないように）。
        // キーボードの Enter・スペースは下の keydown で切り替えるので、ここには来ない
        if (this.blur) this.blur();
      });
      // キーボード（Enter・スペース）でも切り替えられるようにする
      lights[i].addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          window.toggleDayNight();
        }
      });
      // 2026-12-02：マウスで押した瞬間に選択（フォーカス）が付かないようにする（押したあと白い枠が出ないように）
      lights[i].addEventListener("mousedown", function (e) {
        e.preventDefault();
      });
    }

    loadChoice();   // 他のページから戻ってきたときも、選んだ昼・夜のまま
    loadImages();
    if (userToggled) { showState(); } else { applyTime(); }

    // 最初の表示が終わってから、照明クリック用のフェードを有効にする
    // （ページを開いたときに、昼⇔夜のフェードが見えないようにするため）
    var box = document.querySelector(".full-image");
    if (box) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { box.classList.add("is-ready"); });
      });
    }
    setInterval(applyTime, 60 * 1000); // 開いたまま時間をまたいでも切り替わる（1分ごとに確認）
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // 画面サイズが変わったら、PC/スマホが切り替わったときだけ画像を読み直す
  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(loadImages, 150);
  });
})();