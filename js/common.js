/* =========================================================
   common.js: 네 페이지가 함께 쓰는 함수 모음
   ---------------------------------------------------------
   1. 기본 데이터           (9장 배열 · 객체 리터럴)
   2. 옷 생성자 Cloth       (9장 프로토타입 = 생성자 함수)
   3. 저장 · 불러오기       (데이터 공유: localStorage + 9장 split/join)
   4. 배열 도우미           (8장 for · if)
   5. 날짜                  (9장 Date)
   6. 색 계산               (8장 parseInt("0x..") · 9장 substr)
   7. 코디 점수 · 바이체크  (8장 조건문 · 9장 sort)
   8. 화면 도우미           (12장 innerHTML · style · getElementsByName)
   ========================================================= */


/* ---------- 1. 기본 데이터 ---------- */

// 옷 종류 이름
const CATEGORY_NAME = { top: "상의", bottom: "하의", outer: "아우터", shoes: "신발" };

// 옷 모양 10가지: 그림 파일은 images/shape_키.png
const SHAPE_LIST = [
  { key: "tshirt",   name: "티셔츠",   category: "top" },
  { key: "shirt",    name: "셔츠",     category: "top" },
  { key: "knit",     name: "니트",     category: "top" },
  { key: "pants",    name: "팬츠",     category: "bottom" },
  { key: "skirt",    name: "스커트",   category: "bottom" },
  { key: "shorts",   name: "반바지",   category: "bottom" },
  { key: "coat",     name: "코트",     category: "outer" },
  { key: "jacket",   name: "재킷",     category: "outer" },
  { key: "sneakers", name: "스니커즈", category: "shoes" },
  { key: "loafers",  name: "로퍼",     category: "shoes" }
];

// 색 고르기 버튼 16가지
const COLOR_PRESETS = [
  { name: "블랙", hex: "#1E1E22" },   { name: "차콜", hex: "#3A3A3C" },
  { name: "그레이", hex: "#A9A9AE" }, { name: "화이트", hex: "#F6F6F3" },
  { name: "아이보리", hex: "#EFE8DA" }, { name: "베이지", hex: "#C9A97A" },
  { name: "브라운", hex: "#7A5135" }, { name: "카키", hex: "#6B6F45" },
  { name: "네이비", hex: "#24304F" }, { name: "연청", hex: "#6F95C9" },
  { name: "스카이", hex: "#8EC5FF" }, { name: "라벤더", hex: "#B9A5FF" },
  { name: "핑크", hex: "#F6A5C0" },   { name: "레드", hex: "#D8402F" },
  { name: "옐로", hex: "#F2D45C" },   { name: "그린", hex: "#4E9A6B" }
];

// 일정(TPO)별 격식 점수: 기획서: 등교 2 · 데이트 3 · 발표 4 · 면접 5
const TPO_NAME = ["", "동네 산책", "등교", "데이트", "발표", "면접"];   // TPO_NAME[2] == "등교"
const WEATHER_NAME = { sunny: "맑음", cloudy: "흐림", rain: "비", snow: "눈" };


/* ---------- 2. 옷 생성자 Cloth (9장 Student · Account 예제와 같은 방식) ---------- */
function Cloth(id, name, category, shape, color, colorName, warmth, formality, lastWorn, wearCount, photo) {
  this.id = id;                 // 등록 시각(밀리초)으로 만든 고유 번호
  this.name = name;             // "차콜 니트"
  this.category = category;     // top | bottom | outer | shoes
  this.shape = shape;           // tshirt, pants, coat …
  this.color = color;           // "#3A3A3C"
  this.colorName = colorName;   // "차콜"
  this.warmth = warmth;         // 두께 1(얇음) ~ 5(두꺼움)
  this.formality = formality;   // 격식 1(편함) ~ 5(격식)
  this.lastWorn = lastWorn;     // 마지막으로 입은 날 "2026-11-12", 안 입었으면 ""
  this.wearCount = wearCount;   // 입은 횟수
  this.photo = photo || "";     // 내 옷 사진 경로 (배경 지운 PNG). 없으면 "" → 옷 모양 그림으로 표시

  // 옷 한 벌을 "|"로 이어 붙인 한 줄 문자열로 바꾸는 메소드 (저장용)
  this.toLine = function () {
    let values = [this.id, this.name, this.category, this.shape, this.color,
                  this.colorName, this.warmth, this.formality, this.lastWorn, this.wearCount, this.photo];
    return values.join("|");    // 9장 Array.join
  };
}

