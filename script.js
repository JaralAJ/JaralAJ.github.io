const year = document.querySelector("#year");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
const carousels = Array.from(
  document.querySelectorAll(".about-carousel, .detail-carousel"),
);

if (year) {
  year.textContent = new Date().getFullYear();
}

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target.matches("a")) {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
}

carousels.forEach((carousel) => {
  const carouselSlides = Array.from(
    carousel.querySelectorAll(".carousel-slide"),
  );
  const carouselDots = Array.from(carousel.querySelectorAll(".carousel-dot"));
  const carouselButtons = Array.from(
    carousel.querySelectorAll(".carousel-button"),
  );
  const carouselCounter = carousel.querySelector(".carousel-counter");

  if (carouselSlides.length === 0) {
    return;
  }

  // Frame each photo over a blurred copy of itself so letterboxing isn't blank.
  if (carousel.hasAttribute("data-backdrop")) {
    carouselSlides.forEach((slide) => {
      const img = slide.querySelector(":scope > img");

      if (!img) {
        return;
      }

      const media = document.createElement("div");
      media.className = "carousel-media";
      // Wait for the photo, or the backdrop would defeat loading="lazy".
      const setBackdrop = () =>
        media.style.setProperty("--slide-bg", `url("${img.src}")`);

      if (img.complete && img.naturalWidth) {
        setBackdrop();
      } else {
        img.addEventListener("load", setBackdrop, { once: true });
      }

      img.replaceWith(media);
      media.append(img);
    });
  }

  let activeIndex = Math.max(
    0,
    carouselSlides.findIndex((slide) => slide.classList.contains("is-active")),
  );

  const showSlide = (index) => {
    activeIndex = (index + carouselSlides.length) % carouselSlides.length;

    carouselSlides.forEach((slide, slideIndex) => {
      slide.classList.toggle("is-active", slideIndex === activeIndex);
    });

    carouselDots.forEach((dot, dotIndex) => {
      dot.classList.toggle("is-active", dotIndex === activeIndex);
    });

    if (carouselCounter) {
      carouselCounter.textContent = `${activeIndex + 1} / ${carouselSlides.length}`;
    }
  };

  carouselButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const direction = button.dataset.direction === "next" ? 1 : -1;
      showSlide(activeIndex + direction);
    });
  });

  carouselDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      showSlide(Number(dot.dataset.slide));
    });
  });

  showSlide(activeIndex);

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const shouldAutoplay =
    carousel.dataset.autoplay !== "false" &&
    !prefersReducedMotion &&
    carouselSlides.length > 1;

  if (shouldAutoplay) {
    // Only announce slide changes the visitor made, not autoplay ticks.
    carouselCounter?.setAttribute("aria-live", "off");

    let intervalId = setInterval(() => {
      showSlide(activeIndex + 1);
    }, 5000);

    const controls = carousel.querySelector(".carousel-controls");

    if (controls) {
      const pauseButton = document.createElement("button");
      pauseButton.type = "button";
      pauseButton.className = "carousel-button carousel-pause";
      pauseButton.textContent = "⏸";
      pauseButton.setAttribute("aria-label", "Pause slideshow");

      pauseButton.addEventListener("click", () => {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
          pauseButton.textContent = "▶";
          pauseButton.setAttribute("aria-label", "Play slideshow");
          carouselCounter?.setAttribute("aria-live", "polite");
        } else {
          intervalId = setInterval(() => {
            showSlide(activeIndex + 1);
          }, 5000);
          pauseButton.textContent = "⏸";
          pauseButton.setAttribute("aria-label", "Pause slideshow");
          carouselCounter?.setAttribute("aria-live", "off");
        }
      });

      controls.appendChild(pauseButton);
    }
  }
});
