const app = document.getElementById("app");
const sceneChip = document.getElementById("sceneChip");
const nameLine = document.getElementById("nameLine");
const dialogueText = document.getElementById("dialogueText");
const choicesContainer = document.getElementById("choices");
const endingWord = document.getElementById("endingWord");
const restartBtn = document.getElementById("restartBtn");

const portraitImage = document.getElementById("portraitImage");
const portraitPlaceholder = document.getElementById("portraitPlaceholder");
const placeholderText = document.getElementById("placeholderText");

const killOverlay = document.getElementById("killOverlay");
const bgm = document.getElementById("bgm");
const musicBtn = document.getElementById("musicBtn");
const PORTRAITS = {
  talk1: "assets/images/george/talk-1.PNG",
  talk2: "assets/images/george/talk-2.PNG",
  talk3: "assets/images/george/talk-3.PNG",
  win: "assets/images/george/win.PNG",
  kill: "assets/images/george/kill.PNG",
};
function preloadPortraits() {
  Object.values(PORTRAITS).forEach((src) => {
    const img = new Image();
    img.src = src;
  });
}
const SCENE_LABELS = {
  trackside: "赛道边",
  pit: "维修站",
  podium: "领奖台",
};

const DEMON_TITLE = "• 乔治·拉塞尔，秩序恶魔 •";

const STORY = {
  start: "scene0",
  nodes: {
    scene0: {
      scene: "trackside",
      portrait: "talk1",
      title: DEMON_TITLE,
      text:
        "你是一个记者...来采访这些烦人的F1车手...这个职位有着显著的生命危险。哦那是谁！？",
      choices: [
        {
          text: "呃我想应该是乔治？",
          correct: true,
          next: "scene1",
        },
        {
          text: "dudududu，当然是英雄维斯塔潘！",
          correct: false,
          failText:
            "你被不知道什么人击倒了，好像是有两个人在使劲锤你后脑勺。哦天哪。你的工作没开始就结束了!",
        },
      ],
    },
    scene1: {
      scene: "trackside",
      portrait: "talk2",
      title: DEMON_TITLE,
      text:
        "于是你在赛道边拦住了他。\nGeorge微微侧头。你喊出了期待已久的名字：...",
      choices: [
        {
          text: "是racing emperor..！你可不想冒险。",
          correct: true,
          next: "scene2",
        },
        {
          text: "Princess Gorge？我该尝试这个吗？",
          correct: false,
          failText:
            "George 轻轻皱眉。\n“我需要一个更有礼貌的记者。”",
        },
      ],
    },

    scene2: {
      scene: "pit",
      portrait: "talk3",
      title: DEMON_TITLE,
      text:
        "你努力把身体靠近了一些，乔治露出了不悦的神情。那双眼睛令你感到眩晕。\n你迫切地想表达一些殷勤。于是你拿出了...",
      choices: [
        {
          text: "似乎是23号车手向你推荐的泰国饮料和零食，要递给他吗？",
          correct: true,
          next: "scene3",
        },
        {
          text: "一罐放在沙发旁的红牛...他的主人似乎刚刚离开。",
          correct: false,
          failText:
            "在你意识模糊之前，美丽的蓝眼睛在你身上停留了一会\n“嗯...我不太喜欢这个饮料的名字”",
        },
      ],
    },

    scene3: {
      scene: "podium",
      portrait: "talk2",
      title: DEMON_TITLE,
      text:
        "到采访的最后了，乔治逐渐用称得上深情的眼神望着你，看起来对你很满意。\n哦！粉丝准备了两只可爱的玩偶，你左看右看。送哪个好呢？",
      choices: [
        {
          text: "精致的蝴蝶模型。",
          correct: true,
          next: "win",
        },
        {
          text: "一只张牙舞爪的蛇玩偶。",
          correct: false,
          failText:
            "George 很轻地笑了一下。\n“我为你的无礼而感到惋惜。”",
        },
      ],
    },

    win: {
      type: "ending",
      scene: "podium",
      portrait: "win",
      title: DEMON_TITLE,
      text:
        "比赛结束时，George一把将你拉上领奖台。\n镁光灯亮起，掌声与引擎余音一起涌来。\n\n“不错。”\n“你值得我为你花的时间”",
      endingWord: "SUCCESS",
    },
  },
};

let currentNodeId = STORY.start;
let locked = false;

function initGame() {
  currentNodeId = STORY.start;
  locked = false;
  app.dataset.state = "normal";
  killOverlay.classList.remove("active");
  endingWord.textContent = "";
  endingWord.classList.remove("show");
  renderNode(currentNodeId);
}

