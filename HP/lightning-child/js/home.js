let state = 0;

const images = [
  "http://xs010874.xsrv.jp/tiera-homepage/wp-content/uploads/2026/01/PC昼採用.png",
  "http://xs010874.xsrv.jp/tiera-homepage/wp-content/uploads/2026/01/夜PC採用.png"
];

function toggleImg() {
  state = (state + 1) % images.length;
  document.getElementById("mainImg").src = images[state];
}