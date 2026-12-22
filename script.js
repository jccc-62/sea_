/* ==============================
   手機版導覽列
============================== */

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("active");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "關閉選單" : "開啟選單"
    );

    menuToggle.textContent = isOpen ? "✕" : "☰";
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("active");

      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "開啟選單");

      menuToggle.textContent = "☰";
    });
  });
}


/* ==============================
   活動照片輪播
   七張照片、七個圓點
   固定顯示兩張
   每 4 秒切換一張
   滑鼠移入暫停
   支援循環切換
============================== */

const eventCarousel = document.querySelector(".event-carousel");
const eventTrack = document.querySelector(".event-track");

const eventCards = Array.from(
  document.querySelectorAll(".event-track .event-card")
);

const dots = Array.from(
  document.querySelectorAll(".dots .dot")
);

let currentIndex = 0;
let physicalIndex = 1;
let carouselMoving = false;
let autoPlayTimer = null;
let isHovering = false;

if (
  eventCarousel &&
  eventTrack &&
  eventCards.length > 0 &&
  dots.length === eventCards.length
) {
  const totalCards = eventCards.length;

  // 複製最後一張，放在最前面
  const lastClone = eventCards[totalCards - 1].cloneNode(true);

  // 複製第一張，放在最後面
  const firstClone = eventCards[0].cloneNode(true);

  lastClone.classList.add("carousel-clone");
  firstClone.classList.add("carousel-clone");

  eventTrack.insertBefore(lastClone, eventCards[0]);
  eventTrack.appendChild(firstClone);


  // 計算每次移動一張照片的距離
  function getMoveDistance() {
    const firstCard = eventTrack.children[0];

    if (!firstCard) return 0;

    const cardWidth = firstCard.getBoundingClientRect().width;

    const trackStyle = window.getComputedStyle(eventTrack);

    const gap =
      parseFloat(trackStyle.columnGap) ||
      parseFloat(trackStyle.gap) ||
      0;

    return cardWidth + gap;
  }


  // 更新照片位置及圓點
  function updateCarousel() {
    const moveDistance = getMoveDistance();

    eventTrack.style.transform =
      `translateX(-${physicalIndex * moveDistance}px)`;

    dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === currentIndex);

      dot.setAttribute(
        "aria-current",
        index === currentIndex ? "true" : "false"
      );
    });
  }


  // 無動畫重新定位
  function resetCarouselPosition(index) {
    eventTrack.style.transition = "none";

    physicalIndex = index;

    updateCarousel();

    void eventTrack.offsetHeight;

    requestAnimationFrame(() => {
      eventTrack.style.transition = "";
      carouselMoving = false;
    });
  }


  // 切換至下一張
  function goToNext() {
    if (carouselMoving) return;

    carouselMoving = true;

    currentIndex++;

    if (currentIndex >= totalCards) {
      currentIndex = 0;
      physicalIndex = totalCards + 1;
    } else {
      physicalIndex++;
    }

    updateCarousel();
  }


  // 切換至上一張
  function goToPrevious() {
    if (carouselMoving) return;

    carouselMoving = true;

    currentIndex--;

    if (currentIndex < 0) {
      currentIndex = totalCards - 1;
      physicalIndex = 0;
    } else {
      physicalIndex--;
    }

    updateCarousel();
  }


  // 動畫結束後處理循環位置
  eventTrack.addEventListener("transitionend", event => {
    if (
      event.target !== eventTrack ||
      event.propertyName !== "transform"
    ) {
      return;
    }

    if (physicalIndex === 0) {
      resetCarouselPosition(totalCards);
    } else if (physicalIndex === totalCards + 1) {
      resetCarouselPosition(1);
    } else {
      carouselMoving = false;
    }
  });


  // 七個圓點手動切換
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      if (carouselMoving || index === currentIndex) return;

      carouselMoving = true;

      if (
        currentIndex === totalCards - 1 &&
        index === 0
      ) {
        physicalIndex = totalCards + 1;
      } else if (
        currentIndex === 0 &&
        index === totalCards - 1
      ) {
        physicalIndex = 0;
      } else {
        physicalIndex = index + 1;
      }

      currentIndex = index;

      updateCarousel();

      // 手動操作後重新計算自動播放時間
      restartAutoPlay();
    });
  });


  // 自動播放
  function startAutoPlay() {
    stopAutoPlay();

    if (isHovering || document.hidden) return;

    autoPlayTimer = setInterval(() => {
      if (!carouselMoving && !isHovering && !document.hidden) {
        goToNext();
      }
    }, 4000);
  }


  // 停止自動播放
  function stopAutoPlay() {
    if (autoPlayTimer !== null) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }


  // 重新開始自動播放
  function restartAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
  }


  // 滑鼠移入暫停
  eventCarousel.addEventListener("mouseenter", () => {
    isHovering = true;
    stopAutoPlay();
  });


  // 滑鼠移開繼續
  eventCarousel.addEventListener("mouseleave", () => {
    isHovering = false;
    startAutoPlay();
  });


  // 切換分頁時暫停，回到分頁後繼續
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAutoPlay();
    } else {
      startAutoPlay();
    }
  });


  // 螢幕尺寸改變時重新計算位置
  let resizeTimer = null;

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
      eventTrack.style.transition = "none";

      updateCarousel();

      void eventTrack.offsetHeight;

      eventTrack.style.transition = "";

      carouselMoving = false;
    }, 100);
  });


  // 初始位置
  updateCarousel();

  // 啟動自動播放
  startAutoPlay();
}


