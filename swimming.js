// Coordinates are fractions of the available swim area. Recalculate only on resize.
const pose = { x: 0.5, y: 0.47, face: 1 };
let pool = null;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
function fitPool() {
  const p = pool;
  if (!p) return;
  const feed = $(".feed").getBoundingClientRect();
  const w = p.home.clientWidth,
    h = p.home.clientHeight,
    portrait = h > w;
  fitTank(p, w, h, feed);
  const badge = $(".chest-badge");
  if (portrait && badge && w <= 750)
    badge.style.top = $(".meters").getBoundingClientRect().bottom + 6 + "px";
  else if (badge) badge.style.top = "";
  const top =
    Math.max($("header").getBoundingClientRect().bottom, $(".meters").getBoundingClientRect().bottom,
      portrait && badge ? badge.getBoundingClientRect().bottom : 0) +
    Math.max(h < 480 ? 8 : 18, p.say.offsetHeight - 6);
  const bottom = Math.min(
    h * 0.765,
    $("nav").getBoundingClientRect().top - 8,
    portrait ? feed.top - 4 : h,
  );
  const right = portrait ? w : feed.left - 5;
  const size = Math.min(w * (portrait ? 0.55 : 0.4), (bottom - top) * 0.91, h * 0.49, 425);
  p.pet.style.width = size + "px";
  p.size = size;
  p.left = size * 0.6;
  p.width = Math.max(0, right - size * 1.2);
  p.top = top + size * 0.49;
  p.height = Math.max(0, bottom - top - size * 0.98);
  p.screen = w;
  p.bubbleWidth = p.say.offsetWidth;
  drawSwimmer(p);
  if (p.ball) positionBall(p);
}
function drawSwimmer(p) {
  const x = p.left + pose.x * p.width,
    y = p.top + pose.y * p.height;
  // Move the head and shell toward the center before reversing direction.
  const facing = p.turn ?? pose.face;
  const front = 1 - Math.abs(facing);
  if (front !== p.front) {
    p.front = front;
    p.body.style.setProperty("--head-x", front * 47 + "px");
    p.body.style.setProperty("--shell-x", -front * 35 + "px");
  }
  p.pet.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
  p.body.style.transform = `scaleX(${facing < 0 ? -1 : 1}) scale(${p.zoom || 1})`;
  const dx = clamp(x, p.bubbleWidth / 2 + 6, p.screen - p.bubbleWidth / 2 - 6) - x;
  if (dx !== p.dx) {
    p.say.style.marginLeft = dx + "px";
    p.dx = dx;
  }
  if (p.snack) {
    const xFood = p.left + p.goal.x * p.width - p.goal.face * p.size * 0.1625;
    const yFood = p.top + p.goal.y * p.height + p.size * 0.075;
    p.snack.style.transform = `translate3d(${xFood}px,${yFood}px,0) translate(-50%,-50%)`;
  }
}
function depart() {
  if (typeof closeStory === "function") closeStory();
  stopAdventure();
  clearTimeout(cheerTimer);
  stopSecret();
  hushFriend();
  stopWonder();
  if (!pool) return;
  cancelAnimationFrame(pool.frame);
  pool = null;
}
function setFace(mood) {
  $(".turtle svg").outerHTML = turtle(mood, state.wear);
}
function swimTo(p, x, y, seconds) {
  const face = x > pose.x ? -1 : 1;
  p.goal = { x, y, face };
  p.pet.style.setProperty("--blink", 4 + Math.random() * 4 + "s");
  p.origin = { ...pose };
  p.turnTime = face === pose.face ? 0 : 0.72;
  p.elapsed = 0;
  p.duration = seconds;
  p.mode = "travel";
  p.pet.classList.remove("resting");
}
function swimTick(now) {
  const p = pool;
  if (!p || document.hidden) return;
  p.frame = requestAnimationFrame(swimTick);
  if (now - p.last < 32) return;
  const dt = Math.min((now - p.last) / 1000, 0.09);
  p.last = now;
  p.elapsed += dt;
  if (p.food && p.mode === "notice" && p.elapsed > 0.62) {
    swimTo(p, p.goal.x, p.goal.y, 1.65);
  }
  if (p.mode === "travel") {
    const t = clamp((p.elapsed - p.turnTime) / p.duration, 0, 1);
    const u = t * t * (3 - 2 * t);
    if (p.elapsed < p.turnTime) {
      p.turn = p.origin.face * Math.cos((Math.PI * p.elapsed) / p.turnTime);
    } else {
      p.turn = null;
      pose.face = p.goal.face;
    }
    pose.x = p.origin.x + (p.goal.x - p.origin.x) * u;
    pose.y = clamp(p.origin.y + (p.goal.y - p.origin.y) * u + 0.07 * Math.sin(2 * Math.PI * u), 0, 1);
    drawSwimmer(p);
    if (t >= 1) {
      p.elapsed = 0;
      if (p.chasing) return catchBall(p);
      if (p.guide) {p.mode="escort";return;}
      if (p.food) {
        p.mode = "chew";
        p.pet.classList.add("chewing");
        p.snack.classList.add("bitten");
        setFace("eat");
        effect("eat");
      } else {
        p.mode = "rest";
        p.duration = 1.1 + Math.random() * 3;
        p.pet.classList.add("resting");
        if (Math.random() < 0.36) {
          setFace("eat");
          p.pet.classList.add("yawn");
        }
      }
    }
  } else if (p.mode === "chew" && p.elapsed >= 1.1) finishMeal(p);
  else if (p.mode === "react") {
    const approach = Math.sin(Math.PI * Math.min(p.elapsed / 2, 1));
    p.zoom = 1 + 0.105 * approach;
    if (p.greeting || p.pet.classList.contains("near")) {
      const ease = (1 - Math.cos(Math.PI * Math.min(1, p.elapsed / 1.25))) / 2;
      pose.x = p.fromX + (0.5 - p.fromX) * 0.54 * ease;
      pose.y = p.fromY + (0.52 - p.fromY) * 0.42 * ease;
    }
    p.turn = pose.face * (1 - 0.85 * approach);
    drawSwimmer(p);
    if (p.elapsed >= 3.8 && !currentVoice) resetPose(p);
  } else if (p.mode === "rest" && p.elapsed >= p.duration) {
    if (p.pet.classList.contains("yawn")) {
      setFace("");
      p.pet.classList.remove("yawn");
    }
    const x = pose.x < 0.5 ? 0.55 + Math.random() * 0.45 : Math.random() * 0.45;
    swimTo(p, x, Math.random(), (4 + Math.random() * 4) * [1.28, 1.17, 1.06, 1, 0.88][belly(state)]);
  }
}
function resetPose(p) {
  if (p !== pool) return;
  p.pet.className = "pet";
  p.zoom = 1;
  p.turn = null;
  p.mode = p.activity ? "waiting" : "rest";
  p.elapsed = 0;
  p.duration = 0.9;
  setFace("");
  $(".award")?.remove();
  p.say.textContent =
    p.activity === "ball"
      ? "ボールを おしてね"
      : p.activity === "stroke"
        ? "やさしく なでてね"
        : p.say.textContent;
  fitPool();
}
function respond(text, mood, after) {
  const p = pool;
  if (!p || p.food) return;
  if (p.turn != null) pose.face = p.turn < 0 ? -1 : 1;
  p.mode = "react";
  p.greeting = player && text.startsWith(player);
  p.fromX = pose.x;
  p.fromY = pose.y;
  p.elapsed = 0;
  p.turn = null;
  p.zoom = 1;
  p.pet.className = "pet " + mood;
  p.say.textContent = text;
  setFace(mood);
  if (["rainbow", "hearts", "party", "starlight"].includes(mood)) spark(mood);
  speak(text, after);
  fitPool();
  clearTimeout(timer);
  if (!state.motion) timer = setTimeout(() => resetPose(p), 3800);
}
function finishMeal(p) {
  if (p !== pool || !p.food) return;
  const id = p.food,
    item = lookup(id),
    old = state.bond;
  p.food = null;
  p.snack.remove();
  p.snack = null;
  // No inventory reservation. This is the only commit point, after the last bite.
  if (!feedPet(state, id)) return resetPose(p);
  save();
  header();
  meters();
  lastAction = "meal";
  const plan = eaten.get(state),
    step = recentStep.get(state),
    up = old !== state.bond;
  const delighted = plan.band <= 1;
  const words = plan.complete
    ? lines.tasty[2]
    : plan.special
      ? studyLine("favorite")
      : id === "birthday"
        ? lines.tasty[0]
        : id === "feast"
          ? lines.tasty[1]
          : delighted
            ? item.reaction + " おいしい！"
            : pick([item.reaction, item.reaction + " おいしい！"]);
  const prize = (up ? unlockMessage(state.bond) : "") + (step ? stepAward(step) : "");
  const note = plan.complete
    ? "もぐもぐ はかせ！"
    : plan.special
      ? "きょうの おすすめ！"
      : id === "birthday"
        ? "ケーキ ありがとう！"
        : "";
  p.home.insertAdjacentHTML(
    "beforeend",
    `<div class="award mealAward">${note} ${svg(heart)} +${plan.gain}${prize}</div>`,
  );
  if (up || plan.complete) effect("bond");
  if (up) queueCheer("bondCheer");
  const mood = item.mood;
  respond(address("meal", words, up), mood, () => {
    if (pool !== p || p.mode !== "react" || (!up && !step)) return;
    const text = up ? address("bond", bondMessage(state.bond), true) : lines.step[step.line];
    p.say.textContent = text;
    speak(text);
  });
  if (plan.complete || id === "birthday" || plan.special)
    p.home.insertAdjacentHTML("beforeend", particles(plan.complete ? 30 : 18));
  if (delighted || plan.special || id === "fruit") spark(id === "feast" ? "starlight" : "hearts");
  if (id === "fruit" || delighted) p.pet.classList.add("bigJoy");
  if (up || step) spark("starlight");
  if (id === "fruit" && state.motion) {
    const sparks = p.pet.querySelector(".sparks");
    if (sparks) sparks.insertAdjacentHTML("beforeend", svg(heart) + svg(heart) + svg(heart));
  }
}
function startPool(message, mood, food) {
  if (!state.motion) Object.assign(pose, { x: 0.5, y: 0.47, face: 1 });
  const p = (pool = {
    home: $(".home"),
    pet: $(".pet"),
    body: $(".turtle"),
    say: $(".say"),
    food,
    elapsed: 0,
    mode: "rest",
    duration: 1.7,
    last: performance.now(),
  });
  bindStrokes(p);
  if (food) {
    p.mode = "notice";
    const x = pose.x > 0.5 ? 0.01 : 0.99;
    p.goal = { x, y: pose.y > 0.5 ? 0.1 : 0.9, face: x > pose.x ? -1 : 1 };
    p.home.insertAdjacentHTML("beforeend", '<div class="bite">' + svg(itemArt(food)) + "</div>");
    p.snack = $(".bite");
    if (!state.motion) {
      effect("eat");
      finishMeal(p);
    }
  } else if (mood) respond(message, mood);
  else if(message) speak(message);
  fitPool();
  if (state.motion && !document.hidden) p.frame = requestAnimationFrame(swimTick);
}
window.addEventListener("resize", fitPool);
document.addEventListener("visibilitychange", () => {
  document.body.classList.toggle("paused", document.hidden);
  if (!pool) return;
  cancelAnimationFrame(pool.frame);
  if (!document.hidden && state.motion) {
    pool.last = performance.now();
    pool.frame = requestAnimationFrame(swimTick);
  }
});
