const toggleBtn = document.getElementById('toggle');
const statusDiv = document.getElementById('status');
const brightnessSlider = document.getElementById('brightness');
const brightnessValue = document.getElementById('brightnessValue');

let isDark = false;
let brightness = 90;  // Default

// Load saved states when popup opens
chrome.storage.local.get(['darkModeEnabled', 'brightnessLevel'], (result) => {
  isDark = result.darkModeEnabled || false;
  brightness = result.brightnessLevel || 90;
  
  // Set slider to saved value
  brightnessSlider.value = brightness;
  brightnessValue.textContent = brightness;
  
  updateStatus();
});

// Update slider display live
brightnessSlider.addEventListener('input', () => {
  brightness = parseInt(brightnessSlider.value);
  brightnessValue.textContent = brightness;
  
  // Save immediately
  chrome.storage.local.set({ brightnessLevel: brightness });
  
  // If dark mode is on, re-apply with new brightness
  if (isDark) {
    applyToCurrentTab();
  }
});

toggleBtn.addEventListener('click', () => {
  isDark = !isDark;
  chrome.storage.local.set({ darkModeEnabled: isDark });
  applyToCurrentTab();
  updateStatus();
});

function updateStatus() {
  statusDiv.textContent = isDark ? 'Dark Mode: ON' : 'Dark Mode: OFF';
  toggleBtn.textContent = isDark ? 'Turn OFF' : 'Turn ON';
}

function applyToCurrentTab() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id) {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: setDarkMode,
        args: [isDark, brightness]
      });
    }
  });
}

// This function runs inside the webpage
function setDarkMode(enable, brightValue) {
  const brightFilter = `brightness(${brightValue}%)`;
  const baseFilter = 'invert(100%) hue-rotate(180deg) contrast(95%)';
  
  if (enable) {
    document.documentElement.style.filter = `${baseFilter} ${brightFilter}`;

    // Re-invert media + apply same brightness
    const mediaSelector = 'img, video, canvas, picture, svg, [style*="background-image"]';
    const mediaElements = document.querySelectorAll(mediaSelector);
    mediaElements.forEach(el => {
      el.style.filter = `invert(100%) hue-rotate(180deg) brightness(${brightValue > 100 ? brightValue : 105}%)`;
    });

    const iframes = document.querySelectorAll('iframe');
    iframes.forEach(iframe => {
      iframe.style.filter = `invert(100%) hue-rotate(180deg) brightness(${brightValue > 100 ? brightValue : 105}%)`;
    });
  } else {
    document.documentElement.style.filter = '';
    const allMedia = document.querySelectorAll('img, video, canvas, picture, svg, iframe, [style*="background-image"]');
    allMedia.forEach(el => { el.style.filter = ''; });
  }
}