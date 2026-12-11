/* =========================================================
   closet.js: 내 옷장
   1. 지금 상태를 담는 변수
   2. 폼: 종류 · 모양 · 색 고르기
   3. 실시간 미리보기
   4. 옷 등록 (onsubmit)
   5. 옷장 그리기 (필터 · 검색 · 정렬)
   6. 삭제 · 초기화
   ========================================================= */

const WARMTH_WORD = ["", "아주 얇음", "얇음", "보통", "두꺼움", "아주 두꺼움"];
const FORMAL_WORD = ["", "아주 편함", "편함", "보통", "단정", "격식"];


/* ---------- 1. 지금 상태를 담는 변수 ---------- */
let closet = [];                 // 옷장 배열 (window.onload 에서 불러옴)
let selCategory = "top";         // 고른 종류
let selShape = "tshirt";         // 고른 모양
let selColor = COLOR_PRESETS[1]; // 고른 색 { name, hex }: 처음엔 차콜
let filter = "all";              // 보고 있는 필터
let newId = 0;                   // 방금 추가한 옷 (카드에 라임색 테두리)


/* ---------- 2. 폼: 종류 · 모양 · 색 ---------- */

// 종류 칩을 누르면: 칩 표시 → 그 종류의 모양 버튼으로 교체
function chooseCategory(button) {
  pickChip("catChip", button);
  selCategory = button.value;
  // 새 종류의 첫 번째 모양을 기본으로
  for (let i = 0; i < SHAPE_LIST.length; i++) {
    if (SHAPE_LIST[i].category == selCategory) {
      selShape = SHAPE_LIST[i].key;
      break;                                     // 8장 break
    }
  }
  renderShapes();
  updatePreview();
}