// 처음 방문했을 때 들어 있는 옷 8벌: 내가 실제로 가진 옷 (사진은 images/my 폴더)
function makeSample() {
  return [
    new Cloth(1001, "애쉬그레이 라운드 니트", "top", "knit", "#8E8E92", "애쉬그레이", 4, 2, daysAgoText(4), 11, "images/my/knit_gray.png"),
    new Cloth(1002, "버건디 브이넥 니트", "top", "knit", "#4A1E2A", "버건디", 3, 3, daysAgoText(20), 5, "images/my/knit_burgundy.png"),
    new Cloth(1003, "워싱 부츠컷 데님", "bottom", "pants", "#66788A", "데님", 3, 2, daysAgoText(2), 24, "images/my/jeans.png"),
    new Cloth(1004, "카키 카고 팬츠", "bottom", "pants", "#6B6248", "카키", 3, 1, daysAgoText(38), 4, "images/my/cargo.png"),
    new Cloth(1005, "블랙 레더 블루종", "outer", "jacket", "#232326", "블랙", 4, 3, daysAgoText(9), 8, "images/my/leather.png"),
    new Cloth(1006, "블랙 숏패딩", "outer", "coat", "#1E2228", "블랙", 5, 2, daysAgoText(1), 30, "images/my/padding.png"),
    new Cloth(1007, "블랙 레더 스니커즈", "shoes", "sneakers", "#1F1F22", "블랙", 2, 2, daysAgoText(1), 40, "images/my/sneakers.png"),
    new Cloth(1008, "체스트넛 양털 부츠", "shoes", "loafers", "#A07A52", "체스트넛", 5, 1, "", 0, "images/my/boots.png")
  ];
}


/* ---------- 3. 저장 · 불러오기 ---------- */
// localStorage 에는 문자열만 저장할 수 있다.
// 옷 한 벌 = "1001|애쉬그레이 라운드 니트|top|knit|#8E8E92|애쉬그레이|4|2|2026-12-07|11|images/my/knit_gray.png" 한 줄
// 옷장 전체 = 줄들을 줄바꿈("\n")으로 이어 붙인 긴 문자열

function saveCloset(closet) {
  let lines = [];
  for (let i = 0; i < closet.length; i++) {
    lines[lines.length] = closet[i].toLine();    // 배열 끝에 추가 (9장)
  }
  localStorage.setItem("otk_closet", lines.join("\n"));
}

function loadCloset() {
  // 옷장 저장 형식이 바뀐 경우(사진 칸 추가) 예전 옷장은 한 번 지우고 새로 만든다
  if (localStorage.getItem("otk_ver") != "3") {
    localStorage.removeItem("otk_closet");
    localStorage.setItem("otk_ver", "3");
  }
  let text = localStorage.getItem("otk_closet");
  if (text == null) {                            // 처음 방문: 샘플 옷장을 만들어 저장
    let sample = makeSample();
    saveCloset(sample);
    return sample;
  }
  let closet = [];
  if (text == "") return closet;                 // 옷을 모두 지운 경우

  let lines = text.split("\n");                  // 9장 String.split → 줄 단위 배열
  for (let i = 0; i < lines.length; i++) {
    let v = lines[i].split("|");                 // 한 줄을 다시 값 11개로
    closet[closet.length] = new Cloth(parseInt(v[0]), v[1], v[2], v[3], v[4], v[5],
                                      parseInt(v[6]), parseInt(v[7]), v[8], parseInt(v[9]), v[10] || "");   // 예전 저장분(값 10개)은 사진 없음
  }
  return closet;
}

function resetCloset() {
  localStorage.removeItem("otk_closet");
  return loadCloset();
}

// 오늘의 코디 조건 저장 → 바이체크 페이지에서도 사용 (웹페이지 간 데이터 공유)
function saveCond(cond) {
  localStorage.setItem("otk_temp", cond.temp);
  localStorage.setItem("otk_weather", cond.weather);
  localStorage.setItem("otk_tpo", cond.tpo);
}
function loadCond() {
  return {
    temp: parseInt(localStorage.getItem("otk_temp") || "14"),          // 없으면 기본값 (|| 연산자)
    weather: localStorage.getItem("otk_weather") || "sunny",
    tpo: parseInt(localStorage.getItem("otk_tpo") || "2")
  };
}

// 입력한 이름에서 저장 형식을 깨뜨리는 글자( | " < > )를 없앤다
function cleanText(text) {
  text = text.split("|").join("");
  text = text.split("\"").join("");
  text = text.split("<").join("");
  text = text.split(">").join("");
  return text.trim();                            // 9장 String.trim
}


