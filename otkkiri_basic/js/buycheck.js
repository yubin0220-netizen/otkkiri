/* =========================================================
   buycheck.js: 바이체크 (사기 전에 계산하기)
   1. 폼: 종류 · 모양 · 색 고르기
   2. 검사하기 → common.js 의 buyCheck()
   3. 리포트 그리기
   4. 옷장에 추가 · 예시 채우기(?demo=1)
   ========================================================= */

let closet = [];
let selCategory = "top";
let selShape = "tshirt";
let selColor = COLOR_PRESETS[1];
let lastItem = null;               // 마지막으로 검사한 옷 (옷장에 추가할 때 사용)


/* ---------- 1. 폼 (closet.js 와 같은 방식) ---------- */
function chooseCategory(button) {
  pickChip("catChip", button);
  selCategory = button.value;
  for (let i = 0; i < SHAPE_LIST.length; i++) {
    if (SHAPE_LIST[i].category == selCategory) {
      selShape = SHAPE_LIST[i].key;
      break;
    }
  }
  renderShapes();
}

function renderShapes() {
  let html = "";
  for (let i = 0; i < SHAPE_LIST.length; i++) {
    let s = SHAPE_LIST[i];
    if (s.category != selCategory) continue;
    html += "<button type=\"button\" class=\"shape-chip\" name=\"shapeChip\" value=\"" + s.key + "\" onclick=\"chooseShape(this)\">" +
            "<img src=\"images/shape_" + s.key + ".png\" style=\"background-color:" + selColor.hex + "\" alt=\"\">" +
            s.name + "</button>";
  }
  document.getElementById("shapeBox").innerHTML = html;
  pickChipByValue("shapeChip", selShape);
}

function chooseShape(button) {
  pickChip("shapeChip", button);
  selShape = button.value;
}

function renderSwatches() {
  let html = "";
  for (let i = 0; i < COLOR_PRESETS.length; i++) {
    html += "<button type=\"button\" class=\"swatch\" name=\"swatch\" value=\"" + i + "\" title=\"" + COLOR_PRESETS[i].name + "\"" +
            " style=\"background-color:" + COLOR_PRESETS[i].hex + "\" onclick=\"chooseColor(this)\"></button>";
  }
  document.getElementById("swatchBox").innerHTML = html;
}

function chooseColor(button) {
  markSwatch(button);
  selColor = COLOR_PRESETS[parseInt(button.value)];
  renderShapes();
  updateLabels();
}

function markSwatch(button) {
  let all = document.getElementsByName("swatch");
  for (let i = 0; i < all.length; i++) all[i].style.outline = "";
  if (button != null) {
    button.style.outline = "3px solid #111";
    button.style.outlineOffset = "2px";
  }
}

function chooseCustomColor(input) {
  selColor = { name: "직접 고른 색", hex: input.value };
  markSwatch(null);
  renderShapes();
  updateLabels();
}

function updateLabels() {
  document.getElementById("warmthLabel").textContent = document.getElementById("warmth").value;
  document.getElementById("formalityLabel").textContent = document.getElementById("formality").value;
  document.getElementById("colorLabel").textContent = selColor.name;
}


/* ---------- 2. 검사하기 ---------- */
function runCheck() {
  let item = new Cloth(
    new Date().getTime(),
    cleanText(document.getElementById("itemName").value),
    selCategory, selShape, selColor.hex, selColor.name,
    parseInt(document.getElementById("warmth").value),
    parseInt(document.getElementById("formality").value),
    "", 0
  );
  item.price = parseInt(document.getElementById("price").value) || 0;   // 객체에 프로퍼티 추가 (9장)

  if (item.name == "") {
    showToast("옷 이름을 입력해 주세요");
    return false;
  }

  let cond = {
    temp: parseInt(document.getElementById("season").value),
    weather: "sunny",
    tpo: parseInt(document.getElementById("tpo").value)
  };

  closet = loadCloset();                                   // 최신 옷장으로 계산
  let result = buyCheck(item, closet, cond);
  lastItem = item;
  renderReport(item, result);
  return false;
}


