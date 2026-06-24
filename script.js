const photoFolder = "assets/gallery/";
const wishesApi = "/api/wishes";
const defaultGalleryPhotos = [
  "photo-2.jpg",
  "photo-32.jpg",
  "photo-554.jpg",
  "photo-80.jpg",
  "photo-100.jpg",
  "photo-166.jpg",
  "photo-202.jpg",
  "photo-306.jpg",
  "photo-332.jpg",
  "photo-448.jpg",
  "photo-454.jpg",
  "photo-480.jpg",
  "photo-534.jpg",
  "photo-599.jpg",
  "photo-607.jpg",
  "photo-609.jpg",
  "photo-611.jpg",
  "photo-630.jpg",
  "photo-636.jpg",
];

const weddingDate = new Date("2026-07-29T10:00:00+07:00");
const wishStorageKey = "tide-kook-wedding-wishes-v2";
const wishResetMarkerKey = "tide-kook-wedding-wishes-reset-20260624-1";
const legacyWishStorageKeys = ["tide-kook-wedding-wishes", "tide-kook-wedding-wishes-v2"];
const localPreviewHosts = ["127.0.0.1", "localhost"];

const countdownEls = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds"),
};

const galleryGrid = document.getElementById("gallery-grid");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxClose = document.getElementById("lightbox-close");
const wishForm = document.getElementById("wish-form");
const guestName = document.getElementById("guest-name");
const guestWish = document.getElementById("guest-wish");
const formNote = document.getElementById("form-note");
const creditsTrack = document.getElementById("credits-track");
const wishCount = document.getElementById("wish-count");

function pad(value, length = 2) {
  return String(value).padStart(length, "0");
}

function updateCountdown() {
  const diff = weddingDate.getTime() - Date.now();

  if (diff <= 0) {
    countdownEls.days.textContent = "000";
    countdownEls.hours.textContent = "00";
    countdownEls.minutes.textContent = "00";
    countdownEls.seconds.textContent = "00";
    return;
  }

  const seconds = Math.floor(diff / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  countdownEls.days.textContent = pad(days, 3);
  countdownEls.hours.textContent = pad(hours);
  countdownEls.minutes.textContent = pad(minutes);
  countdownEls.seconds.textContent = pad(remainingSeconds);
}

async function getGalleryPhotos() {
  try {
    const response = await fetch(`${photoFolder}gallery.json`, {
      headers: { Accept: "application/json" },
    });

    if (!response.ok) throw new Error("Gallery manifest unavailable");

    const photos = await response.json();
    return Array.isArray(photos) && photos.length ? photos : defaultGalleryPhotos;
  } catch {
    return defaultGalleryPhotos;
  }
}

async function renderGallery() {
  const galleryPhotos = await getGalleryPhotos();
  galleryGrid.innerHTML = "";

  galleryPhotos.forEach((photo, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "gallery-item";
    if (index === 5 || index === 8) button.classList.add("wide");
    if (index === 1 || index === 9) button.classList.add("tall");
    if (index >= galleryPhotos.length - 2) button.classList.add("half");
    button.setAttribute("aria-label", `Open wedding gallery photo ${index + 1}`);

    const image = document.createElement("img");
    image.src = `${photoFolder}${photo}`;
    image.alt = `Wedding gallery photo ${index + 1}`;
    image.loading = index < 3 ? "eager" : "lazy";

    button.appendChild(image);
    button.addEventListener("click", () => openLightbox(image.src, image.alt));
    galleryGrid.appendChild(button);
  });
}

function openLightbox(src, alt) {
  lightboxImage.src = src;
  lightboxImage.alt = alt;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.hidden = true;
  lightboxImage.src = "";
  document.body.style.overflow = "";
}

function getLocalWishes() {
  try {
    return JSON.parse(localStorage.getItem(wishStorageKey)) || [];
  } catch {
    return [];
  }
}

function saveLocalWishes(wishes) {
  localStorage.setItem(wishStorageKey, JSON.stringify(wishes));
}

function clearLocalWishesOnce() {
  if (!localPreviewHosts.includes(window.location.hostname) && window.location.protocol !== "file:") return;
  if (localStorage.getItem(wishResetMarkerKey)) return;

  legacyWishStorageKeys.forEach((key) => localStorage.removeItem(key));
  localStorage.setItem(wishResetMarkerKey, "cleared");
}

function cleanInput(value, maxLength) {
  return value.replace(/\s+/gu, " ").trim().slice(0, maxLength);
}

async function getWishes() {
  if (window.location.protocol === "file:" || localPreviewHosts.includes(window.location.hostname)) {
    return getLocalWishes();
  }

  try {
    const response = await fetch(wishesApi, {
      headers: { Accept: "application/json" },
    });

    if (!response.ok) throw new Error("Wish API unavailable");

    const data = await response.json();
    return Array.isArray(data.wishes) ? data.wishes : [];
  } catch {
    return getLocalWishes();
  }
}

async function postWish(entry) {
  if (window.location.protocol === "file:" || localPreviewHosts.includes(window.location.hostname)) {
    const wishes = getLocalWishes();
    wishes.push(entry);
    saveLocalWishes(wishes);
    return;
  }

  const response = await fetch(wishesApi, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(entry),
  });

  if (!response.ok) throw new Error("Could not save wish");
}

async function renderCredits() {
  const wishes = await getWishes();
  wishCount.textContent = String(wishes.length);
  creditsTrack.innerHTML = "";

  if (!wishes.length) {
    const empty = document.createElement("p");
    empty.className = "empty-wishes";
    empty.textContent = "Be the first to leave a wish.";
    creditsTrack.appendChild(empty);
    return;
  }

  const repeatedWishes = wishes.length < 4 ? [...wishes, ...wishes, ...wishes] : wishes;

  repeatedWishes.forEach(({ name, wish }) => {
    const figure = document.createElement("figure");
    figure.className = "wish-credit";

    const quote = document.createElement("blockquote");
    quote.textContent = wish;

    const author = document.createElement("cite");
    author.className = "wish-author-inline";
    author.textContent = `~ ${name}`;

    quote.append(" ", author);
    figure.append(quote);
    creditsTrack.appendChild(figure);
  });

  creditsTrack.style.animation = "none";
  requestAnimationFrame(() => {
    creditsTrack.style.animation = "";
  });
}

wishForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = cleanInput(guestName.value, 60);
  const wish = cleanInput(guestWish.value, 220);

  if (!name || !wish) return;

  const entry = {
    name,
    wish,
    createdAt: new Date().toISOString(),
  };

  try {
    await postWish(entry);
    await renderCredits();
    wishForm.reset();
    formNote.textContent = "Your wish has been added to the credit roll.";
  } catch {
    const wishes = getLocalWishes();
    wishes.push(entry);
    saveLocalWishes(wishes);
    await renderCredits();
    wishForm.reset();
    formNote.textContent = "Your wish was saved on this device. The online wish service is unavailable.";
  }

  window.setTimeout(() => {
    formNote.textContent = "";
  }, 3600);
});

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
});

clearLocalWishesOnce();
renderGallery();
renderCredits();
updateCountdown();
window.setInterval(updateCountdown, 1000);
