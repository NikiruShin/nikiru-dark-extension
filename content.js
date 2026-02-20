// content.js - Improved media handling
chrome.storage.local.get(['darkModeEnabled', 'brightnessLevel'], (result) => {
  if (result.darkModeEnabled) {
    const bright = result.brightnessLevel || 90;
    const baseFilter = 'invert(100%) hue-rotate(180deg) contrast(95%)';
    document.documentElement.style.filter = `${baseFilter} brightness(${bright}%)`;

    const mediaSelector = 'img, video, canvas, picture, svg, [style*="background-image"]';
    const mediaElements = document.querySelectorAll(mediaSelector);
    mediaElements.forEach(el => {
      el.style.filter = `invert(100%) hue-rotate(180deg) brightness(${bright > 100 ? bright : 105}%)`;
    });

    const iframes = document.querySelectorAll('iframe');
    iframes.forEach(iframe => {
      iframe.style.filter = `invert(100%) hue-rotate(180deg) brightness(${bright > 100 ? bright : 105}%)`;
    });
  }
});