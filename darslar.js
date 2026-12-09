document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);

  let grade = 1;
  const availableSubjects = ["tarbiya", "texnologiya"];
  const requestedSubject = new URLSearchParams(window.location.search).get("subject");
  let subject = availableSubjects.includes(requestedSubject) ? requestedSubject : "";
  let lessonIndex = 0;
  let stageIndex = 0;
  let situationChoice = "";
  const knownTools = new Set();
  const safetyDone = [];
  let safetyResume = 0;
  const hasKnowledgeScreen = () => Boolean(document.getElementById("knowledgeScreen"));
  const lesson2Pages = () => Array.from(document.querySelectorAll("[data-l2-page]"));
  const lessonOf = (page) => Number(page.dataset.lesson || 2);
  const lessonPages = (L) => lesson2Pages().filter((page) => lessonOf(page) === L);
  const LESSON_TITLES = { 2: "Qog‘oz varag‘i bilan ishlash", 3: "Manzara yaratamiz: Uycha va daraxtlar", 203: "Urug‘ va yormalardan yasalgan tipratikan", 204: "Quyoncha, jo‘ja, kuchukcha yasaymiz", 206: "Oq ayiqlar", 4: "Manzara yaratamiz: To‘lqinlar uzra suzayotgan kemacha", 5: "Manzara yaratamiz: Kamalak ranglari" };
  const safetyScreens = () => Array.from(document.querySelectorAll("[data-safety-page]"));
  const hasSafetyScreen = () => safetyScreens().length > 0;
  const hideSafetyScreen = () => safetyScreens().forEach((screen) => screen.classList.add("hidden"));
  const hasExerciseScreen = () => Boolean(document.getElementById("exerciseScreen"));
  const hasBuildScreen = () => Boolean(document.getElementById("buildScreen"));
  const hideExerciseScreen = () => { ["exerciseScreen", "buildScreen", "drumScreen", "finalScreen"].forEach((id) => { const el = document.getElementById(id); if (el) el.classList.add("hidden"); }); document.querySelectorAll("[data-l2-page]").forEach((el) => el.classList.add("hidden")); };
  const hideKnowledgeScreen = () => { if (hasKnowledgeScreen()) $("knowledgeScreen").classList.add("hidden"); };
  const knowledgeTools = [["Qaychi", "Qaychi qog‘oz va kartonni qirqish uchun kerak. U bilan ehtiyot bo‘lib ishlaymiz!"], ["Yelim", "Yelim qog‘oz va karton bo‘laklarini bir-biriga yopishtiradi."], ["Qalam", "Qalam bilan chizamiz, belgi qo‘yamiz va shakllarni chizib olamiz."], ["Bo‘yoq", "Bo‘yoq bilan rasm va buyumlarimizni rang-barang qilamiz."], ["Mo‘yqalam", "Mo‘yqalam bo‘yoqni qog‘ozga surtish uchun ishlatiladi."], ["Plastilin", "Plastilindan turli shakl va hayvonchalar yasaymiz."], ["Qog‘oz", "Rangli qog‘ozdan applikatsiya va o‘yinchoqlar yasaymiz."], ["Karton", "Karton qalin va mustahkam, undan qutichalar yasash mumkin."]];
  let score = 0;
  let completed = new Set();
  let exerciseDone = new Set();
  let quizUsed = new Set();
  let drumQuestion = null;
  let drumAnswered = false;
  let drumSpinning = false;
  let drumRotation = 0;

  let activeQuarter=0;const finishedLessons=new Set();let activeMapCourse=null;
  const courseMap={texnologiya:{name:"Texnologiya",grade:1,quarters:[
  {id:"texnologiya-1-q1",number:1,name:"Sarguzashtlar o‘rmoni",icon:"🌳",palette:"forest",description:"Yashil yo‘laklar bo‘ylab yangi bilimlarni kashf eting."},
  {id:"texnologiya-1-q2",number:2,name:"Sehrli tog‘lar",icon:"⛰️",palette:"mountain",description:"Baland cho‘qqilarga olib boruvchi bilim yo‘li."},
  {id:"texnologiya-1-q3",number:3,name:"Mo‘jizalar vodiysi",icon:"🌊",palette:"ocean",description:"Moviy to‘lqinlar orasida yangi manzillar kutmoqda."},
  {id:"texnologiya-1-q4",number:4,name:"Qadimiy qal’a",icon:"🏰",palette:"castle",description:"Qadimiy qal’a sari sarguzashtni davom ettiring."}],
  lessons:[{id:"texnologiya-1-dars-01",title:"Texnologiyaga ilk qadam",quarterId:"texnologiya-1-q1",openable:true}]}};
  const stageNames = [
    "Darsga kirish",
    "Vaziyat va tahlil",
    "Kundalik bilimlar",
    "Yangi mavzu",
    "Jismoniy daqiqa",
    "Amaliy ish",
    "Mustahkamlovchi o‘yin",
    "Yakun va rag‘bat",
  ];
  const stageIcons = ["💡", "💬", "🔎", "📖", "🏃", "✂️", "🎮", "🏆"];
  const stageColors = [
    "stage-color-1",
    "stage-color-2",
    "stage-color-3",
    "stage-color-4",
    "stage-color-5",
    "stage-color-6",
    "stage-color-7",
    "stage-color-8",
  ];

  const tools = {
    scissors: {
      icon: "✂️",
      title: "Qaychi",
      text: "Qaychi qog‘oz va kartonni ehtiyotkorlik bilan qirqishga yordam beradi.",
      safety:
        "Qaychini doimo g‘ilofda saqlang. Birovga uzatayotganda dastasini oldinga tuting.",
    },
    glue: {
      icon: "🧴",
      title: "Yelim",
      text: "Yelim buyumlarning detallarini bir-biriga yopishtirish uchun ishlatiladi.",
      safety:
        "Yelimni yupqa qilib surting. Ish tugagach qopqog‘ini yoping va qo‘llaringizni yuving.",
    },
    pencil: {
      icon: "✏️",
      title: "Qalamlar",
      text: "Qalamlar rasm chizish, chiziq tortish va buyumning xomaki shaklini belgilash uchun kerak.",
      safety:
        "Qalamni ehtiyotkorlik bilan ishlating. Uchlangan tomonini boshqalarga qaratmang.",
    },
    paint: {
      icon: "🎨",
      title: "Bo‘yoqlar",
      text: "Bo‘yoqlar rasmni yorqin va rang-barang qilishga yordam beradi.",
      safety:
        "Bo‘yoqlarni og‘izga solmang. Ishdan so‘ng qo‘llaringizni yuving.",
    },
    brush: {
      icon: "🖌️",
      title: "Mo‘yqalam",
      text: "Mo‘yqalam bo‘yoqlar bilan ishlashda yordam beradi.",
      safety: "Ishlatib bo‘lgach, mo‘yqalamni suvda yuving va quritib qo‘ying.",
    },
    board: {
      icon: "🟫",
      title: "Plastilin taxtachasi",
      text: "Plastilin taxtachasi partani iflos qilmasdan saranjom ishlash uchun kerak.",
      safety: "Ish tugagach, taxtachani tozalab, joyiga qo‘ying.",
    },
    plasticine: {
      icon: "🟣",
      title: "Plastilin",
      text: "Plastilin shakllar yasash uchun mo‘ljallangan yumshoq material.",
      safety:
        "Plastilinni og‘izga solmang. Ishdan keyin qo‘llaringizni yuving.",
    },
    stack: {
      icon: "🔧",
      title: "Steklar",
      text: "Steklar plastilinni kesish, naqsh solish va detallarni ajratish uchun ishlatiladi.",
      safety:
        "Steklarni ehtiyotkorlik bilan ishlating va ish tugagach yig‘ishtiring.",
    },
    cardboard: {
      icon: "📦",
      title: "Karton",
      text: "Karton tabriknomalar va turli buyumlar yasash uchun ishlatiladigan qalin qog‘oz.",
      safety: "Karton qirralarini ehtiyotkorlik bilan ushlang.",
    },
    cotton: {
      icon: "☁️",
      title: "Paxta",
      text: "Paxta yumshoq material bo‘lib, undan bulut, qor va hayvon juni kabi tasvirlar yasash mumkin.",
      safety: "Paxtani og‘iz va burunga yaqinlashtirmang.",
    },
  };

  const exercises = [
    { title: "Qo‘llarni yuqoriga ko‘taring!", image: "exercise-1.webp" },
    { title: "O‘ngga va chapga egiling!", image: "exercise-2.webp" },
    { title: "Joyingizda 5 marta sakrang!", image: "exercise-3.webp" },
    { title: "Katta tabassum qiling!", image: "exercise-4.webp" },
    { title: "«Men Vatanimni sevaman!» deb ayting!", image: "exercise-5.webp" },
  ];

  const questions = [
    {
      q: "Qaychi nima uchun ishlatiladi?",
      a: [
        "Qog‘oz va kartonni qirqish uchun",
        "Rasmni bo‘yash uchun",
        "Suv quyish uchun",
        "Yelim surtish uchun",
      ],
      c: 0,
      e: "Qaychi qog‘oz va kartonni qirqish uchun ishlatiladi.",
    },
    {
      q: "Yelim qanday surtilishi lozim?",
      a: ["Juda qalin", "Yupqa qilib", "Faqat chetiga", "Umuman surtilmaydi"],
      c: 1,
      e: "Yelimni yupqa qilib surtish kerak.",
    },
    {
      q: "Mo‘yqalam ishlatilgandan keyin nima qilinadi?",
      a: [
        "Stolda qoldiriladi",
        "Suvda yuvib quritiladi",
        "Buklab qo‘yiladi",
        "Yashirib qo‘yiladi",
      ],
      c: 1,
      e: "Mo‘yqalamni suvda yuvib, quritib qo‘yish kerak.",
    },
    {
      q: "Plastilin nima uchun mo‘ljallangan?",
      a: [
        "Shakllar yasash uchun",
        "Qog‘oz qirqish uchun",
        "Yozish uchun",
        "O‘lchash uchun",
      ],
      c: 0,
      e: "Plastilin turli shakllar yasash uchun ishlatiladi.",
    },
    {
      q: "Tabiiy materialni toping.",
      a: ["Ruchka", "Plastik idish", "Barg", "Daftar"],
      c: 2,
      e: "Barg tabiatdan olinadigan tabiiy materialdir.",
    },
    {
      q: "Plastilin taxtachasi nima uchun kerak?",
      a: [
        "Partani iflos qilmaslik uchun",
        "Rasmni bo‘yash uchun",
        "Qog‘ozni qirqish uchun",
        "Yelimni saqlash uchun",
      ],
      c: 0,
      e: "Taxtacha ish joyini toza saqlashga yordam beradi.",
    },
    {
      q: "Qalamlar nima uchun kerak?",
      a: [
        "Yopishtirish uchun",
        "Chizish va belgilash uchun",
        "Qirqish uchun",
        "Yuvish uchun",
      ],
      c: 1,
      e: "Qalamlar rasm chizish va chiziq belgilash uchun ishlatiladi.",
    },
    {
      q: "Ish tugagach nima qilish kerak?",
      a: [
        "Qurollarni sochib ketish",
        "Ish joyini tartibga keltirish",
        "Yelimni ochiq qoldirish",
        "Qaychini stol chetiga qo‘yish",
      ],
      c: 1,
      e: "Ish tugagach, ish qurollarini yig‘ishtirib, joyni tartibga keltirish kerak.",
    },
  ];

  const lesson = {
    title: "Texnologiyaga ilk qadam",
    subtitle:
      "Texnologiya darslarida xavfsizlik texnikasi va ish qurollari bilan tanishuv",
    goal: "Texnologiya darslaridagi xavfsizlik qoidalari, ish qurollari va tabiiy materiallar bilan tanishish.",
    greeting:
      "Salom, bilimdon! Atrofimizdagi buyumlar qanday yaratilishini hech o‘ylab ko‘rganmisiz? Bugun texnologiya olamiga ilk qadam qo‘yamiz!",
    objects: ["🪑|Stul", "☕|Chashka", "📖|Kitob", "🎒|Sumka", "🚗|O‘yinchoq"],
    stages: [
      {
        title: "Darsga kirish",
        image: "_hero_banner.webp",
        advice: "Atrofingizdagi buyumlarga diqqat bilan qarang.",
        content: `
          <h3>Salom, bilimdon! 👋</h3>
          <p>Bugun biz texnologiya olamiga qiziqarli sayohat qilamiz.</p>
          <p>Atrofimizdagi ko‘plab buyumlar inson mehnati va turli ish qurollari yordamida yaratiladi.</p>
          <p>Ularni yaratishda qaychi, qalam, yelim, bo‘yoq va boshqa qurollar yordam beradi.</p>
          <div class="homework-box">✨ Tayyormisiz? Unda sayohatni boshlaymiz!</div>`,
      },
      {
        title: "Vaziyat va tahlil",
        image: "classroom.webp",
        advice: "Ishni boshlashdan oldin ish joyingizni tartibga keltiring.",
        type: "situation",
        content: `
          <h3>Tasavvur qiling!</h3>
          <p>Siz qog‘ozdan chiroyli buyum yasamoqchisiz. Stol ustida qaychi, yelim, rangli qog‘ozlar va qalamlar turibdi.</p>
          <h3>Ishni boshlashdan oldin nima qilishingiz kerak?</h3>
          <div class="situation-options">
            <button data-situation="0">A. Ish joyimni tayyorlayman, qurollarni tartib bilan joylashtiraman.</button>
            <button data-situation="1">B. Darhol qaychini olib qog‘ozni qirqishni boshlayman.</button>
            <button data-situation="2">C. Barcha buyumlarni stol ustiga tartibsiz tashlayman.</button>
            <button data-situation="3">D. Faqat yelimni olib ish boshlayman.</button>
          </div>
          <div id="situationFeedback" class="feedback-box"></div>`,
      },
      {
        // Bu bosqich alohida rasmli sahifada ochiladi (#knowledgeScreen)
        title: "Kundalik bilimlarni aniqlash",
        image: "",
        advice: "",
        content: "",
      },
      {
        title: "Yangi mavzu bayoni",
        image: "safety-tools.webp",
        advice:
          "Har bir ish qurolining vazifasi va xavfsiz ishlatish qoidasini o‘rganing.",
        type: "workshop",
        content: `
          <div class="workshop-intro">
            <span class="eyebrow">🧰 IJODKOR USTAXONASI</span>
            <h3>Ish qurollarini kashf etamiz!</h3>
            <p>Quyidagi buyumlardan birini tanlang. Uning vazifasi va xavfsizlik qoidasini bilib oling.</p>
          </div>
          <div class="tool-gallery">
            ${Object.entries(tools)
              .map(
                ([key, t]) => `
              <button class="tool-card ${
                key === "scissors" ? "active" : ""
              }" data-tool="${key}">
                <span class="tool-picture">${t.icon}</span>
                <b>${t.title}</b>
              </button>`
              )
              .join("")}
          </div>
          <div class="tool-detail">
            <div class="tool-detail-visual" id="toolDetailIcon">✂️</div>
            <div>
              <span class="eyebrow">TANLANGAN ISH QUROLI</span>
              <h3 id="toolDetailTitle">Qaychi</h3>
              <p id="toolDetailText">${tools.scissors.text}</p>
              <div class="tool-safety" id="toolDetailSafety">⚠️ ${
                tools.scissors.safety
              }</div>
            </div>
          </div>
          <div class="workshop-task">
            <h3>🧠 Kichik topshiriq</h3>
            <p>Qog‘ozni qirqish uchun qaysi ish quroli kerak?</p>
            <div class="tool-task-options">
              <button data-tool-answer="glue">🧴 Yelim</button>
              <button data-tool-answer="scissors">✂️ Qaychi</button>
              <button data-tool-answer="brush">🖌️ Mo‘yqalam</button>
            </div>
            <div id="toolTaskFeedback"></div>
          </div>`,
      },
      {
        title: "Jismoniy daqiqa",
        image: "exercise-1.webp",
        advice:
          "Harakatlarni o‘zingiz bajaring. Har bir mashqdan keyin belgi qo‘ying.",
        type: "exercise",
        content: `
          <h3>🏃 Harakat qilamiz!</h3>
          <p>Har bir mashqni rasmga qarab bajaring. Bajarilgach, tugmasini bosing.</p>
          <div class="exercise-progress" id="exerciseProgress">0 / 5 ta mashq bajarildi</div>
          <div class="exercise-grid">
            ${exercises
              .map(
                (ex, i) => `
              <article class="exercise-card" data-exercise-card="${i}">
                <img src="images/${ex.image}" alt="${ex.title}">
                <h4>${i + 1}. ${ex.title}</h4>
                <button data-exercise="${i}">Bajarish ✓</button>
              </article>`
              )
              .join("")}
          </div>
          <div class="feedback-box" id="exerciseFeedback">Barcha 5 ta mashqni bajaring.</div>`,
      },
      {
        title: "Amaliy ish",
        image: "paper-craft.webp",
        advice: "Amaliy ishda tozalik va xavfsizlikka rioya qiling.",
        content: `
          <h3>🌿 Tabiiy materiallarni tayyorlaymiz</h3>
          <p>O‘qituvchingiz bilan tabiiy materiallarni kuzating va ularni tayyorlash tartibi bilan tanishing.</p>
          <div class="practical-steps">
            <div class="practical-step"><span>1</span><p><b>Yig‘ish.</b> Barglar, shoxchalar va urug‘larni tanlang.</p></div>
            <div class="practical-step"><span>2</span><p><b>Ajratish.</b> Materiallarni turi va holatiga qarab ajrating.</p></div>
            <div class="practical-step"><span>3</span><p><b>Tozalash.</b> Materiallardagi chang va kirlarni ehtiyotkorlik bilan tozalang.</p></div>
            <div class="practical-step"><span>4</span><p><b>Quritish.</b> Materiallarni quritishga qo‘ying.</p></div>
            <div class="practical-step"><span>5</span><p><b>Saqlash.</b> Qurigan materiallarni tartibli joyda saqlang.</p></div>
          </div>
          <div class="homework-box">⚠️ O‘tkir ish qurollaridan faqat o‘qituvchi nazoratida foydalaning.</div>`,
      },
      {
        title: "Mustahkamlovchi o‘yin",
        image: "technology-tools-game.webp",
        advice: "Barabanni aylantiring, savolni o‘qing va javobni tanlang.",
        type: "drum",
        content: `
          <div class="drum-game">
            <span class="eyebrow">🎡 SIRLI BARABAN</span>
            <h3>Bilimingizni sinab ko‘ring!</h3>
            <p>Barabanni aylantiring. U sizga tasodifiy savol tanlaydi.</p>
            <div class="drum-wheel-wrap">
              <span class="drum-pointer">▼</span>
              <div class="drum-wheel" id="drumWheel">
                <div class="drum-center">❓</div>
              </div>
            </div>
            <button class="spin-btn" id="spinDrum">🎯 Barabanni aylantirish</button>
            <div class="quiz-score">⭐ To‘plangan ball: <span id="drumScore">0</span></div>
            <div id="drumQuestionArea"></div>
          </div>`,
      },
      {
        title: "Yakun va rag‘bat",
        image: "reward.webp",
        advice: "Har bir yangi bilim — katta yutuq!",
        content: `
          <div class="final-card">
            <div class="trophy">🏆</div>
            <h3>Barakalla, yosh ijodkor!</h3>
            <p>Bugun siz texnologiya darslarida ishlatiladigan ish qurollari, xavfsizlik qoidalari va tabiiy materiallar bilan tanishdingiz.</p>
            <h3 id="finalScore">0 ball</h3>
            <p>🏡 <b>Uyga vazifa:</b> darsda tanishgan ish qurollarining nomlarini takrorlang. Tabiiy materiallardan namunalar toping.</p>
            <div class="homework-box">Har bir ijodkorning muvaffaqiyati bilim, diqqat va mehnatdan boshlanadi!</div>
          </div>`,
      },
    ],
  };

  function updateSubjectSelection() {
    document.querySelectorAll(".subject-choice").forEach((button) => {
      const selected = button.dataset.subject === subject;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function openSelectedSubject(){
    if(!subject)return;
    if(grade!==1||subject!=="texnologiya"){const n=subject==="tarbiya"?"Tarbiya":"Texnologiya";alert(n+" · "+grade+"-sinf uchun dars mazmuni hali tayyor emas. Hozir faqat 1-sinf Texnologiya darsi mavjud.");return}
    activeMapCourse=courseMap[subject];renderQuarterHub();$("catalogScreen").classList.add("hidden");$("quarterMapScreen").classList.add("hidden");$("learningScreen").classList.add("hidden");$("quarterScreen").classList.remove("hidden");window.scrollTo(0,0)
  }
  function renderQuarterHub() {
    const course = activeMapCourse;
    $("adventureTitle").textContent = course.name + " olami xaritasi";
    $("adventureSubtitle").textContent = course.grade + "-sinf · Xarita hududini tanlang";

    const hotspots = course.quarters.map((quarter) => {
      const count = course.lessons.filter((lesson) => lesson.quarterId === quarter.id).length +
        (course.name === "Texnologiya" ? [...new Set(lesson2Pages().map(lessonOf))].filter((L) => (quarter.number === 1 ? L < 100 && L > 1 : Math.floor(L / 100) === quarter.number)).length : 0);
      const countLabel = count
        ? '<span class="map-hotspot-count">' + count + ' ta dars</span>'
        : "";
      return '<button class="map-hotspot hotspot-' + quarter.number + '" data-quarter-id="' + quarter.id +
        '" aria-label="' + quarter.number + '-chorak: ' + quarter.name + '">' +
        '<span class="sr-only">' + quarter.number + '-chorak — ' + quarter.name + '</span>' +
        countLabel + '</button>';
    }).join("");

    $("quarterGrid").innerHTML =
      '<div class="map-artwork">' +
      '<img src="images/adventure-map-main.webp" alt="TAMADDUN ta’lim sarguzashti xaritasi: to‘rt chorak hududi">' +
      hotspots + '</div>';

    document.querySelectorAll("[data-quarter-id]").forEach((button) => {
      button.addEventListener("click", () => openQuarter(button.dataset.quarterId));
    });
  }

  function openQuarter(id){activeQuarter=activeMapCourse.quarters.findIndex(q=>q.id===id);if(activeQuarter<0)return;renderQuarterMap();$("quarterScreen").classList.add("hidden");$("learningScreen").classList.add("hidden");$("quarterMapScreen").classList.remove("hidden");window.scrollTo(0,0)}
  function renderQuarterMap() {
    const quarter = activeMapCourse.quarters[activeQuarter];
    const lessons = activeMapCourse.lessons.filter((lesson) => lesson.quarterId === quarter.id);
    const isFirstTechnologyQuarter = activeMapCourse.name === "Texnologiya" && quarter.number === 1;
    // 2–4-chorak darslari sahifalari data-lesson="201", "202"… (chorak*100 + dars raqami) bilan belgilanadi
    const pageLessons = activeMapCourse.name === "Texnologiya" && quarter.number > 1
      ? [...new Set(lesson2Pages().map(lessonOf))].filter((L) => Math.floor(L / 100) === quarter.number).sort((a, b) => a - b)
      : [];
    $("quarterMapHeading").className = "adventure-heading map-heading " + quarter.palette;
    $("quarterMapTitle").textContent = quarter.number + "-chorak — " + quarter.name;
    $("quarterMapDescription").textContent = isFirstTechnologyQuarter || (activeMapCourse.name === "Texnologiya" && quarter.number === 2)
      ? "Xaritadagi manzilni tanlang. Mavjud dars ochiladi, qolganlari tayyorlanmoqda."
      : quarter.description;

    if (isFirstTechnologyQuarter) {
      const firstLesson = lessons.find((lesson) => lesson.openable);
      const stations = Array.from({ length: 11 }, (_, index) => {
        const number = index + 1;
        const isLesson2 = number >= 2 && lessonPages(number).length > 0;
        const isAvailable = (number === 1 && firstLesson) || isLesson2;
        const isDone = Boolean(number === 1 && firstLesson && finishedLessons.has(firstLesson.id));
        const state = isAvailable ? (isDone ? " Bajarilgan" : " Mavjud dars") : " Kontent tayyorlanmoqda";
        const label = number === 11 ? "11-manzil" : number + "-dars";
        return '<button type="button" class="q1-map-station station-' + number +
          (isDone ? ' is-done' : '') + '" data-station-id="texnologiya-1-q1-station-' + number + '"' +
          (isLesson2 ? ' data-lesson2="' + number + '"' : (isAvailable ? ' data-lesson-id="' + firstLesson.id + '"' : '')) +
          ' aria-label="' + label + '.' + state + '"><span class="sr-only">' + label +
          (isLesson2 ? ' — ' + (LESSON_TITLES[number] || "dars") + ', darsni ochish' : (isAvailable ? ' — ' + firstLesson.title + ', darsni ochish' : ' — kontent tayyorlanmoqda')) +
          '</span></button>';
      }).join("");

      $("adventureMap").innerHTML =
        '<div class="quarter-adventure-map" aria-label="1-chorak interaktiv dars xaritasi">' +
          '<div class="q1-map-canvas">' +
            '<img src="images/TAMADDUN_1-chorak_Kuz_sarguzashti_xarita.webp" ' +
              'alt="1-chorak: Kuz sarguzashti xaritasi. 1 dan 11 gacha dars manzillari">' +
            stations +
          '</div>' +
        '</div>' +
        '<p class="q1-map-hint" id="q1MapStatus" aria-live="polite">Darsni boshlash uchun xaritadagi manzilni bosing.</p>';

      document.querySelectorAll("[data-station-id]").forEach((button) => {
        button.addEventListener("click", () => {
          if (button.dataset.lesson2) {
            openLessonPage(Number(button.dataset.lesson2), 0);
            return;
          }
          if (button.dataset.lessonId) {
            startLesson(button.dataset.lessonId);
            return;
          }
          const status = $("q1MapStatus");
          status.textContent = "Bu manzil darsi kontent kiritilgach ochiladi.";
          document.querySelectorAll("[data-station-id]").forEach((station) => station.classList.remove("is-selected"));
          button.classList.add("is-selected");
        });
      });
    } else if (activeMapCourse.name === "Texnologiya" && quarter.number === 2) {
      // 2-chorak: «Qish sarguzashtlari — Sehrli tog'lar» xaritasi, 10 ta manzil (dars raqami 201…210)
      const W = 1670, H = 941;
      const box = (b) => "left:" + (b[0] / W * 100).toFixed(2) + "%;top:" + (b[1] / H * 100).toFixed(2) + "%;width:" + ((b[2] - b[0]) / W * 100).toFixed(2) + "%;height:" + ((b[3] - b[1]) / H * 100).toFixed(2) + "%";
      const Q2_SPOTS = [[598, 640, 838, 822], [903, 640, 1147, 818], [1222, 622, 1502, 802], [1252, 422, 1512, 592], [917, 422, 1167, 592],
        [592, 428, 838, 597], [497, 243, 747, 417], [837, 222, 1092, 402], [1147, 222, 1367, 407], [1362, 147, 1537, 287]];
      // 2-chorak darslari raqami 11–20 (ichki raqami 201–210)
      const stations = Q2_SPOTS.map((b, index) => {
        const number = 11 + index, L = 201 + index;
        const has = lessonPages(L).length > 0;
        return '<button type="button" class="q1-map-station q2-map-station' + (has ? " is-open" : "") + '" data-q2-lesson="' + L + '" style="' + box(b) + '"' +
          ' aria-label="' + number + '-dars.' + (has ? " Mavjud dars" : " Kontent tayyorlanmoqda") + '"><span class="sr-only">' + number + '-dars' +
          (has ? " — " + (LESSON_TITLES[L] || "dars") + ", darsni ochish" : " — kontent tayyorlanmoqda") + '</span></button>';
      }).join("");
      const talk = [["Robotcha", "🤖 Salom, do‘stlar! Sizlarni 2-chorakning qiziqarli sarguzashtiga taklif etamiz!", [0, 340, 510, 930]],
        ["Tulkivoy", "🦊 Biz bilan birgalikda 10 ta darsdan iborat qishki sarguzashtlarni bosib o‘tamiz! Tayyormisiz?", [180, 555, 612, 930]],
        ["2-chorak xaritasi", "🗺 2-chorak xaritasi: 11-darsdan boshlab, tog‘ cho‘qqisidagi 20-manzilgacha sayohat qilamiz!", [20, 140, 330, 335]]];
      $("adventureMap").innerHTML =
        '<div class="quarter-adventure-map" aria-label="2-chorak interaktiv dars xaritasi">' +
          '<div class="q1-map-canvas">' +
            '<img src="images/TAMADDUN_2-chorak_Qish_sarguzashti_xarita.webp?v=2" alt="2-chorak: Qish sarguzashtlari — Sehrli tog‘lar xaritasi. 11 dan 20 gacha dars manzillari">' +
            talk.map((t) => '<button type="button" class="q1-map-station q2-map-talk" data-say="' + t[1] + '" style="' + box(t[2]) + '" aria-label="' + t[0] + '"></button>').join("") +
            stations +
          '</div>' +
        '</div>' +
        '<p class="q1-map-hint" id="q1MapStatus" aria-live="polite">Darsni boshlash uchun xaritadagi manzilni bosing.</p>';
      document.querySelectorAll(".q2-map-talk").forEach((b) => b.addEventListener("click", () => { $("q1MapStatus").textContent = b.dataset.say; }));
      document.querySelectorAll("[data-q2-lesson]").forEach((button) => {
        button.addEventListener("click", () => {
          const L = Number(button.dataset.q2Lesson);
          if (lessonPages(L).length) { openLessonPage(L, 0); return; }
          $("q1MapStatus").textContent = "❄️ " + (L - 190) + "-dars manzili kontent kiritilgach ochiladi.";
          document.querySelectorAll("[data-q2-lesson]").forEach((st) => st.classList.remove("is-selected"));
          button.classList.add("is-selected");
        });
      });
    } else {
      $("adventureMap").innerHTML =
        '<div class="quarter-content ' + quarter.palette + '">' +
          '<div class="quarter-content-heading"><span>' + quarter.icon + '</span><div><b>' +
            quarter.number + '-CHORAK</b><h2>' + quarter.name + '</h2></div></div>' +
          '<div class="quarter-destinations"><h3>Dars manzillari</h3>' +
            (pageLessons.length
              ? pageLessons.map((L) => '<button class="map-station is-open" data-lesson2="' + L + '"><span class="station-icon">📍</span>' +
                  '<span class="station-copy"><strong>' + (L % 100 + (L > 200 && L < 300 ? 10 : 0)) + '-dars' + (LESSON_TITLES[L] ? ': ' + LESSON_TITLES[L] : '') + '</strong>' +
                  '<small>Mavjud · ' + lessonPages(L).length + ' ta sahifa · ochish mumkin</small></span><span class="station-arrow">→</span></button>').join("")
              : "") +
            (lessons.length
              ? lessons.map((lesson) => {
                  const done = finishedLessons.has(lesson.id);
                  return '<button class="map-station ' + (done ? "is-done" : "is-open") +
                    '" data-lesson-id="' + lesson.id + '"><span class="station-icon">' +
                    (done ? "🏆" : "📍") + '</span><span class="station-copy"><strong>' +
                    lesson.title + '</strong><small>' +
                    (done ? "Bajarilgan" : "Mavjud · ochish mumkin") +
                    '</small></span><span class="station-arrow">→</span></button>';
                }).join("")
              : (pageLessons.length ? "" : '<p class="quarter-empty">Bu hudud uchun dars kontenti hali mavjud emas.</p>')) +
            '<div class="map-station is-pending"><span class="station-icon">✨</span>' +
              '<span class="station-copy"><strong>Yangi manzil</strong>' +
              '<small>Kontent tayyorlanmoqda</small></span></div>' +
          '</div>' +
        '</div>';
      document.querySelectorAll("[data-lesson-id]").forEach((button) => {
        button.addEventListener("click", () => startLesson(button.dataset.lessonId));
      });
      document.querySelectorAll(".quarter-destinations [data-lesson2]").forEach((button) => {
        button.addEventListener("click", () => openLessonPage(Number(button.dataset.lesson2), 0));
      });
    }

    $("previousQuarter").disabled = activeQuarter === 0;
    $("nextQuarter").disabled = activeQuarter === activeMapCourse.quarters.length - 1;
  }

  function startLesson(id) {
    if (!activeMapCourse.lessons.some((lesson) => lesson.id === id && lesson.openable)) return;
    document.body.classList.remove("lesson-problem-active");
    $("problemSituationScreen").classList.add("hidden");hideKnowledgeScreen();hideSafetyScreen();hideExerciseScreen();
    lessonIndex = 0;
    resetLesson();
    $("quarterScreen").classList.add("hidden");
    $("quarterMapScreen").classList.add("hidden");
    $("learningScreen").classList.add("hidden");
    document.body.classList.add("lesson-intro-active");
    $("lessonIntroScreen").classList.remove("hidden");
    window.scrollTo(0, 0);
  }

  function openProblemSituation() {
    if (!completed.has(0)) completeStage(0);
    stageIndex = 1;
    document.body.classList.remove("lesson-intro-active");
    document.body.classList.add("lesson-problem-active");
    $("lessonIntroScreen").classList.add("hidden");
    $("learningScreen").classList.add("hidden");
    hideKnowledgeScreen();hideSafetyScreen();hideExerciseScreen();
    $("problemSituationScreen").classList.remove("hidden");
    document.querySelectorAll("[data-problem-choice]").forEach((button) => {
      const selected = button.dataset.problemChoice === situationChoice;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    $("problemContinue").disabled = false;
    $("problemFeedback").textContent = situationChoice === "safe"
      ? "To‘g‘ri! Qaychini ehtiyotkor ishlatamiz va ish joyini tartibli saqlaymiz."
      : "Ikki holatni solishtiring. Qaysi biri xavfsiz?";
    window.scrollTo(0, 0);
  }

  function openLessonContent() {
    document.body.classList.remove("lesson-intro-active", "lesson-problem-active");
    $("lessonIntroScreen").classList.add("hidden");
    $("problemSituationScreen").classList.add("hidden");hideKnowledgeScreen();hideSafetyScreen();hideExerciseScreen();
    $("quarterScreen").classList.add("hidden");
    $("quarterMapScreen").classList.add("hidden");
    $("learningScreen").classList.remove("hidden");
    $("sidebarSubject").textContent = activeMapCourse.name;
    $("sidebarIcon").textContent = "✂️";
    $("sidebarGrade").textContent = grade + "-sinf";
    drawLessonMenu();
    renderStage();
    window.scrollTo(0, 0);
  }

  $("introBackToMap").addEventListener("click", () => {
    document.body.classList.remove("lesson-intro-active", "lesson-problem-active");
    $("problemSituationScreen").classList.add("hidden");hideKnowledgeScreen();hideSafetyScreen();hideExerciseScreen();
    $("lessonIntroScreen").classList.add("hidden");
    $("quarterMapScreen").classList.remove("hidden");
    renderQuarterMap();
    window.scrollTo(0, 0);
  });
  $("introContinue").addEventListener("click", openProblemSituation);
  $("problemBackToIntro").addEventListener("click", () => {
    document.body.classList.remove("lesson-problem-active");
    document.body.classList.add("lesson-intro-active");
    $("problemSituationScreen").classList.add("hidden");hideKnowledgeScreen();hideSafetyScreen();hideExerciseScreen();
    $("lessonIntroScreen").classList.remove("hidden");
    window.scrollTo(0, 0);
  });
  document.querySelectorAll("[data-problem-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      situationChoice = button.dataset.problemChoice;
      document.querySelectorAll("[data-problem-choice]").forEach((choice) => {
        const selected = choice === button;
        choice.classList.toggle("is-selected", selected);
        choice.setAttribute("aria-pressed", String(selected));
      });
      const isSafe = situationChoice === "safe";
      $("problemFeedback").textContent = isSafe
        ? "To‘g‘ri! Qaychini ehtiyotkor ishlatamiz va ish joyini tartibli saqlaymiz."
        : "Ehtiyotsiz qaychi jarohat yetkazishi mumkin. Xavfsiz holatni tanlang.";
    });
  });
  document.querySelectorAll(".problem-mascot-hotspot").forEach((button) => {
    button.addEventListener("click", () => {
      const selected = !button.classList.contains("is-selected");
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  });
  $("problemContinue").addEventListener("click", () => {
    if (!completed.has(1)) completeStage(1);
    if (!hasKnowledgeScreen()) { stageIndex = 2; openLessonContent(); return; }
    openKnowledgeCheck();
  });

  // Kundalik bilimlarni aniqlash sahifasi (muammoli vaziyatdan keyin)
  function updateKnowledgeState(message) {
    document.querySelectorAll("[data-check]").forEach((button) => {
      const checked = knownTools.has(Number(button.dataset.check));
      button.classList.toggle("is-checked", checked);
      button.setAttribute("aria-pressed", String(checked));
    });
    document.querySelectorAll("[data-dot]").forEach((dot) => {
      const i = Number(dot.dataset.dot);
      dot.classList.toggle("is-done", i < 2);
      dot.classList.toggle("is-current", i === 2);
      dot.disabled = !(i <= 3 || completed.has(i - 2));
      if (i === 2) dot.setAttribute("aria-current", "step"); else dot.removeAttribute("aria-current");
    });
    $("knowledgeFeedback").textContent = message || (knownTools.size === 0
      ? "Buyum kartochkasini bosing yoki pastda o‘zingiz tanigan buyumlarni belgilang."
      : knownTools.size === knowledgeTools.length
        ? "Barakalla! Siz barcha 8 ta buyumni taniysiz. Davom etish tugmasini bosing."
        : "Belgilandi: " + knownTools.size + " / " + knowledgeTools.length + ". Davom etish uchun o‘ngdagi tugmani bosing.");
  }

  function openKnowledgeCheck() {
    stageIndex = 2;
    document.body.classList.remove("lesson-intro-active");
    document.body.classList.add("lesson-problem-active");
    ["lessonIntroScreen", "problemSituationScreen", "learningScreen", "quarterScreen", "quarterMapScreen"].forEach((id) => $(id).classList.add("hidden"));
    hideSafetyScreen();
    hideExerciseScreen();
    $("knowledgeScreen").classList.remove("hidden");
    document.querySelectorAll(".knowledge-card").forEach((card) => card.classList.remove("is-active"));
    document.querySelectorAll(".knowledge-hero").forEach((hero) => { hero.classList.remove("is-selected"); hero.setAttribute("aria-pressed", "false"); });
    updateKnowledgeState();
    window.scrollTo(0, 0);
  }

  function leaveKnowledgeCheck(toStage) {
    if (!completed.has(2)) completeStage(2);
    stageIndex = toStage;
    openLessonContent();
  }

  document.querySelectorAll(".knowledge-card").forEach((card) => {
    card.addEventListener("click", () => {
      const i = Number(card.dataset.tool);
      document.querySelectorAll(".knowledge-card").forEach((other) => other.classList.toggle("is-active", other === card));
      const cell = document.querySelector('[data-check="' + i + '"]');
      cell.classList.remove("is-flash");
      void cell.offsetWidth;
      cell.classList.add("is-flash");
      updateKnowledgeState(knowledgeTools[i][1] + " Agar uni taniysiz, pastda belgilang.");
    });
  });
  document.querySelectorAll("[data-check]").forEach((button) => {
    button.addEventListener("click", () => {
      const i = Number(button.dataset.check);
      if (knownTools.has(i)) knownTools.delete(i); else knownTools.add(i);
      updateKnowledgeState();
    });
    button.addEventListener("animationend", () => button.classList.remove("is-flash"));
  });
  document.querySelectorAll(".knowledge-hero").forEach((hero) => {
    hero.addEventListener("click", () => {
      const selected = !hero.classList.contains("is-selected");
      hero.classList.toggle("is-selected", selected);
      hero.setAttribute("aria-pressed", String(selected));
    });
  });
  document.querySelectorAll("[data-dot]").forEach((dot) => {
    dot.addEventListener("click", () => {
      const i = Number(dot.dataset.dot);
      if (i === 0) $("problemBackToIntro").click();
      else if (i === 1) openProblemSituation();
      else if (i === 3 && hasSafetyScreen()) openSafetyPage(0);
      else if (i >= 3) leaveKnowledgeCheck(i - 1);
    });
  });
  if (hasKnowledgeScreen()) {
    $("knowledgeBack").addEventListener("click", openProblemSituation);
    $("knowledgeContinue").addEventListener("click", () => {
      if (!completed.has(2)) completeStage(2);
      if (hasSafetyScreen()) openSafetyPage(0);
      else leaveKnowledgeCheck(2);
    });
  }

  // 4-bosqich: yangi bilimlar sahifalari (1/7, 2/7, ...) — har biri alohida rasmli sahifa
  function updateSafetyState(k, message) {
    const screen = safetyScreens()[k];
    const done = safetyDone[k];
    const rules = screen.querySelectorAll("[data-rule]");
    rules.forEach((rule) => {
      const checked = done.has(Number(rule.dataset.rule));
      rule.classList.toggle("is-checked", checked);
      rule.setAttribute("aria-pressed", String(checked));
    });
    screen.querySelectorAll("[data-safety-dot]").forEach((dot) => {
      const i = Number(dot.dataset.safetyDot);
      dot.classList.toggle("is-done", i < 3);
      dot.classList.toggle("is-current", i === 3);
      dot.disabled = i > 7 || !(i <= 4 || completed.has(i - 1));
      if (i === 3) dot.setAttribute("aria-current", "step"); else dot.removeAttribute("aria-current");
    });
    const feedback = screen.querySelector(".safety-feedback");
    feedback.textContent = message || (done.size === 0
      ? feedback.dataset.hint
      : done.size === rules.length
        ? "Barakalla! Hamma qoidalar belgilandi. Davom etish tugmasini bosing."
        : "Bajarildi: " + done.size + " / " + rules.length + ". Qolgan qoidalarni ham belgilang.");
  }
  function openSafetyPage(k = 0) {
    const screens = safetyScreens();
    k = Math.max(0, Math.min(k, screens.length - 1));
    stageIndex = 3;
    safetyResume = k;
    document.body.classList.remove("lesson-intro-active");
    document.body.classList.add("lesson-problem-active");
    ["lessonIntroScreen", "problemSituationScreen", "learningScreen", "quarterScreen", "quarterMapScreen"].forEach((id) => $(id).classList.add("hidden"));
    hideKnowledgeScreen();
    hideExerciseScreen();
    screens.forEach((screen, i) => screen.classList.toggle("hidden", i !== k));
    screens[k].querySelectorAll(".knowledge-hero").forEach((hero) => { hero.classList.remove("is-selected"); hero.setAttribute("aria-pressed", "false"); });
    updateSafetyState(k);
    window.scrollTo(0, 0);
  }
  function leaveSafetyPage(toStage) {
    if (!completed.has(2)) completeStage(2);
    if (!completed.has(3)) completeStage(3);
    stageIndex = toStage;
    openLessonContent();
  }
  safetyScreens().forEach((screen, k) => {
    safetyDone[k] = new Set();
    screen.querySelectorAll("[data-rule]").forEach((rule) => {
      rule.addEventListener("click", () => {
        const i = Number(rule.dataset.rule);
        const done = safetyDone[k];
        const total = screen.querySelectorAll("[data-rule]").length;
        if (done.has(i)) { done.delete(i); updateSafetyState(k); }
        else { done.add(i); updateSafetyState(k, done.size === total ? null : rule.dataset.say); }
      });
      rule.addEventListener("animationend", () => rule.classList.remove("is-flash"));
    });
    screen.querySelectorAll("[data-mood]").forEach((face) => {
      face.addEventListener("click", () => {
        screen.querySelectorAll("[data-mood]").forEach((other) => {
          const selected = other === face;
          other.classList.toggle("is-selected", selected);
          other.setAttribute("aria-pressed", String(selected));
        });
        updateSafetyState(k, face.dataset.say);
      });
    });
    screen.querySelectorAll("[data-object-rule]").forEach((object) => {
      object.addEventListener("click", () => {
        const rule = screen.querySelector('[data-rule="' + object.dataset.objectRule + '"]');
        rule.classList.remove("is-flash");
        void rule.offsetWidth;
        rule.classList.add("is-flash");
        updateSafetyState(k, "Bu buyum shu qoidaga tegishli: " + rule.getAttribute("aria-label") + ". Qoidani bosib belgilang.");
      });
    });
    screen.querySelectorAll("[data-safety-dot]").forEach((dot) => {
      dot.addEventListener("click", () => {
        const i = Number(dot.dataset.safetyDot);
        if (i === 0) $("problemBackToIntro").click();
        else if (i === 1) openProblemSituation();
        else if (i === 2) openKnowledgeCheck();
        else if (i >= 4) leaveSafetyPage(i);
      });
    });
    screen.querySelector(".safety-back").addEventListener("click", () => {
      if (k > 0) openSafetyPage(k - 1);
      else if (hasKnowledgeScreen()) openKnowledgeCheck();
      else openProblemSituation();
    });
    screen.querySelector(".safety-next").addEventListener("click", () => {
      if (k < safetyScreens().length - 1) openSafetyPage(k + 1);
      else leaveSafetyPage(4);
    });
  });
  // 7/7 Sinov o'yini: ish qurolini mos vazifaga surib ulash (sichqoncha yoki barmoq)
  (function setupMatchGame() {
    const game = document.getElementById("matchGame");
    if (!game) return;
    const screen = game.closest("[data-safety-page]");
    const feedback = screen.querySelector(".safety-feedback");
    const svg = game.querySelector(".match-lines");
    const tasks = game.dataset.tasks.split("|");
    const W = 1672, H = 941, TILE_X = 886, TILE_W = 418, TILE_H = 102;
    const tileTops = [285, 389, 492, 595, 699];
    const rowY = [335, 438, 542, 646, 750];
    const LEFT_X = 735, RIGHT_X = 868;
    const NS = "http://www.w3.org/2000/svg";
    let order = [0, 1, 2, 3, 4]; // order[slot] = qaysi vazifa shu qatorda turibdi
    let matched = new Map(); // tool -> slot
    let tries = 0;
    let drag = null;

    const leftItems = Array.from(game.querySelectorAll(".match-left"));
    const rightItems = Array.from(game.querySelectorAll(".match-right"));

    function shuffle() {
      do {
        for (let i = order.length - 1; i > 0; i--) {
          const r = Math.floor(Math.random() * (i + 1));
          [order[i], order[r]] = [order[r], order[i]];
        }
      } while (order.some((task, slot) => task === slot));
    }
    function drawTiles() {
      game.querySelectorAll(".match-tile").forEach((tile) => {
        const task = order[Number(tile.dataset.slot)];
        tile.style.backgroundPosition = (TILE_X / (W - TILE_W) * 100) + "% " + (tileTops[task] / (H - TILE_H) * 100) + "%";
      });
      rightItems.forEach((item) => item.setAttribute("aria-label", tasks[order[Number(item.dataset.slot)]]));
    }
    function line(x1, y1, x2, y2, cls) {
      const l = document.createElementNS(NS, "line");
      l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", x2); l.setAttribute("y2", y2);
      l.setAttribute("class", cls);
      svg.appendChild(l);
      return l;
    }
    function toSvg(event) {
      const r = game.getBoundingClientRect();
      return { x: (event.clientX - r.left) / r.width * W, y: (event.clientY - r.top) / r.height * H };
    }
    function say(text) { feedback.textContent = text; }
    function render() {
      svg.innerHTML = "";
      matched.forEach((slot, tool) => line(LEFT_X, rowY[tool], RIGHT_X, rowY[slot], "is-ok"));
      leftItems.forEach((item) => item.classList.toggle("is-matched", matched.has(Number(item.dataset.index))));
      const usedSlots = new Set(matched.values());
      rightItems.forEach((item) => item.classList.toggle("is-matched", usedSlots.has(Number(item.dataset.slot))));
      game.classList.toggle("is-won", matched.size === 5);
    }
    function reset() {
      matched = new Map();
      tries = 0;
      shuffle();
      drawTiles();
      render();
      say(feedback.dataset.hint);
    }
    function itemAt(x, y, side) {
      const el = document.elementsFromPoint(x, y).find((node) => node.classList && node.classList.contains("match-item"));
      return el && el.dataset.side === side ? el : null;
    }
    function tryMatch(tool, slot) {
      const toolItem = leftItems[tool];
      const slotItem = rightItems[slot];
      tries++;
      if (order[slot] === tool) {
        matched.set(tool, slot);
        render();
        if (matched.size === 5) {
          const mistakes = tries - 5;
          say("🎉 Barakalla! Hammasini to‘g‘ri topdingiz: 5 / 5" + (mistakes === 0 ? ", birorta ham xatosiz!" : ". Xatolar soni: " + mistakes + "."));
        } else {
          say("✅ To‘g‘ri! " + toolItem.getAttribute("aria-label") + " — " + tasks[tool].toLowerCase() + ". To‘g‘ri: " + matched.size + " / 5");
        }
      } else {
        [toolItem, slotItem].forEach((el) => {
          el.classList.remove("is-wrong");
          void el.offsetWidth;
          el.classList.add("is-wrong");
        });
        const bad = line(LEFT_X, rowY[tool], RIGHT_X, rowY[slot], "is-bad");
        setTimeout(() => bad.remove(), 600);
        say("🤔 Yo‘q, " + toolItem.getAttribute("aria-label") + " bu ish uchun emas. Yana urinib ko‘ring! To‘g‘ri: " + matched.size + " / 5");
      }
    }
    function isDone(item) {
      return item.dataset.side === "left" ? matched.has(Number(item.dataset.index)) : new Set(matched.values()).has(Number(item.dataset.slot));
    }
    function anchor(item) {
      return item.dataset.side === "left"
        ? { x: LEFT_X, y: rowY[Number(item.dataset.index)] }
        : { x: RIGHT_X, y: rowY[Number(item.dataset.slot)] };
    }
    function clearTargets() { game.querySelectorAll(".is-target, .is-picked").forEach((el) => el.classList.remove("is-target", "is-picked")); }

    [...leftItems, ...rightItems].forEach((item) => {
      item.addEventListener("animationend", () => item.classList.remove("is-wrong"));
      item.addEventListener("pointerdown", (event) => {
        if (isDone(item) || (event.button !== undefined && event.button > 0)) return;
        event.preventDefault();
        const a = anchor(item);
        const p = toSvg(event);
        drag = { item, id: event.pointerId, line: line(a.x, a.y, p.x, p.y, "is-drag"), moved: false };
        item.classList.add("is-picked");
        try { item.setPointerCapture(event.pointerId); } catch (e) {}
      });
      item.addEventListener("pointermove", (event) => {
        if (!drag || drag.id !== event.pointerId) return;
        const p = toSvg(event);
        drag.line.setAttribute("x2", p.x);
        drag.line.setAttribute("y2", p.y);
        drag.moved = true;
        game.querySelectorAll(".is-target").forEach((el) => el.classList.remove("is-target"));
        const other = itemAt(event.clientX, event.clientY, item.dataset.side === "left" ? "right" : "left");
        if (other && !isDone(other)) other.classList.add("is-target");
      });
      const finish = (event) => {
        if (!drag || drag.id !== event.pointerId) return;
        const from = drag.item;
        drag.line.remove();
        const wasMoved = drag.moved;
        drag = null;
        clearTargets();
        const other = itemAt(event.clientX, event.clientY, from.dataset.side === "left" ? "right" : "left");
        if (other && !isDone(other)) {
          const tool = Number((from.dataset.side === "left" ? from : other).dataset.index);
          const slot = Number((from.dataset.side === "left" ? other : from).dataset.slot);
          tryMatch(tool, slot);
          picked = null;
        } else if (!wasMoved) {
          // bosib tanlash usuli: avval bir tomondan, keyin ikkinchi tomondan bosing
          if (picked && picked.dataset.side !== from.dataset.side) {
            const tool = Number((from.dataset.side === "left" ? from : picked).dataset.index);
            const slot = Number((from.dataset.side === "left" ? picked : from).dataset.slot);
            picked = null;
            tryMatch(tool, slot);
          } else {
            picked = from;
            from.classList.add("is-picked");
            say("Endi " + (from.dataset.side === "left" ? "mos vazifani" : "mos ish qurolini") + " bosing yoki chiziqni surib olib boring.");
          }
        } else {
          picked = null;
          say("Chiziqni boshqa tomondagi qatorga olib borib qo‘ying. To‘g‘ri: " + matched.size + " / 5");
        }
      };
      item.addEventListener("pointerup", finish);
      item.addEventListener("pointercancel", (event) => {
        if (!drag || drag.id !== event.pointerId) return;
        drag.line.remove();
        drag = null;
        clearTargets();
      });
    });
    let picked = null;
    game.querySelector(".match-reset").addEventListener("click", () => { picked = null; reset(); });
    reset();
  })();
  // 5-bosqich: Quvnoq jismoniy mashqlar (rasmli sahifa)
  const exerciseDoneSet = new Set();
  let exerciseTimer = null;
  function stopExercise() {
    if (exerciseTimer) clearInterval(exerciseTimer);
    exerciseTimer = null;
    document.querySelectorAll(".exercise-card.is-running").forEach((card) => card.classList.remove("is-running"));
  }
  function updateExerciseState() {
    document.querySelectorAll("[data-exercise]").forEach((card) => {
      const done = exerciseDoneSet.has(Number(card.dataset.exercise));
      card.classList.toggle("is-done", done);
      card.setAttribute("aria-pressed", String(done));
    });
    document.querySelectorAll("[data-ex-dot]").forEach((dot) => {
      const i = Number(dot.dataset.exDot);
      dot.classList.toggle("is-done", i < 4);
      dot.classList.toggle("is-current", i === 4);
      dot.disabled = !(i <= 5 || completed.has(i - 1));
      if (i === 4) dot.setAttribute("aria-current", "step"); else dot.removeAttribute("aria-current");
    });
  }
  function openExercisePage() {
    stageIndex = 4;
    document.body.classList.remove("lesson-intro-active");
    document.body.classList.add("lesson-problem-active");
    ["lessonIntroScreen", "problemSituationScreen", "learningScreen", "quarterScreen", "quarterMapScreen"].forEach((id) => $(id).classList.add("hidden"));
    hideKnowledgeScreen();
    hideSafetyScreen();
    ["buildScreen", "drumScreen", "finalScreen"].forEach((id) => { const el = document.getElementById(id); if (el) el.classList.add("hidden"); });
    $("exerciseScreen").classList.remove("hidden");
    $("exerciseScreen").querySelectorAll(".knowledge-hero").forEach((hero) => { hero.classList.remove("is-selected"); hero.setAttribute("aria-pressed", "false"); });
    updateExerciseState();
    $("exerciseFeedback").textContent = exerciseDoneSet.size === 5
      ? "Barakalla! Hamma mashqlarni bajardingiz. Davom etish tugmasini bosing."
      : $("exerciseFeedback").dataset.hint;
    window.scrollTo(0, 0);
  }
  function leaveExercisePage(toStage) {
    stopExercise();
    if (!completed.has(4)) completeStage(4);
    stageIndex = toStage;
    openLessonContent();
  }
  if (hasExerciseScreen()) {
    document.querySelectorAll("[data-exercise]").forEach((card) => {
      card.addEventListener("click", () => {
        const wasRunning = card.classList.contains("is-running");
        stopExercise();
        if (wasRunning) {
          $("exerciseFeedback").textContent = "Mashq to‘xtatildi. Qayta boshlash uchun kartochkani bosing.";
          return;
        }
        const i = Number(card.dataset.exercise);
        const total = Number(card.dataset.count);
        const isSeconds = card.dataset.mode === "sec";
        const counter = card.querySelector(".ex-counter");
        const name = card.getAttribute("aria-label").replace(" mashqini boshlash", "");
        let n = isSeconds ? total : 1;
        const show = () => {
          counter.textContent = n;
          counter.classList.remove("is-tick");
          void counter.offsetWidth;
          counter.classList.add("is-tick");
          $("exerciseFeedback").textContent = isSeconds
            ? "«" + name + "»: oyoq uchida turing… " + n + " soniya qoldi"
            : "«" + name + "»: " + n + " / " + total + " marta";
        };
        card.classList.add("is-running");
        show();
        exerciseTimer = setInterval(() => {
          const finished = isSeconds ? n <= 1 : n >= total;
          if (finished) {
            stopExercise();
            exerciseDoneSet.add(i);
            updateExerciseState();
            $("exerciseFeedback").textContent = exerciseDoneSet.size === 5
              ? "🎉 Barakalla! Hamma 5 ta mashqni bajardingiz. Tanamiz chiniqdi, endi davom etamiz!"
              : "✅ Zo‘r! «" + name + "» bajarildi. Bajarildi: " + exerciseDoneSet.size + " / 5";
            return;
          }
          n += isSeconds ? -1 : 1;
          show();
        }, isSeconds ? 1000 : 1300);
      });
    });
    document.querySelectorAll("[data-ex-dot]").forEach((dot) => {
      dot.addEventListener("click", () => {
        const i = Number(dot.dataset.exDot);
        stopExercise();
        if (i === 0) $("problemBackToIntro").click();
        else if (i === 1) openProblemSituation();
        else if (i === 2) openKnowledgeCheck();
        else if (i === 3) openSafetyPage(safetyScreens().length - 1);
        else if (i >= 5) leaveExercisePage(i);
      });
    });
    $("exerciseBack").addEventListener("click", () => {
      stopExercise();
      if (hasSafetyScreen()) openSafetyPage(safetyScreens().length - 1);
      else { stageIndex = 3; openLessonContent(); }
    });
    $("exerciseContinue").addEventListener("click", () => leaveExercisePage(5));
  }
  // 6-bosqich: Amaliy ish — "Kuzgi kirpicha"ni surib yasash (sichqoncha yoki barmoq)
  const buildApi = (function setupBuild() {
    const scene = document.getElementById("buildScene");
    if (!scene) return { reset() {} };
    const W = 1671, H = 941;
    const BOARD = { x1: 655, y1: 128, x2: 1150, y2: 500 };
    const SIZES = { gudda: [190, 145], plastilin: [120, 80], koz: [24, 24], burun: [28, 28], barg: [100, 65], meva: [78, 48] };
    const NAMES = { gudda: "G‘udda", plastilin: "Plastilin", koz: "Ko‘z", burun: "Burun", barg: "Barglar", meva: "Mevalar" };
    const board = scene.querySelector(".build-board");
    const feedback = document.getElementById("buildFeedback");
    const steps = Array.from(scene.querySelectorAll(".build-step"));
    let pieces = []; // {el, kind, x, y, flip}
    let drag = null;
    let lastDone = 0;

    const toImg = (event) => {
      const r = scene.getBoundingClientRect();
      return { x: (event.clientX - r.left) / r.width * W, y: (event.clientY - r.top) / r.height * H };
    };
    const inBoard = (p) => p.x > BOARD.x1 && p.x < BOARD.x2 && p.y > BOARD.y1 && p.y < BOARD.y2;
    const clampBoard = (p) => ({ x: Math.min(BOARD.x2 - 10, Math.max(BOARD.x1 + 10, p.x)), y: Math.min(BOARD.y2 - 10, Math.max(BOARD.y1 + 10, p.y)) });
    function place(piece) {
      const [w, h] = SIZES[piece.kind];
      piece.el.style.left = (piece.x / W * 100) + "%";
      piece.el.style.top = (piece.y / H * 100) + "%";
      piece.el.style.width = (w / W * 100) + "%";
      piece.el.style.height = (h / H * 100) + "%";
      piece.el.classList.toggle("is-flip", piece.flip);
    }
    function makePiece(kind, x, y) {
      const el = document.createElement("div");
      el.className = "build-piece";
      el.dataset.kind = kind;
      el.setAttribute("role", "img");
      el.setAttribute("aria-label", NAMES[kind]);
      el.innerHTML = '<img src="images/kirpi/' + kind + '.webp" alt="" draggable="false">';
      scene.appendChild(el);
      const piece = { el, kind, x, y, flip: kind === "plastilin" };
      pieces.push(piece);
      place(piece);
      bindPiece(piece);
      return piece;
    }
    function removePiece(piece) {
      piece.el.remove();
      pieces = pieces.filter((p) => p !== piece);
    }
    const near = (a, b, dist) => Math.hypot(a.x - b.x, a.y - b.y) < dist;
    function evaluate() {
      const of = (k) => pieces.filter((p) => p.kind === k);
      const guddas = of("gudda"), heads = of("plastilin");
      const s1 = guddas.length > 0;
      const s2 = s1 && heads.some((h) => guddas.some((g) => near(h, g, 175)));
      const onHead = (k) => of(k).some((p) => heads.some((h) => near(p, h, 85)));
      const s3 = s2 && onHead("koz") && onHead("burun");
      const s4 = s3 && [...of("barg"), ...of("meva")].some((p) => guddas.some((g) => near(p, g, 130)));
      return [s1, s2, s3, s4];
    }
    const STEP_HINTS = [
      "1-qadam: g‘uddani ish maydoniga olib boring.",
      "2-qadam: plastilindan boshni g‘uddaning yoniga qo‘yib, birlashtiring.",
      "3-qadam: ko‘z va burunni plastilin boshga joylashtiring.",
      "4-qadam: barg yoki mevalarni g‘udda ustiga qo‘yib bezating."
    ];
    const STEP_PRAISE = ["Zo‘r! G‘udda tayyor.", "Barakalla! Bosh g‘uddaga birlashdi.", "Ajoyib! Kirpichaning ko‘zi va burni bor.", "Voy, qanday chiroyli bezadingiz!"];
    function refresh(message) {
      const st = evaluate();
      const done = st.filter(Boolean).length;
      const next = st.indexOf(false);
      steps.forEach((step, i) => {
        step.classList.toggle("is-done", st[i]);
        step.classList.toggle("is-next", i === next);
      });
      if (done < 4) board.classList.remove("is-won");
      if (message) feedback.textContent = message;
      else if (done > lastDone) feedback.textContent = "✅ " + STEP_PRAISE[done - 1] + (next >= 0 ? " Endi " + STEP_HINTS[next].charAt(0).toLowerCase() + STEP_HINTS[next].slice(1) : " Endi «Tekshirish» tugmasini bosing!");
      lastDone = done;
    }
    function startDrag(piece, event, fromPalette) {
      event.preventDefault();
      drag = { piece, id: event.pointerId, moved: false, fromPalette, start: toImg(event) };
      piece.el.classList.add("is-dragging");
      try { (fromPalette ? event.currentTarget : piece.el).setPointerCapture(event.pointerId); } catch (e) {}
    }
    function moveDrag(event) {
      if (!drag || drag.id !== event.pointerId) return;
      const p = toImg(event);
      if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 6) drag.moved = true;
      drag.piece.x = p.x; drag.piece.y = p.y;
      place(drag.piece);
      const over = inBoard(p);
      board.classList.toggle("is-over", over);
      drag.piece.el.classList.toggle("is-outside", !over);
    }
    function endDrag(event) {
      if (!drag || drag.id !== event.pointerId) return;
      const { piece, moved, fromPalette } = drag;
      drag = null;
      board.classList.remove("is-over");
      piece.el.classList.remove("is-dragging", "is-outside");
      const p = toImg(event);
      if (fromPalette && !moved) {
        // bosib qo'yish: ish maydonining o'rtasiga qo'yamiz
        const spot = { x: 900 + (pieces.length % 4) * 22 - 33, y: 315 + (pieces.length % 3) * 18 - 18 };
        piece.x = spot.x; piece.y = spot.y; place(piece);
        refresh();
        return;
      }
      if (!fromPalette && !moved) {
        piece.flip = !piece.flip; place(piece);
        feedback.textContent = NAMES[piece.kind] + " aylantirildi. Uni surib joyiga qo‘ying.";
        return;
      }
      if (!inBoard(p)) {
        removePiece(piece);
        refresh(fromPalette ? "Materialni ish maydoni ichiga olib boring." : NAMES[piece.kind] + " ish maydonidan olib tashlandi.");
        return;
      }
      const c = clampBoard(p); piece.x = c.x; piece.y = c.y; place(piece);
      refresh();
    }
    function bindPiece(piece) {
      piece.el.addEventListener("pointerdown", (event) => { if (event.button > 0) return; startDrag(piece, event, false); });
      piece.el.addEventListener("pointermove", moveDrag);
      piece.el.addEventListener("pointerup", endDrag);
      piece.el.addEventListener("pointercancel", endDrag);
    }
    scene.querySelectorAll(".build-source").forEach((source) => {
      source.addEventListener("pointerdown", (event) => {
        if (event.button > 0) return;
        const p = toImg(event);
        const piece = makePiece(source.dataset.piece, p.x, p.y);
        startDrag(piece, event, true);
      });
      source.addEventListener("pointermove", moveDrag);
      source.addEventListener("pointerup", endDrag);
      source.addEventListener("pointercancel", endDrag);
    });
    function reset() {
      pieces.slice().forEach(removePiece);
      lastDone = 0;
      board.classList.remove("is-won");
      refresh(feedback.dataset.hint);
    }
    $("buildReset").addEventListener("click", reset);
    $("buildCheck").addEventListener("click", () => {
      const st = evaluate();
      const next = st.indexOf(false);
      if (next === -1) {
        board.classList.add("is-won");
        if (!completed.has(5)) completeStage(5);
        feedback.textContent = "🎉 Barakalla! «Kuzgi kirpicha» tayyor! Siz ajoyib usta bo‘ldingiz.";
      } else {
        refresh("🤔 Hali tayyor emas. " + STEP_HINTS[next]);
      }
    });
    reset();
    return { reset, refresh };
  })();
  function updateBuildDots() {
    document.querySelectorAll("[data-build-dot]").forEach((dot) => {
      const i = Number(dot.dataset.buildDot);
      dot.classList.toggle("is-done", i < 5);
      dot.classList.toggle("is-current", i === 5);
      dot.disabled = !(i <= 6 || completed.has(i - 1));
      if (i === 5) dot.setAttribute("aria-current", "step"); else dot.removeAttribute("aria-current");
    });
  }
  function openBuildPage() {
    stageIndex = 5;
    document.body.classList.remove("lesson-intro-active");
    document.body.classList.add("lesson-problem-active");
    ["lessonIntroScreen", "problemSituationScreen", "learningScreen", "quarterScreen", "quarterMapScreen"].forEach((id) => $(id).classList.add("hidden"));
    hideKnowledgeScreen();
    hideSafetyScreen();
    hideExerciseScreen();
    $("buildScreen").classList.remove("hidden");
    $("buildScreen").querySelectorAll(".knowledge-hero").forEach((hero) => { hero.classList.remove("is-selected"); hero.setAttribute("aria-pressed", "false"); });
    updateBuildDots();
    window.scrollTo(0, 0);
  }
  function leaveBuildPage(toStage) {
    if (!completed.has(5)) completeStage(5);
    stageIndex = toStage;
    openLessonContent();
  }
  if (hasBuildScreen()) {
    document.querySelectorAll("[data-build-dot]").forEach((dot) => {
      dot.addEventListener("click", () => {
        const i = Number(dot.dataset.buildDot);
        if (i === 0) $("problemBackToIntro").click();
        else if (i === 1) openProblemSituation();
        else if (i === 2) openKnowledgeCheck();
        else if (i === 3) openSafetyPage(safetyScreens().length - 1);
        else if (i === 4) openExercisePage();
        else if (i >= 6) leaveBuildPage(i);
      });
    });
    $("buildBack").addEventListener("click", () => (hasExerciseScreen() ? openExercisePage() : (stageIndex = 4, openLessonContent())));
    $("buildContinue").addEventListener("click", () => leaveBuildPage(6));
  }
  // 7-bosqich: Baraban metodi — baraban haqiqatan aylanadi, chiqqan savolga javob beriladi
  const drumApi = (function setupDrum() {
    const wheel = document.getElementById("drumWheel");
    if (!wheel) return { reset() {} };
    const disk = wheel.querySelector("img");
    const pin = document.querySelector("#drumScene .drum-pin");
    const spinBtn = $("drumSpin");
    const panel = $("drumQuestion");
    const feedback = $("drumFeedback");
    // sektorlar soat strelkasi bo'yicha, tepadan boshlab (har biri 45°)
    const sectors = [
      { icon: "🧴", q: "Yelim nima uchun kerak?", a: ["Yopishtirish uchun", "Kesish uchun", "Chizish uchun"] },
      { icon: "📄", q: "Rangli qog‘ozdan nima yasash mumkin?", a: ["Applikatsiya", "Choy", "Non"] },
      { icon: "🍂", q: "Daraxt barglari qanday material?", a: ["Tabiiy material", "Temir", "Shisha"] },
      { icon: "🌰", q: "Tabiiy materiallarga nimalar kiradi?", a: ["G‘udda va barglar", "Qaychi va yelim", "Telefon va kitob"] },
      { icon: "🧱", q: "Plastilindan nima qilamiz?", a: ["Turli shakllar yasaymiz", "Qog‘oz qirqamiz", "Rasm yuvamiz"] },
      { icon: "🙌", q: "Ish paytida qaysi qoida to‘g‘ri?", a: ["Qaychini ehtiyot bo‘lib ishlataman", "Yelimni tatib ko‘raman", "Ish joyini sochib tashlayman"] },
      { icon: "⚙️", q: "Ish qurollari nima uchun kerak?", a: ["Narsalar yasash uchun", "Sindirib o‘ynash uchun", "Yashirib qo‘yish uchun"] },
      { icon: "✂️", q: "Qaysi asbob qog‘ozni kesish uchun kerak?", a: ["Qaychi", "Yelim", "Qalam"] }
    ];
    let angle = 0;
    let spinning = false;
    let stars = 0;
    let answered = new Set();
    let current = -1;

    function setStars() {
      document.querySelectorAll("#drumScene .drum-star").forEach((star, i) => star.classList.toggle("is-on", i < stars));
    }
    function shuffle(list) {
      const a = list.slice();
      for (let i = a.length - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); [a[i], a[r]] = [a[r], a[i]]; }
      return a;
    }
    function ask(k) {
      current = k;
      const s = sectors[k];
      $("drumQuestionIcon").textContent = s.icon;
      $("drumQuestionText").textContent = s.q;
      $("drumAgain").classList.add("hidden");
      const box = $("drumOptions");
      box.innerHTML = "";
      shuffle(s.a.map((text, i) => ({ text, right: i === 0 }))).forEach((opt) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = opt.text;
        b.addEventListener("click", () => {
          if (opt.right) {
            b.classList.add("is-right");
            answered.add(k);
            if (stars < 3) stars++;
            setStars();
            if (stars >= 3) {
              if (!completed.has(6)) completeStage(6);
              feedback.textContent = "🎉 Barakalla! 3 ta yulduzcha yig‘dingiz! Siz haqiqiy bilimdonsiz.";
            } else {
              feedback.textContent = "✅ To‘g‘ri! Yulduzcha oldingiz: " + stars + " / 3. Yana aylantiring!";
            }
            $("drumAgain").classList.remove("hidden");
            $("drumAgain").focus();
          } else {
            b.classList.add("is-wrong");
            feedback.textContent = "🤔 Bu javob to‘g‘ri emas. Yana bir bor o‘ylab ko‘ring!";
          }
        });
        box.appendChild(b);
      });
      panel.classList.remove("hidden");
      feedback.textContent = "Savolni o‘qing va to‘g‘ri javobni tanlang.";
      const first = box.querySelector("button");
      if (first) first.focus({ preventScroll: true });
    }
    function spin() {
      if (spinning) return;
      panel.classList.add("hidden");
      const pool = sectors.map((_, i) => i).filter((i) => !answered.has(i));
      const target = (pool.length ? pool : sectors.map((_, i) => i))[Math.floor(Math.random() * (pool.length || sectors.length))];
      const center = target * 45 + 22.5;
      const jitter = (Math.random() - 0.5) * 30;
      const base = angle - (angle % 360);
      const finalAngle = base + 360 * (5 + Math.floor(Math.random() * 2)) + ((360 - center + jitter) % 360 + 360) % 360;
      const start = angle;
      const duration = 4200 + Math.random() * 800;
      const t0 = performance.now();
      let lastSector = Math.floor(((start % 360) + 360) % 360 / 45);
      spinning = true;
      spinBtn.disabled = true;
      wheel.classList.add("is-spinning");
      feedback.textContent = "Baraban aylanmoqda…";
      const ease = (t) => 1 - Math.pow(1 - t, 4);
      function frame(now) {
        const t = Math.min(1, (now - t0) / duration);
        angle = start + (finalAngle - start) * ease(t);
        disk.style.transform = "rotate(" + angle + "deg)";
        const sec = Math.floor(((angle % 360) + 360) % 360 / 45);
        if (sec !== lastSector) {
          lastSector = sec;
          pin.classList.remove("is-tick");
          void pin.getBoundingClientRect();
          pin.classList.add("is-tick");
        }
        if (t < 1) { requestAnimationFrame(frame); return; }
        spinning = false;
        spinBtn.disabled = false;
        wheel.classList.remove("is-spinning");
        const landed = Math.floor((((360 - (angle % 360)) % 360) + 360) % 360 / 45) % 8;
        ask(landed);
      }
      requestAnimationFrame(frame);
    }
    wheel.addEventListener("click", spin);
    spinBtn.addEventListener("click", spin);
    $("drumAgain").addEventListener("click", spin);
    function reset() {
      stars = 0;
      answered = new Set();
      panel.classList.add("hidden");
      setStars();
      feedback.textContent = feedback.dataset.hint;
    }
    reset();
    return { reset, sectors, landedFor: () => current };
  })();
  function openDrumPage() {
    stageIndex = 6;
    document.body.classList.remove("lesson-intro-active");
    document.body.classList.add("lesson-problem-active");
    ["lessonIntroScreen", "problemSituationScreen", "learningScreen", "quarterScreen", "quarterMapScreen"].forEach((id) => $(id).classList.add("hidden"));
    hideKnowledgeScreen();
    hideSafetyScreen();
    hideExerciseScreen();
    $("drumScreen").classList.remove("hidden");
    $("drumScreen").querySelectorAll(".knowledge-hero").forEach((hero) => { hero.classList.remove("is-selected"); hero.setAttribute("aria-pressed", "false"); });
    document.querySelectorAll("[data-drum-dot]").forEach((dot) => {
      const i = Number(dot.dataset.drumDot);
      dot.classList.toggle("is-done", i < 6);
      dot.classList.toggle("is-current", i === 6);
      dot.disabled = false;
      if (i === 6) dot.setAttribute("aria-current", "step"); else dot.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
  }
  function leaveDrumPage(toStage) {
    if (!completed.has(6)) completeStage(6);
    stageIndex = toStage;
    openLessonContent();
  }
  if (document.getElementById("drumScreen")) {
    document.querySelectorAll("[data-drum-dot]").forEach((dot) => {
      dot.addEventListener("click", () => {
        const i = Number(dot.dataset.drumDot);
        if (i === 0) $("problemBackToIntro").click();
        else if (i === 1) openProblemSituation();
        else if (i === 2) openKnowledgeCheck();
        else if (i === 3) openSafetyPage(safetyScreens().length - 1);
        else if (i === 4) openExercisePage();
        else if (i === 5) openBuildPage();
        else if (i === 7) leaveDrumPage(7);
      });
    });
    $("drumBack").addEventListener("click", () => (hasBuildScreen() ? openBuildPage() : (stageIndex = 5, openLessonContent())));
    $("drumContinue").addEventListener("click", () => leaveDrumPage(7));
  }
  // 8-bosqich: Dars yakuni — baholash, bugungi darsda, uyga vazifa, uycha -> 1-chorak xaritasi
  const finalApi = (function setupFinal() {
    const scene = document.getElementById("finalScene");
    if (!scene) return { reset() {} };
    const feedback = $("finalFeedback");
    const say = (text) => { feedback.textContent = text; };
    const itemsDone = new Set();
    function confetti(count = 26) {
      const box = $("finalConfetti");
      const bits = ["⭐", "🍂", "🍁", "🎉", "✨", "🌟"];
      for (let i = 0; i < count; i++) {
        const s = document.createElement("span");
        s.textContent = bits[i % bits.length];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        box.appendChild(s);
        setTimeout(() => s.remove(), 4200);
      }
    }
    scene.querySelectorAll("[data-medal]").forEach((medal) => {
      medal.addEventListener("click", () => {
        scene.querySelectorAll("[data-medal]").forEach((other) => {
          const on = other === medal;
          other.classList.toggle("is-selected", on);
          other.classList.toggle("is-dim", !on);
          other.setAttribute("aria-pressed", String(on));
        });
        say(medal.dataset.say);
        if (medal.dataset.medal === "alo") confetti(18);
      });
    });
    scene.querySelectorAll("[data-final-item]").forEach((item) => {
      item.addEventListener("click", () => {
        const i = Number(item.dataset.finalItem);
        if (itemsDone.has(i)) itemsDone.delete(i); else itemsDone.add(i);
        item.classList.toggle("is-checked", itemsDone.has(i));
        item.setAttribute("aria-pressed", String(itemsDone.has(i)));
        say(itemsDone.size === 4
          ? "🎉 Ajoyib! Bugungi darsning hammasini esladingiz!"
          : "✅ " + item.getAttribute("aria-label") + ". Esladingiz: " + itemsDone.size + " / 4");
        if (itemsDone.size === 4) confetti(14);
      });
    });
    const cardText = {
      home: "🏠 Uyga vazifa: ota-onangiz bilan birga tabiiy materiallardan yana bir ijodiy buyum yasang va sinfda taqdim eting.",
      next: "📅 Keyingi darsda rangli qog‘oz va kartondan qiziqarli buyumlar yasashni o‘rganamiz!"
    };
    scene.querySelectorAll("[data-final-card]").forEach((card) => {
      card.addEventListener("click", () => {
        scene.querySelectorAll("[data-final-card]").forEach((other) => other.classList.toggle("is-active", other === card));
        say(cardText[card.dataset.finalCard]);
      });
    });
    const sign = scene.querySelector(".final-sign");
    sign.addEventListener("click", () => {
      sign.classList.remove("is-wave");
      void sign.offsetWidth;
      sign.classList.add("is-wave");
      confetti();
      say("👋 Keyingi sayohatda ko‘rishguncha! Uycha tugmasini bosib, Kuzgi sayohat xaritasiga qayting.");
    });
    function reset() {
      itemsDone.clear();
      scene.querySelectorAll(".is-selected, .is-dim, .is-checked, .is-active").forEach((el) => el.classList.remove("is-selected", "is-dim", "is-checked", "is-active"));
      scene.querySelectorAll("[aria-pressed]").forEach((el) => el.setAttribute("aria-pressed", "false"));
      say(feedback.dataset.hint);
    }
    return { reset, confetti };
  })();
  function openFinalPage() {
    stageIndex = 7;
    if (!completed.has(7)) completeStage(7);
    document.body.classList.remove("lesson-intro-active");
    document.body.classList.add("lesson-problem-active");
    ["lessonIntroScreen", "problemSituationScreen", "learningScreen", "quarterScreen", "quarterMapScreen"].forEach((id) => $(id).classList.add("hidden"));
    hideKnowledgeScreen();
    hideSafetyScreen();
    hideExerciseScreen();
    $("finalScreen").classList.remove("hidden");
    $("finalScreen").querySelectorAll(".knowledge-hero").forEach((hero) => { hero.classList.remove("is-selected"); hero.setAttribute("aria-pressed", "false"); });
    document.querySelectorAll("[data-final-dot]").forEach((dot) => {
      const i = Number(dot.dataset.finalDot);
      dot.classList.toggle("is-done", i < 7);
      dot.classList.toggle("is-current", i === 7);
      if (i === 7) dot.setAttribute("aria-current", "step"); else dot.removeAttribute("aria-current");
    });
    setTimeout(() => finalApi.confetti(16), 300);
    window.scrollTo(0, 0);
  }
  if (document.getElementById("finalScreen")) {
    document.querySelectorAll("[data-final-dot]").forEach((dot) => {
      dot.addEventListener("click", () => {
        const i = Number(dot.dataset.finalDot);
        if (i === 0) $("problemBackToIntro").click();
        else if (i === 1) openProblemSituation();
        else if (i === 2) openKnowledgeCheck();
        else if (i === 3) openSafetyPage(safetyScreens().length - 1);
        else if (i === 4) openExercisePage();
        else if (i === 5) openBuildPage();
        else if (i === 6) openDrumPage();
      });
    });
    $("finalBack").addEventListener("click", () => openDrumPage());
    // Uycha: 1-chorak "Kuzgi sayohat" xaritasiga qaytish
    $("finalHome").addEventListener("click", () => $("returnToMap").click());
  }
  // ===== 2-DARS: "Qog‘oz varag‘i bilan ishlash" — rasmli interaktiv sahifalar =====
  // Bir nechta dars shu tizimdan foydalanadi: data-lesson="3" (yo'q bo'lsa — 2-dars)
  function hideLesson2() { lesson2Pages().forEach((page) => page.classList.add("hidden")); }
  // Nuqtalar darsning 8 bosqichini ko'rsatadi; bir bosqichda bir nechta sahifa bo'lishi mumkin (data-l2-stage)
  const lesson2Stage = (page, k) => (page.dataset.l2Stage !== undefined ? Number(page.dataset.l2Stage) : k);
  function updateLessonDots(L, k) {
    const page = lessonPages(L)[k];
    const stage = lesson2Stage(page, k);
    page.querySelectorAll("[data-l2-dot]").forEach((dot) => {
      const i = Number(dot.dataset.l2Dot);
      dot.classList.toggle("is-done", i < stage);
      dot.classList.toggle("is-current", i === stage);
      if (i === stage) dot.setAttribute("aria-current", "step"); else dot.removeAttribute("aria-current");
    });
  }
  function openLessonStage(L, i, feedback) {
    const k = lessonPages(L).findIndex((page, j) => lesson2Stage(page, j) === i);
    if (k >= 0) openLessonPage(L, k);
    else if (feedback) feedback.textContent = (i + 1) + "-bosqich tez orada qo‘shiladi!";
  }
  function openLessonPage(L, k) {
    const pages = lessonPages(L);
    if (!pages.length) return;
    k = Math.max(0, Math.min(k, pages.length - 1));
    document.body.classList.remove("lesson-intro-active");
    document.body.classList.add("lesson-problem-active");
    ["lessonIntroScreen", "problemSituationScreen", "learningScreen", "quarterScreen", "quarterMapScreen"].forEach((id) => $(id).classList.add("hidden"));
    hideKnowledgeScreen();
    hideSafetyScreen();
    hideExerciseScreen();
    const page = pages[k];
    lesson2Pages().forEach((other) => other.classList.toggle("hidden", other !== page));
    page.querySelectorAll(".knowledge-hero").forEach((hero) => { hero.classList.remove("is-selected"); hero.setAttribute("aria-pressed", "false"); });
    updateLessonDots(L, k);
    window.scrollTo(0, 0);
  }
  const openLesson2Page = (k) => openLessonPage(2, k);
  function lesson2ToMap() {
    hideLesson2();
    document.body.classList.remove("lesson-intro-active", "lesson-problem-active");
    $("quarterMapScreen").classList.remove("hidden");
    renderQuarterMap();
    window.scrollTo(0, 0);
  }
  [...new Set(lesson2Pages().map(lessonOf))].forEach((L) => lessonPages(L).forEach((page, k) => {
    const feedback = page.querySelector(".l2-feedback");
    const seen = new Set();
    const items = page.querySelectorAll(".l2-item");
    items.forEach((item, i) => {
      item.addEventListener("click", () => {
        items.forEach((other) => { other.classList.toggle("is-active", other === item); });
        seen.add(i);
        item.classList.add("is-seen");
        item.setAttribute("aria-pressed", "true");
        feedback.textContent = item.dataset.say + (seen.size === items.length ? " 🎉 Barchasi bilan tanishdingiz!" : "");
      });
    });
    const checks = page.querySelectorAll(".l2-check");
    checks.forEach((check) => {
      check.addEventListener("click", () => {
        const on = !check.classList.contains("is-checked");
        check.classList.toggle("is-checked", on);
        check.setAttribute("aria-pressed", String(on));
        const n = page.querySelectorAll(".l2-check.is-checked").length;
        feedback.textContent = n === checks.length
          ? (page.dataset.checkDone || "🎉 Barakalla! Hamma savollar ustida o‘ylab ko‘rdingiz.")
          : (on ? (check.dataset.say || "🤔 " + check.getAttribute("aria-label") + " O‘ylab ko‘ring va javobingizni ayting!") : "Belgi olib tashlandi.") + " Belgilandi: " + n + " / " + checks.length;
      });
    });
    page.querySelectorAll("[data-l2-dot]").forEach((dot) => {
      dot.addEventListener("click", () => openLessonStage(L, Number(dot.dataset.l2Dot), feedback));
    });
    page.querySelector(".l2-back").addEventListener("click", () => (k === 0 || page.querySelector(".l2-back").dataset.home ? lesson2ToMap() : openLessonPage(L, k - 1)));
    page.querySelector(".l2-next").addEventListener("click", () => {
      if (page.querySelector(".l2-next").dataset.home) lesson2ToMap();
      else if (k < lessonPages(L).length - 1) openLessonPage(L, k + 1);
      else feedback.textContent = "Keyingi bosqich tez orada qo‘shiladi! Hozircha ← tugmasi bilan orqaga qaytishingiz mumkin.";
    });
  }));
  // 2-dars 3-bosqich: «Sehrli ustaning xaltasi» (surib saralash) va «Savol–javob»
  (function setupBagAndQa() {
    const game = document.getElementById("bagGame");
    if (!game) return;
    const page = game.closest("[data-l2-page]");
    const scene = page.querySelector(".l2-scene");
    const feedback = page.querySelector(".l2-feedback");
    const W = 1670, H = 942;
    const BAG_POS = { x: 300, y: 470 };
    const CATS = { tool: "Ish qurollari", material: "Materiallar", safety: "Xavfsizlik qoidalari" };
    const ITEMS = [
      ["✂️", "Qaychi", "tool"], ["🧴", "Yelim", "tool"], ["✏️", "Qalam", "tool"], ["🔪", "Steklar", "tool"],
      ["🟫", "Plastilin", "material"], ["📦", "Karton", "material"], ["📄", "Rangli qog‘oz", "material"], ["🌰", "G‘udda", "material"], ["🍁", "Barg", "material"],
      ["✋", "Qaychini ehtiyot bo‘lib ishlataman", "safety"], ["🚫", "Yelimni tatib ko‘rmayman", "safety"], ["🧹", "Dars tugagach anjomlarni joyiga qo‘yaman", "safety"]
    ];
    let deck = [];
    let item = null; // {el, data, x, y}
    let score = 0, done = 0;
    let drag = null;
    const scoreEl = game.querySelector(".bag-score");
    const sack = game.querySelector(".bag-sack");
    const cats = Array.from(game.querySelectorAll(".bag-cat"));
    const toImg = (e) => { const r = scene.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
    const place = () => { item.el.style.left = (item.x / W * 100) + "%"; item.el.style.top = (item.y / H * 100) + "%"; };
    function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); [a[i], a[r]] = [a[r], a[i]]; } return a; }
    function newRound() { deck = shuffle(ITEMS); score = 0; done = 0; scoreEl.textContent = "⭐ 0"; }
    function pull() {
      if (item) { feedback.textContent = "Avval chiqqan buyumni mos guruhga olib boring!"; flash(item.el); return; }
      if (!deck.length) newRound();
      const data = deck.pop();
      sack.classList.remove("is-shake"); void sack.offsetWidth; sack.classList.add("is-shake");
      const el = document.createElement("div");
      el.className = "bag-item";
      el.dataset.cat = data[2];
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.setAttribute("aria-label", data[1] + ". Mos guruhga olib boring");
      el.innerHTML = "<b>" + data[0] + "</b>" + data[1];
      scene.appendChild(el);
      item = { el, data, x: BAG_POS.x, y: BAG_POS.y };
      place();
      bindItem();
      feedback.textContent = "Xaltadan «" + data[1] + "» chiqdi! Uni mos guruhga surib olib boring yoki guruhni bosing.";
    }
    function flash(el) { el.classList.remove("is-wrong"); void el.offsetWidth; el.classList.add("is-wrong"); setTimeout(() => el.classList.remove("is-wrong"), 450); }
    function judge(cat) {
      if (!item) { feedback.textContent = "Avval sehrli xaltani bosing!"; return; }
      const right = item.data[2] === cat.dataset.cat;
      if (right) {
        score++; done++;
        scoreEl.textContent = "⭐ " + score;
        cat.classList.add("is-right"); setTimeout(() => cat.classList.remove("is-right"), 700);
        item.el.remove(); item = null;
        feedback.textContent = done === ITEMS.length
          ? "🎉 Barakalla! Xaltadagi hamma " + ITEMS.length + " ta buyumni to‘g‘ri joyladingiz! Yana o‘ynash uchun xaltani bosing."
          : "✅ To‘g‘ri! Bu — " + CATS[cat.dataset.cat].toLowerCase() + ". Yulduzchalar: " + score + ". Xaltani yana bosing!";
        if (done === ITEMS.length) deck = [];
      } else {
        flash(cat);
        item.el.classList.add("is-back"); item.x = BAG_POS.x; item.y = BAG_POS.y; place();
        setTimeout(() => item && item.el.classList.remove("is-back"), 400);
        feedback.textContent = "🤔 «" + item.data[1] + "» bu guruhga mos emas. Yana o‘ylab ko‘ring!";
      }
    }
    function bindItem() {
      const el = item.el;
      el.addEventListener("pointerdown", (e) => {
        if (e.button > 0) return;
        e.preventDefault();
        drag = { id: e.pointerId, moved: false, start: toImg(e) };
        el.classList.add("is-dragging");
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
      });
      el.addEventListener("pointermove", (e) => {
        if (!drag || drag.id !== e.pointerId || !item) return;
        const p = toImg(e);
        if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 6) drag.moved = true;
        item.x = p.x; item.y = p.y; place();
        cats.forEach((c) => c.classList.remove("is-target"));
        const over = document.elementsFromPoint(e.clientX, e.clientY).find((n) => n.classList && n.classList.contains("bag-cat"));
        if (over) over.classList.add("is-target");
      });
      const end = (e) => {
        if (!drag || drag.id !== e.pointerId) return;
        const moved = drag.moved; drag = null;
        el.classList.remove("is-dragging");
        cats.forEach((c) => c.classList.remove("is-target"));
        if (!item) return;
        const over = document.elementsFromPoint(e.clientX, e.clientY).find((n) => n.classList && n.classList.contains("bag-cat"));
        if (over) { judge(over); return; }
        if (moved) { item.el.classList.add("is-back"); item.x = BAG_POS.x; item.y = BAG_POS.y; place(); setTimeout(() => item && item.el.classList.remove("is-back"), 400); }
        feedback.textContent = "«" + item.data[1] + "»ni guruhlardan biriga olib boring: ish qurollari, materiallar yoki xavfsizlik qoidalari.";
      };
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
    }
    sack.addEventListener("click", pull);
    cats.forEach((cat) => cat.addEventListener("click", () => judge(cat)));
    newRound();

    // «Savol–javob»
    const QA = [
      ["Qog‘ozni qirqish uchun nima kerak?", ["Qaychi", "Yelim", "Plastilin"]],
      ["Partani iflos qilmaslik uchun ustiga nima to‘shaymiz?", ["Qog‘oz yoki kleyonka", "Barg", "Paxta"]],
      ["Tabiiy materiallarni toping.", ["G‘udda va barglar", "Qaychi va yelim", "Qalam va daftar"]],
      ["Mo‘yqalamni ishlatib bo‘lgach nima qilamiz?", ["Suvda yuvib, quritib qo‘yamiz", "Partaga tashlab qo‘yamiz", "Yelimga botirib qo‘yamiz"]],
      ["Plastilin bilan ishlaganda partani nima asraydi?", ["Plastilin taxtachasi", "Qaychi", "Paxta"]],
      ["«Kuzgi kirpicha»ni nimalardan yasadik?", ["G‘udda va plastilindan", "Faqat qog‘ozdan", "Kartondan"]],
      ["Darsda yordam kerak bo‘lsa nima qilamiz?", ["Qo‘limizni ko‘taramiz", "Baqiramiz", "O‘rnimizdan turib ketamiz"]]
    ];
    const panel = $("qaPanel");
    let qi = 0, qScore = 0, order = [];
    function showQ() {
      const [q, answers] = QA[order[qi]];
      $("qaCount").textContent = "Savol " + (qi + 1) + " / " + QA.length;
      $("qaScore").textContent = "⭐ " + qScore;
      $("qaText").textContent = q;
      $("qaNext").classList.add("hidden");
      const box = $("qaOptions");
      box.innerHTML = "";
      let firstTry = true, answered = false;
      shuffle(answers.map((t, i) => ({ t, right: i === 0 }))).forEach((opt) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = opt.t;
        b.addEventListener("click", () => {
          if (answered) { feedback.textContent = opt.right ? "✅ To‘g‘ri javob! «Keyingi savol» tugmasini bosing." : "Bu savolning to‘g‘ri javobi yashil rangda belgilangan."; return; }
          if (opt.right) {
            answered = true;
            if (firstTry) qScore++;
            $("qaScore").textContent = "⭐ " + qScore;
            b.classList.add("is-right");
            const last = qi === QA.length - 1;
            $("qaNext").textContent = last ? "↻ Qaytadan boshlash" : "Keyingi savol →";
            $("qaNext").classList.remove("hidden");
            feedback.textContent = last
              ? "🎉 Savol–javob tugadi! Birinchi urinishda topilgan javoblar: " + qScore + " / " + QA.length + "."
              : "✅ To‘g‘ri javob! Keyingi savolga o‘ting.";
          } else {
            firstTry = false;
            b.classList.add("is-wrong");
            feedback.textContent = "🤔 Bu javob to‘g‘ri emas. Yana o‘ylab ko‘ring!";
          }
        });
        box.appendChild(b);
      });
    }
    function startQa() { order = shuffle(QA.map((_, i) => i)); qi = 0; qScore = 0; panel.classList.remove("hidden"); showQ(); feedback.textContent = "Savolni o‘qing va to‘g‘ri javobni tanlang."; }
    $("qaOpen").addEventListener("click", startQa);
    $("qaNext").addEventListener("click", () => { if (qi < QA.length - 1) { qi++; showQ(); } else startQa(); });
  })();
  // 2-dars 4-bosqich 1/4: qog'oz varag'ining tomonlari va burchaklari
  (function setupPaperSides() {
    const board = document.getElementById("paperBoard");
    if (!board) return;
    const scene = board.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const quizBtn = document.getElementById("paperQuiz");
    const scoreEl = document.getElementById("paperScore");
    const labels = Array.from(scene.querySelectorAll(".paper-label"));
    const marks = Array.from(scene.querySelectorAll(".paper-mark"));
    const NAMES = {}; labels.forEach((l) => { NAMES[l.dataset.part] = l.dataset.name; });
    const ALL = Object.keys(NAMES);
    const seen = new Set();
    let quiz = null;
    const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
    function clearMarks() { marks.forEach((m) => m.classList.remove("is-on", "is-good", "is-bad")); labels.forEach((l) => l.classList.remove("is-on")); board.classList.remove("is-win"); }
    function show(part) {
      clearMarks();
      scene.querySelector('.paper-mark[data-part="' + part + '"]').classList.add("is-on");
      scene.querySelector('.paper-label[data-part="' + part + '"]').classList.add("is-on");
      seen.add(part);
      const corner = part.length === 2;
      feedback.textContent = "👉 " + cap(NAMES[part]) + (corner ? " — ikki tomon uchrashgan joy." : " — qog‘ozning bir cheti.") +
        (seen.size === ALL.length ? " 🎉 Hamma tomon va burchaklarni ko‘rdingiz! Endi «🎯 Topib ko‘r!» tugmasini bosing." : " Ko‘rildi: " + seen.size + " / " + ALL.length);
    }
    function ask() {
      clearMarks();
      const part = quiz.order[quiz.i];
      quizBtn.textContent = "Toping: " + NAMES[part];
      quizBtn.classList.add("is-running");
      scoreEl.textContent = "⭐ " + quiz.score + " / " + ALL.length;
      feedback.textContent = "🎯 " + (quiz.i + 1) + "-savol: qog‘ozdagi «" + NAMES[part] + "»ni bosing!";
    }
    function startQuiz() {
      const order = ALL.slice();
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      quiz = { order, i: 0, score: 0, miss: false };
      scoreEl.classList.remove("hidden");
      ask();
    }
    function answer(part) {
      const want = quiz.order[quiz.i];
      const mark = scene.querySelector('.paper-mark[data-part="' + part + '"]');
      clearMarks();
      if (part === want) {
        if (!quiz.miss) quiz.score++;
        quiz.miss = false;
        quiz.i++;
        scoreEl.textContent = "⭐ " + quiz.score + " / " + ALL.length;
        if (quiz.i >= ALL.length) {
          board.classList.add("is-win");
          feedback.textContent = "🏆 Barakalla! Hammasini topdingiz. Birinchi urinishda: " + quiz.score + " / " + ALL.length + ". Yana o‘ynash uchun tugmani bosing.";
          quizBtn.textContent = "↻ Yana o‘ynash";
          quizBtn.classList.remove("is-running");
          quiz = null;
          return;
        }
        ask();
        mark.classList.add("is-good");
        feedback.textContent = "✅ To‘g‘ri! Bu — " + NAMES[part] + ". Endi qog‘ozdagi «" + NAMES[quiz.order[quiz.i]] + "»ni bosing!";
      } else {
        quiz.miss = true;
        mark.classList.add("is-bad");
        feedback.textContent = "🤔 Bu — " + NAMES[part] + ". Bizga «" + NAMES[want] + "» kerak. Yana urinib ko‘ring!";
      }
    }
    scene.querySelectorAll(".paper-zone, .paper-label").forEach((el) => {
      el.addEventListener("click", () => (quiz ? answer(el.dataset.part) : show(el.dataset.part)));
    });
    quizBtn.addEventListener("click", () => {
      if (quiz) { feedback.textContent = "🎯 Qog‘ozdagi «" + NAMES[quiz.order[quiz.i]] + "»ni bosing! Qaytadan boshlash uchun yana bir marta bosing."; quiz.restart = (quiz.restart || 0) + 1; if (quiz.restart > 1) startQuiz(); return; }
      startQuiz();
    });
  })();
  // 2-dars 4-bosqich 2/4: qadamlarni to'g'ri tartibda bosish
  document.querySelectorAll(".l2-scene").forEach((foldScene) => (function setupFoldSteps() {
    const steps = Array.from(foldScene.querySelectorAll(".fold-step"));
    if (!steps.length) return;
    const scene = foldScene;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const restart = scene.querySelector(".fold-restart");
    const doneText = scene.dataset.foldDone || "Barakalla! Siz qog‘ozni to‘g‘ri buklab, 4 ta tasma qirqdingiz!";
    let next = 1;
    function reset() {
      next = 1;
      steps.forEach((s) => s.classList.remove("is-done", "is-current", "is-wrong"));
      scene.querySelectorAll(".fold-badge[data-step]").forEach((b) => b.classList.remove("is-on"));
      scene.querySelectorAll(".xt-cover[data-step]").forEach((c) => c.classList.remove("is-open"));
      scene.classList.remove("fold-cutting");
      restart.classList.add("hidden");
      feedback.textContent = feedback.dataset.hint;
    }
    steps.forEach((step) => {
      step.addEventListener("click", () => {
        const n = Number(step.dataset.step);
        if (n < next) { feedback.textContent = "✅ " + n + "-qadam: " + step.dataset.say + (next > steps.length ? "" : " Endi " + next + "-qadamni toping!"); return; }
        if (n !== next) {
          step.classList.remove("is-wrong"); void step.offsetWidth; step.classList.add("is-wrong");
          setTimeout(() => step.classList.remove("is-wrong"), 500);
          feedback.textContent = "🤔 Shoshilmang! Bu " + next + "-qadam emas. Avval nima qilinishini o‘ylab ko‘ring.";
          return;
        }
        steps.forEach((s) => s.classList.remove("is-current"));
        step.classList.add("is-done", "is-current");
        scene.querySelector('.fold-badge[data-step="' + n + '"]').classList.add("is-on");
        const cover = scene.querySelector('.xt-cover[data-step="' + n + '"]');
        if (cover) cover.classList.add("is-open");
        next++;
        if (next > steps.length) {
          scene.classList.remove("fold-cutting"); void scene.offsetWidth; scene.classList.add("fold-cutting");
          feedback.textContent = "✅ " + n + "-qadam: " + step.dataset.say + " 🎉 " + doneText;
          restart.classList.remove("hidden");
        } else {
          feedback.textContent = "✅ " + n + "-qadam: " + step.dataset.say + " Endi " + next + "-qadamni toping!";
        }
      });
    });
    restart.addEventListener("click", reset);
  })());
  // 2-dars 4-bosqich 3/4: har qatorda qadamlarni tartib bilan bosib shakl yasash, so'ng «Shaklni top»
  (function setupShapeSteps() {
    const steps = Array.from(document.querySelectorAll(".shape-step"));
    if (!steps.length) return;
    const scene = steps[0].parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const quizBtn = document.getElementById("shapeQuiz");
    const ROWS = ["rect", "square", "circle"];
    const next = { rect: 1, square: 1, circle: 1 };
    let quiz = null;
    const rowSteps = (row) => steps.filter((s) => s.dataset.row === row);
    const lastOf = (row) => rowSteps(row)[rowSteps(row).length - 1];
    const doneRows = () => ROWS.filter((r) => next[r] > rowSteps(r).length);
    function clearQuiz() { steps.forEach((s) => s.classList.remove("is-target")); }
    function ask() {
      const row = quiz.order[quiz.i];
      quizBtn.textContent = "Toping: " + lastOf(row).dataset.shape;
      feedback.textContent = "🎯 " + (quiz.i + 1) + "/3: tayyor «" + lastOf(row).dataset.shape + "» shaklini bosing!";
    }
    function startQuiz() {
      const order = ROWS.slice();
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      quiz = { order, i: 0, score: 0, miss: false };
      quizBtn.classList.add("is-running");
      clearQuiz();
      ask();
    }
    function answerQuiz(step) {
      const want = quiz.order[quiz.i];
      const isFinal = step === lastOf(step.dataset.row);
      if (isFinal && step.dataset.row === want) {
        if (!quiz.miss) quiz.score++;
        quiz.miss = false;
        clearQuiz();
        step.classList.add("is-target");
        quiz.i++;
        if (quiz.i >= ROWS.length) {
          feedback.textContent = "🏆 Barakalla! Hamma shakllarni topdingiz: " + quiz.score + " / 3. Yana o‘ynash uchun tugmani bosing.";
          quizBtn.textContent = "↻ Yana o‘ynash";
          quizBtn.classList.remove("is-running");
          quiz = null;
          return;
        }
        ask();
        feedback.textContent = "✅ To‘g‘ri! " + feedback.textContent;
      } else {
        quiz.miss = true;
        step.classList.remove("is-wrong"); void step.offsetWidth; step.classList.add("is-wrong");
        setTimeout(() => step.classList.remove("is-wrong"), 500);
        feedback.textContent = "🤔 Bu emas. Tayyor «" + lastOf(want).dataset.shape + "» qaysi rasmda? Har qatorning oxirgi rasmiga qarang!";
      }
    }
    steps.forEach((step) => {
      step.addEventListener("click", () => {
        if (quiz) { answerQuiz(step); return; }
        const row = step.dataset.row;
        const n = Number(step.dataset.step);
        const shape = step.dataset.shape;
        if (n < next[row]) { feedback.textContent = "✅ " + shape[0].toUpperCase() + shape.slice(1) + ", " + n + "-qadam: " + step.dataset.say; return; }
        if (n !== next[row]) {
          step.classList.remove("is-wrong"); void step.offsetWidth; step.classList.add("is-wrong");
          setTimeout(() => step.classList.remove("is-wrong"), 500);
          feedback.textContent = "🤔 Shoshilmang! Bu qatorda avval " + next[row] + "-rasmni bosing.";
          return;
        }
        steps.forEach((s) => s.classList.remove("is-current"));
        step.classList.add("is-done", "is-current");
        scene.querySelector('.shape-badge[data-row="' + row + '"][data-step="' + n + '"]').classList.add("is-on");
        next[row]++;
        if (next[row] > rowSteps(row).length) {
          scene.querySelector('.shape-name[data-row="' + row + '"]').classList.add("is-on");
          const d = doneRows().length;
          feedback.textContent = "🎉 " + step.dataset.say + " " + shape[0].toUpperCase() + shape.slice(1) + " hosil bo‘ldi! " +
            (d === ROWS.length ? "Uchala shaklni yasadingiz! Endi «🎯 Shaklni top!» tugmasini bosing." : "Yasalgan shakllar: " + d + " / 3.");
        } else {
          feedback.textContent = "✅ " + n + "-qadam: " + step.dataset.say + " Endi shu qatordagi " + next[row] + "-rasmni bosing.";
        }
      });
    });
    quizBtn.addEventListener("click", startQuiz);
  })();
  // 2-dars 4-bosqich 4/4: qaychi bilan shakl o'zgartirish va albomga surib yopishtirish
  (function setupAlbum() {
    const panel = document.getElementById("albumPanel");
    if (!panel) return;
    const scene = panel.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
    const made = new Set();
    scene.querySelectorAll(".tf-src").forEach((btn) => {
      btn.addEventListener("click", () => {
        const row = btn.dataset.row;
        scene.querySelectorAll(".tf-src").forEach((b) => b.classList.toggle("is-on", b.dataset.row === row && !b.classList.contains("tf-txt")));
        scene.querySelectorAll('.tf-cut[data-row="' + row + '"], .tf-merge[data-row="' + row + '"]').forEach((c) => { c.classList.remove("is-run"); void c.offsetWidth; c.classList.add("is-run"); });
        feedback.textContent = "✂️ " + btn.dataset.say;
        setTimeout(() => {
          scene.querySelector('.tf-name[data-row="' + row + '"]').classList.add("is-on");
          made.add(row);
          feedback.textContent = "🎉 " + cap(btn.dataset.name) + " hosil bo‘ldi! " + btn.dataset.say +
            (made.size === 3 ? " Endi albomni ochib, shakllarni yopishtiring!" : " Yangi shakllar: " + made.size + " / 3.");
        }, 850);
      });
    });
    const tray = document.getElementById("albumTray");
    const scoreEl = document.getElementById("albumScore");
    const SHAPES = [["circle", "Doira", "#9b7bf0"], ["half", "Yarimdoira", "#ff8fb1"], ["square", "Kvadrat", "#4fb3ff"], ["tri", "Uchburchak", "#ffb21a"], ["rect", "To‘g‘ri to‘rtburchak", "#4cd964"], ["oval", "Oval", "#ff7a59"]];
    let score = 0, picked = null;
    function fill() {
      tray.innerHTML = "";
      score = 0; picked = null;
      scoreEl.textContent = "⭐ 0 / 6";
      panel.querySelectorAll(".alb-slot").forEach((slot) => { slot.classList.remove("is-filled", "is-hover"); slot.querySelectorAll(".shp.is-glued").forEach((s) => s.remove()); slot.querySelector(".shp").style.display = ""; });
      const list = SHAPES.slice().sort(() => Math.random() - 0.5);
      list.forEach(([key, name, color]) => {
        const p = document.createElement("div");
        p.className = "alb-piece";
        p.dataset.shape = key;
        p.dataset.name = name;
        p.setAttribute("role", "button");
        p.setAttribute("tabindex", "0");
        p.setAttribute("aria-label", name + " — albomdagi joyiga suring");
        p.innerHTML = '<i class="shp shp-' + key + '" style="--c:' + color + '"></i>';
        bindPiece(p);
        tray.appendChild(p);
      });
    }
    function place(piece, slot) {
      if (!slot || slot.classList.contains("is-filled")) { piece.style.transform = ""; return; }
      if (slot.dataset.shape === piece.dataset.shape) {
        const shp = piece.querySelector(".shp");
        shp.classList.add("is-glued");
        slot.querySelector(".shp").style.display = "none";
        slot.insertBefore(shp, slot.firstChild);
        slot.classList.add("is-filled");
        piece.remove();
        picked = null;
        score++;
        scoreEl.textContent = "⭐ " + score + " / 6";
        feedback.textContent = score === 6
          ? "🏆 Barakalla! Hamma shakllar albomga tartib bilan yopishtirildi! Albomni yopish uchun ✕ ni bosing."
          : "✅ To‘g‘ri! «" + piece.dataset.name + "» albomga yopishtirildi. Yopishtirildi: " + score + " / 6.";
      } else {
        piece.style.transform = "";
        slot.classList.remove("is-wrong"); void slot.offsetWidth; slot.classList.add("is-wrong");
        setTimeout(() => slot.classList.remove("is-wrong"), 500);
        feedback.textContent = "🤔 Bu joyga «" + slot.querySelector("small").textContent + "» kerak. «" + piece.dataset.name + "»ning joyini toping!";
      }
    }
    function slotAt(x, y) { return document.elementsFromPoint(x, y).map((el) => el.closest && el.closest(".alb-slot")).find(Boolean) || null; }
    function bindPiece(p) {
      let sx = 0, sy = 0, moved = false, id = null;
      p.addEventListener("pointerdown", (e) => {
        id = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false;
        p.setPointerCapture(id);
        e.preventDefault();
      });
      p.addEventListener("pointermove", (e) => {
        if (e.pointerId !== id) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 6) return;
        moved = true;
        p.classList.add("is-drag");
        p.style.pointerEvents = "none";
        p.style.transform = "translate(" + dx + "px," + dy + "px) scale(1.08)";
        panel.querySelectorAll(".alb-slot").forEach((s) => s.classList.remove("is-hover"));
        const s = slotAt(e.clientX, e.clientY);
        if (s && !s.classList.contains("is-filled")) s.classList.add("is-hover");
      });
      const end = (e) => {
        if (e.pointerId !== id) return;
        id = null;
        p.classList.remove("is-drag");
        p.style.pointerEvents = "";
        panel.querySelectorAll(".alb-slot").forEach((s) => s.classList.remove("is-hover"));
        if (moved) { place(p, e.type === "pointerup" ? slotAt(e.clientX, e.clientY) : null); return; }
        tray.querySelectorAll(".alb-piece").forEach((x) => x.classList.toggle("is-picked", x === p));
        picked = p;
        feedback.textContent = "👉 «" + p.dataset.name + "» tanlandi. Endi albomdagi joyini bosing yoki surib olib boring.";
      };
      p.addEventListener("pointerup", end);
      p.addEventListener("pointercancel", end);
    }
    panel.querySelectorAll(".alb-slot").forEach((slot) => {
      slot.addEventListener("click", () => {
        if (picked) place(picked, slot);
        else if (!slot.classList.contains("is-filled")) feedback.textContent = "Bu joyga «" + slot.querySelector("small").textContent + "» yopishtiriladi. O‘ngdagi shakllardan birini surib olib keling!";
      });
    });
    document.getElementById("albumOpen").addEventListener("click", () => {
      panel.classList.remove("hidden");
      if (score === 6 || !tray.children.length) fill();
      feedback.textContent = "📒 O‘ngdagi shakllarni barmoq yoki sichqoncha bilan albomdagi mos joyga surib olib boring!";
    });
    document.getElementById("albumClose").addEventListener("click", () => {
      panel.classList.add("hidden");
      feedback.textContent = score === 6 ? "🏆 Albom tayyor! → tugmasi bilan keyingi bosqichga o‘ting." : "Albomni yana ochib, o‘yinni davom ettirishingiz mumkin.";
    });
  })();
  // 2-dars 5-bosqich: jismoniy daqiqa — har mashq uchun sanoq, «Hammasini boshlash»
  (function setupExercises() {
    new Set(Array.from(document.querySelectorAll(".ex-card"), (c) => c.parentElement)).forEach((scene) => {
    const cards = Array.from(scene.querySelectorAll(".ex-card"));
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const allBtn = scene.querySelector(".ex-all");
    const finishBtn = scene.querySelector(".ex-finish");
    const musicBtn = scene.querySelector(".ex-music");
    let music = false, actx = null;
    const MELODY = [523, 659, 784, 659, 587, 698, 880, 698];
    function playNote(n) {
      if (!music) return;
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        const t = actx.currentTime;
        [0, 0.18].forEach((d, k) => {
          const o = actx.createOscillator(), g = actx.createGain();
          o.type = "triangle";
          o.frequency.value = MELODY[(n * 2 + k) % MELODY.length];
          g.gain.setValueAtTime(0.0001, t + d);
          g.gain.exponentialRampToValueAtTime(0.18, t + d + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.3);
          o.connect(g).connect(actx.destination);
          o.start(t + d); o.stop(t + d + 0.32);
        });
      } catch (e) { /* ovoz yo'q */ }
    }
    if (musicBtn) musicBtn.addEventListener("click", () => {
      music = !music;
      musicBtn.classList.toggle("is-on", music);
      musicBtn.setAttribute("aria-pressed", String(music));
      musicBtn.textContent = music ? "🎵 Musiqa: yoniq" : "🎵 Musiqa: o‘chiq";
      if (music) playNote(0);
      feedback.textContent = music ? "🎵 Musiqa yoqildi! Endi har bir sanoqda kuy chalinadi — mashq kartochkasini bosing." : "🔇 Musiqa o‘chirildi.";
    });
    const q = (cls, i) => scene.querySelector("." + cls + '[data-ex="' + i + '"]');
    const done = new Set();
    let run = null;
    function stop(msg) {
      if (!run) return;
      clearTimeout(run.timer);
      if (run.i === -1) {
        run = null;
        allBtn.classList.remove("is-running");
        allBtn.querySelector("span").textContent = "▶ Hammasini boshlash";
        if (msg) feedback.textContent = msg;
        return;
      }
      cards[run.i].classList.remove("is-running");
      const c = q("ex-count", run.i);
      c.classList.remove("is-running");
      c.textContent = done.has(run.i) ? "✓ Bajarildi" : "▶ Boshlash";
      q("ex-big", run.i).classList.remove("is-pop");
      run = null;
      allBtn.classList.remove("is-running");
      allBtn.querySelector("span").textContent = "▶ Hammasini boshlash";
      if (msg) feedback.textContent = msg;
    }
    function beat() {
      if (!run) return;
      if (page.classList.contains("hidden")) { stop(); return; }
      const card = cards[run.i];
      const reps = Number(card.dataset.reps);
      const cues = card.dataset.cue.split("|");
      run.rep++;
      if (run.rep > reps) { finish(); return; }
      const big = q("ex-big", run.i);
      big.textContent = run.rep;
      big.classList.remove("is-pop"); void big.offsetWidth; big.classList.add("is-pop");
      card.classList.remove("is-beat"); void card.offsetWidth; card.classList.add("is-beat");
      q("ex-count", run.i).textContent = run.rep + " / " + reps;
      playNote(run.rep);
      feedback.textContent = "🏃 " + (run.i + 1) + "-mashq: " + card.dataset.say + ". " + cues[(run.rep - 1) % cues.length] + " (" + run.rep + " / " + reps + ")";
      run.timer = setTimeout(beat, Number(card.dataset.ms));
    }
    function finish() {
      const i = run.i, auto = run.auto;
      done.add(i);
      cards[i].classList.add("is-done");
      q("ex-done", i).classList.add("is-on");
      q("ex-count", i).classList.add("is-done");
      stop();
      const nextI = cards.findIndex((_, j) => j > i);
      if (auto && nextI >= 0) {
        feedback.textContent = "✅ Barakalla! Endi " + (nextI + 1) + "-mashq…";
        run = { i: -1, auto: true, timer: setTimeout(() => { run = null; start(nextI, true); }, 1300) };
        allBtn.classList.add("is-running");
        allBtn.querySelector("span").textContent = "⏸ To‘xtatish";
        return;
      }
      if (finishBtn) finishBtn.classList.toggle("is-ready", done.size === cards.length);
      feedback.textContent = done.size === cards.length
        ? (scene.dataset.exDone || "🏆 Barakalla! 5 ta mashqning hammasini bajardingiz. Endi kuch va diqqat bilan darsni davom ettiramiz!")
        : "✅ " + (i + 1) + "-mashq bajarildi! Bajarilgan mashqlar: " + done.size + " / " + cards.length + ".";
    }
    function start(i, auto) {
      stop();
      run = { i, rep: 0, auto, timer: 0 };
      cards[i].classList.add("is-running");
      q("ex-count", i).classList.add("is-running");
      q("ex-count", i).classList.remove("is-done");
      q("ex-count", i).textContent = "Tayyorlaning…";
      if (auto) { allBtn.classList.add("is-running"); allBtn.querySelector("span").textContent = "⏸ To‘xtatish"; }
      feedback.textContent = "🙋 " + (i + 1) + "-mashq: " + cards[i].dataset.say + " (" + cards[i].dataset.reps + " marta). Tayyorlaning!";
      run.timer = setTimeout(beat, 1000);
    }
    cards.forEach((card, i) => {
      card.addEventListener("click", () => {
        if (run && run.i === i) { stop("⏸ Mashq to‘xtatildi. Qaytadan boshlash uchun kartochkani yana bosing."); return; }
        start(i, false);
      });
    });
    allBtn.addEventListener("click", () => {
      if (run) {
        if (run.i === -1 || run.auto) { stop("⏸ Mashqlar to‘xtatildi. Qaytadan boshlash uchun yana bosing."); return; }
      }
      start(0, true);
    });
    if (finishBtn) finishBtn.addEventListener("click", () => {
      if (done.size === cards.length) {
        feedback.textContent = scene.dataset.exDone || "🏆 Barakalla!";
        finishBtn.classList.remove("is-cheer"); void finishBtn.offsetWidth; finishBtn.classList.add("is-cheer");
        return;
      }
      const left = cards.map((_, j) => j).filter((j) => !done.has(j)).map((j) => j + 1);
      feedback.textContent = "💪 Hali " + left.join(", ") + "-mashq" + " qoldi (" + done.size + " / " + cards.length + "). Kartochkani bosing yoki «Hammasini boshlash»ni tanlang!";
      left.forEach((n) => { const c = cards[n - 1]; c.classList.remove("is-beat"); void c.offsetWidth; c.classList.add("is-beat"); });
    });
    page.querySelector(".l2-back").addEventListener("click", () => stop());
    page.querySelector(".l2-next").addEventListener("click", () => stop());
    page.querySelectorAll(".knowledge-dot").forEach((d) => d.addEventListener("click", () => stop()));
    });
  })();
  // 2-dars 6-bosqich: ish maydonida geometrik shakllardan kompozitsiya (surib joylash)
  (function setupComposition() {
    const board = document.getElementById("cmpBoard");
    if (!board) return;
    const scene = board.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const W = 1671, H = 941;
    const BOARD = { x1: 385, y1: 296, x2: 1155, y2: 796 };
    const SIZE = { sq: [80, 80], circle: [80, 80], half: [100, 50], tri: [70, 65], trir: [70, 65], rect: [270, 60], oval: [125, 65] };
    const NAMES = { sq: "kvadrat", circle: "doira", half: "yarimdoira", tri: "uchburchak", trir: "uchburchak", rect: "to‘g‘ri to‘rtburchak", oval: "oval" };
    const LAYOUT = [["sq", 0, 352], ["sq", 95, 352], ["circle", 190, 352], ["half", 0, 458], ["tri", 115, 450], ["trir", 200, 450], ["rect", 0, 530], ["oval", 0, 606], ["oval", 145, 606]];
    const COLORS = { l: "#8e4fd6", r: "#2fa8f0" };
    const slots = [];
    [["l", 442], ["r", 827]].forEach(([side, hx]) => {
      LAYOUT.forEach(([shape, dx, y]) => {
        const [w, h] = SIZE[shape];
        const g = document.createElement("span");
        g.className = "cmp-ghost shape-" + shape + " " + shape + " side-" + side;
        g.style.cssText = "left:" + ((hx + dx) / W * 100) + "%;top:" + (y / H * 100) + "%;width:" + (w / W * 100) + "%;height:" + (h / H * 100) + "%";
        scene.insertBefore(g, board.nextSibling);
        slots.push({ side, shape, cx: hx + dx + w / 2, cy: y + h / 2, piece: null, ghost: g });
      });
    });
    let color = COLORS.l;
    const progress = document.getElementById("cmpProgress");
    const filled = () => slots.filter((s) => s.piece).length;
    function update(msg) {
      const n = filled();
      progress.textContent = "⭐ " + n + " / " + slots.length;
      board.classList.toggle("is-win", n === slots.length);
      if (n === slots.length) feedback.textContent = "🏆 Barakalla! Kitobdagi namunaga o‘xshash chiroyli kompozitsiya tayyor! Siz haqiqiy usta ekansiz!";
      else if (msg) feedback.textContent = msg;
    }
    function toScene(e) {
      const r = scene.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
    }
    function setPos(p, x, y) { p.dataset.x = x; p.dataset.y = y; p.style.left = (x / W * 100) + "%"; p.style.top = (y / H * 100) + "%"; }
    function makePiece(shape, c) {
      const [w, h] = SIZE[shape];
      const p = document.createElement("div");
      p.className = "cmp-piece shape-" + shape;
      p.dataset.shape = shape;
      p.style.setProperty("--c", c);
      p.dataset.color = c;
      p.style.width = (w / W * 100) + "%";
      p.style.height = (h / H * 100) + "%";
      p.setAttribute("role", "img");
      p.setAttribute("aria-label", NAMES[shape]);
      scene.appendChild(p);
      p.addEventListener("pointerdown", (e) => { e.preventDefault(); startDrag(p, e, false); });
      return p;
    }
    function release(p) { slots.forEach((s) => { if (s.piece === p) s.piece = null; }); }
    function snap(p, slot) {
      release(p);
      slot.piece = p;
      setPos(p, slot.cx, slot.cy);
      p.classList.remove("is-snap"); void p.offsetWidth; p.classList.add("is-snap");
    }
    function drop(p, x, y, fresh) {
      const inside = x > BOARD.x1 && x < BOARD.x2 && y > BOARD.y1 && y < BOARD.y2 - 50;
      if (!inside) {
        release(p);
        p.remove();
        update(fresh ? "Shaklni ish maydoniga (oq varaqqa) olib boring!" : "🗑 Shakl ish maydonidan olib tashlandi.");
        return;
      }
      const side = p.dataset.color === COLORS.l ? "l" : "r";
      const near = slots.filter((s) => s.shape === p.dataset.shape && (!s.piece || s.piece === p) && Math.hypot(s.cx - x, s.cy - y) < 75)
        .sort((a, b) => Math.hypot(a.cx - x, a.cy - y) - Math.hypot(b.cx - x, b.cy - y));
      const good = near.find((s) => s.side === side);
      if (good) {
        snap(p, good);
        update("✅ " + NAMES[p.dataset.shape][0].toUpperCase() + NAMES[p.dataset.shape].slice(1) + " o‘z joyiga yopishtirildi!");
      } else {
        release(p);
        setPos(p, x, y);
        update(near.length
          ? "🤔 Bu tomonga " + (side === "l" ? "ko‘k" : "binafsha") + " shakl kerak! " + (side === "l" ? "Binafsha" : "Ko‘k") + " shakllar " + (side === "l" ? "chap" : "o‘ng") + " tomonga joylanadi."
          : "🎨 Shakl ish maydoniga qo‘yildi. Namunadagi chiziqli joyga olib borsangiz, yopishib qoladi!");
      }
    }
    function startDrag(p, e, fresh, onTap) {
      const id = e.pointerId;
      let moved = false;
      const s0 = toScene(e);
      const ox = fresh ? 0 : Number(p.dataset.x) - s0.x, oy = fresh ? 0 : Number(p.dataset.y) - s0.y;
      p.classList.add("is-drag");
      const move = (ev) => {
        if (ev.pointerId !== id) return;
        const s = toScene(ev);
        if (!moved && Math.hypot(s.x - s0.x, s.y - s0.y) < 4) return;
        moved = true;
        p.style.visibility = "";
        setPos(p, s.x + ox, s.y + oy);
      };
      const up = (ev) => {
        if (ev.pointerId !== id) return;
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        p.classList.remove("is-drag");
        if (!moved) { if (onTap && ev.type === "pointerup") onTap(); else if (fresh) p.remove(); return; }
        if (ev.type === "pointercancel") { drop(p, -1, -1, fresh); return; }
        drop(p, Number(p.dataset.x), Number(p.dataset.y), fresh);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    }
    function tapPlace(p, shape) {
      // bosish: rangiga mos tomondagi birinchi bo'sh joyga qo'yamiz
      const side = color === COLORS.l ? "l" : "r";
      const slot = slots.find((sl) => sl.side === side && sl.shape === shape && !sl.piece);
      p.style.visibility = "";
      if (slot) { snap(p, slot); update("✅ " + NAMES[shape][0].toUpperCase() + NAMES[shape].slice(1) + " ish maydoniga yopishtirildi! Uni surib boshqa joyga ham qo‘yishingiz mumkin."); }
      else { p.remove(); update("Bu tomonda bunday shakl uchun bo‘sh joy qolmadi. Boshqa rangni tanlang yoki shaklni surib, xohlagan joyingizga qo‘ying!"); }
    }
    scene.querySelectorAll(".cmp-src").forEach((src) => {
      src.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const s0 = toScene(e);
        const p = makePiece(src.dataset.shape, color);
        setPos(p, s0.x, s0.y);
        p.style.visibility = "hidden";
        startDrag(p, e, true, () => tapPlace(p, src.dataset.shape));
      });
    });
    scene.querySelectorAll(".cmp-color").forEach((btn) => {
      btn.addEventListener("click", () => {
        color = btn.dataset.color;
        scene.querySelectorAll(".cmp-color").forEach((b) => b.classList.toggle("is-on", b === btn));
        feedback.textContent = color === COLORS.l ? "🟪 Binafsha rang tanlandi — shakllar chap tomonga." : "🟦 Ko‘k rang tanlandi — shakllar o‘ng tomonga.";
      });
    });
    document.getElementById("cmpGhost").addEventListener("click", () => {
      const off = scene.classList.toggle("cmp-noghost");
      feedback.textContent = off ? "👁 Namuna chiziqlari yashirildi. Endi o‘zingiz joylashtirib ko‘ring!" : "👁 Namuna chiziqlari ko‘rsatildi.";
    });
    document.getElementById("cmpClear").addEventListener("click", () => {
      scene.querySelectorAll(".cmp-piece").forEach((p) => p.remove());
      slots.forEach((s) => { s.piece = null; });
      update("🗑 Ish maydoni tozalandi. Qaytadan boshlang!");
    });
  })();
  // 2-dars 7-bosqich: «Arqon tortish» — ikki jamoa, to'g'ri javob arqonni o'z tomoniga tortadi
  (function setupTugOfWar() {
    const field = document.getElementById("tugField");
    if (!field) return;
    const scene = field.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const bar = document.getElementById("tugBar");
    const mark = document.getElementById("tugMark");
    const win = document.getElementById("tugWin");
    const GOAL = 5;
    const BANK = [
      ["Qog‘ozning nechta tomoni bor?", ["4 ta", "2 ta", "3 ta"]],
      ["Qog‘oz varag‘ining nechta burchagi bor?", ["4 ta", "3 ta", "5 ta"]],
      ["Qog‘ozni teng ikkiga buklaganda nima hosil bo‘ladi?", ["To‘g‘ri to‘rtburchak", "Doira", "Uchburchak"]],
      ["Kvadratni diagonali bo‘ylab kessak, nima hosil bo‘ladi?", ["Ikkita uchburchak", "Ikkita doira", "Oval"]],
      ["Doirani teng ikkiga bo‘lsak, nima hosil bo‘ladi?", ["Ikkita yarimdoira", "Ikkita kvadrat", "Uchburchak"]],
      ["Kvadratning burchaklarini yumaloq qirqsak, nima hosil bo‘ladi?", ["Doira", "Uchburchak", "Kvadrat"]],
      ["Ikkita bir xil kvadratni yonma-yon qo‘ysak, nima hosil bo‘ladi?", ["To‘g‘ri to‘rtburchak", "Doira", "Uchburchak"]],
      ["To‘g‘ri to‘rtburchakning burchaklarini qirqsak, nima hosil bo‘ladi?", ["Oval", "Kvadrat", "Uchburchak"]],
      ["Buklangan joyni nima bilan tekislaymiz?", ["Barmoq bilan", "Qaychi bilan", "Yelim bilan"]],
      ["Qog‘ozni nima bilan qirqamiz?", ["Qaychi bilan", "Qalam bilan", "Chizg‘ich bilan"]],
      ["Shakllarni albomga nima bilan yopishtiramiz?", ["Yelim bilan", "Suv bilan", "Plastilin bilan"]],
      ["Qaychini qanday ishlatamiz?", ["Ehtiyot bo‘lib", "Yugurib", "O‘ynab"]],
      ["Qog‘ozni buklaganda nimaga e’tibor beramiz?", ["Chetlari mos tushishiga", "Rangiga", "Hidiga"]],
      ["Qog‘oz tasmasini ikki marta buklab qirqsak, nechta bo‘lak chiqadi?", ["4 ta", "2 ta", "6 ta"]],
      ["Ishlaganda qanday bo‘lishimiz kerak?", ["Tartibli va e’tiborli", "Shoshqaloq", "Beparvo"]],
      ["Doiraning nechta burchagi bor?", ["Burchagi yo‘q", "4 ta", "3 ta"]],
      ["Uchburchakning nechta burchagi bor?", ["3 ta", "4 ta", "2 ta"]],
      ["Qog‘oz varag‘ining tepa tomoni qayerda?", ["Yuqorida", "Pastda", "Chapda"]]
    ];
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const teams = {};
    let pos = 0, over = false;
    const NAMES = { 1: "Ko‘k jamoa", 2: "To‘q sariq jamoa" };
    function draw() {
      const m = 50 + pos * (44 / GOAL);
      bar.style.setProperty("--m", m + "%");
      mark.style.left = m + "%";
      field.style.setProperty("--p", pos * 1);
    }
    function ask(t) {
      const team = teams[t];
      if (!team.deck.length) team.deck = shuffle(BANK.map((_, i) => i));
      const [q, answers] = BANK[team.deck.pop()];
      team.q.textContent = q;
      team.opts.innerHTML = "";
      team.busy = false;
      shuffle(answers.map((text, i) => ({ text, right: i === 0 }))).forEach((o, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.innerHTML = "<i>" + "ABC"[i] + "</i>";
        b.appendChild(document.createTextNode(o.text));
        if (o.right) b.dataset.r = "1";
        b.addEventListener("click", () => answer(t, b, o.right));
        team.opts.appendChild(b);
      });
      team.panel.classList.remove("is-flash"); void team.panel.offsetWidth; team.panel.classList.add("is-flash");
    }
    function answer(t, btn, right) {
      const team = teams[t];
      if (over) { feedback.textContent = "O‘yin tugadi! «↻ Yana o‘ynash» tugmasini bosing."; return; }
      if (team.busy) return;
      team.busy = true;
      if (right) {
        btn.classList.add("is-right");
        team.score++;
        team.scoreEl.textContent = "⭐ " + team.score;
        pos += t === "1" ? -1 : 1;
        draw();
        field.classList.remove("is-pull"); void field.offsetWidth; field.classList.add("is-pull");
        if (Math.abs(pos) >= GOAL) { finish(t); return; }
        feedback.textContent = "💪 " + NAMES[t] + " to‘g‘ri javob berdi — arqon " + (t === "1" ? "chapga" : "o‘ngga") + " siljidi!";
      } else {
        btn.classList.add("is-wrong");
        feedback.textContent = "😮 " + NAMES[t] + ", bu javob noto‘g‘ri! Keyingi savolga tayyorlaning.";
      }
      setTimeout(() => { if (!over) ask(t); }, right ? 900 : 1400);
    }
    function finish(t) {
      over = true;
      document.getElementById("tugWinText").textContent = (t === "1" ? "1-jamoa (Ko‘k jamoa)" : "2-jamoa (To‘q sariq jamoa)") + " g‘olib! Tabriklaymiz! 🎉";
      win.classList.remove("hidden");
      feedback.textContent = "🏆 " + NAMES[t] + " arqonni o‘z tomoniga tortib, bellashuvda g‘olib bo‘ldi! Ikkala jamoa ham barakalla!";
    }
    function reset() {
      pos = 0; over = false;
      win.classList.add("hidden");
      ["1", "2"].forEach((t) => {
        const panel = scene.querySelector('.tug-panel[data-team="' + t + '"]');
        teams[t] = { panel, q: panel.querySelector(".tug-q"), opts: panel.querySelector(".tug-opts"), scoreEl: panel.querySelector(".tug-score"), deck: shuffle(BANK.map((_, i) => i)), score: 0, busy: false };
        teams[t].scoreEl.textContent = "⭐ 0";
        ask(t);
      });
      draw();
    }
    document.getElementById("tugAgain").addEventListener("click", () => { reset(); feedback.textContent = "↻ Yangi bellashuv boshlandi! Omad, jamoalar!"; });
    reset();
  })();
  // 2-dars 8-bosqich: darsni yakunlash — yulduzcha bilan baholash, medallar, uyga vazifa, konfetti
  (function setupLesson2Final() {
    const stars = Array.from(document.querySelectorAll(".rate-star"));
    if (!stars.length) return;
    const scene = stars[0].parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const box = document.getElementById("l2FinalConfetti");
    const ROWS = ["Faollik", "Topshiriqlarni aniq bajarish", "Jamoada hamkorlik"];
    const PRAISE = ["Harakat qiling, keyingi safar albatta zo‘r bo‘ladi!", "Yaxshi! Yana ozgina harakat qilsak bo‘ladi.", "A’lo! Siz bugun zo‘r ishladingiz!"];
    const rating = [0, 0, 0];
    function confetti(count = 22) {
      const bits = ["⭐", "🎉", "✨", "🌟", "🟦", "🔺", "🟣"];
      for (let i = 0; i < count; i++) {
        const s = document.createElement("span");
        s.textContent = bits[i % bits.length];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        box.appendChild(s);
        setTimeout(() => s.remove(), 4200);
      }
    }
    function paint(r) {
      stars.filter((s) => Number(s.dataset.row) === r).forEach((s) => {
        const on = Number(s.dataset.star) <= rating[r];
        s.classList.toggle("is-on", on);
        s.setAttribute("aria-pressed", String(on));
      });
    }
    stars.forEach((star) => {
      star.addEventListener("click", () => {
        const r = Number(star.dataset.row), n = Number(star.dataset.star);
        rating[r] = rating[r] === n ? n - 1 : n;
        paint(r);
        star.classList.remove("is-pop"); void star.offsetWidth; star.classList.add("is-pop");
        const done = rating.filter(Boolean).length;
        if (done === 3) {
          const total = rating.reduce((a, b) => a + b, 0);
          feedback.textContent = "🌟 Baholash tugadi: " + total + " / 9 yulduzcha! " + (total >= 8 ? "Ajoyib natija! Endi medalingizni tanlang." : "Barakalla! Endi medal tanlang.");
          if (total >= 8) confetti(16);
        } else {
          feedback.textContent = "⭐ " + ROWS[r] + ": " + rating[r] + " yulduzcha. " + (rating[r] ? PRAISE[rating[r] - 1] : "") + " Baholangan: " + done + " / 3";
        }
      });
    });
    const medals = Array.from(scene.querySelectorAll(".l2-medal"));
    medals.forEach((medal) => {
      medal.addEventListener("click", () => {
        medals.forEach((other) => {
          const on = other === medal;
          other.classList.toggle("is-selected", on);
          other.classList.toggle("is-dim", !on);
          other.setAttribute("aria-pressed", String(on));
        });
        feedback.textContent = medal.dataset.say;
        confetti(medal.dataset.medal === "oltin" ? 24 : 10);
      });
    });
    scene.querySelector(".l2-ribbon").addEventListener("click", () => {
      feedback.textContent = "🎗 Faol o‘quvchilar rag‘batlantirildi! Bugun hammangiz zo‘r ishladingiz!";
      confetti(14);
    });
    scene.querySelectorAll(".hw-shape").forEach((shape) => {
      shape.addEventListener("click", () => {
        shape.classList.remove("is-pop"); void shape.offsetWidth; shape.classList.add("is-pop");
        feedback.textContent = "✏️ Bu — " + shape.dataset.name + ". Uni daftaringizga chizib, nomini yozing!";
      });
    });
    const sign = scene.querySelector(".l2-sign");
    sign.addEventListener("click", () => {
      sign.classList.remove("is-wave"); void sign.offsetWidth; sign.classList.add("is-wave");
      confetti(30);
      feedback.textContent = "👋 Darsimiz yakunlandi! Faol ishtirokingiz uchun rahmat! Uycha tugmasini bosib, Kuzgi sayohat xaritasiga qayting.";
    });
    // sahifa ochilganda kichik bayram
    new MutationObserver(() => { if (!page.classList.contains("hidden")) setTimeout(() => confetti(14), 300); }).observe(page, { attributes: true, attributeFilter: ["class"] });
  })();
  // 3-dars 1-bosqich: manzaradagi shakllarni nomlash va «Shakllarni izla» o'yini
  (function setupSceneHunt() {
    document.querySelectorAll(".scene-hunt").forEach((hunt) => {
    const scene = hunt.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const scoreEl = scene.querySelector(".scene-hunt-score") || document.getElementById("sceneHuntScore");
    const shapes = Array.from(scene.querySelectorAll(".scene-shape"));
    const ALL_TYPES = Object.assign({ circle: "doira", tri: "uchburchak", kvadrat: "kvadrat", rect: "to‘g‘ri to‘rtburchak", trap: "trapetsiya" }, JSON.parse(scene.dataset.huntTypes || "{}"));
    const TYPES = {};
    Object.keys(ALL_TYPES).forEach((t) => { if (shapes.some((s) => s.dataset.type === t)) TYPES[t] = ALL_TYPES[t]; });
    const seen = new Set();
    let game = null;
    const tick = (key, on) => scene.querySelector('.scene-tick[data-key="' + key + '"]').classList.toggle("is-on", on);
    function clearMarks() { shapes.forEach((s) => s.classList.remove("is-active")); scene.querySelectorAll(".scene-tick").forEach((t) => t.classList.remove("is-on")); }
    function askType() {
      const type = game.order[game.t];
      const total = shapes.filter((s) => s.dataset.type === type).length;
      game.found = new Set();
      clearMarks();
      hunt.textContent = "Toping: " + TYPES[type] + " (0/" + total + ")";
      feedback.textContent = scene.dataset.huntAsk ? scene.dataset.huntAsk.replace("{t}", TYPES[type]).replace("{n}", total) : "🔎 Manzaradagi hamma " + TYPES[type] + "larni toping! Jami " + total + " ta.";
    }
    function startGame() {
      const order = Object.keys(TYPES).sort(() => Math.random() - 0.5);
      game = { order, t: 0, score: 0, miss: 0, found: new Set() };
      hunt.classList.add("is-running");
      scoreEl.classList.remove("hidden");
      scoreEl.textContent = "⭐ 0 / " + shapes.length;
      askType();
    }
    function huntClick(s) {
      const type = game.order[game.t];
      if (game.found.has(s.dataset.key)) { feedback.textContent = "Bu shaklni allaqachon topdingiz! Boshqasini izlang."; return; }
      if (s.dataset.type !== type) {
        game.miss++;
        s.classList.remove("is-wrong"); void s.offsetWidth; s.classList.add("is-wrong");
        setTimeout(() => s.classList.remove("is-wrong"), 500);
        feedback.textContent = "🤔 Bu — " + TYPES[s.dataset.type] + ". Bizga " + TYPES[type] + " kerak!";
        return;
      }
      game.found.add(s.dataset.key);
      game.score++;
      tick(s.dataset.key, true);
      scoreEl.textContent = "⭐ " + game.score + " / " + shapes.length;
      const total = shapes.filter((x) => x.dataset.type === type).length;
      hunt.textContent = "Toping: " + TYPES[type] + " (" + game.found.size + "/" + total + ")";
      if (game.found.size < total) { feedback.textContent = "✅ To‘g‘ri! " + s.dataset.say + " Yana " + (total - game.found.size) + " ta qoldi."; return; }
      game.t++;
      if (game.t >= game.order.length) {
        feedback.textContent = (scene.dataset.huntDone || "🏆 Barakalla! Manzaradagi hamma shakllarni topdingiz!") + " Xatolar: " + game.miss + ". Endi → tugmasi bilan davom eting.";
        hunt.textContent = "↻ Yana o‘ynash";
        hunt.classList.remove("is-running");
        game = null;
        return;
      }
      const msg = "🎉 Hamma " + TYPES[type] + "lar topildi! ";
      askType();
      feedback.textContent = msg + feedback.textContent;
    }
    shapes.forEach((s) => {
      s.addEventListener("click", () => {
        if (game) { huntClick(s); return; }
        shapes.forEach((x) => x.classList.toggle("is-active", x === s));
        seen.add(s.dataset.key);
        feedback.textContent = "🔷 " + s.dataset.say + (seen.size === shapes.length ? " 🎉 Hamma shakllar bilan tanishdingiz! Endi «🔎 Shakllarni izla!» tugmasini bosing." : " (" + seen.size + " / " + shapes.length + ")");
      });
    });
    hunt.addEventListener("click", startGame);
    });
  })();
  // 3-dars 2-bosqich: stoldagi shakllarni doskadagi chiziqli joylarga surib, kuz manzarasini yaratish
  (function setupProblemScene() {
    const scoreEl = document.getElementById("mvScore");
    if (!scoreEl) return;
    const scene = scoreEl.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const W = 1671, H = 941;
    const TYPE = { circle: "doira", tri: "uchburchak", sq: "kvadrat", rect: "to‘g‘ri to‘rtburchak" };
    const targets = Array.from(scene.querySelectorAll(".mv-target")).map((el) => {
      const l = parseFloat(el.style.left) / 100 * W, t = parseFloat(el.style.top) / 100 * H;
      const w = parseFloat(el.style.width) / 100 * W, h = parseFloat(el.style.height) / 100 * H;
      return { el, key: el.dataset.key, type: el.dataset.type, color: el.dataset.color, name: el.dataset.name, x1: l, y1: t, x2: l + w, y2: t + h, piece: null };
    });
    const toScene = (e) => { const r = scene.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
    const filled = () => targets.filter((t) => t.piece).length;
    function setBox(p, x1, y1, x2, y2) {
      p.style.left = ((x1 + x2) / 2 / W * 100) + "%"; p.style.top = ((y1 + y2) / 2 / H * 100) + "%";
      p.style.width = ((x2 - x1) / W * 100) + "%"; p.style.height = ((y2 - y1) / H * 100) + "%";
    }
    function targetAt(x, y) {
      return targets.filter((t) => x >= t.x1 - 15 && x <= t.x2 + 15 && y >= t.y1 - 15 && y <= t.y2 + 15)
        .sort((a, b) => (a.x2 - a.x1) * (a.y2 - a.y1) - (b.x2 - b.x1) * (b.y2 - b.y1))[0] || null;
    }
    function check(t, src) {
      if (t.piece) return "Bu joy allaqachon to‘ldirilgan!";
      if (t.type !== src.dataset.type) return "🤔 " + t.name + " uchun " + TYPE[t.type] + " kerak, bu esa — " + TYPE[src.dataset.type] + ".";
      if (t.color && t.color !== src.dataset.color) return "🎨 Shakl to‘g‘ri, lekin rangi mos emas! " + t.name + " uchun boshqa rangli " + TYPE[t.type] + " kerak.";
      return "";
    }
    function place(t, src, p) {
      t.piece = p;
      p.dataset.key = t.key;
      p.classList.add("is-placed");
      setBox(p, t.x1, t.y1, t.x2, t.y2);
      const n = filled();
      scoreEl.textContent = "⭐ " + n + " / " + targets.length;
      if (n === targets.length) {
        scene.querySelectorAll(".mv-piece").forEach((x) => x.classList.add("is-shine"));
        feedback.textContent = "🏆 Barakalla! Muammo hal bo‘ldi: doiradan quyosh va daraxt, uchburchakdan tom va archa, kvadratdan devor va deraza, to‘g‘ri to‘rtburchakdan daraxt tanasi yasaldi!";
      } else {
        feedback.textContent = "✅ To‘g‘ri! " + t.name + " — " + TYPE[t.type] + "dan yasaladi. Joylashtirildi: " + n + " / " + targets.length;
      }
    }
    function flash(t, msg) {
      t.el.classList.remove("is-wrong"); void t.el.offsetWidth; t.el.classList.add("is-wrong");
      setTimeout(() => t.el.classList.remove("is-wrong"), 500);
      feedback.textContent = msg;
    }
    scene.querySelectorAll(".mv-src").forEach((src) => {
      src.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const id = e.pointerId;
        const s0 = toScene(e);
        const r = src.getBoundingClientRect(), sr = scene.getBoundingClientRect();
        const pw = r.width / sr.width * W * 0.8, ph = r.height / sr.height * H * 0.8;
        const p = document.createElement("div");
        p.className = "mv-piece shape-" + src.dataset.type + " is-drag";
        p.style.setProperty("--c", src.dataset.color);
        p.style.visibility = "hidden";
        setBox(p, s0.x - pw / 2, s0.y - ph / 2, s0.x + pw / 2, s0.y + ph / 2);
        scene.appendChild(p);
        let moved = false, hover = null;
        const move = (ev) => {
          if (ev.pointerId !== id) return;
          const s = toScene(ev);
          if (!moved && Math.hypot(s.x - s0.x, s.y - s0.y) < 5) return;
          moved = true;
          p.style.visibility = "";
          p.style.left = (s.x / W * 100) + "%"; p.style.top = (s.y / H * 100) + "%";
          if (hover) hover.el.classList.remove("is-hover");
          hover = targetAt(s.x, s.y);
          if (hover && !hover.piece) hover.el.classList.add("is-hover"); else hover = null;
        };
        const up = (ev) => {
          if (ev.pointerId !== id) return;
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", up);
          if (hover) hover.el.classList.remove("is-hover");
          p.classList.remove("is-drag");
          if (!moved) {
            // bosish: mos keladigan birinchi bo'sh joyga qo'yamiz
            const t = targets.find((x) => !x.piece && !check(x, src));
            if (t) { p.style.visibility = ""; place(t, src, p); }
            else { p.remove(); feedback.textContent = "«" + src.dataset.name + "» uchun bo‘sh joy qolmadi. Boshqa shaklni tanlang!"; }
            return;
          }
          const s = toScene(ev);
          const t = ev.type === "pointerup" ? targetAt(s.x, s.y) : null;
          if (!t) { p.remove(); feedback.textContent = "Shaklni doskadagi chiziqli joyga olib boring!"; return; }
          const err = check(t, src);
          if (err) { p.remove(); flash(t, err); return; }
          place(t, src, p);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
      });
    });
    scene.addEventListener("click", (e) => {
      const p = e.target.closest && e.target.closest(".mv-piece.is-placed");
      if (!p) return;
      const t = targets.find((x) => x.piece === p);
      if (t) feedback.textContent = "🔷 " + t.name + " — " + TYPE[t.type] + ".";
    });
    document.getElementById("mvReset").addEventListener("click", () => {
      scene.querySelectorAll(".mv-piece").forEach((p) => p.remove());
      targets.forEach((t) => { t.piece = null; });
      scoreEl.textContent = "⭐ 0 / " + targets.length;
      feedback.textContent = "↻ Doska tozalandi. Qaytadan boshlang!";
    });
  })();
  // 3-dars 3-bosqich: «Xatoni top» o'yini va «Sehrli qog'oz» metodi
  (function setupFindMistake() {
    const scoreEl = document.getElementById("xtScore");
    if (!scoreEl) return;
    const scene = scoreEl.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const WHY = {
      1: "Chapdagi rasmda qog‘oz shoshib, qiyshiq va notekis qirqilgan. O‘ngdagi rasmda esa chiziq bo‘ylab tekis qirqilgan.",
      2: "Chapdagi rasmda qog‘ozning chetlari bir-biriga mos tushmagan. O‘ngdagi rasmda chetlar teng, buklangan joy tekis."
    };
    const solved = new Set();
    let miss = 0;
    scene.querySelectorAll(".xt-card").forEach((card) => {
      card.addEventListener("click", () => {
        const r = card.dataset.row;
        if (solved.has(r)) { feedback.textContent = (card.dataset.kind === "bad" ? "❌ " : "✅ ") + WHY[r]; return; }
        if (card.dataset.kind === "good") {
          miss++;
          card.classList.remove("is-wrong"); void card.offsetWidth; card.classList.add("is-wrong");
          feedback.textContent = "🤔 Bu rasmda hammasi to‘g‘ri bajarilgan. Diqqat bilan qarang — xato boshqa rasmda!";
          return;
        }
        solved.add(r);
        scene.querySelectorAll('.xt-card[data-row="' + r + '"]').forEach((c) => c.classList.add(c.dataset.kind === "bad" ? "is-bad" : "is-good"));
        scene.querySelectorAll('.xt-cover[data-row="' + r + '"]').forEach((c) => c.classList.add("is-open"));
        scoreEl.textContent = "⭐ " + solved.size + " / 2";
        feedback.textContent = "🔎 Topdingiz! " + WHY[r] + (solved.size === 2 ? " 🎉 Ikkala xatoni ham topdingiz!" : " Endi keyingi qatordagi xatoni toping.");
      });
    });
    scene.querySelectorAll(".sq-step").forEach((step) => {
      step.addEventListener("click", () => {
        scene.querySelectorAll(".sq-step").forEach((s) => s.classList.toggle("is-active", s === step));
        feedback.textContent = "✂️ " + step.dataset.say;
      });
    });
    const guessed = new Set();
    scene.querySelectorAll(".sq-magic").forEach((magic) => {
      const r = magic.dataset.row;
      const pick = scene.querySelector('.sq-pick[data-row="' + r + '"]');
      const [right, ...rest] = magic.dataset.opts.split("|");
      magic.addEventListener("click", () => {
        scene.querySelectorAll(".sq-pick").forEach((p) => p.classList.add("hidden"));
        pick.innerHTML = "<p>Qanday shakl chiqadi?</p>";
        [right, ...rest].sort(() => Math.random() - 0.5).forEach((opt) => {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = opt;
          b.addEventListener("click", () => {
            if (opt !== right) {
              b.classList.remove("is-wrong"); void b.offsetWidth; b.classList.add("is-wrong");
              feedback.textContent = "🤔 Yo‘q, " + opt.toLowerCase() + " chiqmaydi. Qadamlarni qaytadan ko‘rib chiqing va yana taxmin qiling!";
              return;
            }
            pick.classList.add("hidden");
            magic.classList.add("is-open");
            guessed.add(r);
            feedback.textContent = "🪄 Sehr! To‘g‘ri taxmin — " + right.toLowerCase() + " hosil bo‘ldi!" + (guessed.size === 2 ? " 🎉 Ikkala sehrli qog‘ozni ham ochdingiz!" : " Endi ikkinchi sehrli qog‘ozni oching.");
          });
          pick.appendChild(b);
        });
        pick.classList.remove("hidden");
        feedback.textContent = "🪄 Qadamlarga qarang va taxmin qiling: qirqgandan keyin qanday shakl hosil bo‘ladi?";
      });
    });
  })();
  // 3-dars 4-bosqich 2/2: «Manzara tarkibi» kartochkalari namunadagi qismlarni yoritadi (va aksincha)
  (function setupPictureParts() {
    new Set(Array.from(document.querySelectorAll(".pic-card"), (c) => c.parentElement)).forEach((scene) => {
    const cards = Array.from(scene.querySelectorAll(".pic-card"));
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const doneMsg = scene.dataset.picDone || " 🎉 Manzaraning hamma qismlarini o‘rgandingiz!";
    const seen = new Set();
    function show(part, el) {
      scene.querySelectorAll(".pic-mark").forEach((m) => m.classList.toggle("is-on", m.dataset.part === part));
      cards.forEach((c) => c.classList.toggle("is-active", c.dataset.part === part));
      const card = cards.find((c) => c.dataset.part === part);
      if (!card) { feedback.textContent = el.dataset.say || ""; return; }
      card.classList.add("is-seen");
      seen.add(part);
      feedback.textContent = card.dataset.say + (seen.size === cards.length ? doneMsg : " (" + seen.size + " / " + cards.length + ")");
    }
    scene.querySelectorAll(".pic-card, .pic-part").forEach((el) => el.addEventListener("click", () => show(el.dataset.part, el)));
    });
  })();
  // 3-dars 6-bosqich: Amaliy ish — shakllarni ish maydoniga surib, uycha, daraxtlar va quyoshli manzara yaratamiz
  (function setupLandscape() {
    const LS = {
      uy: {
        W: 1672, H: 941, B: { x1: 470, y1: 382, x2: 1143, y2: 873 },
        slots: [
      { id: "wall", step: 1, shape: "sq", cx: 805, cy: 705, w: 180, h: 170, c: "#ffd43b", z: 5, say: "uy devori (kvadrat)" },
      { id: "roof", step: 1, shape: "tri", cx: 805, cy: 560, w: 230, h: 120, c: "#e53935", z: 6, say: "uy tomi (uchburchak)" },
      { id: "door", step: 2, shape: "rect", cx: 845, cy: 738, w: 50, h: 104, c: "#8d5a2b", z: 7, say: "eshik (to‘g‘ri to‘rtburchak)" },
      { id: "window", step: 2, shape: "sq", cx: 763, cy: 680, w: 54, h: 54, c: "#42a5f5", z: 7, say: "deraza (kichik kvadrat)" },
      { id: "trunkL", step: 3, shape: "rect", cx: 590, cy: 745, w: 28, h: 100, c: "#8d5a2b", z: 5, say: "daraxt tanasi (to‘g‘ri to‘rtburchak)" },
      { id: "crownL", step: 3, shape: "circle", cx: 590, cy: 640, w: 120, h: 120, c: "#ff8a1f", z: 6, say: "daraxt toji (doira)" },
      { id: "trunkR", step: 3, shape: "rect", cx: 1040, cy: 752, w: 28, h: 86, c: "#8d5a2b", z: 5, say: "daraxt tanasi (to‘g‘ri to‘rtburchak)" },
      { id: "crownR", step: 3, shape: "half", cx: 1040, cy: 672, w: 150, h: 76, c: "#ffd43b", z: 6, say: "daraxt toji (yarimdoira)" },
      { id: "sun", step: 4, shape: "circle", cx: 560, cy: 470, w: 90, h: 90, c: "#ffc928", z: 5, say: "quyosh (doira)" }
  ],
        steps: [
          { kind: "slots", say: "1-qadam: Uycha shakllarini tayyorlang — devor uchun katta kvadrat, tom uchun uchburchak." },
          { kind: "slots", say: "2-qadam: Uycha detallarini yopishtiring — eshik (to‘g‘ri to‘rtburchak) va deraza (kichik kvadrat)." },
          { kind: "slots", say: "3-qadam: Daraxtlarni joylashtiring — tanasi to‘g‘ri to‘rtburchak, toji doira yoki yarimdoira." },
          { kind: "slots", say: "4-qadam: Quyoshni tayyorlab, osmonga — yuqori burchakka qo‘shing (doira)." },
          { kind: "final", say: "5-qadam: Barcha qismlarni fon qog‘ozga tartibli yopishtirib, manzara hosil qiling!" }
        ],
        fon: "🖼 Asos qog‘oz (fon) ish maydoniga qo‘yildi: osmon va yashil o‘tloq. Endi shakllarni yopishtiramiz!",
        fonAsk: " Avval «Asos qog‘oz (fon)»ni bosing!",
        win: "🏆 Barakalla! Uycha, daraxtlar va quyoshli manzarangiz tayyor! Siz haqiqiy usta ekansiz!",
        bits: ["🍂", "🍁", "⭐", "🌟", "🎉"]
      },
      kema: {
        W: 1671, H: 941, B: { x1: 520, y1: 285, x2: 1140, y2: 705 },
        slots: [
          { id: "sun", step: 3, shape: "circle", cx: 1065, cy: 385, w: 70, h: 70, c: "#ffd43b", z: 5, say: "quyosh (doira)" },
          { id: "cloud", step: 3, shape: "half", cx: 630, cy: 385, w: 120, h: 50, c: "#ffffff", z: 5, say: "bulut (yarimdoira)" },
          { id: "mast", step: 3, shape: "rect", cx: 830, cy: 468, w: 14, h: 170, c: "#8d5a2b", z: 5, say: "machta (ingichka to‘g‘ri to‘rtburchak)" },
          { id: "flag", step: 3, shape: "sq", cx: 857, cy: 398, w: 40, h: 32, c: "#e53935", z: 6, say: "bayroqcha (kvadrat)" },
          { id: "sail1", step: 3, shape: "tri", cx: 774, cy: 482, w: 100, h: 126, c: "#ff4fa3", z: 6, say: "katta yelkan (uchburchak)" },
          { id: "sail2", step: 3, shape: "tri", cx: 885, cy: 492, w: 88, h: 106, c: "#3fbf4a", z: 6, say: "kichik yelkan (uchburchak)" },
          { id: "hull", step: 3, shape: "trap", cx: 830, cy: 580, w: 300, h: 68, c: "#ff8a1f", z: 6, say: "kema korpusi (trapetsiya)" },
          { id: "p1", step: 3, shape: "circle", cx: 770, cy: 574, w: 28, h: 28, c: "#42a5f5", z: 7, say: "illyuminator (doira)" },
          { id: "p2", step: 3, shape: "circle", cx: 830, cy: 574, w: 28, h: 28, c: "#42a5f5", z: 7, say: "illyuminator (doira)" },
          { id: "p3", step: 3, shape: "circle", cx: 890, cy: 574, w: 28, h: 28, c: "#42a5f5", z: 7, say: "illyuminator (doira)" },
          { id: "wave1", step: 4, shape: "wave", cx: 830, cy: 622, w: 600, h: 60, c: "#2f80ed", z: 8, say: "to‘lqin (qog‘oz tasma)" },
          { id: "wave2", step: 4, shape: "wave", cx: 830, cy: 668, w: 600, h: 60, c: "#64b5f6", z: 9, say: "to‘lqin (qog‘oz tasma)" }
        ],
        steps: [
          { kind: "bg", say: "1-qadam: Ko‘k kartonni fon sifatida joylashtiring — chapdagi «Ko‘k rangli karton (fon)»ni bosing." },
          { kind: "any", say: "2-qadam: Shakllarni yelimlamasdan joylashtirib ko‘ring — surib, joyini tanlang." },
          { kind: "slots", say: "3-qadam: Korpus (trapetsiya), illyuminatorlar (doiralar), machta (to‘g‘ri to‘rtburchak) va yelkanlarni (uchburchaklar) joylashtiring." },
          { kind: "slots", say: "4-qadam: Qog‘oz tasmalaridan to‘lqinlar yasab, pastki qismga joylashtiring." },
          { kind: "all", say: "5-qadam: Barcha qismlar to‘g‘ri joylashganini tekshiring." },
          { kind: "final", say: "6-qadam: Shakllarni ehtiyotkorlik bilan yopishtiring — kemacha tayyor!" }
        ],
        fon: "🟦 Ko‘k karton fon sifatida joylashtirildi: osmon va dengiz. Endi shakllarni qo‘yamiz!",
        fonAsk: " Avval «Ko‘k rangli karton (fon)»ni bosing!",
        win: "🏆 Barakalla! To‘lqinlar uzra suzayotgan kemachangiz tayyor! Siz haqiqiy usta ekansiz!",
        bits: ["⛵", "🌊", "⭐", "🌟", "🎉"]
      }
    };
    document.querySelectorAll(".ls-board").forEach((board) => {
    const scene = board.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const C = LS[scene.dataset.ls || "uy"];
    const W = C.W, H = C.H;
    const B = C.B;
    const SIZE = { sq: [80, 80], rect: [110, 46], tri: [90, 80], circle: [80, 80], half: [110, 55], trap: [130, 48], wave: [180, 40] };
    const NAMES = { sq: "kvadrat", rect: "to‘g‘ri to‘rtburchak", tri: "uchburchak", circle: "doira", half: "yarimdoira", trap: "trapetsiya", wave: "to‘lqin tasmasi" };
    const slots = C.slots.map((x) => Object.assign({}, x));
    const NSTEP = C.steps.length;
    const pct = (v, t) => (v / t * 100) + "%";
    function place(el, cx, cy, w, h) { el.style.left = pct(cx - w / 2, W); el.style.top = pct(cy - h / 2, H); el.style.width = pct(w, W); el.style.height = pct(h, H); }
    slots.forEach((s) => {
      const g = document.createElement("span");
      g.className = "ls-ghost shape-" + s.shape;
      g.dataset.step = s.step;
      place(g, s.cx, s.cy, s.w, s.h);
      g.style.zIndex = 3;
      scene.insertBefore(g, board.nextSibling);
      s.ghost = g; s.piece = null;
    });
    const progress = scene.querySelector(".ls-progress");
    const bg = board.querySelector(".ls-bg");
    const filled = () => slots.filter((s) => s.piece).length;
    let won = false;
    function stepDone(k) {
      const st = C.steps[k - 1], on = bg.classList.contains("is-on"), all = filled() === slots.length;
      if (st.kind === "slots") return slots.filter((s) => s.step === k).every((s) => s.piece);
      if (st.kind === "bg") return on;
      if (st.kind === "any") return !!scene.querySelector(".ls-piece");
      if (st.kind === "all") return all;
      return all && on;
    }
    function update(msg) {
      const n = filled();
      progress.textContent = "⭐ " + n + " / " + slots.length;
      const all = n === slots.length;
      board.classList.toggle("is-win", all);
      if (all && !won) {
        won = true;
        bg.classList.add("is-on");
        feedback.textContent = C.win;
        confetti();
      } else {
        if (!all) won = false;
        if (msg) feedback.textContent = msg;
      }
      for (let k = 1; k <= NSTEP; k++) scene.querySelector('.ls-done[data-step="' + k + '"]').classList.toggle("is-on", stepDone(k));
    }
    function confetti() {
      const box = document.createElement("div");
      box.className = "final-confetti";
      for (let i = 0; i < 26; i++) {
        const s = document.createElement("span");
        s.textContent = C.bits[i % C.bits.length];
        s.style.left = (Math.random() * 96) + "%";
        s.style.animationDuration = (2 + Math.random() * 2) + "s";
        s.style.animationDelay = (Math.random() * .8) + "s";
        box.appendChild(s);
      }
      scene.appendChild(box);
      setTimeout(() => box.remove(), 5000);
    }
    function toScene(e) {
      const r = scene.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
    }
    function setPos(p, x, y) {
      p.dataset.x = x; p.dataset.y = y;
      place(p, x, y, Number(p.dataset.w), Number(p.dataset.h));
    }
    function makePiece(shape, color) {
      const p = document.createElement("div");
      const [w, h] = SIZE[shape];
      p.className = "cmp-piece ls-piece shape-" + shape;
      p.dataset.shape = shape; p.dataset.w = w; p.dataset.h = h;
      p.style.setProperty("--c", color);
      p.style.zIndex = 9;
      p.setAttribute("role", "img");
      p.setAttribute("aria-label", NAMES[shape]);
      scene.appendChild(p);
      p.addEventListener("pointerdown", (e) => { e.preventDefault(); startDrag(p, e, false); });
      return p;
    }
    function release(p) { slots.forEach((s) => { if (s.piece === p) s.piece = null; }); }
    function snap(p, s) {
      release(p);
      s.piece = p;
      p.dataset.w = s.w; p.dataset.h = s.h;
      p.style.setProperty("--c", s.c);
      p.style.zIndex = s.z;
      setPos(p, s.cx, s.cy);
      p.classList.remove("is-snap"); void p.offsetWidth; p.classList.add("is-snap");
    }
    const cap = (t) => t[0].toUpperCase() + t.slice(1);
    function drop(p, x, y, fresh) {
      const inside = x > B.x1 && x < B.x2 && y > B.y1 && y < B.y2;
      if (!inside) {
        release(p); p.remove();
        update(fresh ? "Shaklni ish maydoniga (oq varaqqa) olib boring!" : "🗑 Shakl ish maydonidan olib tashlandi.");
        return;
      }
      const near = slots.filter((s) => s.shape === p.dataset.shape && (!s.piece || s.piece === p) && Math.hypot(s.cx - x, s.cy - y) < Math.max(s.w, s.h) * .55 + 40)
        .sort((a, b) => Math.hypot(a.cx - x, a.cy - y) - Math.hypot(b.cx - x, b.cy - y));
      if (near.length) { snap(p, near[0]); update("✅ " + cap(near[0].say) + " o‘z joyiga yopishtirildi!"); return; }
      release(p);
      const [w, h] = SIZE[p.dataset.shape];
      p.dataset.w = w; p.dataset.h = h; p.style.zIndex = 9;
      setPos(p, x, y);
      const other = slots.find((s) => !s.piece && Math.hypot(s.cx - x, s.cy - y) < Math.max(s.w, s.h) * .55 + 20);
      update(other ? "🤔 Bu joyga " + NAMES[p.dataset.shape] + " emas, " + other.say + " kerak!" : "🎨 " + cap(NAMES[p.dataset.shape]) + " ish maydoniga qo‘yildi. Chiziqli joyga yaqin olib borsangiz, yopishib qoladi!");
    }
    function startDrag(p, e, fresh, onTap) {
      const id = e.pointerId;
      let moved = false;
      const s0 = toScene(e);
      const ox = fresh ? 0 : Number(p.dataset.x) - s0.x, oy = fresh ? 0 : Number(p.dataset.y) - s0.y;
      p.classList.add("is-drag");
      const move = (ev) => {
        if (ev.pointerId !== id) return;
        const s = toScene(ev);
        if (!moved && Math.hypot(s.x - s0.x, s.y - s0.y) < 4) return;
        moved = true;
        p.style.visibility = "";
        setPos(p, s.x + ox, s.y + oy);
      };
      const up = (ev) => {
        if (ev.pointerId !== id) return;
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        p.classList.remove("is-drag");
        if (!moved) { if (onTap && ev.type === "pointerup") onTap(); else if (fresh) p.remove(); return; }
        if (ev.type === "pointercancel") { drop(p, -1, -1, fresh); return; }
        drop(p, Number(p.dataset.x), Number(p.dataset.y), fresh);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    }
    function tapPlace(p, shape) {
      const s = slots.find((sl) => sl.shape === shape && !sl.piece);
      p.style.visibility = "";
      if (s) { snap(p, s); update("✅ " + cap(s.say) + " joyiga qo‘yildi! Uni surib, boshqa joyga ham ko‘chirishingiz mumkin."); }
      else { p.remove(); update("Bu shakl uchun bo‘sh joy qolmadi. Shaklni surib, xohlagan joyingizga qo‘yishingiz mumkin!"); }
    }
    scene.querySelectorAll(".ls-src").forEach((src) => {
      src.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const s0 = toScene(e);
        const p = makePiece(src.dataset.shape, src.dataset.color);
        setPos(p, s0.x, s0.y);
        p.style.visibility = "hidden";
        startDrag(p, e, true, () => tapPlace(p, src.dataset.shape));
      });
      src.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        tapPlace(makePiece(src.dataset.shape, src.dataset.color), src.dataset.shape);
      });
    });
    function toggleFon(on) {
      const v = bg.classList.toggle("is-on", on);
      update(v ? C.fon : "🖼 Fon olib tashlandi.");
    }
    scene.querySelector(".ls-fon").addEventListener("click", () => toggleFon());
    let lit = 0;
    scene.querySelectorAll(".ls-step").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = Number(btn.dataset.step);
        clearTimeout(lit);
        scene.querySelectorAll(".ls-step").forEach((b) => b.classList.toggle("is-on", b === btn));
        const kind = C.steps[k - 1].kind;
        const mine = (s) => kind === "slots" ? s.step === k : (kind === "bg" ? false : !s.piece);
        slots.forEach((s) => s.ghost.classList.toggle("is-lit", mine(s)));
        const left = slots.filter((s) => mine(s) && !s.piece);
        feedback.textContent = C.steps[k - 1].say + (stepDone(k) ? " ✅ Bu qadam bajarilgan!" : (left.length ? " Yonib turgan joylarga " + [...new Set(left.map((s) => s.say))].join(", ") + " qo‘ying." : ""));
        if ((kind === "final" || kind === "bg") && !bg.classList.contains("is-on")) feedback.textContent += C.fonAsk;
        lit = setTimeout(() => { slots.forEach((s) => s.ghost.classList.remove("is-lit")); scene.querySelectorAll(".ls-step").forEach((b) => b.classList.remove("is-on")); }, 4000);
      });
    });
    scene.querySelector(".ls-ghostbtn").addEventListener("click", () => {
      const off = scene.classList.toggle("ls-noghost");
      feedback.textContent = off ? "👁 Chiziqlar yashirildi. Endi o‘zingiz joylashtirib ko‘ring!" : "👁 Chiziqlar ko‘rsatildi.";
    });
    scene.querySelector(".ls-sample").addEventListener("click", () => {
      bg.classList.add("is-on");
      slots.filter((s) => !s.piece).forEach((s, i) => setTimeout(() => {
        if (s.piece) return;
        snap(makePiece(s.shape, s.c), s);
        update("✨ Namuna: " + s.say + "…");
      }, i * 260));
    });
    scene.querySelector(".ls-clear").addEventListener("click", () => {
      scene.querySelectorAll(".ls-piece").forEach((p) => p.remove());
      slots.forEach((s) => { s.piece = null; });
      bg.classList.remove("is-on");
      won = false;
      update("🗑 Ish maydoni tozalandi. Qaytadan boshlang!");
    });
    update();
    });
  })();
  // 3-dars 7-bosqich: «Xotira sinovi» — manzara 5 soniya ko'rsatiladi, yashiriladi, so'ng 3 ta savol
  (function setupMemoryGame() {
    const startBtn = document.querySelector(".mem-start");
    if (!startBtn) return;
    const scene = startBtn.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const cover = scene.querySelector(".mem-cover");
    const hiddenBtn = scene.querySelector(".mem-hidden");
    const time = startBtn.querySelector(".mem-time");
    const score = scene.querySelector(".mem-score");
    const opts = Array.from(scene.querySelectorAll(".mem-opt"));
    const solved = new Set();
    let state = "idle", timer = 0, tries = 0;
    function setState(s) {
      state = s;
      scene.dataset.mem = s;
      cover.classList.toggle("is-on", s === "hidden");
      hiddenBtn.classList.toggle("is-on", s === "hidden");
      startBtn.classList.toggle("is-running", s === "showing");
    }
    function tick(n) {
      if (page.classList.contains("hidden")) { reset(); return; }
      if (n === 0) {
        time.textContent = "⏰ Vaqt tugadi!";
        setState("hidden");
        feedback.textContent = "🙈 Manzara yashirildi! Endi o‘ngdagi 3 ta savolga javob bering. Eslay olasizmi?";
        return;
      }
      time.textContent = "⏳ " + n + " soniya";
      feedback.textContent = "👀 Diqqat bilan qarang va yodda saqlang: daraxtlar, uychaning tomi, quyoshning rangi… (" + n + ")";
      timer = setTimeout(() => tick(n - 1), 1000);
    }
    function start() {
      clearTimeout(timer);
      setState("showing");
      tick(5);
    }
    function reset(msg) {
      clearTimeout(timer);
      solved.clear(); tries = 0;
      opts.forEach((o) => o.classList.remove("is-right", "is-wrong", "is-dim"));
      scene.querySelectorAll(".mem-ok").forEach((b) => b.classList.remove("is-on"));
      score.textContent = "⭐ 0 / 3";
      time.textContent = "▶ 5 soniya";
      setState("idle");
      if (msg) feedback.textContent = msg;
    }
    function confetti() {
      const box = document.createElement("div");
      box.className = "final-confetti";
      for (let i = 0; i < 24; i++) {
        const s = document.createElement("span");
        s.textContent = ["🧠", "⭐", "🍂", "🎉", "🌟"][i % 5];
        s.style.left = (Math.random() * 96) + "%";
        s.style.animationDuration = (2 + Math.random() * 2) + "s";
        s.style.animationDelay = (Math.random() * .8) + "s";
        box.appendChild(s);
      }
      scene.appendChild(box);
      setTimeout(() => box.remove(), 5000);
    }
    startBtn.addEventListener("click", () => {
      if (state === "showing") { feedback.textContent = "👀 Hali vaqt bor — manzaraga diqqat bilan qarang!"; return; }
      if (solved.size) reset();
      start();
    });
    cover.addEventListener("click", () => {
      feedback.textContent = "🙈 Manzara yashirilgan! Savollarga xotiradan javob bering. Yana ko‘rmoqchi bo‘lsangiz, «↻ Qaytadan»ni bosing.";
    });
    hiddenBtn.addEventListener("click", () => {
      feedback.textContent = state === "hidden"
        ? "❓ Manzara yashirildi! Eslang: nechta daraxt bor edi? Uychaning tomi qanday edi? Quyosh qaysi rangda edi?"
        : "❓ Bu yerda manzara yashiriladi. Avval «▶ 5 soniya» tugmasini bosib, manzarani yodda saqlang!";
    });
    opts.forEach((o) => {
      o.addEventListener("click", () => {
        const q = o.dataset.q;
        const row = opts.filter((x) => x.dataset.q === q);
        const pre = state === "idle" ? "💡 Avval «▶ 5 soniya»ni bosib o‘ynasangiz, qiziqroq bo‘ladi! " : "";
        tries++;
        if (o.dataset.right) {
          row.forEach((x) => { x.classList.remove("is-wrong"); x.classList.toggle("is-dim", x !== o); });
          o.classList.add("is-right");
          solved.add(q);
          scene.querySelector('.mem-ok[data-q="' + q + '"]').classList.add("is-on");
          score.textContent = "⭐ " + solved.size + " / 3";
          if (solved.size === 3) {
            clearTimeout(timer);
            setState("done");
            time.textContent = "🏆 Ajoyib!";
            feedback.textContent = "🏆 Ajoyib xotira! 3 ta savolning hammasiga to‘g‘ri javob berdingiz" + (tries === 3 ? " — bitta ham xatosiz!" : "!") + " Manzarani yana bir bor ko‘ring.";
            confetti();
            return;
          }
          feedback.textContent = pre + "✅ To‘g‘ri! " + ({ 1: "Manzarada 2 ta daraxt bor edi.", 2: "Uychaning tomi uchburchak shaklida edi.", 3: "Quyosh sariq rangda edi." })[q] + " (" + solved.size + " / 3)";
        } else {
          o.classList.remove("is-wrong"); void o.offsetWidth; o.classList.add("is-wrong");
          feedback.textContent = pre + "🤔 «" + o.dataset.name + "» emas. Yana bir eslab ko‘ring!";
        }
      });
    });
    scene.querySelector(".mem-restart").addEventListener("click", () => reset("↻ O‘yin qaytadan boshlandi. «▶ 5 soniya»ni bosing va manzarani yodda saqlang!"));
    page.querySelectorAll(".l2-back, .l2-next, .knowledge-dot").forEach((b) => b.addEventListener("click", () => { if (state === "showing") reset(); }));
    setState("idle");
  })();
  // 3-dars 8-bosqich: dars yakuni — o'zini baholash va bayram konfettisi
  (function setupLesson3Final() {
    new Set(Array.from(document.querySelectorAll(".self-rate"), (r) => r.parentElement)).forEach((scene) => {
    const rates = Array.from(scene.querySelectorAll(".self-rate"));
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const box = scene.querySelector(".l3-confetti");
    function confetti(count, bits) {
      for (let i = 0; i < count; i++) {
        const s = document.createElement("span");
        s.textContent = bits[i % bits.length];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        box.appendChild(s);
        setTimeout(() => s.remove(), 4200);
      }
    }
    rates.forEach((r) => {
      r.addEventListener("click", () => {
        const on = r.getAttribute("aria-pressed") !== "true";
        rates.forEach((o) => {
          const me = o === r && on;
          o.setAttribute("aria-pressed", String(me));
          o.classList.toggle("is-selected", me);
          scene.querySelector('.self-mark[data-rate="' + o.dataset.rate + '"]').classList.toggle("is-on", me);
        });
        if (!on) { feedback.textContent = "O‘zingizga mos javobni tanlang."; return; }
        r.classList.remove("is-pop"); void r.offsetWidth; r.classList.add("is-pop");
        feedback.textContent = r.dataset.say;
        const n = Number(r.dataset.rate);
        confetti(n === 3 ? 24 : n === 2 ? 12 : 6, n === 3 ? ["⭐", "🌟", "🎉", "🏠", "🌳", "☀️"] : ["⭐", "👍", "✨"]);
      });
    });
    let wasHidden = page.classList.contains("hidden");
    new MutationObserver(() => {
      const hidden = page.classList.contains("hidden");
      if (wasHidden && !hidden) setTimeout(() => confetti(18, ["🎉", "⭐", "🍂", "🏠", "🌳", "☀️"]), 250);
      wasHidden = hidden;
    }).observe(page, { attributes: true, attributeFilter: ["class"] });
    scene.querySelectorAll(".cheer-btn").forEach((c) => c.addEventListener("click", () => {
      c.classList.remove("is-pop"); void c.offsetWidth; c.classList.add("is-pop");
      feedback.textContent = c.dataset.say;
      confetti(22, ["🏆", "⭐", "🌟", "🎉", "⛵"]);
    }));
    });
  })();
  // 4-dars 2-bosqich: «Muammoli vaziyat» — savol kartochkalari, javob tanlash oynasi
  (function setupThinkCards() {
    document.querySelectorAll(".think-panel").forEach((panel) => {
      const scene = panel.parentElement;
      const page = scene.closest("[data-l2-page]");
      const feedback = page.querySelector(".l2-feedback");
      const cards = Array.from(scene.querySelectorAll(".think-card"));
      const score = scene.querySelector(".think-score");
      const opts = panel.querySelector(".think-options");
      const why = panel.querySelector(".think-why");
      const solved = new Set();
      let cur = null;
      const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); [a[i], a[r]] = [a[r], a[i]]; } return a; };
      function close() {
        panel.classList.add("hidden");
        cards.forEach((c) => c.classList.remove("is-active"));
        cur = null;
      }
      function open(card) {
        cur = card;
        cards.forEach((c) => c.classList.toggle("is-active", c === card));
        const q = card.dataset.q;
        panel.querySelector(".think-num").textContent = q === "6" ? "💡 Asosiy savol" : "❓ " + q + "-savol";
        panel.querySelector(".think-text").textContent = card.dataset.text.replace(/^Asosiy savol: /, "");
        why.textContent = "";
        opts.innerHTML = "";
        const list = card.dataset.opts.split("|").map((t, i) => ({ t, ok: String(i) === card.dataset.right }));
        shuffle(list).forEach((o, i) => {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = "ABC"[i] + ") " + o.t;
          b.addEventListener("click", () => answer(b, o.ok));
          opts.appendChild(b);
        });
        panel.classList.remove("hidden");
        feedback.textContent = (q === "6" ? "💡 Asosiy savol: " : "❓ " + q + "-savol: ") + panel.querySelector(".think-text").textContent;
        opts.querySelector("button").focus({ preventScroll: true });
      }
      function nextBtn() {
        const rest = cards.filter((c) => !solved.has(c.dataset.q));
        if (!rest.length) return;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "qa-next";
        b.textContent = "Keyingi savol ➡";
        b.addEventListener("click", () => open(rest[0]));
        why.appendChild(document.createElement("br"));
        why.appendChild(b);
      }
      function answer(btn, ok) {
        if (!ok) {
          btn.classList.remove("is-wrong"); void btn.offsetWidth; btn.classList.add("is-wrong");
          feedback.textContent = "🤔 Unchalik to‘g‘ri emas. Yana bir o‘ylab ko‘ring!";
          return;
        }
        opts.querySelectorAll("button").forEach((b) => b.classList.remove("is-wrong"));
        btn.classList.add("is-right");
        const q = cur.dataset.q;
        solved.add(q);
        cur.classList.add("is-done");
        scene.querySelector('.think-ok[data-q="' + q + '"]').classList.add("is-on");
        score.textContent = "⭐ " + solved.size + " / " + cards.length;
        why.textContent = cur.dataset.why;
        if (solved.size === cards.length) {
          feedback.textContent = page.dataset.thinkDone || "🏆 Barakalla! Hamma savollarga javob topdingiz. Yechim tayyor: geometrik shakllardan kemacha applikatsiyasini yasaymiz! ➡ Keyingi sahifaga o‘ting.";
          score.classList.add("is-win");
        } else {
          feedback.textContent = cur.dataset.why + " (" + solved.size + " / " + cards.length + ")";
          nextBtn();
        }
      }
      cards.forEach((c) => c.addEventListener("click", () => open(c)));
      panel.querySelector(".think-close").addEventListener("click", close);
      page.addEventListener("keydown", (e) => { if (e.key === "Escape" && cur) close(); });
      page.querySelectorAll(".l2-back, .l2-next, .knowledge-dot").forEach((b) => b.addEventListener("click", close));
    });
  })();
  // 4-dars 3-bosqich: «Do'ppi yashirma» — ikki jamoa, do'ppi ostidan topshiriq, yulduzchalar
  (function setupDoppiGame() {
    const panel = document.querySelector(".dp-panel");
    if (!panel) return;
    const scene = panel.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const caps = Array.from(scene.querySelectorAll(".dp-cap"));
    const teams = Array.from(scene.querySelectorAll(".dp-team"));
    const steps = Array.from(scene.querySelectorAll(".dp-step"));
    const opts = panel.querySelector(".dp-options");
    const why = panel.querySelector(".dp-why");
    const confBox = scene.querySelector(".dp-confetti");
    const NAMES = ["⛵ Kemachalar", "🌊 To‘lqinlar"];
    const TASKS = [
      ["Kemachaning tanasi qaysi shaklda?", ["Trapetsiya", "Kvadrat", "Doira"]],
      ["Kemaning yelkani ko‘pincha qaysi shaklda bo‘ladi?", ["Uchburchak", "Doira", "Oval"]],
      ["Quyoshni qaysi shakldan yasaymiz?", ["Doira", "Uchburchak", "To‘g‘ri to‘rtburchak"]],
      ["Uychaning tomi qaysi shaklda edi?", ["Uchburchak", "Kvadrat", "Yarimdoira"]],
      ["Kvadratning nechta burchagi bor?", ["4 ta", "3 ta", "5 ta"]],
      ["Uchburchakning nechta tomoni bor?", ["3 ta", "4 ta", "2 ta"]],
      ["Applikatsiya uchun qaysi asboblar kerak?", ["Qaychi va yelim", "Bolg‘a va mix", "Qoshiq va vilka"]],
      ["Qaychini do‘stimizga qanday uzatamiz?", ["Dastasi bilan oldinga", "Uchi bilan oldinga", "Otib beramiz"]],
      ["Kemaning illyuminatori (derazasi) qaysi shaklda?", ["Doira", "Uchburchak", "Trapetsiya"]],
      ["Daraxt tanasi qaysi shaklga o‘xshaydi?", ["To‘g‘ri to‘rtburchak", "Doira", "Uchburchak"]],
      ["Yelimni qanday surtamiz?", ["Oz-ozdan, me’yorida", "Ko‘p qilib, to‘kib", "Umuman surtmaymiz"]],
      ["Dengiz manzarasida nima bo‘lmaydi?", ["Qorbobo va archa", "To‘lqinlar", "Chag‘alaylar"]]
    ];
    const ROUNDS = 8;
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); [a[i], a[r]] = [a[r], a[i]]; } return a; };
    let g;
    function phase(n) { steps.forEach((s, i) => s.classList.toggle("is-phase", i + 1 === n)); }
    function paintTeams() {
      teams.forEach((t, i) => {
        t.querySelector("span").textContent = "⭐ " + g.score[i];
        t.classList.toggle("is-turn", g.answering === i && !g.over);
      });
    }
    function newGame(msg) {
      g = { round: 0, score: [0, 0], deck: shuffle(TASKS), answering: 0, starter: 0, task: null, tried: new Set(), busy: false, over: false, resolved: true };
      caps.forEach((c) => c.classList.remove("is-open", "is-used"));
      panel.classList.add("hidden");
      paintTeams();
      phase(1);
      feedback.textContent = msg || "🎩 " + NAMES[0] + " jamoasi boshlaydi! Do‘ppilardan birini tanlang.";
    }
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["⭐", "🌟", "🎉", "⛵", "🌊"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s);
        setTimeout(() => s.remove(), 4200);
      }
    }
    function head() {
      panel.querySelector(".dp-round").textContent = "🎩 " + g.round + " / " + ROUNDS + "-do‘ppi";
      panel.querySelector(".dp-turn").textContent = g.over ? "" : "Javob beradi: " + NAMES[g.answering];
    }
    function openCap(cap) {
      if (g.busy) { feedback.textContent = "⏳ Do‘ppilar aralashtirilmoqda…"; return; }
      if (g.over) { newGame(); return; }
      if (!g.resolved) { panel.classList.remove("hidden"); feedback.textContent = "📜 Avval ochilgan topshiriqni bajaring!"; return; }
      g.round++;
      g.task = g.deck[(g.round - 1) % g.deck.length];
      g.answering = g.starter;
      g.tried = new Set();
      g.resolved = false;
      caps.forEach((c) => c.classList.toggle("is-open", c === cap));
      phase(2);
      paintTeams();
      feedback.textContent = "📜 Do‘ppi ostidan topshiriq chiqdi! " + NAMES[g.answering] + " jamoasi, o‘qing va maslahatlashing!";
      setTimeout(() => {
        head();
        panel.querySelector(".dp-text").textContent = g.task[0];
        why.textContent = "";
        opts.innerHTML = "";
        shuffle(g.task[1].map((t, i) => ({ t, ok: i === 0 }))).forEach((o, i) => {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = "ABC"[i] + ") " + o.t;
          b.addEventListener("click", () => answer(b, o.ok));
          opts.appendChild(b);
        });
        panel.classList.remove("hidden");
        phase(3);
      }, 650);
    }
    function finishRound(text) {
      g.resolved = true;
      g.starter = 1 - g.starter;
      why.textContent = text;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "qa-next";
      if (g.round >= ROUNDS) {
        g.over = true;
        paintTeams();
        head();
        const [a, c] = g.score;
        const win = a === c ? "🤝 Do‘stlik g‘alaba qozondi! Durang — " + a + " : " + c + "." : "🏆 " + NAMES[a > c ? 0 : 1] + " jamoasi g‘olib! Hisob " + a + " : " + c + ".";
        why.textContent = text + " " + win + " Ikkala jamoa ham zo‘r o‘ynadi!";
        feedback.textContent = win + " Barakalla, bolajonlar!";
        confetti(30);
        b.textContent = "↻ Yangi o‘yin";
        b.addEventListener("click", () => newGame("↻ Yangi o‘yin boshlandi! " + NAMES[0] + " jamoasi do‘ppi tanlaydi."));
      } else {
        b.textContent = "Keyingi do‘ppi ➡";
        b.addEventListener("click", nextRound);
      }
      why.appendChild(document.createElement("br"));
      why.appendChild(b);
    }
    function answer(btn, ok) {
      if (g.resolved) { feedback.textContent = "Bu topshiriq bajarildi. «Keyingi do‘ppi»ni bosing!"; return; }
      const team = g.answering;
      if (ok) {
        btn.classList.add("is-right");
        g.score[team]++;
        paintTeams();
        const pill = teams[team];
        pill.classList.remove("is-star"); void pill.offsetWidth; pill.classList.add("is-star");
        phase(4);
        confetti(10);
        feedback.textContent = "✅ To‘g‘ri! " + NAMES[team] + " jamoasiga ⭐ yulduzcha!";
        finishRound("✅ To‘g‘ri javob: «" + g.task[1][0] + "». " + NAMES[team] + " jamoasiga ⭐!");
        return;
      }
      btn.classList.remove("is-wrong"); void btn.offsetWidth; btn.classList.add("is-wrong");
      g.tried.add(team);
      if (!g.tried.has(1 - team)) {
        g.answering = 1 - team;
        paintTeams();
        head();
        feedback.textContent = "🤔 Noto‘g‘ri. Endi " + NAMES[g.answering] + " jamoasi javob beradi!";
        return;
      }
      opts.querySelectorAll("button").forEach((b) => { if (b.textContent.slice(3) === g.task[1][0]) b.classList.add("is-right"); });
      feedback.textContent = "🙂 Bu safar ikkala jamoa ham topa olmadi. To‘g‘ri javob: «" + g.task[1][0] + "».";
      finishRound("To‘g‘ri javob: «" + g.task[1][0] + "». Bu safar yulduzcha hech kimga berilmadi.");
    }
    function nextRound() {
      panel.classList.add("hidden");
      caps.forEach((c) => c.classList.remove("is-open"));
      g.busy = true;
      caps.forEach((c, i) => { c.classList.remove("is-mix"); void c.offsetWidth; c.style.animationDelay = (i * 0.12) + "s"; c.classList.add("is-mix"); });
      feedback.textContent = "🔄 Do‘ppilar aralashtirilmoqda… Topshiriqlar yashirindi!";
      phase(1);
      paintTeams();
      setTimeout(() => {
        g.busy = false;
        caps.forEach((c) => c.classList.remove("is-mix"));
        g.answering = g.starter;
        paintTeams();
        feedback.textContent = "🎩 " + NAMES[g.starter] + " jamoasining navbati! Do‘ppilardan birini tanlang.";
      }, 1300);
    }
    caps.forEach((c) => c.addEventListener("click", () => openCap(c)));
    panel.querySelector(".dp-close").addEventListener("click", () => {
      panel.classList.add("hidden");
      if (!g.resolved) feedback.textContent = "📜 Topshiriq kutmoqda — ochiq do‘ppini bosing.";
      else if (!g.over) nextRound();
    });
    teams.forEach((t, i) => t.addEventListener("click", () => {
      feedback.textContent = NAMES[i] + " jamoasi: ⭐ " + g.score[i] + " ta yulduzcha. " + (g.over ? "O‘yin tugadi — yangi o‘yin uchun do‘ppini bosing." : "Navbatda: " + NAMES[g.resolved ? g.starter : g.answering] + ".");
    }));
    page.querySelectorAll(".l2-back, .l2-next, .knowledge-dot").forEach((b) => b.addEventListener("click", () => panel.classList.add("hidden")));
    newGame();
  })();
  // 4-dars 7-bosqich: «Sirli orol» — ikki jamoa kemasi bekatlar orqali xazinaga suzadi
  (function setupSecretIsland() {
    const panel = document.querySelector(".so-panel");
    if (!panel) return;
    const scene = panel.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const W = 1672, H = 941;
    const NAMES = ["🔵 1-jamoa «Ko‘k to‘lqinlar»", "🟢 2-jamoa «Yashil yelkanlar»"];
    const ST = ["START", "1. Shakllar qo‘ltig‘i", "2. Yelkanlar dengizi", "3. To‘lqinlar bo‘g‘ozi", "4. Mayoq sinovi", "5. Kemasozlar sinovi", "Xazina"];
    const PATH = [
      [[195, 740], [285, 690], [105, 590], [255, 495], [285, 392], [420, 285], [735, 300]],
      [[1480, 740], [1395, 690], [1580, 590], [1430, 495], [1440, 392], [1270, 285], [935, 300]]
    ];
    const Q = {
      1: [["Kvadratning nechta tomoni bor?", ["4 ta", "3 ta", "5 ta"]], ["Qaysi shaklning burchagi yo‘q?", ["Doira", "Uchburchak", "Kvadrat"]], ["Uchburchakning nechta burchagi bor?", ["3 ta", "4 ta", "2 ta"]], ["Trapetsiyaning nechta tomoni bor?", ["4 ta", "3 ta", "6 ta"]]],
      2: [["Kemaning yelkani qaysi shaklda edi?", ["Uchburchak", "Doira", "Kvadrat"]], ["Yelkanni nima harakatga keltiradi?", ["Shamol", "Quyosh", "Qum"]], ["Machta qaysi shaklga o‘xshaydi?", ["Ingichka to‘g‘ri to‘rtburchak", "Doira", "Yarimdoira"]]],
      3: [["To‘lqinlarni nimadan yasadik?", ["Yirtib olingan qog‘oz tasmalardan", "Plastilindan", "Toshdan"]], ["To‘lqinlarni varaqning qayeriga yopishtiramiz?", ["Pastki qismiga", "Eng tepasiga", "Varaq orqasiga"]], ["Dengiz manzarasida nima bo‘ladi?", ["To‘lqinlar va chag‘alaylar", "Qor va archa", "Cho‘l va tuya"]]],
      4: [["Mayoq nima uchun kerak?", ["Kemalarga yo‘l ko‘rsatadi", "Baliq tutadi", "Kemani bo‘yaydi"]], ["Qaychini qanday uzatamiz?", ["Dastasi bilan oldinga", "Uchi bilan oldinga", "Otib beramiz"]], ["Ish tugagach nima qilamiz?", ["Ish joyini yig‘ishtiramiz", "Hammasini sochib ketamiz", "Yelimni ochiq qoldiramiz"]]],
      5: [["Shakllarni avval qanday joylashtiramiz?", ["Yelimlamasdan qo‘yib ko‘ramiz", "Darhol yopishtiramiz", "Umuman qo‘ymaymiz"]], ["Applikatsiya uchun qaysi yelim kerak?", ["PVA yelimi", "Suv", "Asal"]], ["Kema korpusi qaysi shaklda?", ["Trapetsiya", "Doira", "Uchburchak"]]]
    };
    const sts = Array.from(scene.querySelectorAll(".so-st"));
    const teamBtns = Array.from(scene.querySelectorAll(".so-team"));
    const boats = Array.from(scene.querySelectorAll(".so-boat"));
    const go = scene.querySelector(".so-go");
    const opts = panel.querySelector(".so-options");
    const why = panel.querySelector(".so-why");
    const treasure = scene.querySelector(".so-treasure");
    const confBox = scene.querySelector(".so-confetti");
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); [a[i], a[r]] = [a[r], a[i]]; } return a; };
    let g;
    function placeBoat(t) {
      const [x, y] = PATH[t][g.pos[t]];
      boats[t].style.left = ((x - 35) / W * 100) + "%";
      boats[t].style.top = ((y - 35) / H * 100) + "%";
    }
    function paint() {
      teamBtns.forEach((b, t) => b.classList.toggle("is-turn", g.turn === t && !g.over));
      boats.forEach((b, t) => b.classList.toggle("is-turn", g.turn === t && !g.over));
      sts.forEach((s) => {
        const t = Number(s.dataset.team), n = Number(s.dataset.st);
        s.classList.toggle("is-next", !g.over && t === g.turn && n === g.pos[t] + 1);
        s.classList.toggle("is-done", n <= g.pos[t]);
      });
      go.textContent = g.over ? "↻ Yangi o‘yin" : "▶ " + (g.turn + 1) + "-jamoa: topshiriq olish";
      go.classList.toggle("is-team2", g.turn === 1 && !g.over);
    }
    function newGame(msg) {
      g = { pos: [0, 0], turn: 0, q: null, open: false, over: false, decks: {} };
      Object.keys(Q).forEach((k) => { g.decks[k] = shuffle(Q[k]); });
      treasure.classList.remove("is-won");
      panel.classList.add("hidden");
      boats.forEach((b, t) => placeBoat(t));
      paint();
      feedback.textContent = msg || "⛵ " + NAMES[0] + " boshlaydi! «▶ Topshiriq olish»ni yoki 1-orolni bosing.";
    }
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["💰", "💎", "⭐", "⛵", "🎉"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s);
        setTimeout(() => s.remove(), 4200);
      }
    }
    function ask() {
      if (g.over) { newGame("↻ Yangi o‘yin! " + NAMES[0] + " boshlaydi."); return; }
      const t = g.turn, st = g.pos[t] + 1;
      const cat = st <= 5 ? st : 1 + Math.floor(Math.random() * 5);
      if (!g.decks[cat].length) g.decks[cat] = shuffle(Q[cat]);
      g.q = g.decks[cat].pop();
      g.open = true;
      panel.querySelector(".so-where").textContent = NAMES[t] + " → " + (st === 6 ? "💰 Xazina (oxirgi topshiriq!)" : ST[st]);
      panel.querySelector(".so-text").textContent = g.q[0];
      why.textContent = "";
      opts.innerHTML = "";
      shuffle(g.q[1].map((x, i) => ({ x, ok: i === 0 }))).forEach((o, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = "ABC"[i] + ") " + o.x;
        b.addEventListener("click", () => answer(b, o.ok));
        opts.appendChild(b);
      });
      panel.classList.remove("hidden");
      feedback.textContent = "🏝 " + ST[st] + ": " + NAMES[t] + ", jamoangiz bilan maslahatlashing!";
    }
    function nextBtn(label, fn) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "qa-next"; b.textContent = label;
      b.addEventListener("click", fn);
      why.appendChild(document.createElement("br"));
      why.appendChild(b);
    }
    function closeAndPass() { panel.classList.add("hidden"); paint(); feedback.textContent = "⛵ Navbat: " + NAMES[g.turn] + ". «▶ Topshiriq olish»ni bosing!"; }
    function answer(btn, ok) {
      if (!g.open) { feedback.textContent = "Bu topshiriq bajarildi — davom eting!"; return; }
      const t = g.turn;
      g.open = false;
      if (ok) {
        btn.classList.add("is-right");
        g.pos[t]++;
        placeBoat(t);
        boats[t].classList.remove("is-sail"); void boats[t].offsetWidth; boats[t].classList.add("is-sail");
        if (g.pos[t] >= 6) {
          g.over = true;
          treasure.classList.add("is-won");
          why.textContent = "🏆 " + NAMES[t] + " xazinaga birinchi yetib keldi va g‘olib bo‘ldi! 💰";
          feedback.textContent = "🏆 " + NAMES[t] + " g‘olib! Ikkala jamoa ham zo‘r o‘ynadi — barakalla!";
          confetti(34);
          paint();
          nextBtn("↻ Yangi o‘yin", () => newGame("↻ Yangi o‘yin! " + NAMES[0] + " boshlaydi."));
          return;
        }
        why.textContent = "✅ To‘g‘ri! Kema «" + ST[g.pos[t]] + "»ga suzib bordi" + (g.pos[t] === 5 ? " — xazinaga bitta qadam qoldi!" : "!");
        feedback.textContent = why.textContent;
      } else {
        btn.classList.add("is-wrong");
        opts.querySelectorAll("button").forEach((b) => { if (b.textContent.slice(3) === g.q[1][0]) b.classList.add("is-right"); });
        why.textContent = "🤔 Afsus, xato. To‘g‘ri javob: «" + g.q[1][0] + "». Kema joyida qoladi.";
        feedback.textContent = why.textContent;
      }
      g.turn = 1 - t;
      paint();
      nextBtn("➡ Navbat: " + (g.turn + 1) + "-jamoa", () => { closeAndPass(); ask(); });
    }
    go.addEventListener("click", () => { if (g.open) { panel.classList.remove("hidden"); return; } ask(); });
    sts.forEach((s) => s.addEventListener("click", () => {
      const t = Number(s.dataset.team), n = Number(s.dataset.st);
      if (g.open) { panel.classList.remove("hidden"); feedback.textContent = "📜 Avval ochiq topshiriqni bajaring!"; return; }
      if (g.over) { feedback.textContent = "O‘yin tugadi! Yangi o‘yin uchun «↻ Yangi o‘yin»ni bosing."; return; }
      if (t !== g.turn) { feedback.textContent = "⏳ Hozir " + NAMES[g.turn] + " navbati. Sabr qiling!"; return; }
      if (n !== g.pos[t] + 1) { feedback.textContent = n <= g.pos[t] ? "✅ «" + ST[n] + "» bekatidan allaqachon o‘tdingiz!" : "🚫 Bekatlarni o‘tkazib yuborib bo‘lmaydi — avval «" + ST[g.pos[t] + 1] + "»!"; return; }
      ask();
    }));
    teamBtns.forEach((b, t) => b.addEventListener("click", () => {
      feedback.textContent = NAMES[t] + ": kema «" + ST[g.pos[t]] + "» da. " + (g.over ? "" : "Navbat: " + NAMES[g.turn] + ".");
    }));
    treasure.addEventListener("click", () => {
      feedback.textContent = g.over ? "💰 Xazina topildi! G‘oliblarga olqishlar!" : "💰 Sirli orol xazinasi! Unga yetish uchun 5 ta bekatdan o‘tish kerak. 1-jamoa: " + g.pos[0] + "/5, 2-jamoa: " + g.pos[1] + "/5.";
    });
    panel.querySelector(".so-close").addEventListener("click", () => {
      panel.classList.add("hidden");
      if (!g.open && !g.over) closeAndPass();
    });
    page.querySelectorAll(".l2-back, .l2-next, .knowledge-dot").forEach((b) => b.addEventListener("click", () => panel.classList.add("hidden")));
    newGame();
  })();
  // 5-dars 1-bosqich: «Kamalakni bo'ya» o'yini va «Nega kamalak paydo bo'ladi?» savoli
  document.querySelectorAll(".rb-svg:not(.rf-svg):not(.k4-svg)").forEach((svg) => {
    const scene = svg.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const bands = Array.from(svg.querySelectorAll(".rb-band"));
    const panel = scene.querySelector(".rb-panel");
    const pTitle = panel.querySelector(".rb-title"), pBody = panel.querySelector(".rb-body"), pFoot = panel.querySelector(".rb-foot");
    const confBox = scene.querySelector(".rb-confetti");
    const ORDER = "qizil, olovrang, sariq, yashil, havorang, ko‘k, binafsha";
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let game = null;
    let actx = null;
    function note(i) {
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        const o = actx.createOscillator(), g = actx.createGain();
        o.frequency.value = [262, 294, 330, 349, 392, 440, 494][i] || 523;
        o.type = "triangle"; g.gain.setValueAtTime(0.18, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.5);
        o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.5);
      } catch (e) { /* ovoz bo'lmasa ham o'yin ishlaydi */ }
    }
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["🌈", "⭐", "🎨", "☀️", "🎉"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s);
        setTimeout(() => s.remove(), 4200);
      }
    }
    function flash(el, cls) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 700); }
    function closeBtn() {
      const x = document.createElement("button");
      x.type = "button"; x.className = "rb-close"; x.textContent = "✕"; x.setAttribute("aria-label", "Yopish");
      x.addEventListener("click", () => { panel.classList.add("hidden"); });
      return x;
    }
    function renderScore() {
      pFoot.innerHTML = "";
      const s = document.createElement("span");
      s.className = "rb-score";
      s.textContent = "🌈 " + game.done.size + " / 7" + (game.miss ? "  ·  xato: " + game.miss : "");
      const again = document.createElement("button");
      again.type = "button"; again.className = "rb-again"; again.textContent = "↻ Qaytadan";
      again.addEventListener("click", startGame);
      pFoot.append(s, again);
    }
    function startGame() {
      game = { done: new Set(), pick: null, miss: 0 };
      scene.classList.add("rb-playing");
      bands.forEach((b) => { b.classList.add("is-gray"); b.classList.remove("is-on"); });
      panel.classList.remove("hidden");
      pTitle.innerHTML = "";
      pTitle.append("🎨 Kamalak rangsiz qolibdi! Bo‘yoqni tanlang, so‘ng kamalakdagi joyiga bosing.", closeBtn());
      pBody.innerHTML = "";
      pBody.className = "rb-body rb-drops";
      shuffle(bands.map((b, i) => i)).forEach((i) => {
        const d = document.createElement("button");
        d.type = "button"; d.className = "rb-drop"; d.dataset.i = i;
        d.style.setProperty("--c", bands[i].dataset.col);
        d.innerHTML = "<i></i><span>" + bands[i].dataset.name + "</span>";
        d.addEventListener("click", () => {
          if (game.done.has(i)) return;
          pBody.querySelectorAll(".rb-drop").forEach((x) => x.classList.toggle("is-pick", x === d));
          game.pick = i;
          feedback.textContent = "🖌 «" + bands[i].dataset.name + "» bo‘yog‘i tanlandi. Endi kamalakda shu rang turadigan yoyni bosing!";
        });
        pBody.appendChild(d);
      });
      renderScore();
      feedback.textContent = "🎨 Kamalakni bo‘yaymiz! Eslatma: tashqaridan ichkariga — " + ORDER + ".";
    }
    function win() {
      scene.classList.remove("rb-playing");
      const stars = game.miss === 0 ? "⭐⭐⭐" : game.miss <= 3 ? "⭐⭐" : "⭐";
      feedback.textContent = "🏆 Barakalla! Kamalak yana rang-barang bo‘ldi! " + stars + " (xatolar: " + game.miss + "). Kamalak ranglari: " + ORDER + ".";
      pTitle.innerHTML = "";
      pTitle.append("🏆 Kamalak tayyor! " + stars, closeBtn());
      pBody.className = "rb-body";
      pBody.textContent = "Siz 7 ta rangni to‘g‘ri joyiga qo‘ydingiz: " + ORDER + ".";
      bands.forEach((b, i) => setTimeout(() => { flash(b, "is-flash"); note(i); }, i * 110));
      confetti(30);
      renderScore();
    }
    bands.forEach((b, i) => b.addEventListener("click", () => {
      if (!scene.classList.contains("rb-playing")) {
        flash(b, "is-flash"); note(i);
        feedback.textContent = "🌈 " + (i + 1) + "-rang: " + b.dataset.name + (i === 0 ? " — kamalakning eng tashqi rangi." : i === 6 ? " — kamalakning eng ichki rangi." : ".");
        return;
      }
      if (game.done.has(i)) { feedback.textContent = "✅ Bu yoy allaqachon «" + b.dataset.name + "» rangga bo‘yalgan."; return; }
      if (game.pick === null) { flash(b, "is-wrong"); feedback.textContent = "👇 Avval pastdagi bo‘yoqlardan birini tanlang!"; return; }
      const drop = pBody.querySelector('.rb-drop[data-i="' + game.pick + '"]');
      if (game.pick !== i) {
        game.miss++;
        flash(b, "is-wrong"); flash(drop, "is-wrong");
        feedback.textContent = "🤔 «" + bands[game.pick].dataset.name + "» bu yerda emas. Tartibni eslang: " + ORDER + ".";
        renderScore();
        return;
      }
      game.done.add(i);
      b.classList.remove("is-gray"); b.classList.add("is-on"); flash(b, "is-flash"); note(i);
      drop.classList.remove("is-pick"); drop.classList.add("is-done"); drop.disabled = true;
      game.pick = null;
      renderScore();
      if (game.done.size === 7) win();
      else feedback.textContent = "✅ To‘g‘ri! " + (i + 1) + "-rang — " + b.dataset.name + ". Keyingi bo‘yoqni tanlang! (" + game.done.size + " / 7)";
    }));
    const Q = { q: "Yomg‘irdan keyin osmonda nega kamalak paydo bo‘ladi?", right: "Quyosh nurlari yomg‘ir tomchilaridan o‘tib, 7 ta rangga ajraladi", wrong: ["Bulutlar rangli bo‘yoq bilan bo‘yalgani uchun", "Shamol gullardan rang olib kelgani uchun"], why: "☀️ + 💧 = 🌈 Quyosh nuri oq ko‘rinadi, lekin u aslida 7 ta rangdan iborat. Nur yomg‘ir tomchilaridan o‘tganda ranglarga ajralib, osmonda kamalak hosil bo‘ladi!" };
    function openQuestion() {
      if (scene.classList.contains("rb-playing")) scene.classList.remove("rb-playing"), bands.forEach((b) => b.classList.remove("is-gray"));
      panel.classList.remove("hidden");
      pTitle.innerHTML = "";
      pTitle.append("❓ " + Q.q, closeBtn());
      pBody.innerHTML = "";
      pBody.className = "rb-body rb-opts";
      pFoot.innerHTML = "";
      shuffle([Q.right].concat(Q.wrong)).forEach((t) => {
        const o = document.createElement("button");
        o.type = "button"; o.textContent = t;
        o.addEventListener("click", () => {
          if (t !== Q.right) { flash(o, "is-wrong"); feedback.textContent = "🤔 Yo‘q, unday emas. Quyosh va yomg‘ir tomchilarini eslang!"; return; }
          pBody.querySelectorAll("button").forEach((x) => { x.disabled = true; });
          o.classList.add("is-right");
          feedback.textContent = "✅ To‘g‘ri! " + Q.why;
          confetti(14);
          const go = document.createElement("button");
          go.type = "button"; go.className = "rb-again"; go.textContent = "🎨 Endi kamalakni bo‘yaymiz!";
          go.addEventListener("click", startGame);
          pFoot.innerHTML = ""; pFoot.appendChild(go);
        });
        pBody.appendChild(o);
      });
      feedback.textContent = "❓ Savolni o‘qing va to‘g‘ri javobni tanlang.";
    }
    scene.querySelector(".rb-start").addEventListener("click", startGame);
    scene.querySelector(".rb-ask").addEventListener("click", openQuestion);
    scene.querySelector(".rb-cloud").addEventListener("click", openQuestion);
  });

  // 5-dars 2-bosqich: kamalakning yo'qolgan ranglarini topish (bosib yoki sudrab)
  document.querySelectorAll(".rf-svg").forEach((svg) => {
    const scene = svg.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const slots = Array.from(svg.querySelectorAll(".rf-slot"));
    const tags = Array.from(scene.querySelectorAll(".rf-tag"));
    const score = scene.querySelector(".rf-score");
    const chest = scene.querySelector(".rf-chest");
    const confBox = scene.querySelector(".rf-confetti");
    const ORDER = ["qizil", "olovrang", "sariq", "yashil", "havorang", "ko‘k", "binafsha"];
    const done = new Set();
    let pick = null, miss = 0, actx = null;
    function note(i) {
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        const o = actx.createOscillator(), g = actx.createGain();
        o.frequency.value = [262, 294, 330, 349, 392, 440, 494][i] || 523;
        o.type = "triangle"; g.gain.setValueAtTime(0.18, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.5);
        o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.5);
      } catch (e) { /* ovozsiz ham ishlaydi */ }
    }
    function flash(el, cls) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 700); }
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["🌈", "⭐", "🎨", "☀️", "🎉"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s);
        setTimeout(() => s.remove(), 4200);
      }
    }
    function setScore() {
      score.textContent = done.size === slots.length ? "🏆 3 / 3 · ↻ Qaytadan" : "🌈 " + done.size + " / 3 rang" + (miss ? " · xato: " + miss : "");
      score.classList.toggle("is-win", done.size === slots.length);
    }
    function select(tag) {
      if (tag.classList.contains("is-used")) { feedback.textContent = "✅ «" + tag.dataset.name + "» rangi allaqachon joyiga qo‘yildi."; return; }
      pick = tag;
      tags.forEach((t) => t.classList.toggle("is-pick", t === tag));
      feedback.textContent = "🖌 «" + tag.dataset.name + "» tanlandi. Endi kamalakdagi «?» joyini bosing!";
    }
    function drop(tag, slot) {
      const name = tag.dataset.name;
      const isMissing = slots.some((s) => s.dataset.name === name);
      if (done.has(slot.dataset.i)) { feedback.textContent = "✅ Bu joy allaqachon to‘ldirilgan. Boshqa «?» joyini toping!"; return; }
      if (!isMissing) {
        miss++; flash(tag, "is-wrong"); flash(slot, "is-wrong");
        feedback.textContent = "🤔 «" + name + "» rangi kamalakda bor — u yo‘qolmagan! Kamalakka qarab, qaysi ranglar yo‘qligini toping.";
      } else if (slot.dataset.name !== name) {
        miss++; flash(tag, "is-wrong"); flash(slot, "is-wrong");
        const i = ORDER.indexOf(slot.dataset.name);
        feedback.textContent = "🤔 «" + name + "» bu yerga emas. Bu joy " + ORDER[i - 1] + " va " + (ORDER[i + 1] || "oxiri") + " orasida. Tartib: " + ORDER.join(", ") + ".";
      } else {
        done.add(slot.dataset.i);
        slot.classList.add("is-on"); slot.style.fill = slot.dataset.col;
        tag.classList.remove("is-pick"); tag.classList.add("is-used");
        note(ORDER.indexOf(name));
        if (done.size === slots.length) {
          feedback.textContent = "🏆 Barakalla! Kamalak qayta tiklandi: " + ORDER.join(", ") + ". Endi muhokama savollariga javob bering!";
          slots.forEach((s, k) => setTimeout(() => flash(s, "is-flash"), k * 150));
          confetti(30);
        } else feedback.textContent = "✅ To‘g‘ri! «" + name + "» o‘z joyiga qaytdi. Yana " + (slots.length - done.size) + " ta rang qoldi!";
      }
      pick = null;
      tags.forEach((t) => t.classList.remove("is-pick"));
      setScore();
    }
    function reset() {
      done.clear(); miss = 0; pick = null;
      slots.forEach((s) => { s.classList.remove("is-on"); s.style.fill = ""; });
      tags.forEach((t) => t.classList.remove("is-used", "is-pick"));
      setScore();
      feedback.textContent = "↻ Kamalak yana ranglarini yo‘qotdi! Yo‘qolgan 3 ta rangni toping.";
    }
    slots.forEach((slot) => slot.addEventListener("click", () => {
      if (!pick) { flash(slot, "is-wrong"); feedback.textContent = "👇 Avval pastdagi rang yorlig‘ini tanlang, keyin «?» joyini bosing!"; return; }
      drop(pick, slot);
    }));
    tags.forEach((tag) => {
      let start = null, ghost = null, moved = false;
      tag.addEventListener("pointerdown", (e) => {
        if (tag.classList.contains("is-used")) return;
        start = { x: e.clientX, y: e.clientY }; moved = false;
        try { tag.setPointerCapture(e.pointerId); } catch (err) { /* */ }
      });
      tag.addEventListener("pointermove", (e) => {
        if (!start) return;
        if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) return;
        if (!moved) {
          moved = true; select(tag);
          ghost = document.createElement("div");
          ghost.className = "rf-ghost"; ghost.textContent = tag.dataset.name;
          ghost.style.setProperty("--c", tag.style.getPropertyValue("--c"));
          document.body.appendChild(ghost);
        }
        ghost.style.left = e.clientX + "px"; ghost.style.top = e.clientY + "px";
        const el = document.elementFromPoint(e.clientX, e.clientY);
        slots.forEach((s) => s.classList.toggle("is-hover", s === el));
      });
      const end = (e) => {
        if (!start) return;
        start = null;
        if (!moved) return;
        ghost.remove(); ghost = null;
        slots.forEach((s) => s.classList.remove("is-hover"));
        const el = document.elementFromPoint(e.clientX, e.clientY);
        const slot = slots.find((s) => s === el);
        if (slot) drop(tag, slot); else feedback.textContent = "👆 Rangni kamalakdagi «?» joyiga olib boring!";
        tag.dataset.dragged = "1";
      };
      tag.addEventListener("pointerup", end);
      tag.addEventListener("pointercancel", end);
      tag.addEventListener("click", () => {
        if (tag.dataset.dragged) { delete tag.dataset.dragged; return; }
        select(tag);
      });
    });
    chest.addEventListener("click", () => {
      flash(chest, "is-pop");
      const left = slots.filter((s) => !done.has(s.dataset.i));
      if (!left.length) { feedback.textContent = "🧰 Sandiqdagi barcha ranglar kamalakka qaytdi! Barakalla!"; confetti(12); return; }
      const s = left[0];
      flash(s, "is-hint");
      const i = ORDER.indexOf(s.dataset.name);
      feedback.textContent = "🧰 Sehrli sandiq maslahati: yonib turgan joy " + ORDER[i - 1] + " va " + (ORDER[i + 1] || "oxiri") + " orasida. U yerga qaysi rang keladi?";
    });
    score.addEventListener("click", () => { if (done.size === slots.length) reset(); });
    setScore();
  });

  // 5-dars 3-bosqich: «Baliq skeleti» — kataklarni to'ldirish o'yini
  document.querySelectorAll(".fb-cell").length && (function () {
    new Set(Array.from(document.querySelectorAll(".fb-cell")).map((c) => c.parentElement)).forEach((scene) => {
      const page = scene.closest("[data-l2-page]");
      const feedback = page.querySelector(".l2-feedback");
      const cells = Array.from(scene.querySelectorAll(".fb-cell"));
      const pop = scene.querySelector(".fb-pop");
      const popQ = pop.querySelector(".fb-pop-q"), popOpts = pop.querySelector(".fb-pop-opts");
      const score = scene.querySelector(".fb-score");
      const confBox = scene.querySelector(".fb-confetti");
      const CAT = {
        shakl: { title: "🔺 Kemacha uchun qaysi geometrik shakl kerak?", group: "Shakllar", words: ["Uchburchak", "Trapetsiya", "Doira", "To‘g‘ri to‘rtburchak", "Kvadrat"] },
        qism: { title: "⛵ Kemacha nimalardan iborat edi?", group: "Qismlar", words: ["Korpus", "Yelkan", "Machta", "Illyuminator", "Bayroqcha"] },
        mat: { title: "📚 Qanday materiallardan foydalandik?", group: "Materiallar", words: ["Rangli qog‘oz", "Karton", "PVA yelimi", "Qaychi"] },
        ish: { title: "🧴 Ish qaysi tartibda bajarildi?", group: "Ish jarayoni", steps: ["Shakllarni chizib, qirqib olamiz", "Fonga joylab, yelimlaymiz"] }
      };
      const OTHER = ["Plastilin", "Bo‘yoq cho‘tkasi", "Avval yelimlab, keyin chizamiz", "Daraxt barglari"];
      const groupOf = (w) => Object.keys(CAT).find((k) => (CAT[k].words || CAT[k].steps).includes(w));
      const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      let cur = null, miss = 0, finished = false;
      function confetti(n) {
        for (let i = 0; i < n; i++) {
          const s = document.createElement("span");
          s.textContent = ["🐟", "⭐", "⛵", "🌈", "🎉"][i % 5];
          s.style.left = Math.random() * 96 + "%";
          s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
          s.style.animationDelay = Math.random() * 0.5 + "s";
          confBox.appendChild(s);
          setTimeout(() => s.remove(), 4200);
        }
      }
      function flash(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 700); }
      const filled = () => cells.filter((c) => c.dataset.val);
      function setScore() {
        const n = filled().length;
        score.textContent = n === cells.length ? (finished ? "🏆 9 / 9 · ↻ Qaytadan" : "🐟 9 / 9 · Xulosani bosing!") : "🐟 " + n + " / " + cells.length + (miss ? " · xato: " + miss : "");
        score.classList.toggle("is-win", n === cells.length);
      }
      function closePop() { pop.classList.add("hidden"); cells.forEach((c) => c.classList.remove("is-open")); cur = null; }
      function open(cell) {
        if (cell.dataset.val) { feedback.textContent = "✅ «" + cell.dataset.val + "» — " + CAT[cell.dataset.cat].group.toLowerCase() + " guruhiga to‘g‘ri qo‘yilgan."; return; }
        cur = cell;
        cells.forEach((c) => c.classList.toggle("is-open", c === cell));
        const cat = cell.dataset.cat, C = CAT[cat];
        const used = cells.filter((c) => c.dataset.cat === cat && c.dataset.val).map((c) => c.dataset.val);
        let right, opts;
        if (cat === "ish") {
          right = C.steps[Number(cell.dataset.k)];
          opts = C.steps.filter((s) => !used.includes(s)).concat(["Avval yelimlab, keyin chizamiz"]);
          popQ.textContent = C.title + " — " + (Number(cell.dataset.k) + 1) + "-qadam";
        } else {
          const free = C.words.filter((w) => !used.includes(w));
          const mine = shuffle(free).slice(0, 2);
          const others = shuffle(Object.keys(CAT).filter((k) => k !== cat && k !== "ish").flatMap((k) => CAT[k].words).concat(OTHER.filter((w) => !w.startsWith("Avval")))).slice(0, 2);
          opts = mine.concat(others);
          popQ.textContent = C.title;
        }
        popOpts.innerHTML = "";
        shuffle(opts).forEach((w) => {
          const b = document.createElement("button");
          b.type = "button"; b.textContent = w;
          b.addEventListener("click", () => choose(w, b));
          popOpts.appendChild(b);
        });
        // oyna katak yonida chiqadi
        const top = parseFloat(cell.style.top), left = parseFloat(cell.style.left), w = parseFloat(cell.style.width);
        const below = cat === "shakl" || cat === "qism";
        pop.style.left = Math.min(Math.max(left + w / 2 - 15, 1), 69) + "%";
        pop.style.top = below ? (top + 8.5) + "%" : "auto";
        pop.style.bottom = below ? "auto" : (100 - top + 1) + "%";
        pop.classList.remove("hidden");
        feedback.textContent = C.title + " Mos javobni tanlang.";
      }
      function choose(w, btn) {
        const cell = cur; if (!cell) return;
        const cat = cell.dataset.cat;
        let ok;
        if (cat === "ish") ok = w === CAT.ish.steps[Number(cell.dataset.k)];
        else ok = CAT[cat].words.includes(w);
        if (!ok) {
          miss++; flash(btn, "is-wrong");
          const g = groupOf(w);
          if (cat === "ish") feedback.textContent = w.startsWith("Avval") ? "🤔 Yo‘q! Avval shakllarni chizib qirqamiz, keyin yelimlaymiz." : "🤔 Bu qadam keyinroq bajariladi. Qaysi ish birinchi bo‘ladi?";
          else feedback.textContent = g ? "🤔 «" + w + "» — bu " + CAT[g].group.toLowerCase() + " guruhiga kiradi. Bu yerga boshqasi kerak!" : "🤔 «" + w + "» kemacha yasashda ishlatilmagan. Yana o‘ylab ko‘ring!";
          setScore();
          return;
        }
        cell.dataset.val = w;
        cell.querySelector("span").textContent = (cat === "ish" ? (Number(cell.dataset.k) + 1) + ". " : "") + w;
        cell.classList.add("is-filled"); flash(cell, "is-pop");
        closePop();
        const n = filled().length;
        feedback.textContent = n === cells.length ? "🎉 Barcha kataklar to‘ldi! Endi baliq dumidagi «Xulosa»ni bosing!" : "✅ To‘g‘ri! «" + w + "» — " + CAT[cat].group.toLowerCase() + ". (" + n + " / " + cells.length + ")";
        if (n === cells.length) scene.querySelector(".fb-tail").classList.add("is-ready");
        setScore();
      }
      function reset() {
        cells.forEach((c) => { delete c.dataset.val; c.querySelector("span").textContent = ""; c.classList.remove("is-filled"); });
        miss = 0; finished = false; closePop();
        scene.querySelector(".fb-tail").classList.remove("is-ready", "is-done");
        setScore();
        feedback.textContent = "↻ Baliq skeleti yana bo‘sh. Kataklarni bosib, qaytadan to‘ldiring!";
      }
      cells.forEach((c) => c.addEventListener("click", (e) => { e.stopPropagation(); if (cur === c) closePop(); else open(c); }));
      pop.addEventListener("click", (e) => e.stopPropagation());
      page.addEventListener("click", (e) => { if (cur && !pop.contains(e.target)) closePop(); });
      scene.querySelector(".fb-head").addEventListener("click", () => {
        flash(scene.querySelector(".fb-head"), "is-pop");
        feedback.textContent = "🐟 Asosiy muammo: kemachani qanday qilib chiroyli va mustahkam yasash mumkin? Javobni skelet suyaklaridan topamiz!";
      });
      scene.querySelector(".fb-tail").addEventListener("click", () => {
        const tail = scene.querySelector(".fb-tail");
        const n = filled().length;
        if (n < cells.length) { flash(tail, "is-wrong"); feedback.textContent = "🐟 Xulosaga hali erta! Avval " + (cells.length - n) + " ta bo‘sh katakni to‘ldiring."; return; }
        finished = true; tail.classList.add("is-done"); flash(tail, "is-pop");
        const v = (cat) => cells.filter((c) => c.dataset.cat === cat).map((c) => c.dataset.val.toLowerCase()).join(", ");
        feedback.textContent = "💡 Xulosa: sifatli kemacha uchun to‘g‘ri shakllar (" + v("shakl") + "), barcha qismlar (" + v("qism") + "), mos materiallar (" + v("mat") + ") va to‘g‘ri ish tartibi kerak: avval chizib qirqamiz, keyin joylab yelimlaymiz! 🏆";
        confetti(30);
        setScore();
      });
      score.addEventListener("click", () => { if (filled().length === cells.length) reset(); });
      setScore();
    });
  })();

  // 5-dars 4-bosqich: rang doiralari + kamalak yoylari + ibora so'zlari bog'langan; «Ibora o'yini»
  document.querySelectorAll(".k4-svg").forEach((svg) => {
    const scene = svg.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const bands = Array.from(svg.querySelectorAll(".k4-band"));
    const dots = Array.from(scene.querySelectorAll(".k4-dot"));
    const words = Array.from(scene.querySelectorAll(".k4-word"));
    const startBtn = scene.querySelector(".k4-game");
    const score = scene.querySelector(".k4-score");
    const confBox = scene.querySelector(".k4-confetti");
    const NAMES = dots.map((d) => d.dataset.name);
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    let actx = null, game = null;
    function note(i) {
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        const o = actx.createOscillator(), g = actx.createGain();
        o.frequency.value = [262, 294, 330, 349, 392, 440, 494][i] || 523;
        o.type = "triangle"; g.gain.setValueAtTime(0.18, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.5);
        o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.5);
      } catch (e) { /* ovozsiz ham ishlaydi */ }
    }
    function flash(el, cls, ms) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms || 900); }
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["🌈", "⭐", "✈️", "🎨", "🎉"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s);
        setTimeout(() => s.remove(), 4200);
      }
    }
    function light(i) {
      flash(bands[i], "is-lit"); flash(dots[i], "is-lit"); flash(words[i], "is-lit");
      note(i);
    }
    function explain(i) {
      light(i);
      feedback.textContent = "🌈 " + (i + 1) + "-rang: " + cap(NAMES[i]) + " ↔ iboradagi «" + words[i].dataset.word + "» so‘zi." + (i === 0 ? " Kamalakning eng tashqi rangi!" : i === 6 ? " Kamalakning eng ichki rangi!" : "");
    }
    function nextRound() {
      words.forEach((w) => w.classList.remove("is-target"));
      if (!game.order.length) {
        const stars = game.miss === 0 ? "⭐⭐⭐" : game.miss <= 2 ? "⭐⭐" : "⭐";
        feedback.textContent = "🏆 Barakalla! Iboradagi 7 ta so‘zning hammasiga rangini topdingiz! " + stars + " (xatolar: " + game.miss + ")";
        score.textContent = "🏆 7 / 7 " + stars;
        startBtn.textContent = "↻ Yana o‘ynash";
        bands.forEach((b, i) => setTimeout(() => light(i), i * 140));
        confetti(30);
        game = null;
        return;
      }
      game.cur = game.order.pop();
      words[game.cur].classList.add("is-target");
      feedback.textContent = "🎯 Iboradagi «" + words[game.cur].dataset.word + "» so‘zi qaysi rangni eslatadi? Rang doirasini bosing!";
      score.textContent = "🎯 " + game.done + " / 7" + (game.miss ? " · xato: " + game.miss : "");
    }
    function pick(i) {
      if (!game) { explain(i); return; }
      if (i !== game.cur) {
        game.miss++; flash(dots[i], "is-wrong", 500);
        feedback.textContent = "🤔 Yo‘q, «" + words[game.cur].dataset.word + "» — " + cap(NAMES[i]) + " emas. Iboradagi so‘zning o‘rnini sanab ko‘ring!";
        score.textContent = "🎯 " + game.done + " / 7 · xato: " + game.miss;
        return;
      }
      game.done++;
      light(i);
      feedback.textContent = "✅ To‘g‘ri! «" + words[i].dataset.word + "» → " + cap(NAMES[i]) + ".";
      setTimeout(nextRound, 900);
    }
    dots.forEach((d, i) => d.addEventListener("click", () => pick(i)));
    bands.forEach((b, i) => b.addEventListener("click", () => pick(i)));
    words.forEach((w, i) => w.addEventListener("click", () => {
      if (game) { flash(w, "is-wrong", 500); feedback.textContent = "👇 O‘yinda so‘zni emas, pastdagi rang doirasini bosing!"; return; }
      explain(i);
    }));
    startBtn.addEventListener("click", () => {
      const order = [0, 1, 2, 3, 4, 5, 6];
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      game = { order, cur: null, done: 0, miss: 0 };
      score.classList.remove("hidden");
      startBtn.textContent = "🎯 O‘yin ketmoqda…";
      nextRound();
    });
  });

  // Materiallarni tayyorlash: har bir materialni bosib belgilash, hisoblagich
  new Set(Array.from(document.querySelectorAll(".mt-item")).map((m) => m.parentElement)).forEach((scene) => {
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const items = Array.from(scene.querySelectorAll(".mt-item"));
    const score = scene.querySelector(".mt-score");
    items.forEach((it) => it.addEventListener("click", () => {
      const on = !it.classList.contains("is-ready");
      it.classList.toggle("is-ready", on);
      it.setAttribute("aria-pressed", String(on));
      it.classList.remove("is-pop"); void it.offsetWidth; it.classList.add("is-pop");
      const n = items.filter((x) => x.classList.contains("is-ready")).length;
      score.textContent = (n === items.length ? "✅ " : "🧺 ") + n + " / " + items.length;
      score.classList.toggle("is-win", n === items.length);
      feedback.textContent = n === items.length
        ? (scene.dataset.mtDone || "🎉 Barcha materiallar tayyor! Rangli qog‘oz, oq qog‘oz, moviy karton, PVA yelimi va qaychi — ishni boshlashimiz mumkin!")
        : (on ? it.dataset.say + " (" + n + " / " + items.length + ")" : "↩ «" + it.getAttribute("aria-label") + "» stoldan olindi. (" + n + " / " + items.length + ")");
    }));
  });

  // 13-dars 2-bosqich: «Yordam beramiz!» — har bir qism uchun mos urug'ni tanlash
  document.querySelectorAll(".ug-start").forEach((startBtn) => {
    const scene = startBtn.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const bowls = Array.from(scene.querySelectorAll(".ug-bowl"));
    const score = scene.querySelector(".ug-score");
    const confBox = scene.querySelector(".ug-confetti");
    const NAMES = { grechka: "grechka", tariq: "tariq", kungaboqar: "oq urug‘lar", barg: "barglar" };
    const TASKS = [
      { q: "🦔 1-vazifa: tipratikanning tikanlari uchun qaysi urug‘ mos keladi? Idishni bosing!", kind: "grechka", part: "tikan", ok: "✅ To‘g‘ri! Jigarrang, uchli grechka donalari tikanlarga o‘xshaydi." },
      { q: "🦔 2-vazifa: tumshug‘i va oyoqchalari uchun qaysi urug‘ kerak?", kind: "tariq", part: "tumshuq", ok: "✅ To‘g‘ri! Sariq tariq tumshuq va oyoqchalarni yorqin qiladi." },
      { q: "🦔 3-vazifa: tasvirni nima bilan bezaymiz?", kind: "barg", part: "barg", ok: "✅ To‘g‘ri! Tabiiy barglar tasvirni chiroyli bezaydi." },
      { q: "🦔 4-vazifa: tipratikan rasmida qaysi material ishlatilmaydi? Uni qor parchalari uchun asraymiz!", kind: "kungaboqar", part: null, ok: "✅ To‘g‘ri! Oq urug‘lar tipratikanga kerak emas — ulardan uyaga qor parchalari yasaymiz." }
    ];
    let game = null;
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["🦔", "⭐", "🍂", "❄️", "🎉"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s);
        setTimeout(() => s.remove(), 4200);
      }
    }
    function flash(el, cls, ms) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms || 600); }
    function ask() {
      const t = TASKS[game.i];
      feedback.textContent = t.q;
      score.textContent = "🦔 " + game.i + " / " + TASKS.length + (game.miss ? " · xato: " + game.miss : "");
    }
    function start() {
      game = { i: 0, miss: 0 };
      scene.querySelectorAll(".ug-mark").forEach((m) => m.classList.remove("is-on"));
      bowls.forEach((b) => b.classList.remove("is-used"));
      score.classList.remove("hidden");
      startBtn.textContent = "🦔 O‘yin ketmoqda…";
      ask();
    }
    bowls.forEach((b) => b.addEventListener("click", () => {
      if (!game) { flash(b, "is-pop"); feedback.textContent = b.dataset.say; return; }
      const t = TASKS[game.i];
      if (b.dataset.kind !== t.kind) {
        game.miss++; flash(b, "is-wrong", 500);
        feedback.textContent = "🤔 Bu — " + NAMES[b.dataset.kind] + ". " + t.q.replace(/^🦔 \d-vazifa: /, "Yana o‘ylang: ");
        score.textContent = "🦔 " + game.i + " / " + TASKS.length + " · xato: " + game.miss;
        return;
      }
      bowls.filter((x) => x.dataset.kind === t.kind).forEach((x) => { x.classList.add("is-used"); flash(x, "is-pop"); });
      if (t.part) scene.querySelector('.ug-mark[data-part="' + t.part + '"]').classList.add("is-on");
      game.i++;
      if (game.i >= TASKS.length) {
        const stars = game.miss === 0 ? "⭐⭐⭐" : game.miss <= 2 ? "⭐⭐" : "⭐";
        feedback.textContent = t.ok + " 🏆 Barakalla! Tipratikan qaysi urug‘ni qayerga ishlatishni bilib oldi! " + stars;
        score.textContent = "🏆 4 / 4 " + stars;
        startBtn.textContent = "↻ Yana o‘ynash";
        confetti(30);
        game = null;
        return;
      }
      ask();
      feedback.textContent = t.ok + " " + feedback.textContent;
    }));
    startBtn.addEventListener("click", start);
  });

  // 13-dars 3-bosqich: «Bilim charxpalagi» — aylanadigan g'ildirak, 30 soniyalik taymer, 2 jamoa
  document.querySelectorAll(".cw-wheel").forEach((wheel) => {
    const scene = wheel.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const spin = scene.querySelector(".cw-spin");
    const panel = scene.querySelector(".cw-panel");
    const catEl = panel.querySelector(".cw-cat"), timerEl = panel.querySelector(".cw-timer"), qEl = panel.querySelector(".cw-q"), optsEl = panel.querySelector(".cw-opts"), footEl = panel.querySelector(".cw-foot");
    const teams = Array.from(scene.querySelectorAll(".cw-team"));
    const scores = Array.from(scene.querySelectorAll(".cw-score"));
    const confBox = scene.querySelector(".cw-confetti");
    const TEAM = ["🌾 «Bug‘doy»", "🍚 «Guruch»"];
    const ROUNDS = 8;
    // sektorlar soat yo'nalishida, tepadagi ko'rsatkichdan boshlab (har biri 60°)
    const CATS = [
      { name: "💡 Foydasini tushuntir", q: [["Guruchdan qanday taom tayyorlanadi?", "Palov va shirguruch", "Non va pechenye", "Kompot"], ["Bug‘doydan nima olinadi?", "Un — undan non yopiladi", "Yog‘", "Shakar"], ["Kungaboqar urug‘idan nima olinadi?", "O‘simlik yog‘i", "Un", "Sut"]] },
      { name: "🔍 O‘xshashini top", q: [["Qaysi don bug‘doyga o‘xshaydi?", "Arpa", "Loviya", "Yong‘oq"], ["Tariqqa o‘xshash mayda, yumaloq don qaysi?", "Ko‘knor urug‘i", "Qovoq urug‘i", "No‘xat"], ["Loviyaga o‘xshash dukkakli don qaysi?", "No‘xat", "Guruch", "Tariq"]] },
      { name: "⚖️ Farqini top", q: [["Kungaboqar urug‘i qovoq urug‘idan nimasi bilan farq qiladi?", "Rangi qora, qovoq urug‘i esa oq", "Hech qanday farqi yo‘q", "Kungaboqar urug‘i kattaroq"], ["Guruch va grechkaning farqi nimada?", "Guruch oq, grechka jigarrang", "Ikkalasi ham qizil", "Grechka suyuq"], ["Tariq va loviyaning farqi?", "Tariq mayda va sariq, loviya katta", "Tariq katta, loviya mayda", "Farqi yo‘q"]] },
      { name: "🍞 Hayot bilan bog‘la", q: [["Non qaysi dondan tayyorlanadi?", "Bug‘doy unidan", "Guruchdan", "Loviyadan"], ["Qishda qushlarni nima bilan boqamiz?", "Urug‘ va donlar bilan", "Konfet bilan", "Hech narsa bermaymiz"], ["Yog‘ qaysi urug‘dan olinadi?", "Kungaboqar urug‘idan", "Tariqdan", "Guruchdan"]] },
      { name: "⏱ Tezkor javob", q: [["Tariq qanday rangda?", "Sariq", "Qora", "Ko‘k"], ["Grechka qanday rangda?", "Jigarrang", "Oq", "Yashil"], ["Guruch qanday rangda?", "Oq", "Qizil", "Binafsha"]] },
      { name: "🗣 Nomini ayt", q: [["Oq, cho‘zinchoq, palovga solinadigan don — ?", "Guruch", "Tariq", "Arpa"], ["Qizil yoki oq, buyraksimon dukkakli don — ?", "Loviya", "Bug‘doy", "Grechka"], ["Sariq, mayda, yumaloq don — ?", "Tariq", "Guruch", "Loviya"]] }
    ];
    const decks = CATS.map(() => []);
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let g, rot = 0, timer = null, busy = false;
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["🌾", "🍚", "⭐", "🏆", "🎉"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s);
        setTimeout(() => s.remove(), 4200);
      }
    }
    function render() {
      scores.forEach((s, i) => { s.textContent = (i ? "🍚 " : "🌾 ") + g.pts[i] + " ball"; });
      teams.forEach((t, i) => t.classList.toggle("is-turn", !g.over && i === g.turn));
    }
    function newGame() {
      g = { turn: 0, round: 0, pts: [0, 0], over: false };
      panel.classList.add("hidden");
      spin.querySelector("span").textContent = "▶ Aylantir";
      render();
    }
    function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
    function endTurn(msg) {
      stopTimer();
      busy = false;
      g.round++;
      optsEl.querySelectorAll("button").forEach((b) => { b.disabled = true; });
      if (g.round >= ROUNDS) {
        g.over = true;
        const [a, b] = g.pts;
        const win = a === b ? "🤝 Durang! Ikkala jamoa ham zo‘r!" : "🏆 G‘olib — " + TEAM[a > b ? 0 : 1] + " jamoasi!";
        footEl.innerHTML = "";
        const again = document.createElement("button");
        again.type = "button"; again.textContent = "↻ Yangi o‘yin";
        again.addEventListener("click", newGame);
        footEl.appendChild(again);
        feedback.textContent = msg + " " + win + " (" + a + " : " + b + ")";
        spin.querySelector("span").textContent = "↻ Yangi o‘yin";
        confetti(34);
        render();
        return;
      }
      g.turn = 1 - g.turn;
      render();
      footEl.textContent = "➡ Navbat: " + TEAM[g.turn] + " jamoasi — «▶ Aylantir»ni bosing!";
      feedback.textContent = msg + " Endi " + TEAM[g.turn] + " jamoasi aylantiradi.";
    }
    function ask(ci) {
      const cat = CATS[ci];
      if (!decks[ci].length) decks[ci] = shuffle(cat.q);
      const [q, right, ...wrong] = decks[ci].pop();
      panel.classList.remove("hidden");
      catEl.textContent = cat.name + " · " + TEAM[g.turn];
      qEl.textContent = q;
      footEl.textContent = (g.round + 1) + "-raund / " + ROUNDS;
      optsEl.innerHTML = "";
      shuffle([right].concat(wrong)).forEach((t) => {
        const b = document.createElement("button");
        b.type = "button"; b.textContent = t;
        b.addEventListener("click", () => {
          if (!busy) return;
          if (t === right) {
            b.classList.add("is-right");
            g.pts[g.turn]++;
            endTurn("✅ To‘g‘ri! " + TEAM[g.turn] + " jamoasiga +1 ball.");
          } else {
            b.classList.add("is-wrong");
            optsEl.querySelectorAll("button").forEach((x) => { if (x.textContent === right) x.classList.add("is-right"); });
            endTurn("❌ Afsus, to‘g‘ri javob: «" + right + "».");
          }
        });
        optsEl.appendChild(b);
      });
      let left = 30;
      timerEl.textContent = "⏱ " + left;
      timerEl.classList.remove("is-low");
      feedback.textContent = cat.name + ": " + q + " (30 soniya)";
      timer = setInterval(() => {
        left--;
        timerEl.textContent = "⏱ " + left;
        timerEl.classList.toggle("is-low", left <= 10);
        if (left <= 0) {
          optsEl.querySelectorAll("button").forEach((x) => { if (x.textContent === right) x.classList.add("is-right"); });
          endTurn("⏰ Vaqt tugadi! To‘g‘ri javob: «" + right + "».");
        }
      }, 1000);
    }
    spin.addEventListener("click", () => {
      if (g.over) { newGame(); feedback.textContent = "↻ Yangi o‘yin! " + TEAM[0] + " jamoasi boshlaydi."; return; }
      if (busy) { feedback.textContent = "⏳ Avval savolga javob bering!"; return; }
      busy = true;
      panel.classList.add("hidden");
      const ci = Math.floor(Math.random() * CATS.length);
      const center = 30 + ci * 60, jitter = (Math.random() - 0.5) * 40;
      const cur = ((rot % 360) + 360) % 360;
      rot += (360 - cur) + 360 * 4 + (360 - center) + jitter;
      wheel.style.transform = "rotate(" + rot + "deg)";
      spin.classList.add("is-spinning");
      feedback.textContent = "🎡 Charxpalak aylanmoqda… " + TEAM[g.turn] + " jamoasi, tayyor turing!";
      setTimeout(() => { spin.classList.remove("is-spinning"); ask(ci); }, 3300);
    });
    teams.forEach((t, i) => t.addEventListener("click", () => {
      feedback.textContent = TEAM[i] + " jamoasi: " + g.pts[i] + " ball." + (g.over ? "" : i === g.turn ? " Hozir sizning navbatingiz!" : " Navbatingizni kuting.");
    }));
    // sahifadan chiqilganda taymer to'xtaydi
    new MutationObserver(() => { if (page.classList.contains("hidden") && timer) { stopTimer(); busy = false; panel.classList.add("hidden"); feedback.textContent = feedback.dataset.hint; } }).observe(page, { attributes: true, attributeFilter: ["class"] });
    newGame();
  });

  // 13-dars 6-bosqich: «Ustaxona» — ish maydonida urug'lardan tipratikanni bosqichma-bosqich yasash
  document.querySelectorAll(".ux-area").forEach((area) => {
    const scene = area.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const svg = area.querySelector(".ux-svg");
    const NS = "http://www.w3.org/2000/svg";
    const tip = area.querySelector(".ux-tip"), act = area.querySelector(".ux-act"), dry = area.querySelector(".ux-dry");
    const tools = Array.from(scene.querySelectorAll(".ux-tool"));
    const stepBtns = Array.from(scene.querySelectorAll(".ux-step"));
    const confBox = scene.querySelector(".ux-confetti");
    const L = (c) => svg.querySelector(".ux-" + c);
    const TOOL_NAME = { karton: "Karton", andoza: "Andoza", pva: "PVA yelimi va mo‘yqalam", grechka: "Grechka", tariq: "Tariq", barg: "Barglar", mox: "Mox", sochiq: "Qog‘oz sochiq" };
    const CURSOR = { pva: "🖌️", grechka: "🌰", tariq: "🌼", barg: "🍂", mox: "🌿", sochiq: "🧻" };
    const STEP_HINT = [
      "1-bosqich: avval «Karton»ni, so‘ng «Andoza»ni bosing.",
      "2-bosqich: «PVA yelimi»ni tanlab, tipratikanning orqa qismiga (tikanlar joyiga) surting.",
      "3-bosqich: «Grechka»ni tanlab, yelim surtilgan joylarga seping. Hamma 6 bo‘lakni to‘ldiring!",
      "4-bosqich: «Tariq»ni tanlab, yuzcha, ikkala oyoqcha va olmani to‘ldiring.",
      "5-bosqich: «Barglar» yoki «Mox»ni tanlab, tipratikan atrofiga 5 marta yopishtiring.",
      "6-bosqich: ishni quriting, so‘ng ortiqcha urug‘larni silkitib tushiring.",
      "🧻 Oxirgi ish: «Qog‘oz sochiq»ni bosib, qo‘llaringizni arting!"
    ];
    let s, tool = null, painting = false;
    const rnd = (a, b) => a + Math.random() * (b - a);
    function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k])); parent.appendChild(e); return e; }
    function done(i) {
      return [s.karton && s.andoza, s.glued.size > 0, s.grechka.size === 6, s.tariq.size === 4, s.decor >= 5, s.shaken][i];
    }
    function cur() { for (let i = 0; i < 6; i++) if (!done(i)) return i; return 6; }
    function say(t) { feedback.textContent = t; }
    function render() {
      const c = cur();
      stepBtns.forEach((b, i) => { b.classList.toggle("is-done", done(i)); b.classList.toggle("is-current", i === c); });
      scene.querySelectorAll(".ux-tick").forEach((t, i) => t.classList.toggle("is-on", done(i)));
      svg.classList.toggle("has-karton", s.karton);
      svg.classList.toggle("has-andoza", s.andoza);
      svg.classList.toggle("has-eyes", s.tariq.has("face"));
      tip.textContent = c === 0 ? (s.karton ? "👈 Endi «Andoza»ni bosing!" : "👈 Avval kartonni tanlang!") : "";
      tip.classList.toggle("hidden", c > 0);
      if (c === 5 && !s.dried) { act.textContent = s.drying ? "⏳ Qurimoqda…" : "⏳ Quriting"; act.classList.remove("hidden"); }
      else if (c === 5 && s.dried) { act.textContent = "🫨 Silkiting"; act.classList.remove("hidden"); }
      else act.classList.add("hidden");
    }
    function newGame() {
      s = { karton: false, andoza: false, glued: new Set(), grechka: new Set(), tariq: new Set(), decor: 0, dried: false, drying: false, shaken: false, wiped: false };
      ["glue", "grechka", "tariq-face", "tariq-footL", "tariq-footR", "tariq-apple", "decor", "loose"].forEach((c) => { L(c).innerHTML = ""; });
      svg.querySelector(".ux-stage").classList.remove("is-shake");
      svg.classList.remove("is-final");
      dry.classList.add("hidden");
      setTool(null);
      render();
    }
    function setTool(t) {
      tool = t;
      tools.forEach((b) => { const on = b.dataset.tool === t; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
      const e = CURSOR[t];
      svg.style.cursor = e ? "url(\"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><text x="2" y="32" font-size="30">' + e + "</text></svg>") + "\") 6 34, pointer" : "";
    }
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const sp = document.createElement("span");
        sp.textContent = ["🦔", "🌰", "🌼", "🍂", "🎉", "⭐"][i % 6];
        sp.style.left = Math.random() * 96 + "%";
        sp.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        sp.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(sp);
        setTimeout(() => sp.remove(), 4200);
      }
    }
    function pt(e) {
      const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
      return p.matrixTransform(svg.getScreenCTM().inverse());
    }
    function patchAt(e) {
      const t = document.elementFromPoint(e.clientX, e.clientY);
      const g = t && t.closest && t.closest("[data-patch]");
      return g && svg.contains(g) ? g.dataset.patch : null;
    }
    function sliceBox(id) { const r = svg.querySelector('[data-patch="' + id + '"]'); return { x: +r.getAttribute("x"), w: +r.getAttribute("width") }; }
    function glue(id) {
      if (s.glued.has(id)) return false;
      s.glued.add(id);
      const b = sliceBox(id);
      el("rect", { x: b.x - 1, y: 118, width: b.w + 2, height: 225, class: "ux-glue-patch" }, L("glue"));
      return true;
    }
    function sprinkle(id) {
      if (s.grechka.has(id)) return false;
      s.grechka.add(id);
      const b = sliceBox(id), g = L("grechka"), cols = ["#7a4a1e", "#8b5a2b", "#6b3d17", "#9a6634", "#5c3312"];
      el("rect", { x: b.x - 1, y: 118, width: b.w + 2, height: 225, fill: "#7b4a22", class: "ux-seed" }, g);
      for (let k = 0; k < 300; k++) {
        const x = rnd(b.x - 2, b.x + b.w + 2), y = rnd(120, 342);
        el("ellipse", { cx: x.toFixed(1), cy: y.toFixed(1), rx: rnd(3.4, 4.6).toFixed(1), ry: rnd(2.3, 3).toFixed(1), fill: cols[k % 5], stroke: "#3b200c", "stroke-width": 0.5, transform: "rotate(" + Math.round(rnd(0, 180)) + " " + x.toFixed(1) + " " + y.toFixed(1) + ")", class: "ux-seed" }, g);
      }
      for (let k = 0; k < 6; k++) {
        const x = rnd(b.x, b.x + b.w), y = rnd(110, 360);
        el("ellipse", { cx: x.toFixed(1), cy: y.toFixed(1), rx: 3.6, ry: 2.4, fill: cols[k % 5], class: "ux-seed" }, L("loose"));
      }
      return true;
    }
    const TZ = { face: [{ cx: 318, cy: 292, rx: 60, ry: 50 }, { cx: 372, cy: 304, rx: 27, ry: 18 }], footL: [{ cx: 150, cy: 342, rx: 28, ry: 15 }], footR: [{ cx: 252, cy: 345, rx: 28, ry: 15 }], apple: [{ cx: 300, cy: 98, rx: 40, ry: 40 }] };
    function millet(id) {
      if (s.tariq.has(id)) return false;
      s.tariq.add(id);
      const g = L("tariq-" + id), cols = ["#f6d32d", "#eec12a", "#ffe066", "#e2b21c"];
      TZ[id].forEach((z) => {
        el("ellipse", { cx: z.cx, cy: z.cy, rx: z.rx, ry: z.ry, fill: "#e9bd2e", class: "ux-seed" }, g);
        const n = Math.round(z.rx * z.ry / 4);
        for (let k = 0; k < n; k++) el("circle", { cx: rnd(z.cx - z.rx, z.cx + z.rx).toFixed(1), cy: rnd(z.cy - z.ry, z.cy + z.ry).toFixed(1), r: rnd(2.3, 3.1).toFixed(1), fill: cols[k % 4], stroke: "#b8860b", "stroke-width": 0.4, class: "ux-seed" }, g);
      });
      for (let k = 0; k < 3; k++) el("circle", { cx: rnd(TZ[id][0].cx - 30, TZ[id][0].cx + 30).toFixed(1), cy: rnd(TZ[id][0].cy - 25, TZ[id][0].cy + 30).toFixed(1), r: 2.6, fill: cols[k], class: "ux-seed" }, L("loose"));
      return true;
    }
    function apply(e, first) {
      const c = cur();
      if (!tool) { if (first) say("👈 Avval chapdan materialni tanlang! " + STEP_HINT[c]); return; }
      const id = patchAt(e);
      if (tool === "pva") {
        if (c === 0) { if (first) say("🤔 Avval andozani tayyorlang! " + STEP_HINT[0]); return; }
        if (!id || id[0] !== "b") { if (first) say("🖌️ Yelimni tipratikanning orqa qismiga — tikanlar joyiga surting!"); return; }
        if (glue(id)) say("🖌️ Yelim surtildi (" + s.glued.size + " / 6). Kichik qismlarda ishlaymiz — endi grechka seping yoki yana yelim surting!");
      } else if (tool === "grechka") {
        if (c === 0) { if (first) say("🤔 Avval andozani tayyorlang! " + STEP_HINT[0]); return; }
        if (!id || id[0] !== "b") { if (first) say("🌰 Grechka — tikanlar uchun. Uni tipratikanning orqa qismiga seping!"); return; }
        if (!s.glued.has(id)) { if (first) say("🧴 Bu joyga hali yelim surtilmagan! Avval «PVA yelimi» bilan surting, keyin grechka seping."); return; }
        if (sprinkle(id)) say(s.grechka.size === 6 ? "✅ Tikanlar tayyor! 3-bosqich bajarildi. " + STEP_HINT[3] : "🌰 Grechka yopishdi (" + s.grechka.size + " / 6)." + (s.glued.size === s.grechka.size ? " Keyingi bo‘lakka yelim surting!" : ""));
      } else if (tool === "tariq") {
        if (c < 3) { if (first) say("🤔 Shoshilmang! " + STEP_HINT[c]); return; }
        if (!id || id[0] === "b") { if (first) say("🌼 Tariq — yuzcha, oyoqchalar va olma uchun. O‘shalarni bosing!"); return; }
        if (millet(id)) {
          const nm = { face: "Yuzcha", footL: "Chap oyoqcha", footR: "O‘ng oyoqcha", apple: "Olma" }[id];
          say(s.tariq.size === 4 ? "✅ Tumshuq, oyoqchalar va olma tayyor! Ko‘zcha va burunni flomasterda chizdik. " + STEP_HINT[4]
            : "🌼 " + nm + " tariq bilan to‘ldirildi (" + s.tariq.size + " / 4)." + (id === "face" ? " 👀 Ko‘zcha va burnini flomasterda chizdik!" : ""));
        }
      } else if (tool === "barg" || tool === "mox") {
        if (!first) return;
        if (c < 4) { say("🤔 Bezakni oxirida qilamiz. " + STEP_HINT[c]); return; }
        if (id) { say("🍂 Bezakni tipratikanning ustiga emas, atrofiga yopishtiring!"); return; }
        const p = pt(e);
        const t = el("text", { x: p.x.toFixed(1), y: p.y.toFixed(1), class: "ux-deco" }, L("decor"));
        t.textContent = tool === "mox" ? ["🌿", "🌱", "☘️"][s.decor % 3] : ["🍂", "🍁", "🍃"][s.decor % 3];
        s.decor++;
        say(s.decor === 5 ? "✅ Juda chiroyli bezadingiz! 5-bosqich bajarildi. " + STEP_HINT[5] : (tool === "mox" ? "🌿 Mox" : "🍂 Barg") + " yopishtirildi (" + Math.min(s.decor, 5) + " / 5).");
      } else if (tool === "sochiq") {
        if (first) say(s.shaken ? "" : "🧻 Qog‘oz sochiq ish oxirida qo‘lni artish uchun kerak. " + STEP_HINT[c]);
        if (s.shaken && first) finish();
        return;
      } else { if (first) say(STEP_HINT[c]); return; }
      render();
    }
    function finish() {
      if (s.wiped) { say("🏆 Tipratikan tayyor! Yangi ish uchun «↻ Qaytadan»ni bosing."); return; }
      s.wiped = true;
      svg.classList.add("is-final");
      confetti(36);
      say("🏆 Barakalla! «Quvnoq tipratikan» tayyor! Qo‘llaringizni artdingiz — endi ularni sovun bilan yuvishni unutmang! 🧼");
      render();
    }
    tools.forEach((b) => b.addEventListener("click", () => {
      const t = b.dataset.tool, c = cur();
      if (t === "karton") {
        if (s.karton) { say("📄 Karton allaqachon ish maydonida. " + STEP_HINT[c]); return; }
        s.karton = true; setTool(null); say("📄 Karton ish maydoniga qo‘yildi. Endi «Andoza»ni bosing!"); render(); return;
      }
      if (t === "andoza") {
        if (!s.karton) { say("🤔 Andozani qo‘yish uchun avval kartonni tanlang!"); return; }
        if (s.andoza) { say("🦔 Andoza tayyor. " + STEP_HINT[c]); return; }
        s.andoza = true; setTool(null); say("✏️ Andoza kartonga chizildi! 1-bosqich bajarildi. " + STEP_HINT[1]); render(); return;
      }
      if (t === "sochiq" && s.shaken) { setTool(null); finish(); return; }
      setTool(t);
      const msg = { pva: "🖌️ Mo‘yqalamga yelim oldingiz. Tipratikanning orqa qismini bosing yoki ustidan yurgizing!", grechka: "🌰 Grechka tanlandi. Yelim surtilgan joylarni bosing yoki ustidan yurgizing!", tariq: "🌼 Tariq tanlandi. Yuzcha, oyoqchalar va olmani bosing!", barg: "🍂 Barglar tanlandi. Tipratikan atrofini bosing!", mox: "🌿 Mox tanlandi. Tipratikan atrofini bosing!", sochiq: "🧻 Qog‘oz sochiq tanlandi." }[t];
      say(msg + (c < 6 ? " (" + STEP_HINT[c] + ")" : ""));
    }));
    svg.style.touchAction = "none";
    svg.addEventListener("pointerdown", (e) => { painting = true; apply(e, true); });
    svg.addEventListener("pointermove", (e) => { if (painting && (e.buttons || e.pointerType !== "mouse")) apply(e, false); });
    window.addEventListener("pointerup", () => { painting = false; });
    act.addEventListener("click", () => {
      if (cur() !== 5) return;
      if (!s.dried) {
        if (s.drying) { say("⏳ Sabr qiling, ish qurimoqda…"); return; }
        s.drying = true; render();
        let n = 3; dry.classList.remove("hidden"); dry.textContent = "💨 " + n;
        say("⏳ Ish qurimoqda… Yelim qotishini kutamiz.");
        const iv = setInterval(() => {
          n--;
          if (n > 0) { dry.textContent = "💨 " + n; return; }
          clearInterval(iv); dry.classList.add("hidden");
          s.drying = false; s.dried = true; svg.classList.add("is-dry");
          say("✅ Ish qurib qoldi! Endi «🫨 Silkiting» tugmasini bosib, ortiqcha urug‘larni tushiring.");
          render();
        }, 1000);
        return;
      }
      s.shaken = true;
      const st = svg.querySelector(".ux-stage");
      st.classList.remove("is-shake"); void st.getBBox(); st.classList.add("is-shake");
      L("loose").querySelectorAll(".ux-seed").forEach((d) => d.classList.add("is-fall"));
      setTimeout(() => { L("loose").innerHTML = ""; }, 1300);
      say("✅ Ortiqcha urug‘lar tushib ketdi! 6-bosqich bajarildi. " + STEP_HINT[6]);
      render();
    });
    stepBtns.forEach((b, i) => b.addEventListener("click", () => say((done(i) ? "✅ " : i === cur() ? "👉 " : "🔜 ") + (i + 1) + "-bosqich: " + b.dataset.say)));
    scene.querySelector(".ux-restart").addEventListener("click", () => { newGame(); say("↻ Yangi ish! " + STEP_HINT[0]); });
    newGame();
  });

  // 13-dars 7-bosqich: «Ustalar estafetasi» — 4 bekat, 2 jamoa navbat bilan, ball va g'olib
  document.querySelectorAll(".es-panel").forEach((panel) => {
    const scene = panel.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const stations = Array.from(scene.querySelectorAll(".es-station"));
    const teams = Array.from(scene.querySelectorAll(".es-team"));
    const scores = Array.from(scene.querySelectorAll(".es-score"));
    const ticks = Array.from(scene.querySelectorAll(".es-tick"));
    const cup = scene.querySelector(".es-cup"), winEl = scene.querySelector(".es-winner");
    const confBox = scene.querySelector(".es-confetti");
    const headEl = panel.querySelector(".es-head"), qEl = panel.querySelector(".es-q"), bodyEl = panel.querySelector(".es-body"), footEl = panel.querySelector(".es-foot");
    const TEAM = ["🌾 «Bug‘doy»", "🍚 «Guruch»"];
    const ST = ["1-bekat: Materialni tanla", "2-bekat: Tartibni top", "3-bekat: Usta xatosini top", "4-bekat: Xavfsizlik bilimdoni"];
    const GOOD = ["🌰 Grechka", "🌼 Tariq", "🧴 PVA yelimi", "🖌️ Mo‘yqalam", "📄 Karton", "🦔 Andoza", "🍂 Barglar", "🌿 Mox", "🧻 Qog‘oz sochiq"];
    const BAD = ["🍬 Konfet", "🧱 G‘isht", "🧊 Muz", "🪡 Igna", "🍫 Shokolad", "🥛 Sut", "⚽ To‘p"];
    const STEPS = ["Andozani tayyorlash", "Orqa qismiga yelim surtish", "Grechkani joylashtirish", "Tumshuq va oyoqchalarni tariqdan yasash", "Atrofini barg va mox bilan bezash", "Quritib, ortiqcha urug‘larni silkitish"];
    const MISTAKES = [
      ["😬 Usta grechkani yelim surtmasdan sepdi — urug‘lar to‘kilib ketdi. Qanday tuzatamiz?", "Avval yelim surtib, keyin urug‘ sepamiz", "Urug‘larni ko‘proq sepamiz", "Urug‘larni suv bilan ho‘llaymiz"],
      ["😬 Usta tipratikanning tikanlarini sariq tariqdan yasadi. Xato qayerda?", "Tikanlar jigarrang grechkadan bo‘lishi kerak", "Tikanlar umuman kerak emas", "Tikanlarni konfetdan yasash kerak"],
      ["😬 Usta butun rasmga birdaniga yelim surtdi — yelim qurib qoldi. To‘g‘risi qanday?", "Yelimni kichik qismlarga surtib ishlash", "Yelimni yana ko‘proq surtish", "Yelimni umuman surtmaslik"],
      ["😬 Usta ish qurimasdan silkitdi — urug‘lar ko‘chib ketdi. Nima qilish kerak edi?", "Quriguncha kutib, keyin silkitish", "Kuchliroq silkitish", "Ishni suvga botirish"]
    ];
    const SAFETY = [
      ["🛡 Urug‘larni og‘izga solish mumkinmi?", "Yo‘q, urug‘larni og‘izga solmaymiz", "Ha, mazali bo‘lsa mumkin", "Faqat tariqni mumkin"],
      ["🛡 PVA yelimi bilan qanday ishlaymiz?", "Ehtiyotkorlik bilan, oz-ozdan surtamiz", "Yelimni ko‘zga yaqin tutamiz", "Yelimni stolga to‘kib o‘ynaymiz"],
      ["🛡 Ish tugagach nima qilamiz?", "Qo‘llarimizni sovun bilan yuvamiz", "Darhol ovqatlanamiz", "Qo‘limizni kiyimga artamiz"],
      ["🛡 Stolga to‘kilgan urug‘larni nima qilamiz?", "Yig‘ishtirib, joyini tozalaymiz", "Polga supurib tashlaymiz", "Og‘zimizga solamiz"]
    ];
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let g, pool = {};
    function take(key, arr) { if (!pool[key] || !pool[key].length) pool[key] = shuffle(arr); return pool[key].pop(); }
    function render() {
      scores.forEach((s, i) => { s.textContent = (i ? "🍚 " : "🌾 ") + g.pts[i] + " ball"; });
      teams.forEach((t, i) => t.classList.toggle("is-turn", !g.over && i === g.turn));
      stations.forEach((s, i) => { s.classList.toggle("is-current", !g.over && i === g.st); s.classList.toggle("is-done", i < g.st || g.over); });
      ticks.forEach((t, i) => t.classList.toggle("is-on", i < g.st || g.over));
      cup.classList.toggle("is-win", g.over);
      winEl.classList.toggle("hidden", !g.over);
    }
    function newGame() {
      g = { st: 0, turn: 0, pts: [0, 0], over: false, open: false };
      panel.classList.add("hidden");
      winEl.textContent = "";
      render();
    }
    function btn(text, cls, fn, parent) { const b = document.createElement("button"); b.type = "button"; b.textContent = text; if (cls) b.className = cls; b.addEventListener("click", fn); (parent || bodyEl).appendChild(b); return b; }
    function result(ok, msg) {
      if (ok) g.pts[g.turn]++;
      bodyEl.querySelectorAll("button").forEach((b) => { b.disabled = true; });
      footEl.innerHTML = "";
      const last = g.st === 3 && g.turn === 1;
      const line = (ok ? "✅ To‘g‘ri! " + TEAM[g.turn] + " jamoasiga +1 ball. " : "❌ Afsus! ") + msg;
      const p = document.createElement("span"); p.className = "es-res " + (ok ? "is-ok" : "is-bad"); p.textContent = line; footEl.appendChild(p);
      btn(last ? "🏆 Natijani ko‘rish" : "➡ Davom etish", "es-go", next, footEl);
      feedback.textContent = line;
      render();
    }
    function next() {
      panel.classList.add("hidden"); g.open = false;
      if (g.turn === 0) g.turn = 1; else { g.turn = 0; g.st++; }
      if (g.st > 3) return finish();
      render();
      feedback.textContent = "➡ Navbat: " + TEAM[g.turn] + " jamoasi — " + ST[g.st] + ". Bekatni bosing!";
    }
    function finish() {
      g.over = true;
      const [a, b] = g.pts;
      winEl.textContent = a === b ? "🤝 Durang!" : (a > b ? "🌾 Bug‘doy" : "🍚 Guruch");
      render();
      for (let i = 0; i < 36; i++) {
        const s = document.createElement("span");
        s.textContent = ["🏆", "🌾", "🍚", "⭐", "🎉", "🦔"][i % 6];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s); setTimeout(() => s.remove(), 4200);
      }
      feedback.textContent = (a === b ? "🤝 Durang! Ikkala jamoa ham haqiqiy usta!" : "🏆 G‘olib — " + TEAM[a > b ? 0 : 1] + " jamoasi!") + " (" + a + " : " + b + ") Yangi o‘yin uchun kubokni bosing.";
    }
    function open() {
      g.open = true;
      panel.classList.remove("hidden");
      headEl.textContent = ST[g.st] + " · " + TEAM[g.turn] + " jamoasi";
      bodyEl.innerHTML = ""; footEl.innerHTML = ""; bodyEl.className = "es-body";
      if (g.st === 0) {
        const right = shuffle(GOOD).slice(0, 3), wrong = shuffle(BAD).slice(0, 3), picked = new Set();
        qEl.textContent = "🧺 Tipratikan yasash uchun kerakli 3 ta materialni tanlang, so‘ng «✔ Tekshirish»ni bosing!";
        bodyEl.classList.add("is-grid");
        shuffle(right.concat(wrong)).forEach((m) => {
          const b = btn(m, "", () => { if (picked.has(m)) picked.delete(m); else picked.add(m); b.classList.toggle("is-pick", picked.has(m)); });
        });
        btn("✔ Tekshirish", "es-go", () => {
          if (!picked.size) { feedback.textContent = "🤔 Avval materiallarni tanlang!"; return; }
          bodyEl.querySelectorAll("button").forEach((b) => { const ok = right.includes(b.textContent); if (ok) b.classList.add("is-right"); else if (b.classList.contains("is-pick")) b.classList.add("is-wrong"); });
          const ok = right.every((r) => picked.has(r)) && picked.size === 3;
          result(ok, ok ? "Barcha kerakli materiallar topildi." : "Kerakli materiallar: " + right.join(", ") + ".");
        }, footEl);
      } else if (g.st === 1) {
        const start = Math.floor(Math.random() * 3), seq = STEPS.slice(start, start + 4);
        let n = 0, miss = 0;
        qEl.textContent = "📋 Bu 4 ta ish bosqichini to‘g‘ri ketma-ketlikda bosing! (Xato bo‘lsa, ball berilmaydi)";
        bodyEl.classList.add("is-grid");
        shuffle(seq).forEach((s) => {
          const b = btn(s, "", () => {
            if (b.classList.contains("is-right")) return;
            if (s === seq[n]) { n++; b.classList.add("is-right"); b.dataset.n = n; b.textContent = n + ". " + s; if (n === 4) result(miss === 0, miss ? "Tartib: " + seq.join(" → ") + "." : "Ketma-ketlik to‘g‘ri tuzildi."); }
            else { miss++; b.classList.remove("is-wrong"); void b.offsetWidth; b.classList.add("is-wrong"); feedback.textContent = "🤔 Bu " + (n + 1) + "-qadam emas! Yana o‘ylab ko‘ring."; }
          });
        });
      } else {
        const [q, right, ...wrong] = g.st === 2 ? take("m", MISTAKES) : take("s", SAFETY);
        qEl.textContent = q;
        shuffle([right].concat(wrong)).forEach((t) => {
          const b = btn(t, "", () => {
            if (t === right) { b.classList.add("is-right"); result(true, "«" + right + "»."); }
            else { b.classList.add("is-wrong"); bodyEl.querySelectorAll("button").forEach((x) => { if (x.textContent === right) x.classList.add("is-right"); }); result(false, "To‘g‘ri javob: «" + right + "»."); }
          });
        });
      }
      feedback.textContent = ST[g.st] + " — " + TEAM[g.turn] + " jamoasi javob beradi.";
    }
    stations.forEach((s, i) => s.addEventListener("click", () => {
      if (g.over) { feedback.textContent = "🏁 Estafeta tugadi! Yangi o‘yin uchun kubokni bosing."; return; }
      if (i !== g.st) { feedback.textContent = (i < g.st ? "✅ " + ST[i] + " — bajarildi. " : "⏳ Hali erta! ") + "Hozir " + ST[g.st] + ", " + TEAM[g.turn] + " jamoasi navbati."; return; }
      if (g.open) { feedback.textContent = "👉 Avval ochiq topshiriqni bajaring!"; return; }
      open();
    }));
    teams.forEach((t, i) => t.addEventListener("click", () => {
      feedback.textContent = TEAM[i] + " jamoasi: " + g.pts[i] + " ball." + (g.over ? "" : i === g.turn ? " Hozir sizning navbatingiz — " + ST[g.st] + " bekatini bosing!" : " Navbatingizni kuting.");
    }));
    cup.addEventListener("click", () => {
      if (g.over) { newGame(); feedback.textContent = "↻ Yangi estafeta! " + TEAM[0] + " jamoasi 1-bekatdan boshlaydi."; return; }
      feedback.textContent = "🏆 Kubok g‘olib jamoaga! Hozir: " + TEAM[0] + " " + g.pts[0] + " — " + g.pts[1] + " " + TEAM[1] + ".";
    });
    newGame();
  });

  // Shior sahifasi: qatorlarni bosib yoritish va «▶ Birga aytamiz» — qatorlar navbat bilan yonadi
  document.querySelectorAll(".sh-play").forEach((play) => {
    const scene = play.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const lines = Array.from(scene.querySelectorAll(".sh-line"));
    const score = scene.querySelector(".sh-score");
    const confBox = scene.querySelector(".sh-confetti");
    const seen = new Set();
    let timers = [];
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["⭐", "❄️", "🎉", "💡", "🕊️"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s); setTimeout(() => s.remove(), 4200);
      }
    }
    function light(l) { lines.forEach((x) => x.classList.remove("is-lit")); if (l) { void l.offsetWidth; l.classList.add("is-lit"); } }
    function mark(l) {
      seen.add(l); l.classList.add("is-seen");
      score.textContent = (seen.size === lines.length ? "✅ " : "📣 ") + seen.size + " / " + lines.length;
      score.classList.toggle("is-win", seen.size === lines.length);
    }
    lines.forEach((l) => l.addEventListener("click", () => {
      timers.forEach(clearTimeout); timers = [];
      light(l); mark(l);
      feedback.textContent = l.dataset.say + (seen.size === lines.length ? " 🎉 Shiorning hamma qatorini o‘qidingiz! Endi «▶ Birga aytamiz»ni bosing!" : "");
    }));
    play.addEventListener("click", () => {
      timers.forEach(clearTimeout); timers = [];
      lines.forEach((l, i) => timers.push(setTimeout(() => { light(l); mark(l); feedback.textContent = "📣 " + l.dataset.chant; }, i * 1600)));
      timers.push(setTimeout(() => {
        light(null); lines.forEach((l) => l.classList.add("is-lit-all"));
        setTimeout(() => lines.forEach((l) => l.classList.remove("is-lit-all")), 2200);
        confetti(30);
        feedback.textContent = page.dataset.shDone || "🎉 Barakalla!";
      }, lines.length * 1600));
      feedback.textContent = "📣 Tayyormisiz? Hammamiz birga, baland ovozda!";
    });
    new MutationObserver(() => { if (page.classList.contains("hidden")) { timers.forEach(clearTimeout); timers = []; light(null); } }).observe(page, { attributes: true, attributeFilter: ["class"] });
  });

  // Klaster metodi: so'z kartochkalarini bulutchalarga sudrash (yoki bosib tanlab, bulutchani bosish)
  document.querySelectorAll(".kl-cloud").forEach((c0) => {
    const scene = c0.parentElement;
    if (scene.dataset.klReady) return; scene.dataset.klReady = "1";
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const cards = Array.from(scene.querySelectorAll(".kl-card"));
    const clouds = Array.from(scene.querySelectorAll(".kl-cloud"));
    const score = scene.querySelector(".kl-score");
    const confBox = scene.querySelector(".kl-confetti");
    let picked = null, drag = null;
    const placed = () => clouds.filter((c) => c.classList.contains("is-filled")).length;
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["🦔", "⭐", "🌰", "🎉", "🌿"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s); setTimeout(() => s.remove(), 4200);
      }
    }
    function pick(card) {
      picked = card;
      cards.forEach((c) => c.classList.toggle("is-picked", c === card));
    }
    function drop(card, cloud) {
      if (!card || card.classList.contains("is-used")) return;
      if (!cloud) { feedback.textContent = "☁️ Kartochkani bulutchalardan biriga olib boring!"; return; }
      if (cloud.classList.contains("is-filled")) { feedback.textContent = "☁️ Bu bulutcha band. Bo‘sh bulutchani tanlang!"; return; }
      if (cloud.dataset.step !== card.dataset.step) {
        cloud.classList.remove("is-wrong"); void cloud.offsetWidth; cloud.classList.add("is-wrong"); setTimeout(() => cloud.classList.remove("is-wrong"), 700);
        const need = clouds.find((c) => !c.classList.contains("is-filled") && c.dataset.step === card.dataset.step);
        feedback.textContent = "🤔 Bu bulutchaga " + cloud.dataset.step + "-qadam kerak. Ish tartibini eslang: strelkalar tepadagi chap bulutchadan boshlanib, soat mili bo‘yicha aylanadi!" + (need ? "" : "");
        return;
      }
      cloud.classList.remove("is-wrong"); cloud.classList.add("is-filled");
      cloud.querySelector(".kl-chip").textContent = card.dataset.chip;
      card.classList.add("is-used"); card.classList.remove("is-picked"); picked = null;
      const n = placed();
      score.textContent = (n === clouds.length ? "✅ " : "☁️ ") + n + " / " + clouds.length;
      score.classList.toggle("is-win", n === clouds.length);
      if (n === clouds.length) { feedback.textContent = page.dataset.klDone; confetti(34); }
      else feedback.textContent = "✅ " + card.dataset.step + "-qadam: " + card.dataset.say + " Endi " + (n + 1) + "-qadamni toping!";
    }
    function cloudAt(x, y) { return clouds.find((c) => { const r = c.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }); }
    cards.forEach((card) => {
      card.addEventListener("pointerdown", (e) => {
        if (card.classList.contains("is-used")) { feedback.textContent = "✅ «" + card.dataset.chip + "» allaqachon joyida."; return; }
        e.preventDefault();
        const r = card.getBoundingClientRect();
        const g = document.createElement("div");
        g.className = "kl-ghost"; g.textContent = card.dataset.chip;
        g.style.left = e.clientX + "px"; g.style.top = e.clientY + "px";
        document.body.appendChild(g);
        drag = { card, g, x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId };
        card.setPointerCapture && card.setPointerCapture(e.pointerId);
        void r;
      });
      card.addEventListener("pointermove", (e) => {
        if (!drag || drag.card !== card) return;
        if (Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) > 6) drag.moved = true;
        drag.g.style.left = e.clientX + "px"; drag.g.style.top = e.clientY + "px";
        clouds.forEach((c) => c.classList.toggle("is-hover", c === cloudAt(e.clientX, e.clientY)));
      });
      const end = (e) => {
        if (!drag || drag.card !== card) return;
        const d = drag; drag = null; d.g.remove();
        clouds.forEach((c) => c.classList.remove("is-hover"));
        if (d.moved) drop(card, cloudAt(e.clientX, e.clientY));
        else { pick(card); feedback.textContent = "👉 «" + card.dataset.chip + "» tanlandi. Endi mos bulutchani bosing (yoki kartochkani sudrab olib boring)!"; }
      };
      card.addEventListener("pointerup", end);
      card.addEventListener("pointercancel", (e) => { if (drag && drag.card === card) { drag.g.remove(); drag = null; } });
    });
    clouds.forEach((cl) => cl.addEventListener("click", () => {
      if (cl.classList.contains("is-filled")) { feedback.textContent = "✅ " + cl.dataset.step + "-qadam: " + cl.querySelector(".kl-chip").textContent; return; }
      if (!picked) { feedback.textContent = "☁️ Bu bulutchaga " + cl.dataset.step + "-qadam kerak. O‘ngdagi kartochkani sudrab olib keling!"; return; }
      drop(picked, cl);
    }));
    scene.querySelector(".kl-restart").addEventListener("click", () => {
      clouds.forEach((c) => { c.classList.remove("is-filled", "is-wrong"); c.querySelector(".kl-chip").textContent = ""; });
      cards.forEach((c) => c.classList.remove("is-used", "is-picked")); picked = null;
      score.textContent = "☁️ 0 / " + clouds.length; score.classList.remove("is-win");
      feedback.textContent = feedback.dataset.hint;
    });
  });

  // Yasash bosqichlari jadvali: har bir qatorda 1→2→3 rasmlarni tartib bilan bosib, jonivorni «yasash»
  new Set(Array.from(document.querySelectorAll(".an-cell"), (c) => c.parentElement)).forEach((scene) => {
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const cells = Array.from(scene.querySelectorAll(".an-cell"));
    const score = scene.querySelector(".an-score");
    const confBox = scene.querySelector(".an-confetti");
    const rows = [...new Set(cells.map((c) => c.dataset.row))];
    const next = {}; rows.forEach((r) => { next[r] = 1; });
    const NAME = { q: "🐰 Quyoncha", j: "🐥 Jo‘ja", k: "🐶 Kuchukcha" };
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["🐰", "🐥", "🐶", "⭐", "🎉"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s); setTimeout(() => s.remove(), 4200);
      }
    }
    function update() {
      const done = rows.filter((r) => next[r] > 3).length;
      score.textContent = (done === rows.length ? "✅ " : "🧸 ") + done + " / " + rows.length;
      score.classList.toggle("is-win", done === rows.length);
      return done;
    }
    cells.forEach((cell) => cell.addEventListener("click", () => {
      const r = cell.dataset.row, n = Number(cell.dataset.n);
      if (n < next[r]) { feedback.textContent = "✅ " + NAME[r] + ", " + n + "-bosqich: " + cell.dataset.say; return; }
      if (n !== next[r]) {
        cell.classList.remove("is-wrong"); void cell.offsetWidth; cell.classList.add("is-wrong");
        setTimeout(() => cell.classList.remove("is-wrong"), 500);
        feedback.textContent = "🤔 " + NAME[r] + ": avval " + next[r] + "-bosqichni toping! Rasmlarga diqqat bilan qarang.";
        return;
      }
      cell.classList.add("is-done");
      const cv = scene.querySelector('.an-cover[data-cell="' + r + n + '"]'); if (cv) cv.classList.add("is-open");
      next[r]++;
      if (next[r] > 3) {
        scene.querySelector('.an-tick[data-row="' + r + '"]').classList.add("is-on");
        const d = update();
        feedback.textContent = "🎉 " + NAME[r] + " tayyor! " + cell.dataset.say + (d === rows.length ? " " + (page.dataset.anDone || "") : " Endi boshqa jonivorni yasaymiz!");
        if (d === rows.length) confetti(34);
      } else feedback.textContent = "✅ " + NAME[r] + ", " + n + "-bosqich: " + cell.dataset.say + " Endi " + next[r] + "-bosqich!";
    }));
    scene.querySelector(".an-restart").addEventListener("click", () => {
      rows.forEach((r) => { next[r] = 1; });
      cells.forEach((c) => c.classList.remove("is-done"));
      scene.querySelectorAll(".an-cover").forEach((c) => c.classList.remove("is-open"));
      scene.querySelectorAll(".an-tick").forEach((c) => c.classList.remove("is-on"));
      update(); feedback.textContent = feedback.dataset.hint;
    });
  });

  // 14-dars 7-bosqich: «Amaliy ustaxona» — hayvonchani tanlab, plastilin elementlarini ish maydoniga yig'ish
  document.querySelectorAll(".pm-stage").forEach((stage) => {
    const scene = stage.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const NS = "http://www.w3.org/2000/svg";
    const svg = stage.querySelector("svg");
    const model = svg.querySelector(".pm-model");
    const pal = scene.querySelector(".pm-palette");
    const joinBtn = stage.querySelector(".pm-join");
    const label = stage.querySelector(".pm-label");
    const animalBtns = Array.from(scene.querySelectorAll(".pm-animal"));
    const stepBtns = Array.from(scene.querySelectorAll(".pm-step"));
    const ticks = Array.from(scene.querySelectorAll(".pm-tick"));
    const confBox = scene.querySelector(".pm-confetti");
    const S = "#d6d3d1";
    // har bir bo'lak: [id, nomi, bosqich, shakl(lar)]
    const A = {
      quyon: { name: "🐰 Quyoncha", done: "🐰 Quyonchamiz hosil bo‘ldi!", parts: [
        ["body", "Katta shar — tana", 1, [["ellipse", { cx: 200, cy: 240, rx: 78, ry: 68, fill: "#fbfbfb" }]]],
        ["head", "Kichik shar — bosh", 1, [["circle", { cx: 200, cy: 142, r: 54, fill: "#fbfbfb" }]]],
        ["earL", "Chap quloq", 2, [["ellipse", { cx: 174, cy: 62, rx: 17, ry: 46, fill: "#fbfbfb", transform: "rotate(-10 174 62)" }], ["ellipse", { cx: 174, cy: 64, rx: 8, ry: 32, fill: "#f9a8c9", stroke: "none", transform: "rotate(-10 174 64)" }]]],
        ["earR", "O‘ng quloq", 2, [["ellipse", { cx: 226, cy: 62, rx: 17, ry: 46, fill: "#fbfbfb", transform: "rotate(10 226 62)" }], ["ellipse", { cx: 226, cy: 64, rx: 8, ry: 32, fill: "#f9a8c9", stroke: "none", transform: "rotate(10 226 64)" }]]],
        ["legL", "Chap oyoqcha", 3, [["ellipse", { cx: 160, cy: 300, rx: 30, ry: 16, fill: "#fbfbfb" }]]],
        ["legR", "O‘ng oyoqcha", 3, [["ellipse", { cx: 240, cy: 300, rx: 30, ry: 16, fill: "#fbfbfb" }]]],
        ["tail", "Dumcha", 3, [["circle", { cx: 276, cy: 250, r: 15, fill: "#fbfbfb" }]]],
        ["eyes", "Ko‘zchalar", 5, [["circle", { cx: 181, cy: 136, r: 7, fill: "#1f1a17", stroke: "none" }], ["circle", { cx: 219, cy: 136, r: 7, fill: "#1f1a17", stroke: "none" }], ["circle", { cx: 183, cy: 134, r: 2.2, fill: "#fff", stroke: "none" }], ["circle", { cx: 221, cy: 134, r: 2.2, fill: "#fff", stroke: "none" }]]],
        ["nose", "Pushti burun", 5, [["path", { d: "M191 152 L209 152 L200 163 Z", fill: "#f472b6", stroke: "none" }]]],
        ["mouth", "Og‘izcha", 5, [["path", { d: "M188 170 Q194 178 200 170 Q206 178 212 170", fill: "none", stroke: "#1f1a17", "stroke-width": 2.5 }]]]
      ] },
      joja: { name: "🐥 Jo‘ja", done: "🐥 Jo‘jamiz hosil bo‘ldi!", parts: [
        ["body", "Katta sariq shar — tana", 1, [["ellipse", { cx: 200, cy: 242, rx: 78, ry: 68, fill: "#fcd34d" }]]],
        ["head", "Kichik sariq shar — bosh", 1, [["circle", { cx: 200, cy: 146, r: 54, fill: "#fcd34d" }]]],
        ["wingL", "Chap qanotcha", 2, [["ellipse", { cx: 128, cy: 236, rx: 22, ry: 40, fill: "#fbbf24", transform: "rotate(25 128 236)" }]]],
        ["wingR", "O‘ng qanotcha", 2, [["ellipse", { cx: 272, cy: 236, rx: 22, ry: 40, fill: "#fbbf24", transform: "rotate(-25 272 236)" }]]],
        ["crest", "Kokilcha", 2, [["path", { d: "M188 96 Q186 70 198 84 Q200 62 208 84 Q218 70 214 96 Z", fill: "#fbbf24" }]]],
        ["legL", "Chap oyoqcha", 3, [["path", { d: "M156 306 l14 -12 l6 12 l10 -10 l4 14 Z", fill: "#fb923c" }]]],
        ["legR", "O‘ng oyoqcha", 3, [["path", { d: "M214 306 l14 -12 l6 12 l10 -10 l4 14 Z", fill: "#fb923c" }]]],
        ["eyes", "Ko‘zchalar", 5, [["circle", { cx: 182, cy: 138, r: 7, fill: "#1f1a17", stroke: "none" }], ["circle", { cx: 218, cy: 138, r: 7, fill: "#1f1a17", stroke: "none" }], ["circle", { cx: 184, cy: 136, r: 2.2, fill: "#fff", stroke: "none" }], ["circle", { cx: 220, cy: 136, r: 2.2, fill: "#fff", stroke: "none" }]]],
        ["beak", "Tumshuq", 5, [["path", { d: "M186 154 L214 154 L200 172 Z", fill: "#f97316" }]]]
      ] },
      kuchuk: { name: "🐶 Kuchukcha", done: "🐶 Kuchukchamiz hosil bo‘ldi!", parts: [
        ["body", "Jigarrang shar — tana", 1, [["ellipse", { cx: 200, cy: 242, rx: 80, ry: 66, fill: "#9a5b2e" }]]],
        ["head", "Oq shar — bosh", 1, [["circle", { cx: 200, cy: 144, r: 56, fill: "#fdf6ec" }]]],
        ["earL", "Chap quloq", 2, [["ellipse", { cx: 146, cy: 146, rx: 20, ry: 44, fill: "#7c4321", transform: "rotate(18 146 146)" }]]],
        ["earR", "O‘ng quloq", 2, [["ellipse", { cx: 254, cy: 146, rx: 20, ry: 44, fill: "#7c4321", transform: "rotate(-18 254 146)" }]]],
        ["legL", "Chap panja", 3, [["ellipse", { cx: 160, cy: 300, rx: 28, ry: 16, fill: "#fdf6ec" }]]],
        ["legR", "O‘ng panja", 3, [["ellipse", { cx: 240, cy: 300, rx: 28, ry: 16, fill: "#fdf6ec" }]]],
        ["tail", "Dumcha", 3, [["path", { d: "M272 236 Q300 210 296 190", fill: "none", stroke: "#7c4321", "stroke-width": 12, "stroke-linecap": "round" }]]],
        ["eyes", "Ko‘zchalar", 5, [["circle", { cx: 182, cy: 136, r: 7, fill: "#1f1a17", stroke: "none" }], ["circle", { cx: 218, cy: 136, r: 7, fill: "#1f1a17", stroke: "none" }], ["circle", { cx: 184, cy: 134, r: 2.2, fill: "#fff", stroke: "none" }], ["circle", { cx: 220, cy: 134, r: 2.2, fill: "#fff", stroke: "none" }]]],
        ["nose", "Qora burun", 5, [["ellipse", { cx: 200, cy: 158, rx: 11, ry: 8, fill: "#1f1a17", stroke: "none" }]]],
        ["mouth", "Og‘izcha", 5, [["path", { d: "M188 172 Q194 180 200 172 Q206 180 212 172", fill: "none", stroke: "#1f1a17", "stroke-width": 2.5 }]]]
      ] }
    };
    const STEP_TXT = ["", "1-bosqich: katta va kichik shar — tana va bosh", "2-bosqich: quloqcha yoki qanotchalar", "3-bosqich: oyoqchalar (va dumcha)", "4-bosqich: qismlarni biriktirish", "5-bosqich: ko‘z, burun, og‘iz yoki tumshuq", "6-bosqich: tayyor!"];
    let cur = null, placed = new Set(), joined = false, drag = null;
    const parts = () => A[cur].parts;
    function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k])); parent.appendChild(e); return e; }
    function draw(p, parent) { const g = el("g", { "data-part": p[0], class: "pm-part" }, parent); p[3].forEach(([t, a]) => el(t, Object.assign({ stroke: S, "stroke-width": 2 }, a), g)); return g; }
    function stepNow() {
      for (let s = 1; s <= 5; s++) {
        if (s === 4) { if (!joined) return 4; continue; }
        if (parts().some((p) => p[2] === s && !placed.has(p[0]))) return s;
      }
      return 6;
    }
    function render() {
      const s = cur ? stepNow() : 0;
      stepBtns.forEach((b, i) => { b.classList.toggle("is-current", i + 1 === s); b.classList.toggle("is-done", cur && i + 1 < s || s === 6 && i === 5); });
      ticks.forEach((t, i) => t.classList.toggle("is-on", cur && (i + 1 < s || s === 6)));
      joinBtn.classList.toggle("hidden", s !== 4);
      pal.querySelectorAll(".pm-piece").forEach((b) => { b.classList.toggle("is-used", placed.has(b.dataset.part)); b.classList.toggle("is-next", !placed.has(b.dataset.part) && Number(b.dataset.step) === s); });
      label.classList.toggle("hidden", s !== 6);
      if (s === 6) label.textContent = A[cur].done;
      svg.classList.toggle("is-joined", joined);
    }
    function choose(key) {
      cur = key; placed = new Set(); joined = false;
      animalBtns.forEach((b) => { b.classList.toggle("is-active", b.dataset.animal === key); b.setAttribute("aria-pressed", String(b.dataset.animal === key)); });
      model.innerHTML = ""; pal.innerHTML = "";
      svg.classList.remove("is-final");
      parts().forEach((p) => {
        draw(p, model);
        const b = document.createElement("button");
        b.type = "button"; b.className = "pm-piece"; b.dataset.part = p[0]; b.dataset.step = p[2];
        b.setAttribute("aria-label", p[1]); b.title = p[1];
        const xs = [], ys = [];
        p[3].forEach(([t, a]) => {
          if (t === "circle") { xs.push(a.cx - a.r, a.cx + a.r); ys.push(a.cy - a.r, a.cy + a.r); }
          else if (t === "ellipse") { const m = Math.max(a.rx, a.ry); xs.push(a.cx - m, a.cx + m); ys.push(a.cy - m, a.cy + m); }
          else { const n = a.d.match(/-?\d+(\.\d+)?/g).map(Number); let x = n[0], y = n[1]; xs.push(x); ys.push(y); for (let i = 2; i + 1 < n.length; i += 2) { if (/l/.test(a.d)) { x += n[i]; y += n[i + 1]; } else { x = n[i]; y = n[i + 1]; } xs.push(x); ys.push(y); } }
        });
        const x0 = Math.min(...xs) - 8, y0 = Math.min(...ys) - 8, w = Math.max(...xs) - x0 + 8, h = Math.max(...ys) - y0 + 8, m = Math.max(w, h);
        const ic = document.createElementNS(NS, "svg");
        ic.setAttribute("viewBox", (x0 - (m - w) / 2) + " " + (y0 - (m - h) / 2) + " " + m + " " + m);
        draw(p, ic).classList.add("is-on");
        b.appendChild(ic);
        const t = document.createElement("span"); t.textContent = p[1]; b.appendChild(t);
        pal.appendChild(b);
      });
      render();
      feedback.textContent = A[cur].name + " tanlandi! " + STEP_TXT[1] + ". O‘ngdagi bo‘laklarni ish maydoniga sudrab olib keling yoki bosing!";
    }
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["🐰", "🐥", "🐶", "⭐", "🎉"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s); setTimeout(() => s.remove(), 4200);
      }
    }
    function place(id) {
      const p = parts().find((x) => x[0] === id);
      if (!p || placed.has(id)) return;
      const s = stepNow();
      if (p[2] > s) { feedback.textContent = "🤔 Shoshilmang! Avval " + STEP_TXT[s] + (s === 4 ? " — «🤝 Biriktiring» tugmasini bosing." : "."); pal.querySelector('[data-part="' + id + '"]').classList.add("is-wrong"); setTimeout(() => { const b = pal.querySelector('[data-part="' + id + '"]'); if (b) b.classList.remove("is-wrong"); }, 450); return; }
      placed.add(id);
      model.querySelector('[data-part="' + id + '"]').classList.add("is-on");
      const ns = stepNow();
      if (ns === 6) { svg.classList.add("is-final"); confetti(34); feedback.textContent = "🏆 " + A[cur].done + " " + (page.dataset.pmDone || ""); }
      else feedback.textContent = "✅ " + p[1] + " joyiga qo‘yildi. " + (ns !== s ? "Endi " + STEP_TXT[ns] + (ns === 4 ? " — «🤝 Biriktiring»ni bosing!" : "!") : "");
      render();
    }
    animalBtns.forEach((b) => b.addEventListener("click", () => choose(b.dataset.animal)));
    pal.addEventListener("pointerdown", (e) => {
      const b = e.target.closest(".pm-piece"); if (!b || b.classList.contains("is-used")) return;
      e.preventDefault();
      const g = b.querySelector("svg").cloneNode(true); const box = document.createElement("div");
      box.className = "pm-ghost"; box.appendChild(g); box.style.left = e.clientX + "px"; box.style.top = e.clientY + "px";
      document.body.appendChild(box);
      drag = { b, box, x0: e.clientX, y0: e.clientY, moved: false };
    });
    window.addEventListener("pointermove", (e) => {
      if (!drag) return;
      if (Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) > 6) drag.moved = true;
      drag.box.style.left = e.clientX + "px"; drag.box.style.top = e.clientY + "px";
      const r = stage.getBoundingClientRect();
      stage.classList.toggle("is-hover", e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom);
    });
    window.addEventListener("pointerup", (e) => {
      if (!drag) return;
      const d = drag; drag = null; d.box.remove(); stage.classList.remove("is-hover");
      const r = stage.getBoundingClientRect();
      const inStage = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
      if (!d.moved || inStage) place(d.b.dataset.part);
      else feedback.textContent = "☝️ Bo‘lakni o‘rtadagi ish maydoniga olib boring!";
    });
    joinBtn.addEventListener("click", () => {
      if (stepNow() !== 4) return;
      joined = true;
      svg.classList.remove("is-squeeze"); void svg.getBBox(); svg.classList.add("is-squeeze");
      feedback.textContent = "🤝 Qismlarni bir-biriga biroz bosib, mahkam biriktirdik! Endi " + STEP_TXT[5] + ".";
      render();
    });
    stage.addEventListener("click", (e) => {
      if (e.target.closest(".pm-join")) return;
      if (!cur) feedback.textContent = "👉 Avval o‘ngdan hayvonchani tanlang: quyoncha, jo‘ja yoki kuchukcha!";
    });
    stepBtns.forEach((b, i) => b.addEventListener("click", () => { feedback.textContent = (i + 1) + "-bosqich: " + b.dataset.say; }));
    scene.querySelector(".pm-restart").addEventListener("click", () => { if (cur) choose(cur); else feedback.textContent = feedback.dataset.hint; });
    render();
  });

  // Blits-so'rov: rasmli javob variantlarini bosish, ixtiyoriy 60 soniyalik taymer
  new Set(Array.from(document.querySelectorAll(".bz-opt"), (o) => o.parentElement)).forEach((scene) => {
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const opts = Array.from(scene.querySelectorAll(".bz-opt"));
    const qs = [...new Set(opts.map((o) => o.dataset.q))];
    const score = scene.querySelector(".bz-score"), timerBtn = scene.querySelector(".bz-timer");
    const confBox = scene.querySelector(".bz-confetti");
    let solved = new Set(), right = 0, timer = null, left = 0;
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["⚡", "⭐", "🐰", "🐥", "🐶", "🎉"][i % 6];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s); setTimeout(() => s.remove(), 4200);
      }
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } timerBtn.classList.remove("is-run", "is-low"); }
    function reset() {
      stop(); solved = new Set(); right = 0;
      opts.forEach((o) => o.classList.remove("is-right", "is-wrong", "is-off"));
      scene.querySelectorAll(".bz-tick").forEach((t) => t.classList.remove("is-on"));
      score.textContent = "⭐ 0 / " + qs.length; score.classList.remove("is-win");
      timerBtn.textContent = "⚡ 60 soniya";
    }
    function finish() {
      stop();
      const msg = right === qs.length ? "🏆 Barakalla! Hamma " + qs.length + " ta savolga to‘g‘ri javob berdingiz!" : "👍 " + qs.length + " ta savoldan " + right + " tasiga to‘g‘ri javob berdingiz.";
      feedback.textContent = msg + (left > 0 ? " ⏱ Qolgan vaqt: " + left + " soniya." : "") + " Yana o‘ynash uchun «↻ Yana»ni bosing!";
      timerBtn.textContent = "↻ Yana";
      if (right >= qs.length - 1) confetti(right === qs.length ? 34 : 14);
    }
    opts.forEach((o) => o.addEventListener("click", () => {
      const q = o.dataset.q;
      if (solved.has(q)) { feedback.textContent = "✅ Bu savolga javob berildi. Keyingisiga o‘ting!"; return; }
      if (timerBtn.textContent === "↻ Yana" || (!timer && left === 0 && timerBtn.textContent !== "⚡ 60 soniya")) {}
      solved.add(q);
      const ok = o.dataset.ok === "1";
      scene.querySelectorAll('.bz-opt[data-q="' + q + '"]').forEach((x) => { if (x.dataset.ok === "1") x.classList.add("is-right"); else if (x === o) x.classList.add("is-wrong"); else x.classList.add("is-off"); });
      if (ok) { right++; scene.querySelector('.bz-tick[data-q="' + q + '"]').classList.add("is-on"); }
      score.textContent = (solved.size === qs.length && right === qs.length ? "✅ " : "⭐ ") + right + " / " + qs.length;
      score.classList.toggle("is-win", right === qs.length);
      feedback.textContent = (ok ? "✅ To‘g‘ri! " : "❌ Afsus! ") + o.dataset.why;
      if (solved.size === qs.length) finish();
    }));
    timerBtn.addEventListener("click", () => {
      reset(); left = 60; timerBtn.classList.add("is-run"); timerBtn.textContent = "⏱ " + left;
      feedback.textContent = "⚡ Blits boshlandi! 60 soniyada 6 ta savolga javob bering!";
      timer = setInterval(() => {
        left--; timerBtn.textContent = "⏱ " + left; timerBtn.classList.toggle("is-low", left <= 10);
        if (left <= 0) { left = 0; feedback.textContent = "⏰ Vaqt tugadi!"; finish(); }
      }, 1000);
    });
    new MutationObserver(() => { if (page.classList.contains("hidden")) stop(); }).observe(page, { attributes: true, attributeFilter: ["class"] });
    reset();
  });

  // 16-dars 4-bosqich: «Labirint» metodi — kerakli bo'laklarni yig'ib, archani bezash
  document.querySelectorAll(".lb-board").forEach((board) => {
    const scene = board.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const NS = "http://www.w3.org/2000/svg";
    const items = Array.from(scene.querySelectorAll(".lb-item"));
    const score = scene.querySelector(".lb-score");
    const route = scene.querySelector(".lb-route");
    const openBtn = scene.querySelector(".lb-open");
    const crits = Array.from(scene.querySelectorAll(".lb-crit"));
    const tray = board.querySelector(".lb-tray");
    const tree = board.querySelector(".lb-tree");
    const tscore = board.querySelector(".lb-tscore");
    const confBox = scene.querySelector(".lb-confetti");
    const P = {
      cone: { name: "Konus", slot: [150, 0] },
      star1: { name: "Yulduz", slot: [150, 34, 24] },
      ball1: { name: "Qizil shar", slot: [116, 196], color: "#ef2b2b" },
      ball2: { name: "Sariq shar", slot: [186, 182], color: "#ffcc1f" },
      ball3: { name: "Qizil shar", slot: [140, 122], color: "#ef2b2b" },
      drop: { name: "Tomchi", slot: [168, 136] },
      star2: { name: "Yulduz", slot: [118, 156, 12] }
    };
    const ORDER = ["cone", "ball1", "drop", "star1", "ball2", "ball3", "star2"];
    const WRONG = { bulut: "☁️ Bulut — ortiqcha shakl! Unga yo‘l olmaymiz.", tosh: "🪨 Toshlar — ortiqcha! Archaga kerak emas.", qubba: "🌰 Qarag‘ay qubbasi — ortiqcha shakl! Uni chetlab o‘tamiz.", qor: "❄️ Qor parchasi — ortiqcha! Archa bo‘lagi emas." };
    let got = new Set(), placed = new Set();
    function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k])); if (parent) parent.appendChild(e); return e; }
    function starPts(cx, cy, r) { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push((cx + rr * Math.cos(a)).toFixed(1) + "," + (cy + rr * Math.sin(a)).toFixed(1)); } return p.join(" "); }
    function shape(id, g, cx, cy, r) {
      if (id === "cone") { el("polygon", { points: "150,40 62,232 238,232", fill: "#1f9d3a", stroke: "#0d6b25", "stroke-width": 3, "stroke-linejoin": "round" }, g); el("polygon", { points: "150,40 150,232 238,232", fill: "#157a2c", opacity: ".55" }, g); return; }
      if (id.startsWith("star")) { el("polygon", { points: starPts(cx, cy, r), fill: "#ffd21f", stroke: "#e08a00", "stroke-width": 2.5, "stroke-linejoin": "round" }, g); return; }
      if (id === "drop") { el("path", { d: `M${cx},${cy - 16} Q${cx + 13},${cy + 2} ${cx + 10},${cy + 8} A11 11 0 0 1 ${cx - 10},${cy + 8} Q${cx - 13},${cy + 2} ${cx},${cy - 16}Z`, fill: "#9b4dff", stroke: "#5b21b6", "stroke-width": 2 }, g); el("ellipse", { cx: cx - 4, cy: cy + 2, rx: 3, ry: 5, fill: "#fff", opacity: ".6" }, g); return; }
      el("circle", { cx, cy, r: 13, fill: P[id].color, stroke: "rgba(0,0,0,.35)", "stroke-width": 2 }, g); el("circle", { cx: cx - 4, cy: cy - 4, r: 4, fill: "#fff", opacity: ".7" }, g);
    }
    function drawTree() {
      tree.innerHTML = "";
      el("ellipse", { cx: 150, cy: 240, rx: 120, ry: 14, fill: "#fff", opacity: ".9" }, tree);
      el("rect", { x: 138, y: 228, width: 24, height: 16, rx: 3, fill: "#8b5a2b" }, tree);
      ORDER.forEach((id) => {
        const s = P[id].slot, g = el("g", { class: "lb-slot" + (placed.has(id) ? " is-on" : ""), "data-id": id }, tree);
        if (placed.has(id)) { shape(id, g, s[0], s[1], s[2] || 0); return; }
        if (id === "cone") el("polygon", { points: "150,40 62,232 238,232", fill: "rgba(255,255,255,.18)", stroke: "#fff", "stroke-width": 3, "stroke-dasharray": "8 6" }, g);
        else if (id.startsWith("star")) el("polygon", { points: starPts(s[0], s[1], s[2]), fill: "rgba(255,255,255,.25)", stroke: "#fff", "stroke-width": 2, "stroke-dasharray": "4 3" }, g);
        else el("circle", { cx: s[0], cy: s[1], r: 13, fill: "rgba(255,255,255,.25)", stroke: "#fff", "stroke-width": 2, "stroke-dasharray": "4 3" }, g);
      });
    }
    function drawTray() {
      tray.innerHTML = "";
      ORDER.forEach((id) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "lb-piece"; b.dataset.id = id;
        b.classList.toggle("is-used", placed.has(id)); b.classList.toggle("is-locked", !got.has(id));
        const sv = el("svg", { viewBox: id === "cone" ? "55 32 190 206" : "0 0 40 40" }); shape(id, sv, 20, 20, 17);
        b.appendChild(sv); const t = document.createElement("span"); t.textContent = got.has(id) ? P[id].name : "?"; b.appendChild(t);
        b.setAttribute("aria-label", P[id].name);
        b.addEventListener("click", () => place(id, b));
        tray.appendChild(b);
      });
      tscore.textContent = placed.size + " / 7";
    }
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["🎄", "⭐", "🔴", "💜", "🎉"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s); setTimeout(() => s.remove(), 4200);
      }
    }
    function crit() { crits[0].classList.toggle("is-on", got.size === 7); crits[1].classList.toggle("is-on", got.size === 7); crits[2].classList.toggle("is-on", placed.size === 7); }
    function place(id, b) {
      if (placed.has(id)) { feedback.textContent = "✅ " + P[id].name + " allaqachon archada."; return; }
      if (!got.has(id)) { b.classList.remove("is-wrong"); void b.offsetWidth; b.classList.add("is-wrong"); feedback.textContent = "🔍 Bu bo‘lak hali yig‘ilmagan. Labirintga qaytib (✕) uni toping!"; return; }
      if (id !== "cone" && !placed.has("cone")) feedback.textContent = "💡 Odatda avval konus — archaning asosi qo‘yiladi. Mayli, davom etamiz!";
      placed.add(id); drawTree(); drawTray(); crit();
      if (placed.size === 7) { feedback.textContent = page.dataset.lbDone || "🏆 Archa tayyor!"; tree.classList.add("is-final"); confetti(34); }
      else if (!(id !== "cone" && placed.size === 1)) feedback.textContent = "✨ " + P[id].name + " archaga qo‘yildi! Yana " + (7 - placed.size) + " ta bo‘lak qoldi.";
    }
    function open() { board.classList.remove("hidden"); drawTree(); drawTray(); feedback.textContent = got.size ? "🎄 Pastdagi yig‘gan bo‘laklaringizni bosing — ular archadagi o‘z joyiga tushadi. Avval konus!" : "🎄 Avval labirintdan bo‘laklarni yig‘ing (✕ bilan qayting), keyin archani bezaymiz."; }
    items.forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.id;
      if (b.dataset.ok !== "1") {
        b.classList.remove("is-wrong"); void b.offsetWidth; b.classList.add("is-wrong");
        setTimeout(() => b.classList.remove("is-wrong"), 700);
        feedback.textContent = WRONG[b.dataset.kind] || "❌ Ortiqcha shakl!"; return;
      }
      if (got.has(id)) { feedback.textContent = "✅ " + P[id].name + " savatchada bor."; return; }
      got.add(id); b.classList.add("is-got"); score.textContent = "🧺 " + got.size + " / 7"; crit();
      if (got.size === 7) { route.classList.add("is-on"); openBtn.classList.add("is-ready"); feedback.textContent = "🎉 Yo‘l topildi! Barcha kerakli bo‘laklar yig‘ildi. Endi «🎄 Archani bezash» tugmasini bosing!"; confetti(16); }
      else feedback.textContent = "👍 " + P[id].name + " savatchaga tushdi! Yana " + (7 - got.size) + " ta kerakli bo‘lakni toping.";
    }));
    openBtn.addEventListener("click", open);
    board.querySelector(".lb-close").addEventListener("click", () => { board.classList.add("hidden"); feedback.textContent = feedback.dataset.hint; });
    board.querySelector(".lb-reset").addEventListener("click", () => {
      got = new Set(); placed = new Set();
      items.forEach((b) => b.classList.remove("is-got", "is-wrong"));
      route.classList.remove("is-on"); openBtn.classList.remove("is-ready"); tree.classList.remove("is-final");
      score.textContent = "🧺 0 / 7"; crit(); board.classList.add("hidden");
      feedback.textContent = "↻ Qaytadan boshlaymiz! " + feedback.dataset.hint;
    });
  });

  // 16-dars 7-bosqich: Amaliy ustaxona — paxtadan oq ayiqlar applikatsiyasi
  document.querySelectorAll(".oa-stage").forEach((stage) => {
    const scene = stage.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const NS = "http://www.w3.org/2000/svg";
    const svg = stage.querySelector("svg");
    const label = stage.querySelector(".oa-label");
    const steps = Array.from(scene.querySelectorAll(".oa-step"));
    const confBox = scene.querySelector(".oa-confetti");
    // ayiq shakllari: [tur, cx, cy, rx, ry]
    const BEAR = [["e", 95, 112, 62, 36], ["e", 160, 92, 24, 22], ["e", 180, 99, 13, 9], ["e", 150, 72, 7, 7], ["e", 168, 71, 7, 7],
      ["e", 50, 140, 11, 22], ["e", 78, 146, 11, 20], ["e", 115, 146, 11, 20], ["e", 140, 140, 11, 22]];
    const sc = (s, k, dx, dy) => s.map(([t, x, y, rx, ry]) => [t, x * k + dx, y * k + dy, rx * k, ry * k]);
    const SHAPES = BEAR.concat(sc(BEAR, 0.55, 105, 128));
    const EYES = [[166, 86], [118, 175]], NOSES = [[192, 97], [124.5, 182.5]];
    const TAPS = 6;
    let next = 1, taps = 0;
    function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k])); parent.appendChild(e); return e; }
    let L = {};
    function build() {
      svg.innerHTML = "";
      ["bg", "paper", "glue", "puff", "face", "fx"].forEach((k) => { L[k] = el("g", { class: "oa-" + k }, svg); });
    }
    function silhouette(parent, attrs) { SHAPES.forEach(([, x, y, rx, ry]) => el("ellipse", Object.assign({ cx: x, cy: y, rx, ry }, attrs), parent)); }
    function rndPoint() {
      const s = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.85;
      return [s[1] + Math.cos(a) * s[3] * r, s[2] + Math.sin(a) * s[4] * r, Math.min(s[3], s[4])];
    }
    function addPuffs(n) {
      for (let i = 0; i < n; i++) {
        const [x, y, m] = rndPoint();
        const r = Math.max(4, Math.min(9, m * 0.45)) * (0.75 + Math.random() * 0.5);
        el("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), class: "oa-pop", fill: "url(#oaPuff)" }, L.puff);
      }
    }
    function flash(text) { label.textContent = text; label.classList.remove("hidden"); label.classList.remove("is-pop"); void label.offsetWidth; label.classList.add("is-pop"); }
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["🐻‍❄️", "❄️", "☁️", "⭐", "🎉"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s); setTimeout(() => s.remove(), 4200);
      }
    }
    const ACT = {
      1() {
        const defs = el("defs", {}, svg);
        const g = el("radialGradient", { id: "oaPuff", cx: ".38", cy: ".35", r: ".7" }, defs);
        el("stop", { offset: "0", "stop-color": "#ffffff" }, g); el("stop", { offset: ".75", "stop-color": "#f4f7fb" }, g); el("stop", { offset: "1", "stop-color": "#d5dee9" }, g);
        silhouette(L.paper, { fill: "#fff", stroke: "#9aa9bb", "stroke-width": 1.6, class: "oa-pop" });
        const t = el("text", { x: 214, y: 40, "font-size": 30, class: "oa-snip" }, L.fx); t.textContent = "✂️";
        flash("✂️ Andazalar qirqildi!");
      },
      2() {
        L.pile = el("g", { class: "oa-pile" }, L.fx);
        [[22, 262, 10], [38, 268, 8], [30, 252, 8], [52, 262, 7], [14, 274, 7], [46, 276, 6], [62, 272, 5]].forEach(([x, y, r]) => el("circle", { cx: x, cy: y, r, fill: "url(#oaPuff)", stroke: "#cfd8e3", "stroke-width": 0.8, class: "oa-pop" }, L.pile));
        flash("☁️ Paxta mayda bo‘laklarga ajratildi!");
      },
      3() {
        silhouette(L.glue, { fill: "rgba(255,236,150,.55)", stroke: "none", class: "oa-glue" });
        const t = el("text", { x: 200, y: 160, "font-size": 28, class: "oa-snip" }, L.fx); t.textContent = "🖌️";
        flash("🖌️ Yelim surtildi!");
      },
      4() {
        svg.classList.add("is-pasting");
        flash("👆 Ayiqlarni bosing — paxta yopishadi! (0 / " + TAPS + ")");
        return true; // qo'lda tugatiladi
      },
      5() {
        el("rect", { x: 0, y: 0, width: 260, height: 292, rx: 10, fill: "#3b8fe0", class: "oa-fade" }, L.bg);
        el("rect", { x: 0, y: 0, width: 260, height: 150, rx: 10, fill: "#5aa8f0", class: "oa-fade" }, L.bg);
        flash("🟦 Ayiqlar ko‘k kartonga joylashtirildi!");
      },
      6() {
        el("path", { d: "M0 150 L45 95 L80 130 L120 70 L170 135 L205 100 L260 150 Z", fill: "#dfefff", class: "oa-fade" }, L.bg);
        el("path", { d: "M120 70 L105 88 L120 84 L134 90 Z M45 95 L36 106 L47 104 L55 108 Z", fill: "#fff", class: "oa-fade" }, L.bg);
        el("path", { d: "M0 230 Q70 205 140 228 T260 222 L260 292 L0 292 Z", fill: "#fff", class: "oa-fade" }, L.face);
        for (let i = 0; i < 22; i++) el("circle", { cx: (Math.random() * 255).toFixed(0), cy: (Math.random() * 200).toFixed(0), r: (1 + Math.random() * 2).toFixed(1), fill: "#fff", class: "oa-fade" }, L.face);
        EYES.forEach(([x, y], i) => el("circle", { cx: x, cy: y, r: i ? 2.2 : 3.4, fill: "#1f2937", class: "oa-pop" }, L.face));
        NOSES.forEach(([x, y], i) => el("ellipse", { cx: x, cy: y, rx: i ? 2.6 : 4.4, ry: i ? 2 : 3.2, fill: "#111827", class: "oa-pop" }, L.face));
        flash("❄️ Qor manzarasi va ko‘z-burunlar chizildi!");
      }
    };
    function finishStep(n) {
      const st = steps[n - 1];
      steps.forEach((s) => s.classList.remove("is-current"));
      st.classList.add("is-done");
      scene.querySelector('.oa-tick[data-step="' + n + '"]').classList.add("is-on");
      next = n + 1;
      if (next <= 6) steps[next - 1].classList.add("is-current");
      if (n === 6) {
        svg.classList.add("is-final"); confetti(34);
        feedback.textContent = "🏆 Applikatsiya tayyor! " + (page.dataset.oaDone || "");
        flash("🐻‍❄️ Oq ayiqlar tayyor!");
      } else feedback.textContent = "✅ " + n + "-bosqich: " + st.dataset.say + " Endi " + next + "-bosqichni bosing!";
    }
    function paste() {
      if (next !== 4 || !svg.classList.contains("is-pasting")) return;
      taps++; addPuffs(7);
      flash("☁️ Paxta yopishtirildi! (" + taps + " / " + TAPS + ")");
      feedback.textContent = "☁️ Yana bosing — ayiqlar momiq bo‘lyapti! (" + taps + " / " + TAPS + ")";
      if (taps >= TAPS) { svg.classList.remove("is-pasting"); L.pile && L.pile.remove(); L.glue.innerHTML = ""; finishStep(4); }
    }
    steps.forEach((st) => st.addEventListener("click", () => {
      const n = Number(st.dataset.step);
      if (n < next) { feedback.textContent = "✅ " + n + "-bosqich bajarilgan: " + st.dataset.say; return; }
      if (n === 4 && next === 4 && svg.classList.contains("is-pasting")) { while (next === 4) paste(); return; }
      if (n !== next) {
        st.classList.remove("is-wrong"); void st.offsetWidth; st.classList.add("is-wrong");
        setTimeout(() => st.classList.remove("is-wrong"), 500);
        feedback.textContent = "🤔 Shoshilmang! Avval " + next + "-bosqichni bajaring: " + steps[next - 1].dataset.say;
        return;
      }
      const manual = ACT[n]();
      if (manual) { feedback.textContent = "👆 4-bosqich: ish maydonidagi ayiqlarni " + TAPS + " marta bosing — har safar paxta yopishadi!"; return; }
      finishStep(n);
    }));
    svg.addEventListener("click", paste);
    function reset() {
      next = 1; taps = 0; build();
      svg.classList.remove("is-pasting", "is-final");
      steps.forEach((s, i) => { s.classList.remove("is-done", "is-wrong"); s.classList.toggle("is-current", i === 0); });
      scene.querySelectorAll(".oa-tick").forEach((t) => t.classList.remove("is-on"));
      label.classList.add("hidden");
    }
    stage.querySelector(".oa-reset").addEventListener("click", (e) => { e.stopPropagation(); reset(); feedback.textContent = "↻ Qaytadan boshlaymiz! 1-bosqichni bosing."; });
    reset();
  });

  // 16-dars 8-bosqich: «Ayiqchaga yordam ber!» — jihoz tanlash, ketma-ketlik, xatoni topish
  document.querySelectorAll(".hb-s1").forEach((s1) => {
    const scene = s1.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const tools = Array.from(scene.querySelectorAll(".hb-tool"));
    const need = tools.filter((t) => t.dataset.ok === "1").length;
    const slots = Array.from(scene.querySelectorAll(".hb-slot"));
    const thumbs = Array.from(scene.querySelectorAll(".hb-thumb"));
    const s2 = scene.querySelector(".hb-s2");
    const errs = Array.from(scene.querySelectorAll(".hb-err"));
    const confBox = scene.querySelector(".hb-confetti");
    const done = new Set();
    let filled = 0;
    function shake(el) { el.classList.remove("is-wrong"); void el.offsetWidth; el.classList.add("is-wrong"); setTimeout(() => el.classList.remove("is-wrong"), 600); }
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["🐻‍❄️", "⭐", "☁️", "🎉", "❄️"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s); setTimeout(() => s.remove(), 4200);
      }
    }
    function taskDone(k, text) {
      const first = !done.has(k);
      done.add(k);
      scene.querySelector('.hb-done[data-t="' + k + '"]').classList.add("is-on");
      if (done.size === 3 && first) { feedback.textContent = text + " " + (page.dataset.hbDone || ""); confetti(36); }
      else { feedback.textContent = text + (done.size < 3 ? " Bajarilgan topshiriqlar: " + done.size + " / 3." : ""); if (first) confetti(12); }
    }
    // 1-topshiriq
    tools.forEach((t) => t.addEventListener("click", () => {
      if (t.dataset.ok !== "1") { shake(t); t.classList.add("is-no"); feedback.textContent = t.dataset.say; return; }
      t.classList.add("is-yes"); t.setAttribute("aria-pressed", "true");
      const n = tools.filter((x) => x.classList.contains("is-yes")).length;
      s1.textContent = (n === need ? "✅ " : "🧺 ") + n + " / " + need;
      s1.classList.toggle("is-win", n === need);
      if (n === need) taskDone(1, "🎉 1-topshiriq bajarildi! Barcha kerakli jihozlarni tanladingiz. Plastilin va ip bu ishda kerak emas.");
      else feedback.textContent = t.dataset.say + " (" + n + " / " + need + ")";
    }));
    // 2-topshiriq
    function put(th) {
      if (th.classList.contains("is-used")) { feedback.textContent = "✅ Bu rasm allaqachon joyida: " + th.dataset.name + "."; return; }
      if (filled >= slots.length) return;
      if (Number(th.dataset.pos) !== filled) {
        shake(th);
        feedback.textContent = "🤔 «" + th.dataset.name + "» " + (filled + 1) + "-katakka to‘g‘ri kelmaydi. O‘ylab ko‘ring: " + (filled + 1) + "-navbatda nima qilinadi?";
        return;
      }
      const slot = slots[filled];
      slot.style.backgroundImage = "url(" + th.dataset.img + ")";
      slot.classList.add("is-filled"); slot.setAttribute("aria-label", (filled + 1) + "-katak: " + th.dataset.name);
      th.classList.add("is-used");
      filled++;
      s2.textContent = (filled === slots.length ? "✅ " : "🧩 ") + filled + " / " + slots.length;
      s2.classList.toggle("is-win", filled === slots.length);
      if (filled === slots.length) taskDone(2, "🎉 2-topshiriq bajarildi! Ketma-ketlik: qirqamiz → paxtani ajratamiz → yelim surtamiz → paxta yopishtiramiz → kartonga joylaymiz → bezaymiz.");
      else feedback.textContent = "✅ " + filled + "-katak: " + th.dataset.name + ". Endi " + (filled + 1) + "-qadam rasmini toping!";
    }
    thumbs.forEach((th) => th.addEventListener("click", () => put(th)));
    slots.forEach((sl, i) => sl.addEventListener("click", () => {
      feedback.textContent = sl.classList.contains("is-filled") ? "✅ " + sl.getAttribute("aria-label") : "👇 Pastdagi kichik rasmlardan " + (filled + 1) + "-qadamni bosing — u shu yerga tushadi.";
    }));
    scene.querySelector(".hb-reset2").addEventListener("click", () => {
      filled = 0;
      slots.forEach((sl, i) => { sl.style.backgroundImage = ""; sl.classList.remove("is-filled"); sl.setAttribute("aria-label", (i + 1) + "-katak"); });
      thumbs.forEach((th) => th.classList.remove("is-used"));
      s2.textContent = "🧩 0 / " + slots.length; s2.classList.remove("is-win");
      feedback.textContent = "↻ Ketma-ketlikni qaytadan tiklaymiz: pastdagi 1-qadam rasmini bosing!";
    });
    // 3-topshiriq
    errs.forEach((e) => e.addEventListener("click", () => {
      if (e.dataset.ok === "1") { e.classList.add("is-found"); taskDone(3, e.dataset.say); }
      else { e.classList.add("is-okcard"); shake(e); feedback.textContent = e.dataset.say; }
    }));
  });

  // 16-dars 8-bosqich (2): «Arqon tortish – Bilimlar bellashuvi»
  document.querySelectorAll(".at-start").forEach((startBtn) => {
    const scene = startBtn.parentElement;
    const page = scene.closest("[data-l2-page]");
    const feedback = page.querySelector(".l2-feedback");
    const panels = [1, 2].map((t) => scene.querySelector('.at-panel[data-team="' + t + '"]'));
    const times = [1, 2].map((t) => scene.querySelector('.at-time[data-team="' + t + '"]'));
    const scores = Array.from(scene.querySelectorAll(".at-score"));
    const knot = scene.querySelector(".at-knot");
    const banner = scene.querySelector(".at-banner");
    const confBox = scene.querySelector(".at-confetti");
    const NAMES = ["🐻‍❄️ «Oq ayiqlar»", "🏔️ «Qor bobo»"];
    const Q = [
      ["Oq ayiqlar qayerda yashaydi?", "Sovuq Shimoliy qutbda", "Issiq cho‘lda", "O‘rmonda"],
      ["Oq ayiqning juni qanday?", "Oppoq va yumshoq", "Qora va qattiq", "Yashil va silliq"],
      ["Ayiqlarni momiq qilish uchun nima yopishtiramiz?", "Paxta", "Qum", "Tosh"],
      ["Andazani nima bilan qirqamiz?", "Qaychi bilan", "Qalam bilan", "Salfetka bilan"],
      ["Yelimni nima bilan surtamiz?", "Mo‘yqalam bilan", "Barmoq bilan", "Qaychi bilan"],
      ["Applikatsiya foni qaysi rangda?", "Ko‘k", "Oq", "Sariq"],
      ["Ish nimadan boshlanadi?", "Andazani qirqishdan", "Ko‘z chizishdan", "Qor manzarasidan"],
      ["Paxtani yopishtirishdan oldin nima qilamiz?", "Andazaga yelim surtamiz", "Kartonni buklaymiz", "Qo‘limizni yuvamiz"],
      ["Ko‘z va burunni nima bilan chizamiz?", "Qalam bilan", "Paxta bilan", "Yelim bilan"],
      ["Qaychini qanday ishlatamiz?", "Ehtiyotkorlik bilan", "O‘ynab-kulib", "Yugurib"],
      ["Paxtani og‘zimizga solsak bo‘ladimi?", "Yo‘q, mumkin emas", "Ha, bo‘ladi", "Faqat ozgina"],
      ["Ish tugagach nima qilamiz?", "Qo‘llarimizni yuvamiz", "Darrov ovqatlanamiz", "Yelimni yalaymiz"],
      ["Qaysi biri bu ishda kerak emas?", "Plastilin", "Paxta", "Ko‘k karton"],
      ["Salfetka nima uchun kerak?", "Qo‘l va yelimni artish uchun", "Qirqish uchun", "Chizish uchun"],
      ["Ayiqchaning onasi kim?", "Ona oq ayiq", "Tulki", "Pingvin"],
      ["Oq ayiqlar qor ustida nega yaxshi ko‘rinmaydi?", "Ular ham oppoq", "Ular juda kichik", "Ular yashirinadi"]
    ];
    const ROUNDS = 5, LIMIT = 15, MAXP = 3;
    let pos = 0, round = 0, timer = null, left = LIMIT, answered = [null, null], pts = [0, 0], deck = [], playing = false;
    const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function confetti(n) {
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.textContent = ["🏆", "⭐", "🎉", "❄️", "🪢"][i % 5];
        s.style.left = Math.random() * 96 + "%";
        s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
        s.style.animationDelay = Math.random() * 0.5 + "s";
        confBox.appendChild(s); setTimeout(() => s.remove(), 4200);
      }
    }
    function drawKnot() {
      knot.style.left = (640 + pos * 60) / 1280 * 100 + "%";
      scene.classList.toggle("at-left", pos < 0); scene.classList.toggle("at-right", pos > 0);
      scores[0].textContent = "🐻‍❄️ " + pts[0]; scores[1].textContent = "🏔️ " + pts[1];
    }
    function showBanner(t) { banner.textContent = t; banner.classList.remove("hidden", "is-pop"); void banner.offsetWidth; banner.classList.add("is-pop"); }
    function setTime() { times.forEach((t) => { t.textContent = left + " soniya"; t.classList.toggle("is-low", playing && left <= 5); }); }
    function ask() {
      round++; answered = [null, null]; left = LIMIT; playing = true;
      startBtn.textContent = "⏳ " + round + "-raund"; startBtn.classList.add("is-busy");
      banner.classList.add("hidden");
      panels.forEach((p, ti) => {
        const q = deck.pop();
        const right = q[1];
        p.querySelector(".at-q").textContent = round + "-savol: " + q[0];
        p.dataset.right = right;
        const box = p.querySelector(".at-opts"); box.innerHTML = "";
        shuffle(q.slice(1)).forEach((o) => {
          const b = document.createElement("button"); b.type = "button"; b.className = "at-opt"; b.textContent = o;
          b.addEventListener("click", () => {
            if (!playing || answered[ti] !== null) return;
            answered[ti] = o === right;
            b.classList.add(answered[ti] ? "is-right" : "is-wrong");
            if (!answered[ti]) Array.from(box.children).forEach((x) => { if (x.textContent === right) x.classList.add("is-show"); });
            p.classList.add("is-answered");
            feedback.textContent = NAMES[ti] + (answered[ti] ? " to‘g‘ri javob berdi! 💪" : " xato qildi. To‘g‘ri javob: «" + right + "».");
            if (answered[0] !== null && answered[1] !== null) resolve();
          });
          box.appendChild(b);
        });
        p.classList.remove("is-answered");
      });
      setTime();
      clearInterval(timer);
      timer = setInterval(() => { left--; setTime(); if (left <= 0) resolve(); }, 1000);
      feedback.textContent = "⏱ " + round + "-raund! Ikkala jamoa o‘z savoliga 15 soniyada javob bersin.";
    }
    function resolve() {
      if (!playing) return;
      playing = false; clearInterval(timer); setTime();
      const ok = answered.map((a) => a === true);
      panels.forEach((p, ti) => { if (answered[ti] === null) { p.classList.add("is-answered"); Array.from(p.querySelectorAll(".at-opt")).forEach((x) => { if (x.textContent === p.dataset.right) x.classList.add("is-show"); }); } });
      if (ok[0]) pts[0]++; if (ok[1]) pts[1]++;
      let msg;
      if (ok[0] && ok[1]) msg = "💪 Ikkala jamoa ham to‘g‘ri! Kuchlar teng — arqon joyida.";
      else if (ok[0]) { pos = Math.max(-MAXP, pos - 1); msg = "⬅ " + NAMES[0] + " arqonni o‘z tomoniga tortdi!"; }
      else if (ok[1]) { pos = Math.min(MAXP, pos + 1); msg = "➡ " + NAMES[1] + " arqonni o‘z tomoniga tortdi!"; }
      else msg = "😮 Hech kim to‘g‘ri javob bermadi — arqon joyida.";
      drawKnot();
      knot.classList.remove("is-pull"); void knot.offsetWidth; knot.classList.add("is-pull");
      if (round >= ROUNDS || Math.abs(pos) >= MAXP) return finish(msg);
      showBanner(msg);
      feedback.textContent = msg + " Keyingi savol uchun «▶ Keyingi raund»ni bosing.";
      startBtn.textContent = "▶ Keyingi raund"; startBtn.classList.remove("is-busy");
    }
    function finish(msg) {
      let res;
      if (pos < 0) res = "🏆 G‘olib — " + NAMES[0] + " jamoasi!";
      else if (pos > 0) res = "🏆 G‘olib — " + NAMES[1] + " jamoasi!";
      else res = "🤝 Durang! Ikkala jamoa ham kuchli — bilimlar teng!";
      showBanner(res); confetti(40);
      feedback.textContent = msg + " " + res + " To‘g‘ri javoblar: Oq ayiqlar — " + pts[0] + ", Qor bobo — " + pts[1] + ". Yana o‘ynash uchun «↻ Yangi o‘yin»ni bosing.";
      startBtn.textContent = "↻ Yangi o‘yin"; startBtn.classList.remove("is-busy"); round = ROUNDS + 1;
    }
    function newGame() { pos = 0; round = 0; pts = [0, 0]; deck = shuffle(Q.map((q) => q.slice())); drawKnot(); ask(); }
    startBtn.addEventListener("click", () => {
      if (playing) { feedback.textContent = "⏳ Raund davom etyapti! Ikkala jamoa javobini bossin (" + left + " soniya qoldi)."; return; }
      if (round === 0 || round > ROUNDS) newGame(); else ask();
    });
    page.addEventListener("click", (e) => { if (e.target.closest(".l2-back, .l2-next, [data-l2-dot]") && playing) { playing = false; clearInterval(timer); startBtn.textContent = "▶ Boshlash"; startBtn.classList.remove("is-busy"); round = 0; } }, true);
    drawKnot();
  });

  // Rasmlar: ochilgan sahifa rasmi darhol, qo'shni sahifalarniki oldindan yuklanadi; yuklanguncha belgi ko'rinadi
  (function () {
    const pages = lesson2Pages();
    const sceneImg = (page) => page && page.querySelector(".l2-scene > img");
    const warm = (page) => { const img = sceneImg(page); if (img && img.loading === "lazy") img.loading = "eager"; };
    pages.forEach((page) => {
      const img = sceneImg(page);
      if (!img) return;
      const scene = img.parentElement;
      const done = () => scene.classList.remove("img-loading");
      if (!(img.complete && img.naturalWidth)) { scene.classList.add("img-loading"); img.addEventListener("load", done); img.addEventListener("error", done); }
    });
    const onShow = (page) => {
      const img = sceneImg(page);
      const same = lessonPages(lessonOf(page));
      const i = same.indexOf(page);
      const next = () => [same[i + 1], same[i - 1], same[i + 2]].forEach((p) => { const n = sceneImg(p); if (n) n.fetchPriority = "low"; warm(p); });
      if (!img) return;
      img.fetchPriority = "high";
      warm(page);
      if (img.complete && img.naturalWidth) next(); else img.addEventListener("load", next, { once: true });
    };
    const mo = new MutationObserver((list) => list.forEach((m) => { if (!m.target.classList.contains("hidden")) onShow(m.target); }));
    pages.forEach((page) => mo.observe(page, { attributes: true, attributeFilter: ["class"] }));
  })();

  $("backToQuarters").addEventListener("click",()=>{$("quarterMapScreen").classList.add("hidden");$("quarterScreen").classList.remove("hidden");renderQuarterHub();window.scrollTo(0,0)});
  $("previousQuarter").addEventListener("click",()=>{if(activeQuarter>0)openQuarter(activeMapCourse.quarters[activeQuarter-1].id)});$("nextQuarter").addEventListener("click",()=>{if(activeQuarter<3)openQuarter(activeMapCourse.quarters[activeQuarter+1].id)});
  $("returnToMap").addEventListener("click",()=>{document.body.classList.remove("lesson-intro-active","lesson-problem-active");$("problemSituationScreen").classList.add("hidden");hideKnowledgeScreen();hideSafetyScreen();hideExerciseScreen();$("lessonIntroScreen").classList.add("hidden");$("learningScreen").classList.add("hidden");$("quarterMapScreen").classList.remove("hidden");renderQuarterMap();window.scrollTo(0,0)});
  function chooseGrade(value, openWhenReady = false) {
    grade = Number(value);
    document
      .querySelectorAll(".grade-choice")
      .forEach((button) =>
        button.classList.toggle("active", Number(button.dataset.grade) === grade)
      );
    $("topGrade").textContent = grade + "-sinf";

    if (openWhenReady) openSelectedSubject();
  }

  document
    .querySelectorAll(".grade-choice")
    .forEach((button) =>
      button.addEventListener("click", () =>
        chooseGrade(button.dataset.grade, true)
      )
    );

  document.querySelectorAll(".subject-choice").forEach((button) => {
    button.addEventListener("click", () => {
      subject = button.dataset.subject;
      updateSubjectSelection();
      openSelectedSubject();
    });
  });

  if (subject) updateSubjectSelection();

  function resetLesson() {
    stageIndex = 0;
    situationChoice = "";
    knownTools.clear();
    safetyDone.forEach((done) => done.clear());
    safetyResume = 0;
    exerciseDoneSet.clear();
    if (typeof buildApi !== "undefined") buildApi.reset();
    if (typeof drumApi !== "undefined") drumApi.reset();
    if (typeof finalApi !== "undefined") finalApi.reset();
    score = 0;
    completed = new Set();
    exerciseDone = new Set();
    quizUsed = new Set();
    drumQuestion = null;
    drumAnswered = false;
    drumSpinning = false;
    drumRotation = 0;
  }

  function drawLessonMenu() {
    const menu = $("lessonMenu");
    menu.innerHTML = "";
    const names = [
      "Texnologiyaga ilk qadam",
      "Qog‘oz varag‘i bilan ishlash",
      "Uycha va daraxtlar",
      "To‘lqinlar uzra suzayotgan kemacha",
    ];
    names.forEach((name, i) => {
      const b = document.createElement("button");
      b.className = i === lessonIndex ? "active" : "";
      b.innerHTML = `<span class="lesson-index">${
        i + 1
      }</span><span><strong>${name}</strong><small>${
        i + 1
      }-dars</small></span>`;
      b.addEventListener("click", () => {
        if (i !== 0) {
          alert(
            "Bu darsning mazmuni darslik asosida keyingi bosqichda qo‘shiladi."
          );
          return;
        }
        lessonIndex = i;
        resetLesson();
        drawLessonMenu();
        renderStage();
      });
      menu.appendChild(b);
    });
  }

  function renderStage() {
    if (stageIndex === 2 && hasKnowledgeScreen()) {
      openKnowledgeCheck();
      return;
    }
    if (stageIndex === 3 && hasSafetyScreen()) {
      openSafetyPage(safetyResume);
      return;
    }
    if (stageIndex === 4 && hasExerciseScreen()) {
      openExercisePage();
      return;
    }
    if (stageIndex === 5 && hasBuildScreen()) {
      openBuildPage();
      return;
    }
    if (stageIndex === 6 && document.getElementById("drumScreen")) {
      openDrumPage();
      return;
    }
    if (stageIndex === 7 && document.getElementById("finalScreen")) {
      openFinalPage();
      return;
    }
    if (stageIndex === 1) {
      openProblemSituation();
      return;
    }
    const stage = lesson.stages[stageIndex];
    $("lessonNumber").textContent =
      stageIcons[stageIndex] + " " + (stageIndex + 1) + "-BOSQICH";
    $("heroGoal").textContent = lesson.goal;
    $("heroTitle").textContent = stage.title;
    $("heroGreeting").textContent = lesson.greeting;
    $("heroQuestionTitle").textContent = lesson.title;
    $("objectStrip").innerHTML = lesson.objects
      .map((item) => {
        const [emoji, name] = item.split("|");
        return `<div>${emoji}<b>${name}</b></div>`;
      })
      .join("");

    $("heroImage").src = "images/_hero_banner.webp";
    $("stageImage").src = "images/" + stage.image;
    $("stageImage").alt = stage.title;
    $("stageEyebrow").textContent = stageIndex + 1 + "-BOSQICH";
    $("stageTitle").textContent = stage.title;
    $("stageCount").textContent = stageIndex + 1 + " / 8";
    $("stageContent").innerHTML = stage.content;
    $("adviceText").textContent = stage.advice;

    $("heroImage").onerror = () => {
      $("heroImage").src = "images/classroom.webp";
    };
    $("stageImage").onerror = () => {
      $("stageImage").style.visibility = "hidden";
    };
    $("stageImage").onload = () => {
      $("stageImage").style.visibility = "visible";
    };

    $("previousStage").disabled = stageIndex === 0;
    $("nextStage").disabled = stageIndex === 7 || !completed.has(stageIndex);
    $("doneStage").textContent = completed.has(stageIndex)
      ? "Bajarildi ✓"
      : "Bajardim ✓";

    renderBottomStages();
    bindStageInteractions();
    updateProgress();

    if (stageIndex === 7) $("finalScore").textContent = score + " ball";
  }

  function bindStageInteractions() {
    if (stageIndex === 1) bindSituation();
    if (stageIndex === 3) bindWorkshop();
    if (stageIndex === 4) bindExercises();
    if (stageIndex === 6) bindDrum();
  }

  function bindSituation() {
    const feedback = $("situationFeedback");
    document.querySelectorAll("[data-situation]").forEach((button) => {
      button.addEventListener("click", () => {
        const correct = button.dataset.situation === "0";
        document.querySelectorAll("[data-situation]").forEach((b) => {
          b.classList.remove("correct", "incorrect");
          b.disabled = false;
        });
        if (correct) {
          button.classList.add("correct");
          feedback.innerHTML =
            "<b>Barakalla! To‘g‘ri javob!</b><p>Ish joyini tayyorlash va qurollarni tartib bilan joylashtirish xavfsiz va qulay ishlashga yordam beradi.</p>";
          completeStage(1);
        } else {
          button.classList.add("incorrect");
          feedback.innerHTML =
            "<b>Bu javob to‘g‘ri emas.</b><p>Yana bir bor o‘ylab ko‘ring. Ishni boshlashdan oldin ish joyini tayyorlash kerak.</p>";
        }
      });
    });
  }

  function bindWorkshop() {
    document.querySelectorAll("[data-tool]").forEach((button) => {
      button.addEventListener("click", () => {
        const info = tools[button.dataset.tool];
        document
          .querySelectorAll("[data-tool]")
          .forEach((b) => b.classList.remove("active"));
        button.classList.add("active");
        $("toolDetailIcon").textContent = info.icon;
        $("toolDetailTitle").textContent = info.title;
        $("toolDetailText").textContent = info.text;
        $("toolDetailSafety").textContent = "⚠️ " + info.safety;
      });
    });

    document.querySelectorAll("[data-tool-answer]").forEach((button) => {
      button.addEventListener("click", () => {
        const feedback = $("toolTaskFeedback");
        document
          .querySelectorAll("[data-tool-answer]")
          .forEach((b) => b.classList.remove("correct", "incorrect"));
        if (button.dataset.toolAnswer === "scissors") {
          button.classList.add("correct");
          feedback.innerHTML =
            "<b>Barakalla! To‘g‘ri javob! 🎉</b><p>Qaychi qog‘oz va kartonni qirqish uchun ishlatiladi.</p>";
          completeStage(3);
        } else {
          button.classList.add("incorrect");
          feedback.innerHTML =
            "<b>Yana bir bor urinib ko‘ring.</b><p>Qog‘ozni qirqish uchun qaysi qurol ishlatiladi?</p>";
        }
      });
    });
  }

  function bindExercises() {
    const buttons = document.querySelectorAll("[data-exercise]");
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.exercise);
        if (exerciseDone.has(index)) return;
        exerciseDone.add(index);
        button.textContent = "Bajarildi ✓";
        button.closest(".exercise-card").classList.add("done");
        $("exerciseProgress").textContent =
          exerciseDone.size + " / 5 ta mashq bajarildi";
        $("exerciseFeedback").textContent =
          exerciseDone.size === 5
            ? "Ajoyib! Barcha mashqlarni bajardingiz! 🎉"
            : "Barakalla! Keyingi mashqni ham bajaring.";
        if (exerciseDone.size === 5) completeStage(4);
      });
    });
  }

  function bindDrum() {
    const spin = $("spinDrum");
    spin.disabled = quizUsed.size === questions.length;
    $("drumScore").textContent = score;

    spin.addEventListener("click", () => {
      if (drumSpinning || quizUsed.size === questions.length) return;
      drumSpinning = true;
      spin.disabled = true;
      spin.textContent = "Baraban aylanmoqda...";
      const wheel = $("drumWheel");
      drumRotation += 1440 + Math.floor(Math.random() * 360);
      wheel.style.transform = `rotate(${drumRotation}deg)`;

      setTimeout(() => {
        const available = questions
          .map((_, i) => i)
          .filter((i) => !quizUsed.has(i));
        const index = available[Math.floor(Math.random() * available.length)];
        drumQuestion = index;
        quizUsed.add(index);
        drumAnswered = false;
        drumSpinning = false;
        spin.textContent = "🎯 Yana aylantirish";
        spin.disabled = false;
        showDrumQuestion();
      }, 2100);
    });

    if (drumQuestion !== null) showDrumQuestion();
  }

  function showDrumQuestion() {
    const q = questions[drumQuestion];
    const area = $("drumQuestionArea");
    area.innerHTML = `
      <div class="drum-question">
        <span class="eyebrow">TANLANGAN SAVOL</span>
        <h3>${q.q}</h3>
        <div class="drum-options">
          ${q.a
            .map(
              (answer, i) =>
                `<button data-drum-answer="${i}">${String.fromCharCode(
                  65 + i
                )}. ${answer}</button>`
            )
            .join("")}
        </div>
        <div id="drumFeedback"></div>
      </div>`;

    area.querySelectorAll("[data-drum-answer]").forEach((button) => {
      button.addEventListener("click", () => {
        if (drumAnswered) return;
        drumAnswered = true;
        const chosen = Number(button.dataset.drumAnswer);
        const correct = chosen === q.c;

        area.querySelectorAll("[data-drum-answer]").forEach((b, i) => {
          b.disabled = true;
          if (i === q.c) b.classList.add("correct");
          else if (i === chosen) b.classList.add("incorrect");
        });

        if (correct) score += 10;
        $("drumScore").textContent = score;
        $("drumFeedback").className = "drum-feedback";
        $("drumFeedback").innerHTML = correct
          ? "<b>Barakalla! +10 ball 🎉</b><p>" + q.e + "</p>"
          : "<b>Bu safar noto‘g‘ri javob.</b><p>" + q.e + "</p>";

        if (quizUsed.size === questions.length) {
          completeStage(6);
          area.insertAdjacentHTML(
            "beforeend",
            '<p class="feedback-box">Barcha savollar yakunlandi! Barakalla!</p>'
          );
        }
        updateProgress();
        $("spinDrum").disabled = quizUsed.size === questions.length;
      });
    });
  }

  function completeStage(index) {
    if (completed.has(index)) return;
    completed.add(index);
    score += 5;
    updateProgress();
    renderBottomStages();
    if (completed.size === 8 && activeMapCourse) finishedLessons.add(activeMapCourse.lessons[0].id);
    if (index === stageIndex) {
      $("doneStage").textContent = "Bajarildi ✓";
      $("nextStage").disabled = stageIndex === 7;
    }
  }

  function renderBottomStages() {
    $("bottomStageNav").innerHTML = stageNames
      .map(
        (name, i) => `
      <button class="${stageColors[i]} ${stageIndex === i ? "active" : ""} ${
          completed.has(i) ? "done" : ""
        }" data-stage="${i}">
        <span class="stage-emoji">${stageIcons[i]}</span>
        <span class="stage-num">${completed.has(i) ? "✓" : i + 1}</span>
        <b>${name}</b>
      </button>`
      )
      .join("");

    document.querySelectorAll("[data-stage]").forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.stage);
        if (index > 0 && !completed.has(index - 1)) {
          alert("Avval oldingi bosqichni bajaring.");
          return;
        }
        stageIndex = index;
        renderStage();
      });
    });
  }

  function updateProgress() {
    const total = 8;
    const done = completed.size;
    $("progressFill").style.width = (done / total) * 100 + "%";
    $("progressFraction").textContent = done + " / " + total;
    $("scoreValue").textContent = score;
    $("completedValue").textContent = done;
    $("streakValue").textContent = done;
  }

  $("previousStage").addEventListener("click", () => {
    if (stageIndex === 3 && hasSafetyScreen()) {
      openSafetyPage(safetyResume);
      return;
    }
    if (stageIndex === 2 && hasKnowledgeScreen()) {
      openKnowledgeCheck();
      return;
    }
    if (stageIndex > 0) {
      stageIndex--;
      renderStage();
    }
  });

  $("nextStage").addEventListener("click", () => {
    if (stageIndex < 7 && completed.has(stageIndex)) {
      stageIndex++;
      renderStage();
    }
  });

  $("doneStage").addEventListener("click", () => {
    if (stageIndex === 4 && exerciseDone.size !== 5) {
      alert("Jismoniy daqiqadagi 5 ta mashqning barchasini bajaring.");
      return;
    }
    if (stageIndex === 6 && quizUsed.size !== questions.length) {
      alert("Barabanda barcha savollarga javob bering.");
      return;
    }
    completeStage(stageIndex);
  });

  // Boshlanish holati
  $("catalogScreen").classList.remove("hidden");
  $("learningScreen").classList.add("hidden");
  chooseGrade(1);
});
