(function () {
  "use strict";
  const home = document.getElementById("home-view");
  const story = document.getElementById("story-view");
  const homeLink = document.getElementById("home-nav");
  const storyLink = document.getElementById("story-nav");

  function openPage(initial) {
    const key = location.hash.slice(1);
    if (key === 'main' && !initial) return;
    const heading = document.getElementById(key);
    const reading = !!(heading && story.contains(heading));
    story.hidden = !reading;
    home.hidden = reading;
    const active = reading ? storyLink : homeLink;
    const inactive = reading ? homeLink : storyLink;
    active.setAttribute("aria-current", "page");
    inactive.removeAttribute("aria-current");
    document.title = reading ? "Research journey · Sinuo Wang" : "Sinuo Wang";
    window.dispatchEvent(new Event("pagechange"));
    if (!initial) {
      const target = reading ? heading : document.getElementById("main");
      target.focus({preventScroll: true});
    }
    if (key === 'main') return;
    if (reading && key !== "journey") {
      heading.scrollIntoView({block: 'start'});
    } else {
      window.scrollTo(0,0);
    }
  }
  window.addEventListener("hashchange", () => openPage(false));
  document.documentElement.classList.add("enhanced");
  openPage(true);
})();

// The portable edition embeds the PDF. Let the native PDF viewer open it
// from memory. Browsers without object URLs keep the plain download link.
(function () {
  "use strict";
  const cv = document.querySelector("a.cv[download]");
  if (!cv || !cv.href.startsWith("data:application/pdf;base64,") || !URL.createObjectURL) return;
  try {
    const binary = atob(cv.href.split(",")[1]);
    const pdf = Uint8Array.from(binary, s => s.charCodeAt(0));
    const file = new File([pdf], cv.download, {type: "application/pdf"});
    cv.href = URL.createObjectURL(file);
    cv.removeAttribute("download");
  } catch {
    // The original download link remains usable.
  }
})();
