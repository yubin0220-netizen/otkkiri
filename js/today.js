/* =========================================================
   today.js: 오늘의 코디
   1. 준비 (옷장 · 저장된 조건 · ?pin= 고정 옷)
   2. 조건 고르기 (기온 · 날씨 · 일정)
   3. 추천 계산: 상의 × 하의 모든 조합 → 점수순 정렬 → 상위 3개
   4. 결과 카드 그리기
   5. "이거 입었어요" → 착용일 저장
   ========================================================= */

let closet = [];
let cond = {};             // { temp, weather, tpo }
let pinned = null;         // 옷장에서 '코디 보기'로 고정한 옷
let results = [];          // 화면에 보이는 추천 3개


/* ---------- 2. 조건 고르기 ---------- */

// 기온 슬라이더 → 숫자 · 아이콘 · 안내 문구 바꾸기
function updateTemp() {
  let t = parseInt(document.getElementById("temp").value);
  let icon, tip;
  if (t >= 28)      { icon = "fa-fire";      tip = "최대한 시원하게"; }
  else if (t >= 23) { icon = "fa-sun";       tip = "반팔 + 얇은 하의 날씨"; }
  else if (t >= 17) { icon = "fa-cloud-sun"; tip = "얇은 긴팔 날씨"; }
  else if (t >= 9)  { icon = "fa-leaf";      tip = "니트 · 맨투맨 + 겉옷 날씨"; }
  else if (t >= 0)  { icon = "fa-mitten";    tip = "두꺼운 옷 + 코트 날씨"; }
  else              { icon = "fa-snowflake"; tip = "꽁꽁 싸매야 하는 날씨"; }

  cond.temp = t;
  document.getElementById("tempValue").textContent = t;
  document.getElementById("tempIcon").innerHTML = "<i class=\"fa-solid " + icon + "\"></i>";
  document.getElementById("tempTip").textContent = tip;
  document.getElementById("needLabel").textContent = "필요한 두께 " + neededWarmth(t);
}

function chooseWeather(button) {
  pickChip("weatherChip", button);
  cond.weather = button.value;
}

function chooseTpo(button) {
  pickChip("tpoChip", button);
  cond.tpo = parseInt(button.value);
}


/* ---------- 3. 추천 계산 ---------- */
function recommend() {
  saveCond(cond);                                         // 바이체크 페이지와 조건 공유

  let tops = onlyCategory(closet, "top");
  let bottoms = onlyCategory(closet, "bottom");
  if (pinned != null && pinned.category == "top") tops = [pinned];
  if (pinned != null && pinned.category == "bottom") bottoms = [pinned];

  // 상의나 하의가 없으면 추천할 수 없다
  if (tops.length == 0 || bottoms.length == 0) {
    document.getElementById("summary").textContent = "상의와 하의가 각각 1벌 이상 필요해요";
    document.getElementById("outfits").innerHTML =
      "<div class=\"empty\"><i class=\"fa-solid fa-shirt\"></i><b>옷이 부족해요</b>" +
      "<a href=\"closet.html\">내 옷장</a>에서 상의와 하의를 등록해 주세요.</div>";
    return false;
  }

  // ① 모든 상의 × 하의 조합 점수 (이중 for 문)
  let combos = [];
  for (let t = 0; t < tops.length; t++) {
    for (let b = 0; b < bottoms.length; b++) {
      let r = scoreDetail(tops[t], bottoms[b], cond, false);
      combos[combos.length] = { top: tops[t], bottom: bottoms[b], score: r.score, reasons: r.reasons };
    }
  }

  // ② 점수 높은 순 정렬
  combos.sort(function (x, y) { return y.score - x.score; });

  // ③ 상위 3개: 3벌이 모두 같은 상의가 되지 않도록 같은 상의는 2번까지만
  results = [];
  for (let i = 0; i < combos.length && results.length < 3; i++) {
    let same = 0;
    for (let k = 0; k < results.length; k++) {
      if (results[k].top.id == combos[i].top.id) same++;
    }
    if (same < 2) results[results.length] = combos[i];
  }

  // ④ 아우터(17°C 미만일 때)와 신발 고르기
  for (let i = 0; i < results.length; i++) {
    results[i].outer = pickOuter(results[i].top);
    results[i].shoes = pickShoes(results[i].bottom);
  }

  document.getElementById("summary").textContent =
    cond.temp + "°C · " + WEATHER_NAME[cond.weather] + " · " + TPO_NAME[cond.tpo] +
    " 기준, " + combos.length + "가지 조합 중 상위 " + results.length + "개";
  renderResults();
  return false;                                           // 폼 전송 막기
}

// 아우터: 고정한 아우터 → 그것 / 17°C 미만 → 상의와 가장 잘 어울리는 것
function pickOuter(top) {
  if (pinned != null && pinned.category == "outer") return pinned;
  if (cond.temp >= 17) return null;
  let outers = onlyCategory(closet, "outer");
  let best = null, bestScore = -1;
  for (let i = 0; i < outers.length; i++) {
    let s = score(outers[i], top, cond, true);
    if (s > bestScore) { bestScore = s; best = outers[i]; }
  }
  return best;
}

// 신발: 고정한 신발 → 그것 / 아니면 하의와 가장 잘 어울리는 것
function pickShoes(bottom) {
  if (pinned != null && pinned.category == "shoes") return pinned;
  let shoes = onlyCategory(closet, "shoes");
  let best = null, bestScore = -1;
  for (let i = 0; i < shoes.length; i++) {
    let s = score(shoes[i], bottom, cond, true);
    if (s > bestScore) { bestScore = s; best = shoes[i]; }
  }
  return best;
}


