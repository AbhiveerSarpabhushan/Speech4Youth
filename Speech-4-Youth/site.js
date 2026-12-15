// These totals are shared by the homepage and Our Impact.
const impactTotals = { students: "550+", workshops: 47 };

const header = document.querySelector(".site-header");
const headerRow = header.querySelector(".header-inner");
const menu = document.querySelector("#menu");
const menuButton = header.querySelector(".menu-toggle");
const nativeMenu = "popover" in HTMLElement.prototype;

function closeMenu() {
  if (header.classList.contains("is-wide")) return;
  if (nativeMenu) {
    menu.hidePopover();
  } else {
    menu.hidden = true;
    menuButton.setAttribute("aria-expanded", "false");
  }
}

// Measure the actual links so the menu also fits when text is enlarged.
function sizeMenu() {
  const wasOpen = nativeMenu ? menu.matches(":popover-open") : menuButton.getAttribute("aria-expanded") === "true";
  header.classList.add("is-wide");
  menu.removeAttribute("popover");
  menu.hidden = false;
  if (headerRow.scrollWidth <= headerRow.clientWidth) return;

  header.classList.remove("is-wide");
  menu.setAttribute("popover", "auto");
  if (nativeMenu) {
    if (wasOpen) menu.showPopover();
  } else {
    menu.hidden = !wasOpen;
    menuButton.setAttribute("aria-expanded", String(wasOpen));
  }
}

if (!nativeMenu) {
  menuButton.addEventListener("click", () => {
    menu.hidden = !menu.hidden;
    menuButton.setAttribute("aria-expanded", String(!menu.hidden));
  });
  header.addEventListener("keydown", event => {
    if (event.key === "Escape" && !menu.hidden && !header.classList.contains("is-wide")) {
      closeMenu();
      menuButton.focus();
    }
  });
  header.addEventListener("focusout", event => {
    if (!header.contains(event.relatedTarget)) closeMenu();
  });
}

sizeMenu();
new ResizeObserver(sizeMenu).observe(headerRow);
document.fonts.ready.then(sizeMenu);
header.addEventListener("click", event => {
  if (event.target.closest("a")) closeMenu();
});

// Preserve existing bookmarks from the single-page site.
if (document.querySelector(".hero") && location.hash) {
  const destination = [...header.querySelectorAll("a")].find(
    link => link.getAttribute("href") === location.hash.slice(1) + ".html"
  );
  if (destination) location.replace(destination.href);
}

const impact = document.querySelector(".impact");
if (impact) {
  impact.innerHTML = `
  <dl class="wrap numbers">
    <div>
      <dt>Students impacted</dt>
      <dd>
        <svg class="stat-icon" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="19.5" r="9.5"/>
          <path d="M15.5 53v-4c0-8 6.9-13.5 16.5-13.5S48.5 41 48.5 49v4M48 15a8 8 0 0 1 0 16m4.5 7.5C57 40 60 43 60 48v3M16 15a8 8 0 0 0 0 16m-4.5 7.5C7 40 4 43 4 48v3"/>
        </svg>
        ${impactTotals.students}
      </dd>
    </div>
    <div>
      <dt>Workshops held</dt>
      <dd>
        <svg class="stat-icon" viewBox="0 0 64 64" aria-hidden="true">
          <path d="M13 10h43a3 3 0 0 1 3 3v26a3 3 0 0 1-3 3H38M26 10V6m14 4V6M9 14v-1a3 3 0 0 1 3-3m30 32v9m-5 4 5-4 5 4M32 20h17m-9 8h9"/>
          <circle cx="16.5" cy="27.5" r="7.5"/>
          <path d="M4 54v-5c0-5.5 5-9 11-9h7l7-8c4-4.5 10 1 6.5 5.5L26 49v7"/>
        </svg>
        ${impactTotals.workshops}
      </dd>
    </div>
  </dl>
  `;
}

function photoControls(container, surface, change) {
  container.querySelector(".previous").addEventListener("click", () => change(-1));
  container.querySelector(".next").addEventListener("click", () => change(1));
  container.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") change(-1);
    if (event.key === "ArrowRight") change(1);
  });

  let start;
  surface.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  surface.addEventListener("touchend", event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) change(dx < 0 ? 1 : -1);
    start = null;
  });
}

const highlights = document.querySelector(".showcase");
if (highlights) {
  const slides = highlights.querySelectorAll(".hero-photo img");
  highlights.querySelector(".slide-controls").hidden = false;
  let slide = 0;
  photoControls(highlights, highlights.querySelector(".hero-photo"), direction => {
    slides[slide].hidden = true;
    slide = (slide + direction + slides.length) % slides.length;
    slides[slide].hidden = false;
  });
}

const viewer = document.querySelector("#viewer");
if (viewer) {
  const filters = document.querySelector(".filters");
  const photos = [...document.querySelectorAll("#photos a")];
  if (filters) {
    const options = [...filters.querySelectorAll("a")];
    const requested = new URLSearchParams(location.search).get("view");
    const selected = options.find(link => link.dataset.view === requested) || options[0];
    selected.setAttribute("aria-current", "page");
    filters.hidden = false;
    const mode = selected.dataset.view;
    for (const photo of photos) {
      photo.hidden = mode !== "all" && photo.dataset.mode !== mode;
    }
  }

  if (typeof viewer.showModal === "function") {
    setupViewer(viewer, photos.filter(photo => !photo.hidden));
  }
}

function setupViewer(viewer, photos) {
  const largePhoto = viewer.querySelector("img");
  let current;
  function showPhoto(index) {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    largePhoto.src = photo.href;
    viewer.querySelector(".caption").textContent = photo.querySelector("img").alt;
    viewer.querySelector(".photo-number").textContent = (current + 1) + " / " + photos.length;
  }

  photos.forEach((photo, index) => {
    photo.setAttribute("aria-haspopup", "dialog");
    photo.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showPhoto(index);
      viewer.showModal();
    });
  });
  photoControls(viewer, largePhoto, direction => showPhoto(current + direction));
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
}

const copyButton = document.querySelector("#copy-email");
if (copyButton && navigator.clipboard) {
  copyButton.hidden = false;
  const email = document.querySelector(".email-row a");
  const status = document.querySelector(".email-row [role=status]");
  let clearStatus;
  copyButton.addEventListener("click", async () => {
    clearTimeout(clearStatus);
    try {
      await navigator.clipboard.writeText(email.textContent);
      status.textContent = "Email address copied";
    } catch {
      status.textContent = "Select the email address to copy it.";
    }
    clearStatus = setTimeout(() => { status.textContent = ""; }, 3000);
  });
}