/* ---------- 4. 배열 도우미 ---------- */

// id 로 옷 찾기 (없으면 null)
function findCloth(closet, id) {
  for (let i = 0; i < closet.length; i++) {
    if (closet[i].id == id) return closet[i];
  }
  return null;
}

// 한 종류의 옷만 모은 새 배열
function onlyCategory(closet, category) {
  let result = [];
  for (let i = 0; i < closet.length; i++) {
    if (closet[i].category == category) result[result.length] = closet[i];
  }
  return result;
}

// id 가 같은 옷만 빼고 나머지를 새 배열에 담아 돌려준다 (= 삭제)
function removeCloth(closet, id) {
  let result = [];
  for (let i = 0; i < closet.length; i++) {
    if (closet[i].id != id) result[result.length] = closet[i];
  }
  return result;
}

function shapeName(key) {
  for (let i = 0; i < SHAPE_LIST.length; i++) {
    if (SHAPE_LIST[i].key == key) return SHAPE_LIST[i].name;
  }
  return "";
}


/* ---------- 5. 날짜 (9장 Date) ---------- */

// Date 객체 → "2026-12-05"
function dateText(d) {
  let m = d.getMonth() + 1;                      // 월은 0부터 시작
  let day = d.getDate();
  return d.getFullYear() + "-" + (m < 10 ? "0" + m : m) + "-" + (day < 10 ? "0" + day : day);
}
function todayText() {
  return dateText(new Date());
}
function daysAgoText(n) {
  let d = new Date();
  d.setDate(d.getDate() - n);                    // n일 전
  return dateText(d);
}

// "2026-11-12" 부터 오늘까지 며칠 지났나? (입은 적이 없으면 -1)
function daysSince(text) {
  if (text == "") return -1;
  let p = text.split("-");
  let past = new Date(parseInt(p[0]), parseInt(p[1]) - 1, parseInt(p[2]));
  let now = new Date();
  let today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((today.getTime() - past.getTime()) / (1000 * 60 * 60 * 24));
}

// 안 입은 날 수 (한 번도 안 입었으면 999 로 취급)
function sleepDays(c) {
  let d = daysSince(c.lastWorn);
  return d == -1 ? 999 : d;
}

function wornText(c) {
  let d = daysSince(c.lastWorn);
  if (d == -1) return "아직 안 입음";
  if (d == 0) return "오늘 입음";
  return d + "일 전";
}


/* ---------- 6. 색 계산 ---------- */

// "#C9A97A" → { r: 201, g: 169, b: 122 }
// 8장: parseInt("0x32") 처럼 앞에 0x 를 붙이면 16진수로 읽는다
function rgbOf(hex) {
  return {
    r: parseInt("0x" + hex.substr(1, 2)),
    g: parseInt("0x" + hex.substr(3, 2)),
    b: parseInt("0x" + hex.substr(5, 2))
  };
}

// 무채색(흰·검·회 + 베이지·아이보리)인가? → 무엇과 입어도 잘 어울린다
function isNeutral(c) {
  if (c.colorName == "베이지" || c.colorName == "아이보리") return true;
  let rgb = rgbOf(c.color);
  let big = rgb.r, small = rgb.r;                // 세 값 중 가장 큰 값 · 작은 값 (if 로 비교)
  if (rgb.g > big) big = rgb.g;
  if (rgb.b > big) big = rgb.b;
  if (rgb.g < small) small = rgb.g;
  if (rgb.b < small) small = rgb.b;
  return big - small < 40;                       // 세 값이 비슷하면 회색 계열
}

// 두 색의 차이 = R·G·B 차이의 합 (작을수록 비슷한 색)
function colorGap(hex1, hex2) {
  let a = rgbOf(hex1), b = rgbOf(hex2);
  return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b);
}

// 아주 밝은 색인가? (세 값 평균이 220 넘음)
function isBright(hex) {
  let rgb = rgbOf(hex);
  return (rgb.r + rgb.g + rgb.b) / 3 > 220;
}


/* ---------- 7. 코디 점수 (기획서 score 함수) ---------- */

// 기온별로 필요한 두께 합 (상의 두께 + 하의 두께)
function neededWarmth(temp) {
  return temp >= 23 ? 3 : temp >= 17 ? 5 : temp >= 9 ? 7 : 9;
}