/* ---------- 3. 리포트 그리기 ---------- */

// 점수에 따른 판정 문구와 카드 색
function verdictOf(result) {
  if (result.partners.length == 0) return { text: "짝이 될 옷이 없어요", bg: "#8C8A84" };
  if (result.match >= 80 && result.similar.length > 0) return { text: "잘 어울리지만, 비슷한 옷이 있어요", bg: "" };
  if (result.match >= 80) return { text: "사도 좋아요! 옷장과 찰떡", bg: "" };
  if (result.match >= 60) return { text: "한 번 더 고민해 볼까요?", bg: "#E9A21F" };
  return { text: "옷장과 따로 놀아요", bg: "#8C8A84" };
}

function metricHTML(icon, label, value, note, warn) {
  return "<div class=\"metric\">" +
           "<i class=\"fa-solid " + icon + "\"></i>" +
           "<small>" + label + "</small>" +
           "<b>" + value + "</b>" +
           "<span class=\"note" + (warn ? " note-warn" : "") + "\">" + note + "</span>" +
         "</div>";
}

function renderReport(item, result) {
  let v = verdictOf(result);
  let partnerName = CATEGORY_NAME[partnerCategory(item.category)];

  // ① 점수 카드 + 지표 3개
  let html =
    "<div class=\"score-card\"" + (v.bg != "" ? " style=\"background-color:" + v.bg + "\"" : "") + ">" +
      "<div class=\"sc-item\">" + thumbHTML(item, "sm") +
        "<b>" + item.name + "</b><small>₩" + comma(item.price) + " · " + CATEGORY_NAME[item.category] + "</small>" +
      "</div>" +
      "<div class=\"sc-score\">" + result.match + "</div>" +
      "<div class=\"sc-label\">매칭 점수</div>" +
      "<meter value=\"" + result.match + "\" max=\"100\"></meter>" +          // 3장 meter
      "<span class=\"verdict\">" + v.text + "</span>" +
      "<div class=\"sc-ring\"></div>" +
    "</div>" +
    "<div class=\"metrics\">" +
      metricHTML("fa-wand-magic-sparkles", "새로 생기는 코디", result.combos + "<em>개</em>", "70점 이상인 조합 수", false) +
      metricHTML("fa-clone", "비슷한 옷 보유", result.similar.length + "<em>벌</em>",
                 result.similar.length > 0 ? "중복 구매 주의!" : "겹치는 옷 없음", result.similar.length > 0) +
      metricHTML("fa-coins", "1회 착용 비용", "₩" + comma(result.cpw), "예상 " + result.wears + "회 착용 기준", false) +
    "</div>" +
    "<div class=\"clear\"></div>";

  // ② 함께 입기 좋은 옷 TOP 3: 표로 (2장 table)
  html += "<div class=\"block\"><h3>함께 입기 좋은 " + partnerName + " TOP 3</h3>" +
          "<p class=\"block-sub\">내 옷장의 " + partnerName + "와(과) 하나씩 맞춰 본 점수예요</p>";
  if (result.partners.length == 0) {
    html += "<p class=\"block-sub\">옷장에 " + partnerName + "가(이) 없어요. <a href=\"closet.html\"><b>먼저 등록하기 →</b></a></p>";
  } else {
    html += "<table class=\"pair-table\"><thead><tr><th>옷</th><th>이름 · 이유</th><th>매칭</th><th>점수</th></tr></thead><tbody>";
    for (let i = 0; i < result.partners.length; i++) {
      let p = result.partners[i];
      html += "<tr>" +
                "<td>" + thumbHTML(p.cloth, "sm") + "</td>" +
                "<td><b>" + p.cloth.name + "</b><br><small>" + p.reasons.join(" · ") + "</small></td>" +
                "<td><div class=\"bar\"><i style=\"width:" + p.score + "%\"></i></div></td>" +
                "<td class=\"pair-score\">" + p.score + "</td>" +
              "</tr>";
    }
    html += "</tbody></table>";
  }
  html += "</div>";

  // ③ 비슷한 옷 경고
  if (result.similar.length > 0) {
    html += "<div class=\"block\"><h3><i class=\"fa-solid fa-triangle-exclamation\" style=\"color:#FF4D2E\"></i> 옷장에 이미 비슷한 옷이 있어요</h3>" +
            "<p class=\"block-sub\">같은 종류 · 비슷한 색이에요. 이 옷으로도 충분하지 않을까요?</p>";
    for (let i = 0; i < result.similar.length; i++) {
      let s = result.similar[i];
      html += "<div class=\"similar\">" + thumbHTML(s, "sm") + "<span>" + s.name + " · " + wornText(s) + "</span></div>";
    }
    html += "</div>";
  }

  // ④ 버튼
  html += "<div class=\"report-actions\">" +
            "<button type=\"button\" class=\"btn btn-dark\" id=\"addBtn\" onclick=\"addToCloset(this)\"><i class=\"fa-solid fa-bag-shopping\"></i> 샀어요! 옷장에 추가</button>" +
            "<a href=\"#\" class=\"btn btn-light\">다른 옷 검사하기</a>" +
          "</div>";

  document.getElementById("reportEmpty").style.display = "none";
  let report = document.getElementById("report");
  report.innerHTML = html;
  report.style.display = "block";
}