function renderNode(nodeId) {
  const node = STORY.nodes[nodeId];
  if (!node) return;

  app.dataset.state = "normal";
  killOverlay.classList.remove("active");

  setScene(node.scene);
  setPortrait(node.portrait);

  nameLine.textContent = node.title || DEMON_TITLE;
  dialogueText.textContent = node.text || "";

  choicesContainer.innerHTML = "";
  endingWord.textContent = "";
  endingWord.classList.remove("show");

  if (node.type === "ending") {
    endingWord.textContent = node.endingWord || "SUCCESS";
    requestAnimationFrame(() => {
      endingWord.classList.add("show");
    });
    renderEndingHint();
    return;
  }

  renderChoices(node.choices || []);
}

function renderChoices(choices) {
  choicesContainer.innerHTML = "";

  choices.forEach((choice) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    btn.textContent = choice.text;
    btn.addEventListener("click", () => {
      if (locked) return;
      handleChoice(choice);
    });
    choicesContainer.appendChild(btn);
  });
}

function renderEndingHint() {
  const hint = document.createElement("div");
  hint.style.marginTop = "8px";
  hint.style.color = "#d7d1cd";
  hint.style.fontSize = "0.95rem";
  choicesContainer.appendChild(hint);
}

function handleChoice(choice) {
  locked = true;
  setChoicesDisabled(true);

  if (choice.correct) {
    setTimeout(() => {
      currentNodeId = choice.next;
      renderNode(currentNodeId);
      locked = false;
    }, 220);
  } else {
    triggerKill(choice.failText);
  }
}

function triggerKill(failText) {
  app.dataset.state = "bad";

  nameLine.textContent = DEMON_TITLE;
  dialogueText.textContent = `${failText}\n\n你被乔治·拉塞尔亲手淘汰了。`;
  setPortrait("kill");

  choicesContainer.innerHTML = "";
  endingWord.textContent = "BAD END";
  endingWord.classList.add("show");

  killOverlay.classList.add("active");

  const hint = document.createElement("div");
  hint.style.marginTop = "8px";
  hint.style.color = "#f0d4d4";
  hint.style.fontSize = "0.95rem";
  choicesContainer.appendChild(hint);

  setTimeout(() => {
    locked = false;
  }, 850);
}

function setChoicesDisabled(disabled) {
  const buttons = choicesContainer.querySelectorAll(".choice-btn");
  buttons.forEach((btn) => {
    btn.disabled = disabled;
  });
}

function setScene(scene) {
  const safe = SCENE_LABELS[scene] ? scene : "trackside";
  app.dataset.scene = safe;
  sceneChip.textContent = SCENE_LABELS[safe];
}

function setPortrait(key) {
  const src = PORTRAITS[key];

  portraitImage.classList.remove("show");
  portraitImage.removeAttribute("src");

  if (!src) {
    showPlaceholder(`george / ${key}`);
    return;
  }

  const img = new Image();
  img.onload = () => {
    portraitImage.src = src;
    portraitImage.classList.add("show");
    portraitPlaceholder.style.display = "none";
  };
  img.onerror = () => {
    showPlaceholder(`george / ${key}`);
  };
  img.src = src;
}

function showPlaceholder(label) {
  portraitImage.classList.remove("show");
  portraitImage.removeAttribute("src");
  portraitPlaceholder.style.display = "flex";
  placeholderText.textContent = label;
}

restartBtn.addEventListener("click", initGame);

/* ===== 背景音乐 ===== */
let musicOn = false;

async function playBgm() {
  if (!bgm) return;

  try {
    bgm.volume = 0.35;
    await bgm.play();
    musicOn = true;

    if (musicBtn) {
      musicBtn.textContent = "音乐：开";
      musicBtn.classList.add("music-on");
    }
  } catch (err) {
    console.log("浏览器阻止了自动播放，需要用户点击后播放。");
  }
}

function pauseBgm() {
  if (!bgm) return;

  bgm.pause();
  musicOn = false;

  if (musicBtn) {
    musicBtn.textContent = "音乐：关";
    musicBtn.classList.remove("music-on");
  }
}

if (musicBtn) {
  musicBtn.addEventListener("click", (event) => {
    event.stopPropagation();

    if (musicOn) {
      pauseBgm();
    } else {
      playBgm();
    }
  });
}

/* 用户第一次点击网页时自动尝试播放音乐 */
document.addEventListener(
  "pointerdown",
  (event) => {
    if (event.target === musicBtn) return;
    playBgm();
  },
  { once: true }
);
preloadPortraits();
initGame();