/* ==============================
   YouTube 自動播放與暫停
============================== */

const youtubePlayers = [
  {
    playerId: "mainPlayer",
    iframeId: "mainYoutube"
  },
  {
    playerId: "technologyYoutubePlayer",
    iframeId: "technologyYoutube"
  },
  {
    playerId: "fisheriesPlayer",
    iframeId: "fisheriesYoutube"
  }
];

const initializedPlayers = new Set();


function setupYouTubeAutoPlay(playerId, iframeId) {
  const container = document.getElementById(playerId);
  const iframe = document.getElementById(iframeId);

  if (!container || !iframe) return;

  if (initializedPlayers.has(iframeId)) return;

  initializedPlayers.add(iframeId);

  const player = new YT.Player(iframe, {
    events: {
      onReady: function(event) {
        const videoPlayer = event.target;

        // 預設靜音
        videoPlayer.mute();

        // 不支援 IntersectionObserver 時不自動播放
        if (!("IntersectionObserver" in window)) return;

        const observer = new IntersectionObserver(
          entries => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                videoPlayer.mute();
                videoPlayer.playVideo();
              } else {
                videoPlayer.pauseVideo();
              }
            });
          },
          {
            threshold: 0.5
          }
        );

        observer.observe(container);
      }
    }
  });
}


/* ==============================
   初始化所有 YouTube 影片
============================== */

function initializeYouTubePlayers() {
  if (!window.YT || !window.YT.Player) return;

  youtubePlayers.forEach(item => {
    setupYouTubeAutoPlay(
      item.playerId,
      item.iframeId
    );
  });
}


/* ==============================
   YouTube API 載入完成
============================== */

const previousYouTubeCallback =
  window.onYouTubeIframeAPIReady;

window.onYouTubeIframeAPIReady = function() {
  if (typeof previousYouTubeCallback === "function") {
    previousYouTubeCallback();
  }

  initializeYouTubePlayers();
};


/* ==============================
   載入 YouTube IFrame API
============================== */

if (window.YT && window.YT.Player) {
  initializeYouTubePlayers();

} else if (
  !document.querySelector(
    'script[src="https://www.youtube.com/iframe_api"]'
  )
) {
  const youtubeScript = document.createElement("script");

  youtubeScript.src =
    "https://www.youtube.com/iframe_api";

  youtubeScript.async = true;

  document.head.appendChild(youtubeScript);
}