/* ---------- 4. 옷장에 추가 · 예시 채우기 ---------- */
function addToCloset(button) {
  if (lastItem == null) return;
  let c = lastItem;
  // 저장할 때는 가격 없이 옷 정보만 (Cloth 의 toLine 은 가격을 저장하지 않는다)
  closet[closet.length] = new Cloth(c.id, c.name, c.category, c.shape, c.color, c.colorName, c.warmth, c.formality, "", 0);
  saveCloset(closet);
  lastItem = null;

  button.innerHTML = "<i class=\"fa-solid fa-check\"></i> 옷장에 추가됨";
  button.style.backgroundColor = "#D7FF3A";
  button.style.color = "#111";
  button.disabled = true;
  showToast("‘" + c.name + "’ 이(가) 내 옷장에 들어갔어요");
}

// 예시 채우기: 내 애쉬그레이 니트와 비슷한 그레이 니트 ₩59,000 (비슷한 옷 경고가 뜨는 예)
function fillDemo() {
  document.getElementById("itemName").value = "그레이 오버핏 니트";
  document.getElementById("price").value = 59000;
  pickChipByValue("catChip", "top");
  selCategory = "top";
  selShape = "knit";
  selColor = COLOR_PRESETS[2];                             // 그레이
  markSwatch(document.getElementsByName("swatch")[2]);
  renderShapes();
  document.getElementById("warmth").value = 4;
  document.getElementById("formality").value = 2;
  document.getElementById("season").selectedIndex = 2;     // 봄 · 가을
  document.getElementById("tpo").selectedIndex = 1;        // 등교 (예시는 늘 같은 조건으로)
  updateLabels();
  runCheck();
}


/* ---------- 시작 ---------- */
window.onload = function () {
  closet = loadCloset();
  renderSwatches();
  markSwatch(document.getElementsByName("swatch")[1]);
  pickChipByValue("catChip", "top");
  renderShapes();
  updateLabels();

  // 오늘의 코디에서 고른 일정이 있으면 기본값으로 (localStorage 공유)
  document.getElementById("tpo").selectedIndex = loadCond().tpo - 1;

  // 랜딩의 '바이체크 체험' 버튼으로 왔으면 예시 자동 실행: buycheck.html?demo=1
  let params = new URLSearchParams(location.search);
  if (params.get("demo") == "1") fillDemo();
};