/* 두 옷의 조합 점수 + 이유 목록
   cond = { temp: 기온, weather: 날씨, tpo: 일정 격식 }
   skipWarmth 가 true 면 두께 비교를 건너뛴다 (아우터·신발 조합)
   반환 = { score: 0~100, reasons: ["무채색 조합", …] }          */
function scoreDetail(a, b, cond, skipWarmth) {
  let s = 60;
  let reasons = [];

  // ① 색 조화
  if (isNeutral(a) || isNeutral(b)) {
    s += 20;
    reasons[reasons.length] = "무채색 조합";
  } else if (colorGap(a.color, b.color) < 150) {
    s += 15;
    reasons[reasons.length] = "톤온톤 조합";
  } else {
    reasons[reasons.length] = "과감한 컬러 매치";
  }

  // ② 날씨: 필요한 두께와 차이 1당 6점 감점
  if (!skipWarmth) {
    let diff = a.warmth + b.warmth - neededWarmth(cond.temp);
    s -= Math.abs(diff) * 6;
    if (diff == 0) reasons[reasons.length] = cond.temp + "°C에 딱 맞는 두께";
    else if (diff < -1) reasons[reasons.length] = "오늘 날씨엔 조금 얇아요";
    else if (diff > 1) reasons[reasons.length] = "오늘 날씨엔 조금 두꺼워요";
  }

  // ③ 일정: 두 옷 격식 평균과 일정 격식의 차이 1당 8점 감점
  let gap = Math.abs((a.formality + b.formality) / 2 - cond.tpo);
  s -= gap * 8;
  if (gap <= 0.5) reasons[reasons.length] = TPO_NAME[cond.tpo] + "에 어울리는 격식";

  // ④ 비 오는 날 아주 밝은 하의는 얼룩 주의
  if (cond.weather == "rain") {
    let bottom = a.category == "bottom" ? a : b;
    if (bottom.category == "bottom" && isBright(bottom.color)) {
      s -= 5;
      reasons[reasons.length] = "비 오는 날 밝은 하의 주의";
    }
  }

  // ⑤ 2주 넘게 안 입은 옷이 들어가면 +5 (옷장 돌려 입기)
  let sleepy = sleepDays(a) >= sleepDays(b) ? a : b;
  if (sleepDays(sleepy) >= 14) {
    s += 5;
    reasons[reasons.length] = sleepy.lastWorn == "" ? "처음 입어보는 옷" : sleepDays(sleepy) + "일 만에 꺼내는 옷";
  }

  // 0 ~ 100 사이로 자르기
  if (s < 0) s = 0;
  if (s > 100) s = 100;
  return { score: Math.round(s), reasons: reasons };
}

function score(a, b, cond, skipWarmth) {
  return scoreDetail(a, b, cond, skipWarmth).score;
}


/* ---------- 7-2. 바이체크 (기획서 buyCheck 함수) ---------- */

// 살 옷과 짝이 되는 종류: 상의↔하의, 아우터는 상의 위에, 신발은 하의 아래에
function partnerCategory(category) {
  if (category == "top") return "bottom";
  if (category == "bottom") return "top";
  if (category == "outer") return "top";
  return "bottom";
}

function buyCheck(item, closet, cond) {
  let useWarmth = (item.category == "top" || item.category == "bottom");
  let partners = onlyCategory(closet, partnerCategory(item.category));

  // 아직 안 산 옷이 '안 입은 옷 +5'를 받지 않도록, 계산하는 동안만 오늘 입은 것으로 취급
  let saved = item.lastWorn;
  item.lastWorn = todayText();

  // ① 짝이 되는 옷마다 점수 계산 → 점수 높은 순 정렬
  let list = [];
  for (let i = 0; i < partners.length; i++) {
    let r = scoreDetail(item, partners[i], cond, !useWarmth);
    list[list.length] = { cloth: partners[i], score: r.score, reasons: r.reasons };
  }
  list.sort(function (x, y) { return y.score - x.score; });   // 9장 sort(비교함수)

  // ② 매칭 점수 = 상위 3개 평균
  let n = list.length < 3 ? list.length : 3;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += list[i].score;
  let match = n > 0 ? Math.round(sum / n) : 0;

  // ③ 새로 생기는 코디 수
  let combos = 0;
  if (useWarmth) {
    for (let i = 0; i < list.length; i++) {
      if (list[i].score >= 70) combos++;
    }
  } else {
    // 아우터·신발: 이미 괜찮은(60점↑) 상의×하의 코디 중 이 옷과도 어울리는(70점↑) 것
    let tops = onlyCategory(closet, "top");
    let bottoms = onlyCategory(closet, "bottom");
    for (let t = 0; t < tops.length; t++) {
      for (let b = 0; b < bottoms.length; b++) {
        if (score(tops[t], bottoms[b], cond, false) < 60) continue;   // 8장 continue
        let partner = item.category == "outer" ? tops[t] : bottoms[b];
        if (score(item, partner, cond, true) >= 70) combos++;
      }
    }
  }
  item.lastWorn = saved;                          // 원래 값으로 되돌리기

  // ④ 비슷한 옷 = 같은 종류 + 색 차이 90 미만
  let similar = [];
  for (let i = 0; i < closet.length; i++) {
    if (closet[i].category == item.category && colorGap(closet[i].color, item.color) < 90) {
      similar[similar.length] = closet[i];
    }
  }

  // ⑤ 1회 착용 비용 = 가격 ÷ 예상 착용 횟수(새 코디 수 × 2, 최소 1)
  let wears = combos * 2 < 1 ? 1 : combos * 2;
  let cpw = Math.round(item.price / wears);

  return { match: match, combos: combos, similar: similar, cpw: cpw, wears: wears, partners: list.slice(0, 3) };
}


