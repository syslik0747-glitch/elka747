/**
 * Модуль инвентаря и коллекции техники
 */
const Inventory = {
  items: [
    { id: 'earbuds', name: 'Беспроводные наушники', icon: '🎧', rarity: 'common', weight: 14 },
    { id: 'speaker', name: 'Портативная колонка', icon: '🔊', rarity: 'common', weight: 12 },
    { id: 'smartwatch', name: 'Умные часы', icon: '⌚', rarity: 'rare', weight: 8 },
    { id: 'smartphone', name: 'Смартфон Nova', icon: '📱', rarity: 'rare', weight: 7 },
    { id: 'tablet', name: 'Планшет Air', icon: '📲', rarity: 'rare', weight: 6 },
    { id: 'camera', name: 'Цифровая камера', icon: '📷', rarity: 'epic', weight: 4 },
    { id: 'console', name: 'Игровая консоль', icon: '🎮', rarity: 'epic', weight: 4 },
    { id: 'laptop', name: 'Ноутбук Pro', icon: '💻', rarity: 'epic', weight: 3 },
    { id: 'premium_phone', name: 'Смартфон Ultra', icon: '📱', rarity: 'legendary', weight: 1.5 },
    { id: 'gaming_pc', name: 'Игровой компьютер', icon: '🖥️', rarity: 'legendary', weight: 1 },
    { id: 'vr', name: 'VR-шлем', icon: '🥽', rarity: 'legendary', weight: 1 },
    { id: 'robot', name: 'Домашний робот', icon: '🤖', rarity: 'legendary', weight: 0.5 }
  ],

  counts: {},

  rarityNames: {
    common: 'Обычный',
    rare: 'Редкий',
    epic: 'Эпический',
    legendary: 'Легендарный'
  },

  init() {
    this.dom = {
      modal: document.getElementById('inventoryModal'),
      grid: document.getElementById('inventoryGrid'),
      progress: document.getElementById('collectionProgress'),
      openBtn: document.getElementById('openInventoryBtn'),
      closeBtn: document.getElementById('closeInventoryBtn')
    };

    this.dom.openBtn.addEventListener('click', () => this.open());
    this.dom.closeBtn.addEventListener('click', () => this.close());

    this.dom.modal.addEventListener('click', (event) => {
      if (event.target === this.dom.modal) this.close();
    });

    document.addEventListener('keydown', (event) => {
      if (this.dom.modal.hidden) return;
      if (event.key === 'Escape') {
        this.close();
        return;
      }
      if (event.key === 'Tab') {
        event.preventDefault();
        this.dom.closeBtn.focus();
      }
    });

    this.render();
  },

  open() {
    this.previousFocus = document.activeElement;
    this.render();
    this.dom.modal.hidden = false;
    this.dom.closeBtn.focus();
  },

  close() {
    this.dom.modal.hidden = true;
    this.previousFocus?.focus();
  },

  add(id) {
    const item = this.items.find((entry) => entry.id === id);
    if (!item) return null;

    const previousCount = this.counts[id] || 0;
    this.counts[id] = previousCount + 1;

    this.render();

    return {
      item,
      isNew: previousCount === 0,
      count: this.counts[id]
    };
  },

  getPrizes() {
    return this.items.map((item) => ({
      id: `tech_${item.id}`,
      itemId: item.id,
      name: item.name,
      icon: item.icon,
      rarity: item.rarity,
      type: 'item',
      weight: item.weight
    }));
  },

  render() {
    if (!this.dom) return;

    this.dom.grid.replaceChildren();

    let collected = 0;
    let total = 0;

    for (const item of this.items) {
      const count = this.counts[item.id] || 0;
      const owned = count > 0;

      if (owned) collected++;
      total += count;

      const card = document.createElement('article');
      card.className = `collection-card rarity-${item.rarity}${owned ? '' : ' locked'}`;

      const badge = document.createElement('div');
      badge.className = 'collection-count';
      badge.textContent = owned ? `×${count}` : 'Не найден';

      const icon = document.createElement('div');
      icon.className = 'collection-icon';
      icon.textContent = owned ? item.icon : '🔒';

      const name = document.createElement('div');
      name.className = 'collection-name';
      name.textContent = item.name;

      const rarity = document.createElement('div');
      rarity.className = 'collection-rarity';
      rarity.textContent = this.rarityNames[item.rarity];

      card.append(badge, icon, name, rarity);
      this.dom.grid.appendChild(card);
    }

    this.dom.progress.textContent =
      `Собрано: ${collected} из ${this.items.length} · Предметов: ${total}` +
      (collected === this.items.length ? ' · Коллекция собрана! 🏆' : '');
  },

  getExportData() {
    return { ...this.counts };
  },

  loadData(data) {
    this.counts = {};
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;

    for (const item of this.items) {
      const count = data[item.id];
      if (Number.isSafeInteger(count) && count > 0) {
        this.counts[item.id] = count;
      }
    }
  }
};
