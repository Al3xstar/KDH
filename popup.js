"use strict";

(function () {
  const IMG = [
    "https://www.image2url.com/r2/default/images/1785784031351-1c175e6d-55a2-4518-9c55-b176180f3ba9.png",
    "https://www.image2url.com/r2/default/images/1785784064177-d0473d13-17f7-4dd5-a6b5-62a5d0b05960.png",
    "https://www.image2url.com/r2/default/images/1785784092063-48dc414d-91ea-496a-85ff-6a92e60f6ea0.png"
  ];

  const DELAY_KEY = "popup_delay_1h";
  const SLIDER_INTERVAL = 7000;
  const STYLE_ID = "kudahoki88-popup-style-v3-bottom-center";
  const POPUP_ID = "kudahoki88-popup";
  const OVERLAY_ID = "kudahoki88-popup-overlay";

  let popupCreated = false;
  let currentIndex = 0;
  let sliderTimer = null;
  let changingSlide = false;

  /* ==============================
     CEK HALAMAN
  ============================== */

  function isAllowedPage() {
    const path = location.pathname
      .replace(/\/+$/, "")
      .toLowerCase();

    return (
      path === "" ||
      path === "/" ||
      path.includes("home")
    );
  }

  function canShowPopup() {
    if (!isAllowedPage()) return false;

    const lastClosed = Number(
      localStorage.getItem(DELAY_KEY) || 0
    );

    return !(
      lastClosed &&
      Date.now() - lastClosed < 3600000
    );
  }

  /* ==============================
     PRELOAD SEMUA GAMBAR
  ============================== */

  function preloadImages() {
    return Promise.all(
      IMG.map(function (url) {
        return new Promise(function (resolve) {
          const preload = new Image();
          preload.decoding = "async";

          preload.onload = function () {
            if (typeof preload.decode === "function") {
              preload
                .decode()
                .catch(function () {})
                .finally(resolve);
            } else {
              resolve();
            }
          };

          preload.onerror = resolve;
          preload.src = url;

          if (preload.complete && preload.naturalWidth > 0) {
            if (typeof preload.decode === "function") {
              preload
                .decode()
                .catch(function () {})
                .finally(resolve);
            } else {
              resolve();
            }
          }
        });
      })
    );
  }

  /* ==============================
     CSS
  ============================== */

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;

    style.textContent = `
      @keyframes kudahoki88FadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      @keyframes kudahoki88FadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
      }

      @keyframes kudahoki88PopupEnterFromBottomV3 {
        from {
          transform: translate3d(0, 115vh, 0);
          opacity: 0;
        }
        to {
          transform: translate3d(0, 0, 0);
          opacity: 1;
        }
      }

      @keyframes kudahoki88PopupExitToBottomV3 {
        from {
          transform: translate3d(0, 0, 0);
          opacity: 1;
        }
        to {
          transform: translate3d(0, 115vh, 0);
          opacity: 0;
        }
      }

      @keyframes kudahoki88Shine {
        0% { left: -40%; }
        100% { left: 125%; }
      }

      #${OVERLAY_ID} {
        position: fixed;
        inset: 0;
        z-index: 2147483646;
        background:
          linear-gradient(
            180deg,
            rgba(12, 10, 3, .48),
            rgba(0, 0, 0, .9)
          );
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        animation: kudahoki88FadeIn .35s ease forwards;
      }

      #${OVERLAY_ID}.fade-out {
        animation: kudahoki88FadeOut .35s ease forwards;
      }

      #${POPUP_ID} {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        gap: 10px;
        padding: 12px;
        box-sizing: border-box;
        background: transparent;
        overflow-y: auto;
        transform: translate3d(0, 115vh, 0);
        opacity: 0;
        animation:
          kudahoki88PopupEnterFromBottomV3 .82s
          cubic-bezier(.22, .86, .32, 1)
          forwards;
        will-change: transform, opacity;
      }

      #${POPUP_ID}.exit-down-v3 {
        animation:
          kudahoki88PopupExitToBottomV3 .72s
          cubic-bezier(.55, .05, .25, 1)
          forwards;
        pointer-events: none;
      }

      #kudahoki88-popup-box {
        position: relative;
        animation: none;
        filter: none !important;
        box-shadow: none !important;
        background: transparent !important;
        border: none !important;
      }

      #kudahoki88-close {
        position: absolute;
        top: -12px;
        right: -12px;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background:
          linear-gradient(
            180deg,
            #d4af37,
            #4a3608 60%,
            #090909
          );
        color: #fff;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        z-index: 9999;
        border: 1px solid #f3d77a;
        box-shadow:
          0 0 16px rgba(212, 175, 55, .72);
      }

      #kudahoki88-image-stage {
        position: relative;
        display: grid;
        place-items: center;
        max-width: 92vw;
        max-height: 58vh;
        overflow: hidden;
        background: transparent !important;
      }

      #kudahoki88-popup-img,
      #kudahoki88-popup-img-next {
        grid-area: 1 / 1;
        display: block;
        max-width: 92vw;
        max-height: 58vh;
        width: auto;
        height: auto;
        object-fit: contain;
        border-radius: 0;
        box-shadow: none !important;
        filter: none !important;
        background: transparent !important;
        border: none !important;
        will-change: transform, opacity;
      }

      #kudahoki88-popup-img {
        position: relative;
        z-index: 1;
        opacity: 1;
        transform: translateX(0);
      }

      #kudahoki88-popup-img-next {
        position: relative;
        z-index: 2;
        opacity: 0;
        transform: translateX(100%);
        pointer-events: none;
      }

      #kudahoki88-popup-img-next.slide-rtl {
        opacity: 1;
        transform: translateX(0);
        transition:
          transform .7s cubic-bezier(.22, .8, .28, 1),
          opacity .3s ease;
      }

      #kudahoki88-popup-img.slide-old-left {
        opacity: .28;
        transform: translateX(-18%);
        transition:
          transform .7s cubic-bezier(.22, .8, .28, 1),
          opacity .55s ease;
      }

      .kudahoki88-nav {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 1px solid #f3d77a;
        background:
          linear-gradient(
            180deg,
            #b8860b,
            #2b2108
          );
        color: #fff;
        font-size: 24px;
        font-weight: 900;
        cursor: pointer;
        z-index: 9998;
        line-height: 22px;
        box-shadow:
          0 0 14px rgba(212, 175, 55, .55);
      }

      #kudahoki88-prev {
        left: 8px;
      }

      #kudahoki88-next {
        right: 8px;
      }

      #kudahoki88-dots {
        position: absolute;
        left: 50%;
        bottom: 10px;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        z-index: 9998;
        padding: 5px 8px;
        border-radius: 20px;
        background: rgba(0, 0, 0, .25);
      }

      .kudahoki88-dot {
        width: 8px;
        height: 8px;
        min-width: 8px;
        border-radius: 50%;
        border: none;
        background: rgba(255, 255, 255, .5);
        padding: 0;
        cursor: pointer;
        transition:
          transform .2s ease,
          background .2s ease;
      }

      .kudahoki88-dot.active {
        background: #d4af37;
        transform: scale(1.3);
        box-shadow: 0 0 10px #d4af37;
      }

      #kudahoki88-title {
        font-weight: 900;
        font-size: 16px;
        color: #f7e7a9;
        letter-spacing: 2px;
        text-shadow:
          0 0 10px rgba(212, 175, 55, .92),
          0 0 25px rgba(212, 175, 55, .55);
      }

      .kudahoki88-gif-row {
        display: flex;
        gap: 10px;
        justify-content: center;
        align-items: center;
      }

      .kudahoki88-gif-box {
        position: relative;
        width: 90px;
      }

      .kudahoki88-gif-box img {
        display: block;
        width: 100%;
        border-radius: 12px;
        pointer-events: none;
        box-shadow:
          0 0 10px rgba(212, 175, 55, .38);
      }

      .kudahoki88-btn-row {
        width: 310px;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
        justify-content: center;
        margin-top: 2px;
      }

      .kudahoki88-btn,
      .kudahoki88-ok {
        position: relative;
        overflow: hidden;
        cursor: pointer;
        text-align: center;
        font-weight: 900;
        color: #fff !important;
        transition:
          transform .18s ease,
          filter .18s ease;
      }

      .kudahoki88-btn {
        width: 148px;
        padding: 12px 0;
        border-radius: 15px;
        font-size: 12px;
        white-space: nowrap;
        text-decoration: none;
        letter-spacing: .5px;
        background:
          linear-gradient(
            180deg,
            #d4af37 0%,
            #9b7408 30%,
            #3b2c07 70%,
            #090909 100%
          );
        border: 1px solid #f3d77a;
        box-shadow:
          0 0 12px rgba(212, 175, 55, .72),
          0 0 28px rgba(212, 175, 55, .4),
          0 9px 22px rgba(0, 0, 0, .55),
          inset 0 1px 0 rgba(255, 255, 255, .2);
      }

      .kudahoki88-ok {
        width: 120px;
        padding: 11px 0;
        border-radius: 14px;
        font-size: 14px;
        background:
          linear-gradient(
            180deg,
            #d4af37 0%,
            #9b7408 38%,
            #3b2c07 75%,
            #090909 100%
          );
        border: 1px solid #f7e7a9;
        box-shadow:
          0 0 12px rgba(212, 175, 55, .82),
          0 0 25px rgba(212, 175, 55, .45),
          0 8px 20px rgba(0, 0, 0, .5),
          inset 0 1px 0 rgba(255, 255, 255, .2);
      }

      .kudahoki88-btn:hover,
      .kudahoki88-ok:hover {
        transform: scale(1.045);
        filter: brightness(1.18);
      }

      .kudahoki88-btn:active,
      .kudahoki88-ok:active {
        transform: scale(.96);
      }

      .kudahoki88-btn::before,
      .kudahoki88-ok::before {
        content: "";
        position: absolute;
        top: 0;
        left: -40%;
        width: 25%;
        height: 100%;
        background:
          linear-gradient(
            120deg,
            rgba(255, 255, 255, 0),
            rgba(255, 236, 160, .95),
            rgba(255, 255, 255, 0)
          );
        transform: skewX(-25deg);
        animation: kudahoki88Shine 2s infinite;
      }

      @media (max-width: 768px) {
        #${POPUP_ID} {
          gap: 8px;
        }

        #kudahoki88-image-stage,
        #kudahoki88-popup-img,
        #kudahoki88-popup-img-next {
          max-width: 94vw;
          max-height: 55vh;
        }

        .kudahoki88-gif-box {
          width: 78px;
        }

        .kudahoki88-btn-row {
          width: 310px;
          gap: 8px;
        }

        .kudahoki88-btn {
          width: 148px;
          font-size: 12px;
          padding: 11px 0;
        }

        .kudahoki88-ok {
          width: 115px;
          font-size: 13px;
          padding: 10px 0;
        }
      }
    `;

    document.head.appendChild(style);
  }

  /* ==============================
     BUAT POPUP
  ============================== */

  async function createPopup() {
    if (
      popupCreated ||
      !canShowPopup() ||
      !document.body
    ) {
      return;
    }

    popupCreated = true;
    injectStyle();

    await preloadImages();

    const overlay = document.createElement("div");
    overlay.id = OVERLAY_ID;

    const popup = document.createElement("div");
    popup.id = POPUP_ID;

    popup.innerHTML = `
      <div id="kudahoki88-popup-box">

        <div id="kudahoki88-close" title="Tutup">
          ✕
        </div>

        <button
          type="button"
          class="kudahoki88-nav"
          id="kudahoki88-prev"
          aria-label="Gambar sebelumnya"
        >
          ‹
        </button>

        <div id="kudahoki88-image-stage">
          <img
            id="kudahoki88-popup-img"
            src="${IMG[0]}"
            alt="Dirgahayu Indonesia Slide 1"
          >

          <img
            id="kudahoki88-popup-img-next"
            src=""
            alt=""
            aria-hidden="true"
          >
        </div>

        <button
          type="button"
          class="kudahoki88-nav"
          id="kudahoki88-next"
          aria-label="Gambar berikutnya"
        >
          ›
        </button>

        <div id="kudahoki88-dots"></div>
      </div>

      <div id="kudahoki88-title">
        DIRGAHAYU INDONESIA
      </div>

      <div class="kudahoki88-gif-row">

        <div class="kudahoki88-gif-box">
          <img
            src="https://www.image2url.com/r2/default/gifs/1776202907511-66e0b111-777d-4ebe-913e-e96b5c3cbe5f.gif"
            alt="Starlight Princess"
          >
        </div>

        <div class="kudahoki88-gif-box">
          <img
            src="https://www.image2url.com/r2/default/gifs/1784829809669-8e602d39-2842-4aa9-97c3-48381ca2780f.gif"
            alt="Dirgahayu Indonesia"
          >
        </div>

        <div class="kudahoki88-gif-box">
          <img
            src="https://www.image2url.com/r2/default/gifs/1776203611749-4994e8c2-bf51-4a8e-8d21-1a0732c86ff7.gif"
            alt="Lucky Neko"
          >
        </div>

      </div>

      <div class="kudahoki88-btn-row">

        <a
          class="kudahoki88-btn"
          href="https://goviplink.live/livescore"
          target="_blank"
          rel="noopener noreferrer"
        >
          LIVE SCORE
        </a>

        <a
          class="kudahoki88-btn"
          href="https://goviplink.live/rtp-kudahoki88"
          target="_blank"
          rel="noopener noreferrer"
        >
          RTP
        </a>

        <button
          type="button"
          class="kudahoki88-ok"
          id="kudahoki88-ok"
        >
          OK
        </button>

      </div>
    `;

    document.body.appendChild(overlay);
    document.body.appendChild(popup);

    const sliderImage =
      document.getElementById("kudahoki88-popup-img");

    const nextSliderImage =
      document.getElementById("kudahoki88-popup-img-next");

    const dotsContainer =
      document.getElementById("kudahoki88-dots");

    /* ==============================
       DOT SLIDER
    ============================== */

    function renderDots() {
      dotsContainer.innerHTML = "";

      IMG.forEach(function (_, imageIndex) {
        const dot = document.createElement("button");

        dot.type = "button";
        dot.className =
          "kudahoki88-dot" +
          (imageIndex === currentIndex ? " active" : "");

        dot.setAttribute(
          "aria-label",
          "Tampilkan gambar " + (imageIndex + 1)
        );

        dot.addEventListener("click", function () {
          changeSlide(imageIndex);
          resetSliderTimer();
        });

        dotsContainer.appendChild(dot);
      });
    }

    /* ==============================
       SLIDE KANAN KE KIRI
    ============================== */

    function changeSlide(newIndex) {
      if (
        changingSlide ||
        newIndex < 0 ||
        newIndex >= IMG.length ||
        newIndex === currentIndex
      ) {
        return;
      }

      changingSlide = true;

      nextSliderImage.classList.remove("slide-rtl");
      sliderImage.classList.remove("slide-old-left");

      nextSliderImage.src = IMG[newIndex];
      nextSliderImage.alt =
        "Dirgahayu Indonesia Slide " + (newIndex + 1);

      nextSliderImage.style.transition = "none";
      nextSliderImage.style.opacity = "0";
      nextSliderImage.style.transform =
        "translateX(100%)";

      void nextSliderImage.offsetWidth;

      nextSliderImage.style.transition = "";
      nextSliderImage.style.opacity = "";
      nextSliderImage.style.transform = "";

      sliderImage.classList.add("slide-old-left");
      nextSliderImage.classList.add("slide-rtl");

      let finished = false;

      function finishSlide() {
        if (finished) return;
        finished = true;

        nextSliderImage.removeEventListener(
          "transitionend",
          handleTransitionEnd
        );

        currentIndex = newIndex;

        sliderImage.src = IMG[currentIndex];
        sliderImage.alt =
          "Dirgahayu Indonesia Slide " +
          (currentIndex + 1);

        sliderImage.classList.remove("slide-old-left");
        sliderImage.style.transition = "none";
        sliderImage.style.opacity = "1";
        sliderImage.style.transform = "translateX(0)";

        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            nextSliderImage.style.transition = "none";
            nextSliderImage.classList.remove("slide-rtl");
            nextSliderImage.style.opacity = "0";
            nextSliderImage.style.transform =
              "translateX(100%)";
            nextSliderImage.src = "";
            nextSliderImage.alt = "";

            requestAnimationFrame(function () {
              sliderImage.style.transition = "";
              sliderImage.style.opacity = "";
              sliderImage.style.transform = "";

              nextSliderImage.style.transition = "";
              nextSliderImage.style.opacity = "";
              nextSliderImage.style.transform = "";

              changingSlide = false;
            });
          });
        });

        renderDots();
      }

      function handleTransitionEnd(event) {
        if (
          event.target === nextSliderImage &&
          event.propertyName === "transform"
        ) {
          finishSlide();
        }
      }

      nextSliderImage.addEventListener(
        "transitionend",
        handleTransitionEnd
      );

      window.setTimeout(finishSlide, 900);
    }

    function nextSlide() {
      const nextIndex =
        (currentIndex + 1) % IMG.length;

      changeSlide(nextIndex);
    }

    function previousSlide() {
      const previousIndex =
        (currentIndex - 1 + IMG.length) % IMG.length;

      changeSlide(previousIndex);
    }

    function startSliderTimer() {
      clearInterval(sliderTimer);

      sliderTimer = setInterval(function () {
        nextSlide();
      }, SLIDER_INTERVAL);
    }

    function resetSliderTimer() {
      startSliderTimer();
    }

    /* ==============================
       TUTUP POPUP
    ============================== */

    function closePopup() {
      clearInterval(sliderTimer);

      // Paksa animasi keluar selalu bergerak KE BAWAH.
      popup.classList.remove(
        "pull-up",
        "pull-down",
        "exit-down-v2",
        "exit-down-v3"
      );
      void popup.offsetWidth;
      popup.classList.add("exit-down-v3");
      overlay.classList.add("fade-out");

      localStorage.setItem(
        DELAY_KEY,
        String(Date.now())
      );

      setTimeout(function () {
        popup.remove();
        overlay.remove();
        popupCreated = false;
      }, 760);
    }

    /* ==============================
       EVENT
    ============================== */

    document
      .getElementById("kudahoki88-next")
      .addEventListener("click", function () {
        nextSlide();
        resetSliderTimer();
      });

    document
      .getElementById("kudahoki88-prev")
      .addEventListener("click", function () {
        previousSlide();
        resetSliderTimer();
      });

    document
      .getElementById("kudahoki88-close")
      .addEventListener("click", closePopup);

    document
      .getElementById("kudahoki88-ok")
      .addEventListener("click", closePopup);

    renderDots();
    startSliderTimer();
  }

  /* ==============================
     INIT
  ============================== */

  function init() {
    let retry = 0;

    const checkBody = setInterval(function () {
      createPopup();
      retry++;

      if (popupCreated || retry >= 40) {
        clearInterval(checkBody);
      }
    }, 500);
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      init,
      { once: true }
    );
  } else {
    init();
  }
})();
