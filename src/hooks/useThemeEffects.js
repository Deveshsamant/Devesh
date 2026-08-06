import { useEffect } from 'react';

const noop = () => {};

const useThemeEffects = (currentTheme, enabled = true) => {
  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    cleanupThemeEffects();

    let cleanupEffect = noop;

    switch (currentTheme) {
      case 'rainy-thunderbolt':
        createRaindrops();
        cleanupEffect = createLightningFlashes();
        break;
      case 'winter-wonderland':
        createSnowflakes();
        break;
      case 'autumn-season':
        createFallingLeaves();
        break;
      case 'summer-on-beach':
        createSummerSun();
        break;
      case 'spring-bloom':
        createFallingPetals();
        break;
      case 'starry-night':
        createStarryNight();
        break;
      default:
        break;
    }

    return () => {
      cleanupEffect();
      cleanupThemeEffects();
    };
  }, [currentTheme, enabled]);
};

function cleanupThemeEffects() {
  const rainContainer = document.getElementById('rain-container');
  const lightningFlash = document.getElementById('lightning-flash');
  const snowContainer = document.getElementById('snow-container');
  const leavesContainer = document.getElementById('leaves-container');
  const sunRaysContainer = document.getElementById('sun-rays-container');
  const petalsContainer = document.getElementById('petals-container');
  const starsContainer = document.getElementById('stars-container');
  const moonElement = document.querySelector('.moon');

  if (rainContainer) {
    rainContainer.remove();
  }

  if (lightningFlash) {
    lightningFlash.remove();
  }

  if (snowContainer) {
    snowContainer.remove();
  }

  if (leavesContainer) {
    leavesContainer.remove();
  }

  if (sunRaysContainer) {
    sunRaysContainer.remove();
  }

  if (petalsContainer) {
    petalsContainer.remove();
  }

  if (starsContainer) {
    starsContainer.remove();
  }

  if (moonElement?.parentNode) {
    moonElement.parentNode.removeChild(moonElement);
  }
}

function createRaindrops() {
  const existingRainContainer = document.getElementById('rain-container');
  if (existingRainContainer) {
    existingRainContainer.remove();
  }

  const rainContainer = document.createElement('div');
  rainContainer.id = 'rain-container';
  rainContainer.className = 'rain-container';
  document.body.appendChild(rainContainer);

  const raindropCount = 150;
  for (let i = 0; i < raindropCount; i++) {
    const raindrop = document.createElement('div');
    raindrop.className = 'rain-drop';

    const leftPos = Math.random() * 100;
    const animationDuration = 0.5 + Math.random() * 1.5;
    const animationDelay = Math.random() * 5;
    const opacity = 0.3 + Math.random() * 0.7;

    raindrop.style.left = `${leftPos}%`;
    raindrop.style.animationDuration = `${animationDuration}s`;
    raindrop.style.animationDelay = `${animationDelay}s`;
    raindrop.style.opacity = opacity;

    rainContainer.appendChild(raindrop);
  }
}

function createLightningFlashes() {
  const existingLightning = document.getElementById('lightning-flash');
  if (existingLightning) {
    existingLightning.remove();
  }

  const lightning = document.createElement('div');
  lightning.id = 'lightning-flash';
  lightning.className = 'lightning-flash';
  document.body.appendChild(lightning);

  let isDisposed = false;
  const timeoutIds = new Set();

  const scheduleTimeout = (callback, delay) => {
    const timeoutId = window.setTimeout(() => {
      timeoutIds.delete(timeoutId);

      if (!isDisposed) {
        callback();
      }
    }, delay);

    timeoutIds.add(timeoutId);
  };

  const triggerLightning = () => {
    lightning.style.animation = 'none';

    scheduleTimeout(() => {
      lightning.style.animation = 'lightning 0.6s ease-out';
    }, 10);

    const nextFlash = 5000 + Math.random() * 15000;
    scheduleTimeout(triggerLightning, nextFlash);
  };

  scheduleTimeout(triggerLightning, 3000);

  return () => {
    isDisposed = true;
    timeoutIds.forEach((timeoutId) => window.clearTimeout(timeoutId));
    timeoutIds.clear();
  };
}

