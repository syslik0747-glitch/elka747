/**
 * Основной игровой движок
 */
const Game = {
  score: 0,
  clickPower: 1,
  autoScorePerSec: 0,
  cases: 3,
  isSpinning: false,

  SAVE_KEY: 'crazy_tree_data_v5',

  PRIZES: [
    { id: 'snow_100', name: '+100 ❄️', icon: '❄️', rarity: 'common', type: 'score', val: 100, weight: 14 },
    { id: 'snow_250', name: '+250 ❄️', icon: '❄️', rarity: 'common', type: 'score', val: 250, weight: 10 },
    { id: 'snow_1000', name: '+1000 ❄️', icon: '💰', rarity: 'rare', type: 'score', val: 1000, weight: 5 },
    { id: 'click_10', name: '+10 к клику', icon: '🧤', rarity: 'rare', type: 'click', val: 10, weight: 4 },
    { id: 'snow_5000', name: '+5000 ❄️', icon: '🎁', rarity: 'epic', type: 'score', val: 5000, weight: 2 },
    { id: 'cps_40', name: '+40/сек', icon: '⚡', rarity: 'epic', type: 'cps', val: 40, weight: 2 },
    { id: 'jackpot', name: '+25 000 ❄️', icon: '👑', rarity: 'legendary', type: 'score', val: 25000, weight: 0.7 },
    { id: 'double_click', name: 'КЛИК ×2!', icon: '✨', rarity: 'legendary', type: 'mult_click', val: 2, weight: 0.3 }
  ],

  init() {
    this.cacheDOM();
    this.initSplash();
    this.bindEvents();
    
    this.load();
    Shop.init(this.dom.upgradesContainer);
    Inventory.init();
    this.updateUI();

    // Автодоход
    setInterval(() => {
      if (this.autoScorePerSec > 0) {
        this.score += this.autoScorePerSec / 10;
        this.updateUI();
      }
    }, 100);

    // Падающий подарок раз в 15 секунд
    setInterval(() => this.dropGift(), 15000);

    // Снежинки
    setInterval(() => this.createSnowflake(), 300);

    // Автосохранение
    setInterval(() => this.save(), 4000);
  },

  cacheDOM() {
    this.dom = {
      scoreDisplay: document.getElementById('scoreDisplay'),
      cpsDisplay: document.getElementById('cpsDisplay'),
      treeBtn: document.getElementById('treeBtn'),
      clickArea: document.getElementById('clickArea'),
      shopSection: document.getElementById('shopSection'),
      upgradesContainer: document.getElementById('upgradesContainer'),
      casesCount: document.getElementById('casesCount'),
      openCaseBtn: document.getElementById('openCaseBtn'),
      resetSaveBtn: document.getElementById('resetSaveBtn'),
      tabTreeBtn: document.getElementById('tabTreeBtn'),
      tabShopBtn: document.getElementById('tabShopBtn'),
      rouletteModal: document.getElementById('rouletteModal'),
      rouletteTape: document.getElementById('rouletteTape'),
      rouletteWindow: document.getElementById('rouletteWindow'),
      winAnnouncement: document.getElementById('winAnnouncement'),
      closeRouletteBtn: document.getElementById('closeRouletteBtn'),
      splashScreen: document.getElementById('splashScreen'),
      progressBar: document.getElementById('progressBar'),
      progressText: document.getElementById('progressText')
    };
  },

  initSplash() {
    let curProg = 0;
    const lInt = setInterval(() => {
      curProg += 5;
      if (curProg >= 100) {
        clearInterval(lInt);
        this.dom.progressBar.style.width = '100%';
        this.dom.progressText.textContent = '100% — Готово!';
        setTimeout(() => this.dom.splashScreen.classList.add('hidden'), 250);
      } else {
        this.dom.progressBar.style.width = curProg + '%';
        this.dom.progressText.textContent = `Загрузка... ${curProg}%`;
      }
    }, 25);
  },

  bindEvents() {
    // Вкладки на мобильных устройствах
    this.dom.tabTreeBtn.onclick = () => {
      this.dom.tabTreeBtn.classList.add('active');
      this.dom.tabShopBtn.classList.remove('active');
      this.dom.clickArea.classList.add('active-tab');
      this.dom.shopSection.classList.remove('active-tab');
    };

    this.dom.tabShopBtn.onclick = () => {
      this.dom.tabShopBtn.classList.add('active');
      this.dom.tabTreeBtn.classList.remove('active');
      this.dom.shopSection.classList.add('active-tab');
      this.dom.clickArea.classList.remove('active-tab');
    };

    // Клик по ёлке
    this.dom.treeBtn.onclick = (e) => {
      this.score += this.clickPower;
      const x = e.clientX || window.innerWidth / 2;
      const y = e.clientY || window.innerHeight / 2;
      this.createFloatingText(x, y, `+${this.clickPower}`);
      this.addToy();
      this.updateUI();
    };

    // Открытие кейса
    this.dom.openCaseBtn.onclick = () => this.spinRoulette();
    this.dom.closeRouletteBtn.onclick = () => {
      this.dom.rouletteModal.classList.remove('active');
      this.isSpinning = false;
      this.updateUI();
    };

    // Сброс сохранения
    this.dom.resetSaveBtn.onclick = () => {
      if (!confirm('Сбросить игру и всю коллекцию техники?')) return;
      localStorage.removeItem(this.SAVE_KEY);
      location.reload();
    };
  },

  createFloatingText(x, y, text) {
    const rect = this.dom.clickArea.getBoundingClientRect();
    const span = document.createElement('span');
    span.className = 'floating-text';
    span.textContent = text;
    span.style.left = `${Math.max(10, x - rect.left - 15)}px`;
    span.style.top = `${Math.max(10, y - rect.top - 20)}px`;
    this.dom.clickArea.appendChild(span);
    setTimeout(() => span.remove(), 800);
  },

  addToy() {
    const tree = document.querySelector('.tree');
    if (tree.querySelectorAll('.toy').length > 15) return;
    const colors = ['#ff4d4d', '#ffd700', '#4da6ff', '#e600e6'];
    const toy = document.createElement('div');
    toy.className = 'toy';
    toy.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    toy.style.color = toy.style.backgroundColor;
    toy.style.left = `${40 + Math.random() * 110}px`;
    toy.style.top = `${30 + Math.random() * 170}px`;
    tree.appendChild(toy);
    setTimeout(() => toy.remove(), 2500);
  },

  dropGift() {
    if (document.querySelector('.dropped-gift')) return;
    const gift = document.createElement('div');
    gift.className = 'dropped-gift';
    gift.textContent = '🎁';
    gift.style.left = `${40 + Math.random() * 120}px`;
    gift.style.top = '10px';
    
    gift.onclick = (e) => {
      e.stopPropagation();
      this.cases++;
      this.createFloatingText(gift.getBoundingClientRect().left, gift.getBoundingClientRect().top, '+1 Кейс! 🎁');
      gift.remove();
      this.updateUI();
      this.save();
    };

    this.dom.clickArea.appendChild(gift);
    setTimeout(() => { if (gift.parentElement) gift.remove(); }, 8000);
  },

  pickPrize(pool) {
    const totalWeight = pool.reduce((sum, prize) => sum + prize.weight, 0);
    let roll = Math.random() * totalWeight;

    for (const prize of pool) {
      roll -= prize.weight;
      if (roll < 0) return prize;
    }
    return pool[pool.length - 1];
  },

  applyPrize(prize) {
    if (prize.type === 'item') {
      const result = Inventory.add(prize.itemId);
      if (!result) return 'Не удалось добавить предмет';
      return result.isNew
        ? `Новый предмет: ${prize.icon} ${prize.name}!`
        : `Повтор: ${prize.icon} ${prize.name} · Всего: ${result.count}`;
    }

    switch (prize.type) {
      case 'score':
        this.score += prize.val;
        break;
      case 'click':
        this.clickPower += prize.val;
        break;
      case 'cps':
        this.autoScorePerSec += prize.val;
        break;
      case 'mult_click':
        this.clickPower *= prize.val;
        break;
    }

    return `Вы получили: ${prize.name}!`;
  },

  spinRoulette() {
    if (this.cases <= 0 || this.isSpinning) return;

    this.isSpinning = true;
    this.cases--;

    const pool = [...this.PRIZES, ...Inventory.getPrizes()];
    const winPrize = this.pickPrize(pool);

    const resultText = this.applyPrize(winPrize);

    this.save();
    this.updateUI();

    const {
      rouletteModal,
      rouletteTape,
      rouletteWindow,
      winAnnouncement,
      closeRouletteBtn
    } = this.dom;

    rouletteModal.classList.add('active');
    winAnnouncement.textContent = 'Крутим барабан...';
    closeRouletteBtn.style.display = 'none';

    rouletteTape.style.transition = 'none';
    rouletteTape.style.transform = 'translateX(0px)';
    rouletteTape.replaceChildren();

    const totalCards = 45;
    const winningIndex = 35;

    for (let i = 0; i < totalCards; i++) {
      const prize = i === winningIndex ? winPrize : this.pickPrize(pool);

      const card = document.createElement('div');
      card.className = `prize-card rarity-${prize.rarity}`;

      const icon = document.createElement('div');
      icon.className = 'prize-icon';
      icon.textContent = prize.icon;

      const title = document.createElement('div');
      title.className = 'prize-title';
      title.textContent = prize.name;

      card.append(icon, title);
      rouletteTape.appendChild(card);
    }

    let finished = false;
    let finishTimer;

    const finish = () => {
      if (finished) return;
      finished = true;

      clearTimeout(finishTimer);
      rouletteTape.removeEventListener('transitionend', onTransitionEnd);

      winAnnouncement.textContent = resultText;
      closeRouletteBtn.style.display = 'inline-block';
      this.updateUI();
    };

    const onTransitionEnd = (event) => {
      if (event.target === rouletteTape && event.propertyName === 'transform') {
        finish();
      }
    };

    rouletteTape.addEventListener('transitionend', onTransitionEnd);
    finishTimer = setTimeout(finish, 4200);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (finished) return;

        const winningCard = rouletteTape.children[winningIndex];
        const targetOffset =
          winningCard.offsetLeft +
          winningCard.offsetWidth / 2 -
          rouletteWindow.clientWidth / 2;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (reducedMotion) {
          rouletteTape.style.transform = `translateX(${-targetOffset}px)`;
          finish();
          return;
        }

        rouletteTape.style.transition = 'transform 3.5s cubic-bezier(0.1, 0.9, 0.2, 1)';
        rouletteTape.style.transform = `translateX(${-targetOffset}px)`;
      });
    });
  },

  updateUI() {
    this.dom.scoreDisplay.textContent = `${Math.floor(this.score)} ❄️`;
    this.dom.cpsDisplay.textContent = `В секунду: ${this.autoScorePerSec} ❄️/сек`;
    this.dom.casesCount.textContent = this.cases;
    this.dom.openCaseBtn.disabled = (this.cases <= 0 || this.isSpinning);

    Shop.updateButtons(this.score);
  },

  createSnowflake() {
    const flake = document.createElement('div');
    flake.className = 'snowflake';
    flake.textContent = '❄';
    flake.style.left = `${Math.random() * 100}vw`;
    flake.style.opacity = Math.random() * 0.7 + 0.3;
    flake.style.fontSize = `${Math.random() * 8 + 8}px`;
    const duration = Math.random() * 3 + 2;
    flake.style.animationDuration = `${duration}s`;
    document.body.appendChild(flake);
    setTimeout(() => flake.remove(), duration * 1000);
  },

  save() {
    const data = {
      score: this.score,
      clickPower: this.clickPower,
      autoScorePerSec: this.autoScorePerSec,
      cases: this.cases,
      upgrades: Shop.getExportData(),
      inventory: Inventory.getExportData()
    };

    try {
      localStorage.setItem(this.SAVE_KEY, JSON.stringify(data));
    } catch (error) {
      console.warn('Не удалось сохранить игру:', error);
    }
  },

  load() {
    try {
      const raw = localStorage.getItem(this.SAVE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      this.score = Number(d.score) || 0;
      this.clickPower = Number(d.clickPower) || 1;
      this.autoScorePerSec = Number(d.autoScorePerSec) || 0;
      this.cases = Number(d.cases) >= 0 ? Number(d.cases) : 3;

      if (d.upgrades) Shop.loadData(d.upgrades);
      Inventory.loadData(d.inventory);
    } catch (err) {
      console.warn('Ошибка загрузки данных');
    }
  }
};

// Запуск при полной загрузке DOM
document.addEventListener('DOMContentLoaded', () => Game.init());