/* ---------- 4. 결과 카드 그리기 ---------- */
function pieceHTML(c, cls) {
  return "<div class=\"piece " + cls + "\">" + pictureHTML(c) + "</div>";
}

function nameRow(c, cls) {
  return "<li class=\"" + cls + "\"><span class=\"cdot\" style=\"background-color:" + c.color + "\"></span>" +
         c.name + "<small>" + CATEGORY_NAME[c.category] + "</small></li>";
}

function renderResults() {
  let html = "";
  for (let i = 0; i < results.length; i++) {
    let r = results[i];

    // 코디 보드: 상의는 위, 하의는 아래, 아우터·신발은 옆에
    let look = pieceHTML(r.top, "p-top") + pieceHTML(r.bottom, "p-bottom");
    if (r.outer != null) look += pieceHTML(r.outer, "p-outer");
    if (r.shoes != null) look += pieceHTML(r.shoes, "p-shoes");

    let names = nameRow(r.top, "") + nameRow(r.bottom, "");
    if (r.outer != null) names += nameRow(r.outer, "extra");
    if (r.shoes != null) names += nameRow(r.shoes, "extra");

    // 이유 태그: 좋은 이유는 초록, 주의할 점은 빨강
    let tags = "";
    for (let k = 0; k < r.reasons.length; k++) {
      let text = r.reasons[k];
      let cls = "reason";
      if (text.indexOf("얇") != -1 || text.indexOf("두꺼워") != -1 || text.indexOf("주의") != -1) cls += " reason-warn";
      else if (text.indexOf("딱") != -1 || text.indexOf("어울리는") != -1) cls += " reason-good";
      tags += "<span class=\"" + cls + "\">" + text + "</span>";
    }
    if (r.outer != null && cond.temp < 17) tags += "<span class=\"reason\">쌀쌀하니 아우터 추천</span>";

    html += "<article class=\"outfit" + (i == 0 ? " outfit-best" : "") + "\">" +
              "<span class=\"rank\">#" + (i + 1) + (i == 0 ? " BEST" : "") + "</span>" +
              "<span class=\"score-badge\">" + r.score + "</span>" +
              "<div class=\"look\">" + look + "</div>" +
              "<ul class=\"outfit-names\">" + names + "</ul>" +
              "<div class=\"reasons\">" + tags + "</div>" +
              "<button type=\"button\" class=\"btn btn-dark\" onclick=\"wear(" + i + ", this)\">" +
              "<i class=\"fa-solid fa-check\"></i> 이거 입었어요</button>" +
            "</article>";
  }
  document.getElementById("outfits").innerHTML = html + "<div class=\"clear\"></div>";
}


/* ---------- 5. "이거 입었어요" ---------- */
function wear(index, button) {
  let r = results[index];
  let items = [r.top, r.bottom];
  if (r.outer != null) items[items.length] = r.outer;
  if (r.shoes != null) items[items.length] = r.shoes;

  // 가장 오래 잠들어 있던 옷 (알림 문구용)
  let oldest = items[0];
  for (let i = 1; i < items.length; i++) {
    if (sleepDays(items[i]) > sleepDays(oldest)) oldest = items[i];
  }
  let days = daysSince(oldest.lastWorn);

  // items 안의 옷은 closet 배열 속 같은 객체 → 바꾸고 저장하면 옷장에도 반영된다
  for (let i = 0; i < items.length; i++) {
    items[i].lastWorn = todayText();
    items[i].wearCount++;
  }
  saveCloset(closet);

  button.innerHTML = "<i class=\"fa-solid fa-check\"></i> 오늘 입은 코디";
  button.style.backgroundColor = "#D7FF3A";
  button.style.color = "#111";
  button.disabled = true;                                  // 3장 disabled

  if (days == -1) showToast("기록 완료! ‘" + oldest.name + "’ 첫 착용이에요");
  else if (days >= 7) showToast("기록 완료! ‘" + oldest.name + "’ 을(를) " + days + "일 만에 꺼냈어요");
  else showToast("오늘의 코디를 기록했어요");
}


/* ---------- 1. 시작: 준비 (12장 window.onload) ---------- */
window.onload = function () {
  closet = loadCloset();
  cond = loadCond();                                       // 이전에 고른 조건

  // 오늘 날짜 (9장 Date)
  let now = new Date();
  let dayName = ["일", "월", "화", "수", "목", "금", "토"];
  document.getElementById("todayDate").textContent =
    (now.getMonth() + 1) + "월 " + now.getDate() + "일 (" + dayName[now.getDay()] + ")";

  // 폼에 조건 채우기
  document.getElementById("temp").value = cond.temp;
  updateTemp();
  pickChipByValue("weatherChip", cond.weather);
  pickChipByValue("tpoChip", cond.tpo);

  // URL 에서 고정할 옷 번호 읽기: today.html?pin=1006 (웹페이지 간 데이터 공유)
  let params = new URLSearchParams(location.search);
  let pinId = params.get("pin");
  if (pinId != null) pinned = findCloth(closet, parseInt(pinId));
  if (pinned != null) {
    let banner = document.getElementById("pinBanner");
    banner.style.display = "block";
    banner.innerHTML = thumbHTML(pinned, "sm") + "<a href=\"today.html\">해제</a>" +
                       "<b>" + pinned.name + "</b>이(가)<br>들어간 코디만 보여드려요<div class=\"clear\"></div>";
  }

  recommend();                                             // 들어오자마자 한 번 추천
};