/* ---------- 8. 화면 도우미 ---------- */

// 옷 썸네일 HTML: 연보라 바탕 > 옷 색 상자 > 스텐실 그림
// size: "" (카드용) · "md" (미리보기) · "sm" (작은 아이콘)
// 옷 그림 한 장
// 사진이 있는 옷: 배경을 지운 내 사진을 그대로 (뒤 바탕색이 비침)
// 사진이 없는 옷: 옷 모양만 비어 있는 그림 뒤에 옷 색을 배경색으로 깔기
function pictureHTML(c) {
  if (c.photo != "") {
    return "<div class=\"tint\"><img src=\"" + c.photo + "\" alt=\"" + c.name + "\"></div>";
  }
  return "<div class=\"tint\" style=\"background-color:" + c.color + "\">" +
         "<img src=\"images/shape_" + c.shape + ".png\" alt=\"" + c.name + "\"></div>";
}

function thumbHTML(c, size) {
  let cls = size == "" ? "thumb" : "thumb thumb-" + size;
  return "<div class=\"" + cls + "\">" + pictureHTML(c) + "</div>";
}

// 두께·격식 점: 3 → ●●●○○
function dotsHTML(n) {
  let html = "";
  for (let i = 1; i <= 5; i++) {
    html += "<span class=\"dot" + (i <= n ? " dot-on" : "") + "\"></span>";
  }
  return html;
}

// 89000 → "89,000" (뒤에서부터 세 자리마다 쉼표)
function comma(n) {
  let s = "" + n;
  let out = "";
  let count = 0;
  for (let i = s.length - 1; i >= 0; i--) {
    out = s.charAt(i) + out;                     // 9장 charAt
    count++;
    if (count % 3 == 0 && i > 0) out = "," + out;
  }
  return out;
}

// 알림: 새 div 를 만들어 넣으면 CSS 애니메이션이 처음부터 다시 실행된다
function showToast(message) {
  document.getElementById("toastBox").innerHTML =
    "<div class=\"toast\"><i class=\"fa-solid fa-circle-check\"></i>" + message + "</div>";
}

// 확인창: 확인을 누르면 실행할 함수(action)를 기억해 두었다가 실행한다
let modalAction = null;
function askConfirm(message, action) {
  document.getElementById("modalMsg").innerHTML = message;
  modalAction = action;                          // 함수도 변수에 담을 수 있다 (9장)
  document.getElementById("modal").style.display = "block";
}
function closeModal() {
  document.getElementById("modal").style.display = "none";
}
function modalYes() {
  closeModal();
  modalAction();
}

// 같은 name 을 가진 버튼들 중 누른 버튼만 검정색으로 표시 (12장 getElementsByName · style)
function pickChip(name, button) {
  let chips = document.getElementsByName(name);
  for (let i = 0; i < chips.length; i++) {
    chips[i].style.backgroundColor = "";         // 원래 CSS 색으로 되돌리기
    chips[i].style.color = "";
    chips[i].style.borderColor = "";
  }
  button.style.backgroundColor = "#111";
  button.style.color = "#fff";
  button.style.borderColor = "#111";
}

// value 로 칩을 찾아 선택 표시
function pickChipByValue(name, value) {
  let chips = document.getElementsByName(name);
  for (let i = 0; i < chips.length; i++) {
    if (chips[i].value == value) pickChip(name, chips[i]);
  }
}