function createSnowflakes() {
  const existingSnowContainer = document.getElementById('snow-container');
  if (existingSnowContainer) {
    existingSnowContainer.remove();
  }

  const snowContainer = document.createElement('div');
  snowContainer.id = 'snow-container';
  snowContainer.className = 'snow-container';
  document.body.appendChild(snowContainer);

  const snowflakeCount = 100;
  for (let i = 0; i < snowflakeCount; i++) {
    const snowflake = document.createElement('div');
    snowflake.className = 'snowflake';

    const leftPos = Math.random() * 100;
    const animationDuration = 5 + Math.random() * 10;
    const animationDelay = Math.random() * 5;
    const opacity = 0.3 + Math.random() * 0.7;
    const size = 3 + Math.random() * 6;

    snowflake.style.left = `${leftPos}%`;
    snowflake.style.animationDuration = `${animationDuration}s`;
    snowflake.style.animationDelay = `${animationDelay}s`;
    snowflake.style.opacity = opacity;
    snowflake.style.width = `${size}px`;
    snowflake.style.height = `${size}px`;

    snowContainer.appendChild(snowflake);
  }
}

function createFallingLeaves() {
  const existingLeavesContainer = document.getElementById('leaves-container');
  if (existingLeavesContainer) {
    existingLeavesContainer.remove();
  }

  const leavesContainer = document.createElement('div');
  leavesContainer.id = 'leaves-container';
  leavesContainer.className = 'leaves-container';
  document.body.appendChild(leavesContainer);

  const leafCount = 80;
  for (let i = 0; i < leafCount; i++) {
    const leaf = document.createElement('div');
    leaf.className = 'leaf';

    const leftPos = Math.random() * 100;
    const animationDuration = 6 + Math.random() * 12;
    const animationDelay = Math.random() * 5;
    const opacity = 0.4 + Math.random() * 0.6;
    const size = 8 + Math.random() * 12;

    leaf.style.left = `${leftPos}%`;
    leaf.style.animationDuration = `${animationDuration}s`;
    leaf.style.animationDelay = `${animationDelay}s`;
    leaf.style.opacity = opacity;
    leaf.style.width = `${size}px`;
    leaf.style.height = `${size}px`;

    leavesContainer.appendChild(leaf);
  }
}

function createSummerSun() {
  const existingSunContainer = document.getElementById('sun-rays-container');
  if (existingSunContainer) {
    existingSunContainer.remove();
  }

  const sunRaysContainer = document.createElement('div');
  sunRaysContainer.id = 'sun-rays-container';
  sunRaysContainer.className = 'sun-rays-container';
  document.body.appendChild(sunRaysContainer);

  const sun = document.createElement('div');
  sun.className = 'sun';
  sunRaysContainer.appendChild(sun);
}

function createFallingPetals() {
  const existingPetalsContainer = document.getElementById('petals-container');
  if (existingPetalsContainer) {
    existingPetalsContainer.remove();
  }

  const petalsContainer = document.createElement('div');
  petalsContainer.id = 'petals-container';
  petalsContainer.className = 'petals-container';
  document.body.appendChild(petalsContainer);

  const petalCount = 80;
  for (let i = 0; i < petalCount; i++) {
    const petal = document.createElement('div');
    petal.className = 'petal';

    const leftPos = Math.random() * 100;
    const animationDuration = 10 + Math.random() * 15;
    const animationDelay = Math.random() * 5;
    const opacity = 0.4 + Math.random() * 0.6;
    const size = 8 + Math.random() * 10;
    const colorVariations = ['#ffb6c1', '#ffc0cb', '#ffb6c1', '#ff69b4', '#dda0dd'];
    const randomColor = colorVariations[Math.floor(Math.random() * colorVariations.length)];

    petal.style.left = `${leftPos}%`;
    petal.style.animationDuration = `${animationDuration}s`;
    petal.style.animationDelay = `${animationDelay}s`;
    petal.style.opacity = opacity;
    petal.style.width = `${size}px`;
    petal.style.height = `${size}px`;
    petal.style.backgroundColor = randomColor;

    petalsContainer.appendChild(petal);
  }
}

function createStarryNight() {
  const existingStarsContainer = document.getElementById('stars-container');
  if (existingStarsContainer) {
    existingStarsContainer.remove();
  }

  const starsContainer = document.createElement('div');
  starsContainer.id = 'stars-container';
  starsContainer.className = 'stars-container';
  document.body.appendChild(starsContainer);

  const starCount = 150;
  for (let i = 0; i < starCount; i++) {
    const star = document.createElement('div');
    star.className = 'star-night';

    const leftPos = Math.random() * 100;
    const topPos = Math.random() * 100;
    const animationDelay = Math.random() * 5;
    const opacity = 0.3 + Math.random() * 0.7;
    const size = 1 + Math.random() * 3;

    star.style.left = `${leftPos}%`;
    star.style.top = `${topPos}%`;
    star.style.animationDelay = `${animationDelay}s`;
    star.style.opacity = opacity;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;

    starsContainer.appendChild(star);
  }

  if (!document.querySelector('.moon')) {
    const moon = document.createElement('div');
    moon.className = 'moon';
    document.body.appendChild(moon);
  }
}

export default useThemeEffects;
