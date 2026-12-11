/* =========================================================
   index.js · 첫 화면
   1. 오늘의 추천 보드: 내 옷장으로 가장 점수가 높은 상의+하의를 계산해서 보여 준다
   2. 기능 소개 옆의 작은 옷 사진들
   ========================================================= */

// 옷 한 벌을 '사진 타일'로 (그림은 common.js 의 pictureHTML)
function tileHTML(c, cls) {
  return "<div class=\"" + cls + "\">" + pictureHTML(c) + "</div>";
}

window.onload = function () {
  let closet = loadCloset();
  let cond = loadCond();                       // 오늘의 코디에서 마지막으로 고른 조건 (없으면 14°C · 맑음 · 등교)

  // 날짜 (9장 Date)
  let now = new Date();
  let dayName = ["일", "월", "화", "수", "목", "금", "토"];
  document.getElementById("boardDate").textContent =
    (now.getMonth() + 1) + "월 " + now.getDate() + "일 " + dayName[now.getDay()] + "요일";
  document.getElementById("boardCond").textContent = cond.temp + "°C · " + TPO_NAME[cond.tpo];

  // 1. 상의 × 하의 중 점수가 가장 높은 조합 찾기 (8장 이중 for · if)
  let tops = onlyCategory(closet, "top");
  let bottoms = onlyCategory(closet, "bottom");
  let best = null;
  for (let t = 0; t < tops.length; t++) {
    for (let b = 0; b < bottoms.length; b++) {
      let r = scoreDetail(tops[t], bottoms[b], cond, false);
      if (best == null || r.score > best.score) {
        best = { top: tops[t], bottom: bottoms[b], score: r.score, reasons: r.reasons };
      }
    }
  }

  if (best == null) {
    document.getElementById("boardNames").textContent = "상의와 하의를 등록하면 여기에 추천이 나와요";
  } else {
    let look = tileHTML(best.top, "bp bp-top") + tileHTML(best.bottom, "bp bp-bottom");
    let shoes = onlyCategory(closet, "shoes");
    if (shoes.length > 0) look += tileHTML(shoes[0], "bp bp-shoes");
    document.getElementById("boardLook").innerHTML = look;
    document.getElementById("boardScore").textContent = best.score;
    document.getElementById("boardNames").textContent = best.top.name + " + " + best.bottom.name;
    document.getElementById("boardReason").textContent = best.reasons.slice(0, 2).join(" · ");
  }

  // 2. 기능 소개 옆 작은 사진: 옷장에서 종류별로 몇 벌씩
  let picks = [];
  let keys = ["top", "bottom", "outer", "shoes"];
  for (let i = 0; i < keys.length; i++) {
    let list = onlyCategory(closet, keys[i]);
    if (list.length > 0) picks[picks.length] = list[0];
  }
  let html1 = "";
  for (let i = 0; i < picks.length && i < 3; i++) html1 += tileHTML(picks[i], "fp");
  document.getElementById("picsCloset").innerHTML = html1;
  if (best != null) {
    document.getElementById("picsToday").innerHTML = tileHTML(best.top, "fp") + tileHTML(best.bottom, "fp");
  }
  let outers = onlyCategory(closet, "outer");
  if (outers.length > 0) document.getElementById("picsBuy").innerHTML = tileHTML(outers[0], "fp");
};