// 고른 종류의 모양 버튼만 만든다. 작은 그림은 지금 고른 색으로 칠해진다
function renderShapes() {
  let html = "";
  for (let i = 0; i < SHAPE_LIST.length; i++) {
    let s = SHAPE_LIST[i];
    if (s.category != selCategory) continue;     // 8장 continue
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
  updatePreview();
}

// 색 스와치 16개 만들기
function renderSwatches() {
  let html = "";
  for (let i = 0; i < COLOR_PRESETS.length; i++) {
    html += "<button type=\"button\" class=\"swatch\" name=\"swatch\" value=\"" + i + "\" title=\"" + COLOR_PRESETS[i].name + "\"" +
            " style=\"background-color:" + COLOR_PRESETS[i].hex + "\" onclick=\"chooseColor(this)\"></button>";
  }
  document.getElementById("swatchBox").innerHTML = html;
}

// 스와치를 누르면 그 버튼에만 바깥 테두리(outline, 4장)를 그린다
function chooseColor(button) {
  markSwatch(button);
  selColor = COLOR_PRESETS[parseInt(button.value)];
  renderShapes();
  updatePreview();
}

function markSwatch(button) {
  let all = document.getElementsByName("swatch");
  for (let i = 0; i < all.length; i++) all[i].style.outline = "";
  if (button != null) {
    button.style.outline = "3px solid #111";
    button.style.outlineOffset = "2px";
  }
}

// 컬러 피커로 직접 고른 색 (3장 input type="color")
function chooseCustomColor(input) {
  selColor = { name: "직접 고른 색", hex: input.value };
  markSwatch(null);
  renderShapes();
  updatePreview();
}


/* ---------- 3. 실시간 미리보기 ---------- */

// 지금 폼에 입력된 값으로 옷 객체를 만든다 (미리보기 · 등록에 같이 사용)
function readForm() {
  return new Cloth(
    new Date().getTime(),                                  // 9장 getTime(): 지금 시각(밀리초) = 고유 번호
    cleanText(document.getElementById("itemName").value),
    selCategory, selShape, selColor.hex, selColor.name,
    parseInt(document.getElementById("warmth").value),
    parseInt(document.getElementById("formality").value),
    "", 0
  );
}

function updatePreview() {
  let c = readForm();
  document.getElementById("warmthLabel").textContent = c.warmth + " · " + WARMTH_WORD[c.warmth];
  document.getElementById("formalityLabel").textContent = c.formality + " · " + FORMAL_WORD[c.formality];
  document.getElementById("colorLabel").textContent = c.colorName;

  document.getElementById("preview").innerHTML =
    thumbHTML(c, "md") +
    "<div class=\"pv-text\">" +
      "<p class=\"pv-label\">미리보기</p>" +
      "<p class=\"pv-name\">" + (c.name || "옷 이름을 입력하세요") + "</p>" +
      "<p class=\"pv-meta\">" + CATEGORY_NAME[c.category] + " · " + shapeName(c.shape) + " · " + c.colorName + "</p>" +
      "<p class=\"pv-meta\">두께 " + dotsHTML(c.warmth) + "&nbsp; 격식 " + dotsHTML(c.formality) + "</p>" +
    "</div><div class=\"clear\"></div>";
}


/* ---------- 4. 옷 등록 ---------- */
function addCloth() {
  let c = readForm();
  if (c.name == "") {
    showToast("옷 이름을 입력해 주세요");
    document.getElementById("itemName").focus();          // 12장 focus()
    return false;
  }

  closet[closet.length] = c;                               // 배열 끝에 추가
  saveCloset(closet);                                      // localStorage 에 저장
  newId = c.id;

  // 이름 · 두께 · 격식만 초기화 (종류·색은 그대로 두어 연달아 등록하기 편하게)
  document.getElementById("itemName").value = "";
  document.getElementById("warmth").value = 3;
  document.getElementById("formality").value = 3;
  updatePreview();

  // 새 옷이 보이도록 '전체' + '최근 등록순'
  filter = "all";
  pickChipByValue("filterChip", "all");
  document.getElementById("sort").selectedIndex = 0;       // 12장 selectedIndex
  renderAll();
  showToast("‘" + c.name + "’ 을(를) 옷장에 넣었어요");
  return false;                                            // 폼 전송(새로고침) 막기
}


/* ---------- 5. 옷장 그리기 ---------- */
function renderAll() {
  renderStats();
  renderGrid();
}

// 위쪽 전체 개수 + 종류별 개수
function renderStats() {
  document.getElementById("totalCount").textContent = closet.length;
  let keys = ["top", "bottom", "outer", "shoes"];
  let html = "";
  for (let i = 0; i < keys.length; i++) {
    html += "<div class=\"cat-stat\"><b>" + onlyCategory(closet, keys[i]).length + "</b>" +
            "<small>" + CATEGORY_NAME[keys[i]] + "</small></div>";
  }
  document.getElementById("catStats").innerHTML = html;
}

function chooseFilter(button) {
  pickChip("filterChip", button);
  filter = button.value;
  renderGrid();
}

// 30일 넘게 안 입었거나 한 번도 안 입은 옷 = 잠든 옷
function isSleeping(c) {
  return sleepDays(c) >= 30;
}

// 필터 → 검색 → 정렬 → 카드 HTML
function renderGrid() {
  let keyword = document.getElementById("search").value.trim();
  let sortBy = document.getElementById("sort").value;

  // ① 조건에 맞는 옷만 새 배열에 담기
  let list = [];
  for (let i = 0; i < closet.length; i++) {
    let c = closet[i];
    if (filter == "sleep" && !isSleeping(c)) continue;
    if (filter != "all" && filter != "sleep" && c.category != filter) continue;
    if (keyword != "" && c.name.indexOf(keyword) == -1) continue;   // 9장 indexOf: 없으면 -1
    list[list.length] = c;
  }

  // ② 정렬 (9장 sort(비교함수): 음수면 a 가 앞, 양수면 b 가 앞)
  list.sort(function (a, b) {
    if (sortBy == "sleep") return sleepDays(b) - sleepDays(a);
    if (sortBy == "warmth") return b.warmth - a.warmth;
    if (sortBy == "name") return a.name > b.name ? 1 : -1;          // 7장 문자열 비교(사전 순)
    return b.id - a.id;                                             // 최근 등록순
  });

  // ③ 카드 그리기
  let grid = document.getElementById("grid");
  if (list.length == 0) {
    grid.innerHTML = "<div class=\"empty\"><i class=\"fa-solid fa-shirt\"></i><b>여기엔 아직 옷이 없어요</b>" +
                     "왼쪽에서 옷을 등록하거나 다른 필터를 골라 보세요.</div>";
    return;
  }
  let html = "";
  for (let i = 0; i < list.length; i++) {
    html += cardHTML(list[i], i % 4 == 3);               // 4번째 카드마다 오른쪽 여백 0 (7장 % 연산자)
    if (i % 4 == 3) html += "<div class=\"clear\"></div>";   // 한 줄(4장)이 끝나면 float 해제 → 카드 높이가 달라도 줄이 흐트러지지 않는다
  }
  grid.innerHTML = html + "<div class=\"clear\"></div>";
}

// 옷 카드 한 장 = article 하나 (3장 시맨틱 태그)
function cardHTML(c, isLast) {
  let badge = "";
  if (c.lastWorn == "") badge = "<span class=\"badge\">미착용</span>";
  else if (isSleeping(c)) badge = "<span class=\"badge\"><i class=\"fa-solid fa-moon\"></i> 잠든 옷</span>";

  return "<article class=\"item-card" + (isLast ? " item-last" : "") + (c.id == newId ? " item-new" : "") + "\">" +
           badge +
           thumbHTML(c, "") +
           "<h3 class=\"item-name\">" + c.name + "</h3>" +
           "<p class=\"item-meta\"><span class=\"cdot\" style=\"background-color:" + c.color + "\"></span>" +
             CATEGORY_NAME[c.category] + " · " + c.colorName + "</p>" +
           "<p class=\"item-spec\">두께 " + dotsHTML(c.warmth) + " &nbsp;격식 " + dotsHTML(c.formality) + "</p>" +
           "<div class=\"item-foot\">" +
             "<span class=\"worn\">" + wornText(c) + (c.wearCount > 0 ? " · " + c.wearCount + "회" : "") + "</span>" +
             "<span class=\"item-actions\">" +
               // URL 에 옷 번호를 붙여 오늘의 코디 페이지로 전달 (웹페이지 간 데이터 공유)
               "<a class=\"icon-btn\" href=\"today.html?pin=" + c.id + "\">코디 보기</a> " +
               "<button type=\"button\" class=\"icon-btn icon-del\" title=\"삭제\" onclick=\"deleteCloth(" + c.id + ")\">" +
               "<i class=\"fa-solid fa-trash\"></i></button>" +
             "</span>" +
           "</div>" +
         "</article>";
}


/* ---------- 6. 삭제 · 초기화 ---------- */
function deleteCloth(id) {
  let c = findCloth(closet, id);
  // 확인을 누르면 실행될 함수를 익명 함수로 넘긴다 (12장 익명 함수)
  askConfirm("‘" + c.name + "’ 을(를)<br>옷장에서 뺄까요?", function () {
    closet = removeCloth(closet, id);
    saveCloset(closet);
    renderAll();
    showToast("옷장에서 뺐어요");
  });
}

function askReset() {
  askConfirm("등록한 옷이 모두 지워지고<br>샘플 옷 8벌로 돌아가요. 계속할까요?", function () {
    closet = resetCloset();
    newId = 0;
    renderAll();
    showToast("샘플 옷장으로 되돌렸어요");
  });
}


/* ---------- 시작: 페이지 로딩이 끝나면 (12장 window.onload) ---------- */
window.onload = function () {
  closet = loadCloset();
  renderSwatches();
  markSwatch(document.getElementsByName("swatch")[1]);   // 차콜 선택 표시
  pickChipByValue("catChip", "top");
  pickChipByValue("filterChip", "all");
  renderShapes();
  updatePreview();
  renderAll();
};
