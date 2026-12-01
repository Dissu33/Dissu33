"use strict";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const precisePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

// Each frame is a ray-traced camera position around the same model.
// Only fetch angles that the visitor actually requests.
function mountInstrument() {
  const scope = document.querySelector("#scope");
  const stage = document.querySelector("#view");
  const slider = document.querySelector("#orbit");
  const frames = new Map([[7, Promise.resolve(scope.currentSrc || scope.src)]]);
  let requested = 7;
  let dragStart = null;

  function showAngle(value) {
    const angle = Math.max(0, Math.min(14, Math.round(value)));
    requested = angle;
    slider.value = String(angle);
    slider.setAttribute("aria-valuetext", angle === 7 ? "Center view" : Math.abs(angle - 7) + (Math.abs(angle - 7) === 1 ? " step " : " steps ") + (angle < 7 ? "left" : "right"));
    if (!frames.has(angle)) {
      const frame = new Image();
      frame.src = "media/scope-" + String(angle).padStart(2, "0") + ".webp";
      frames.set(angle, frame.decode().then(() => frame.src));
    }
    frames.get(angle).then(src => {
      if (angle === requested) scope.src = src;
    }).catch(() => frames.delete(angle));
  }
  slider.closest("label").hidden = false;
  slider.addEventListener("input", () => showAngle(Number(slider.value)));
  stage.addEventListener("pointerdown", event => {
    dragStart = { x: event.clientX, angle: requested };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", event => {
    const bounds = stage.getBoundingClientRect();
    if (dragStart) {
      showAngle(dragStart.angle + 20 * (event.clientX - dragStart.x) / bounds.width);
    } else if (precisePointer.matches && !reducedMotion.matches) {
      showAngle(14 * (event.clientX - bounds.left) / bounds.width);
    }
  });
  stage.addEventListener("lostpointercapture", () => { dragStart = null; });
  stage.addEventListener("pointerleave", () => {
    if (!dragStart && precisePointer.matches && !reducedMotion.matches) showAngle(7);
  });
}
mountInstrument();

const primary = document.querySelector(".primary");
primary.addEventListener("pointermove", event => {
  if (!precisePointer.matches || reducedMotion.matches) return;
  const box = primary.getBoundingClientRect();
  primary.style.setProperty("--mx", ((event.clientX - box.left) / box.width - 0.5) * 5 + "px");
  primary.style.setProperty("--my", ((event.clientY - box.top) / box.height - 0.5) * 5 + "px");
});
primary.addEventListener("pointerleave", () => {
  primary.style.removeProperty("--mx");
  primary.style.removeProperty("--my");
});

async function fetchJSON(url) {
  const response = await fetch(url, {signal: AbortSignal.timeout(8000)});
  if (!response.ok) throw new Error("GitHub request unavailable");
  return response.json();
}

async function loadActivity() {
  const status = document.querySelector("#activity-status");
  const stats = document.querySelector("#stats");
  status.textContent = "Reading public repository activity from GitHub…";
  try {
    const repos = [];
    let page = 1;
    let batch;
    do {
      batch = await fetchJSON("https://api.github.com/users/Dissu33/repos?per_page=100&sort=pushed&page=" + page++);
      repos.push(...batch);
    } while (batch.length === 100);
    const languages = new Map();
    for (const repo of repos) {
      if (repo.language) languages.set(repo.language, (languages.get(repo.language) || 0) + 1);
    }
    const top = [...languages].sort((a, b) => b[1] - a[1]).slice(0, 3).map(entry => entry[0]);
    const dl = document.createElement("dl");
    const values = [["Public repositories", repos.length], ["Repository stars", repos.reduce((n, repo) => n + repo.stargazers_count, 0)]];
    if (top.length) values.push(["Top primary languages", top.join(" / ")]);
    for (const [title, value] of values) {
      const group = document.createElement("div");
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = title;
      dd.textContent = String(value);
      group.append(dt, dd);
      dl.append(group);
    }
    stats.replaceChildren(dl);
    status.textContent = "Live from Dissu33’s public repositories on GitHub.";
    if (repos.length) {
      const recent = repos[0];
      const link = document.createElement("a");
      link.href = "https://github.com/Dissu33/" + encodeURIComponent(recent.name);
      link.textContent = recent.name;
      const line = document.createElement("p");
      const date = new Intl.DateTimeFormat("en", {dateStyle:"medium"}).format(new Date(recent.pushed_at));
      line.append("Latest repository push · ", link, " · " + date);
      stats.append(line);
    }
  } catch {
    status.textContent = "Live activity is unavailable. You can still explore my repositories and contribution calendar on GitHub.";
  }
}
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      loadActivity();
    }
  }, {rootMargin: "250px"});
  observer.observe(document.querySelector("#activity"));
} else {
  loadActivity();
}
