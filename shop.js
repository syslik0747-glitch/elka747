/**
 * Модуль магазина и улучшений
 */
const Shop = {
  items: [
    { id: 'gloves', name: 'Теплые рукавички', desc: '+1 ❄️ за клик', baseCost: 15, cost: 15, count: 0, clickBonus: 1, autoBonus: 0 },
    { id: 'garland', name: 'Светящаяся гирлянда', desc: '+1 ❄️/сек', baseCost: 50, cost: 50, count: 0, clickBonus: 0, autoBonus: 1 },
    { id: 'icicle', name: 'Волшебная сосулька', desc: '+5 ❄️ за клик', baseCost: 200, cost: 200, count: 0, clickBonus: 5, autoBonus: 0 },
    { id: 'snowman', name: 'Снеговик-помощник', desc: '+8 ❄️/сек', baseCost: 500, cost: 500, count: 0, clickBonus: 0, autoBonus: 8 },
    { id: 'elf', name: 'Эльф-мастер', desc: '+35 ❄️/сек', baseCost: 2000, cost: 2000, count: 0, clickBonus: 0, autoBonus: 35 },
    { id: 'santa', name: 'Сани Деда Мороза', desc: '+150 ❄️/сек', baseCost: 10000, cost: 10000, count: 0, clickBonus: 0, autoBonus: 150 }
  ],

  container: null,

  init(containerElement) {
    this.container = containerElement;
    this.render();
  },

  render() {
    if (!this.container) return;
    this.container.innerHTML = '';
    
    this.items.forEach(item => {
      const btn = document.createElement('button');
      btn.className = 'upgrade-btn';
      btn.id = `upg-${item.id}`;
      btn.onclick = () => this.buy(item);
      btn.innerHTML = `
        <div class="upgrade-info">
          <div class="upgrade-name">${item.name} <span class="upgrade-count">${item.count}</span></div>
          <div class="upgrade-desc">${item.desc}</div>
        </div>
        <div class="upgrade-cost">${item.cost} ❄️</div>
      `;
      this.container.appendChild(btn);
    });
  },

  buy(item) {
    if (Game.score >= item.cost) {
      Game.score -= item.cost;
      item.count++;
      Game.clickPower += item.clickBonus;
      Game.autoScorePerSec += item.autoBonus;
      item.cost = Math.floor(item.baseCost * Math.pow(1.15, item.count));
      
      this.render();
      Game.updateUI();
      Game.save();
    }
  },

  updateButtons(currentScore) {
    this.items.forEach(item => {
      const btn = document.getElementById(`upg-${item.id}`);
      if (btn) btn.disabled = currentScore < item.cost;
    });
  },

  getExportData() {
    return this.items.map(u => ({ id: u.id, count: u.count, cost: u.cost }));
  },

  loadData(savedItems) {
    if (!Array.isArray(savedItems)) return;
    savedItems.forEach(saved => {
      const u = this.items.find(x => x.id === saved.id);
      if (u) {
        u.count = Number(saved.count) || 0;
        u.cost = Number(saved.cost) || u.baseCost;
      }
    });
  }
};
