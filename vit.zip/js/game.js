// Инициализация игры
function initGame() {
    loadGame();
    renderPlayerInfo();
    setupTabs();
    renderWarehouses();
    renderMarket();
    renderUpgrades();
    startGameLoop();
    
    // Проверяем, открыт ли черный рынок
    if (gameData.level >= 20) {
        document.querySelector('[data-tab="blackmarket"]').style.display = 'block';
        renderBlackMarket();
    } else {
        document.querySelector('[data-tab="blackmarket"]').style.display = 'none';
    }
}

// Загрузка сохраненной игры
function loadGame() {
    const savedGame = localStorage.getItem('miniSecretSave');
    if (savedGame) {
        const parsedData = JSON.parse(savedGame);
        Object.assign(gameData, parsedData);
        
        // Рассчитываем доход за время отсутствия
        const currentTime = Date.now();
        const timeDiff = (currentTime - gameData.lastUpdate) / 1000 / 60; // Разница в минутах
        
        if (timeDiff > 0) {
            calculateOfflineEarnings(timeDiff);
        }
    }
}

// Сохранение игры
function saveGame() {
    gameData.lastUpdate = Date.now();
    localStorage.setItem('miniSecretSave', JSON.stringify(gameData));
}

// Расчет оффлайн-дохода
function calculateOfflineEarnings(minutes) {
    let totalIncome = 0;
    
    gameData.warehouses.forEach(warehouse => {
        const whType = warehouseTypes.find(wt => wt.id === warehouse.typeId);
        if (whType) {
            const incomePerMinute = (whType.income * warehouse.level) / 60;
            const earned = incomePerMinute * minutes * warehouse.workers;
            totalIncome += earned;
            
            // Добавляем опыт
            addExp(earned / 10);
        }
    });
    
    gameData.money += totalIncome;
    
    // Показываем уведомление о оффлайн-доходе
    if (totalIncome > 0) {
        showNotification(`За время вашего отсутствия вы заработали: ${Math.round(totalIncome)} ₽`);
    }
    
    renderPlayerInfo();
}

// Обновление информации игрока
function renderPlayerInfo() {
    document.getElementById('money').textContent = Math.round(gameData.money);
    document.getElementById('diamonds').textContent = gameData.diamonds;
    document.getElementById('level').textContent = gameData.level;
    document.getElementById('exp').textContent = Math.round(gameData.exp);
    document.getElementById('exp-next').textContent = gameData.expNext;
    document.getElementById('pvz-balance').textContent = gameData.pvzBalance;
}

// Настройка вкладок
function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabId = button.getAttribute('data-tab');
            
            // Делаем кнопку активной
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Показываем соответствующую вкладку
            tabPanes.forEach(pane => pane.classList.remove('active'));
            document.getElementById(`${tabId}-tab`).classList.add('active');
            
            // Обновляем контент вкладки при необходимости
            if (tabId === 'warehouse') renderWarehouses();
            if (tabId === 'market') renderMarket();
            if (tabId === 'upgrades') renderUpgrades();
            if (tabId === 'blackmarket' && gameData.level >= 20) renderBlackMarket();
        });
    });
    
    // Категории улучшений
    const categoryButtons = document.querySelectorAll('.category-btn');
    categoryButtons.forEach(button => {
        button.addEventListener('click', () => {
            const category = button.getAttribute('data-category');
            
            // Делаем кнопку активной
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Фильтруем улучшения по категории
            filterUpgradesByCategory(category);
        });
    });
}

// Рендер списка складов
function renderWarehouses() {
    const warehousesList = document.querySelector('.warehouses-list');
    warehousesList.innerHTML = '';
    
    if (gameData.warehouses.length === 0) {
        warehousesList.innerHTML = '<p>У вас пока нет складов. Купите первый склад на карте России.</p>';
        return;
    }
    
    gameData.warehouses.forEach(warehouse => {
        const whType = warehouseTypes.find(wt => wt.id === warehouse.typeId);
        const incomePerHour = whType.income * warehouse.level * warehouse.workers;
        
        const warehouseElement = document.createElement('div');
        warehouseElement.className = 'warehouse-item';
        warehouseElement.innerHTML = `
            <div class="warehouse-header">
                <h3>${whType.name} Ур. ${warehouse.level}</h3>
                <span>Доход: ${incomePerHour} ₽/час</span>
            </div>
            <p>Работников: ${warehouse.workers}/${whType.workers * warehouse.level}</p>
            <p>Следующее улучшение: ${calculateUpgradeCost(warehouse)} ₽</p>
            <button class="btn upgrade-warehouse-btn" data-id="${warehouse.id}">Улучшить</button>
        `;
        
        warehousesList.appendChild(warehouseElement);
    });
    
    // Добавляем обработчики событий для кнопок улучшения
    document.querySelectorAll('.upgrade-warehouse-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const warehouseId = e.target.getAttribute('data-id');
            upgradeWarehouse(parseInt(warehouseId));
        });
    });
}

// Расчет стоимости улучшения склада
function calculateUpgradeCost(warehouse) {
    const whType = warehouseTypes.find(wt => wt.id === warehouse.typeId);
    return Math.round(whType.baseCost * Math.pow(whType.upgradeCostMultiplier, warehouse.level - 1));
}

// Улучшение склада
function upgradeWarehouse(warehouseId) {
    const warehouse = gameData.warehouses.find(w => w.id === warehouseId);
    if (!warehouse) return;
    
    const whType = warehouseTypes.find(wt => wt.id === warehouse.typeId);
    const upgradeCost = calculateUpgradeCost(warehouse);
    
    if (gameData.money >= upgradeCost) {
        gameData.money -= upgradeCost;
        warehouse.level += 1;
        
        // Добавляем опыт за улучшение
        addExp(upgradeCost / 100);
        
        // Сохраняем и обновляем интерфейс
        saveGame();
        renderPlayerInfo();
        renderWarehouses();
        
        showNotification(`Склад улучшен до уровня ${warehouse.level}!`);
    } else {
        showNotification('Недостаточно средств для улучшения склада');
    }
}

// Рендер рынка
function renderMarket() {
    const marketContent = document.querySelector('.resources-market');
    marketContent.innerHTML = '';
    
    for (const [resource, data] of Object.entries(marketData)) {
        const currentPrice = calculateCurrentPrice(resource);
        
        const resourceElement = document.createElement('div');
        resourceElement.className = 'market-item';
        resourceElement.innerHTML = `
            <h4>${getResourceName(resource)}</h4>
            <p>Цена: ${currentPrice} ₽</p>
            <div class="market-actions">
                <input type="number" id="buy-${resource}" min="1" value="1" class="resource-input">
                <button class="btn buy-btn" data-resource="${resource}">Купить</button>
                <input type="number" id="sell-${resource}" min="1" value="1" class="resource-input">
                <button class="btn sell-btn" data-resource="${resource}">Продать</button>
            </div>
        `;
        
        marketContent.appendChild(resourceElement);
    }
    
    // Добавляем обработчики событий для кнопок покупки/продажи
    document.querySelectorAll('.buy-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const resource = e.target.getAttribute('data-resource');
            const amount = parseInt(document.getElementById(`buy-${resource}`).value) || 1;
            buyResource(resource, amount);
        });
    });
    
    document.querySelectorAll('.sell-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const resource = e.target.getAttribute('data-resource');
            const amount = parseInt(document.getElementById(`sell-${resource}`).value) || 1;
            sellResource(resource, amount);
        });
    });
}

// Расчет текущей цены ресурса
function calculateCurrentPrice(resource) {
    const data = marketData[resource];
    const fluctuation = data.fluctuation;
    const randomFactor = 1 + (Math.random() * 2 - 1) * fluctuation;
    return Math.round(data.basePrice * randomFactor);
}

// Покупка ресурсов
function buyResource(resource, amount) {
    const price = calculateCurrentPrice(resource) * amount;
    
    if (gameData.money >= price) {
        gameData.money -= price;
        gameData.resources[resource] += amount;
        
        saveGame();
        renderPlayerInfo();
        showNotification(`Куплено ${amount} ед. ${getResourceName(resource)} за ${price} ₽`);
    } else {
        showNotification('Недостаточно средств для покупки ресурсов');
    }
}

// Продажа ресурсов
function sellResource(resource, amount) {
    if (gameData.resources[resource] >= amount) {
        const price = calculateCurrentPrice(resource) * amount;
        
        gameData.money += price;
        gameData.resources[resource] -= amount;
        
        saveGame();
        renderPlayerInfo();
        showNotification(`Продано ${amount} ед. ${getResourceName(resource)} за ${price} ₽`);
    } else {
        showNotification('Недостаточно ресурсов для продажи');
    }
}

// Получение имени ресурса
function getResourceName(resource) {
    const names = {
        concrete: "Бетон",
        iron: "Железо",
        gears: "Шестеренки",
        chips: "Микросхемы",
        boards: "Платы"
    };
    
    return names[resource] || resource;
}

// Рендер улучшений
function renderUpgrades() {
    const upgradesList = document.querySelector('.upgrades-list');
    upgradesList.innerHTML = '';
    
    // Фильтруем улучшения по активной категории
    const activeCategory = document.querySelector('.category-btn.active').getAttribute('data-category');
    filterUpgradesByCategory(activeCategory);
}

// Фильтрация улучшений по категории
function filterUpgradesByCategory(category) {
    const upgradesList = document.querySelector('.upgrades-list');
    upgradesList.innerHTML = '';
    
    const filteredUpgrades = upgradesData.filter(upgrade => upgrade.category === category);
    
    filteredUpgrades.forEach(upgrade => {
        const isPurchased = gameData.upgrades.includes(upgrade.id);
        
        const upgradeElement = document.createElement('div');
        upgradeElement.className = 'upgrade-item';
        upgradeElement.innerHTML = `
            <div class="upgrade-info">
                <h4>${upgrade.name}</h4>
                <p>${upgrade.description}</p>
                <p>Стоимость: ${upgrade.cost} ₽</p>
            </div>
            <div class="upgrade-action">
                ${isPurchased ? 
                    '<span>Куплено</span>' : 
                    `<button class="btn buy-upgrade-btn" data-id="${upgrade.id}">Купить</button>`
                }
            </div>
        `;
        
        upgradesList.appendChild(upgradeElement);
    });
    
    // Добавляем обработчики событий для кнопок покупки улучшений
    document.querySelectorAll('.buy-upgrade-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const upgradeId = parseInt(e.target.getAttribute('data-id'));
            buyUpgrade(upgradeId);
        });
    });
}

// Покупка улучшения
function buyUpgrade(upgradeId) {
    const upgrade = upgradesData.find(u => u.id === upgradeId);
    
    if (!upgrade || gameData.upgrades.includes(upgradeId)) return;
    
    if (gameData.money >= upgrade.cost) {
        gameData.money -= upgrade.cost;
        gameData.upgrades.push(upgradeId);
        
        // Применяем эффект улучшения
        applyUpgradeEffect(upgrade);
        
        // Добавляем опыт за покупку улучшения
        addExp(upgrade.cost / 50);
        
        saveGame();
        renderPlayerInfo();
        renderUpgrades();
        
        showNotification(`Улучшение "${upgrade.name}" приобретено!`);
    } else {
        showNotification('Недостаточно средств для покупки улучшения');
    }
}

// Применение эффекта улучшения
function applyUpgradeEffect(upgrade) {
    // Здесь будет логика применения эффектов улучшений
    // В реальной игре эта функция будет сложнее и будет влиять на различные аспекты игры
    console.log(`Применен эффект улучшения: ${upgrade.name}`, upgrade.effect);
}

// Рендер черного рынка
function renderBlackMarket() {
    const blackmarketContent = document.querySelector('.blackmarket-content');
    blackmarketContent.innerHTML = '<h3>Черный рынок</h3>';
    
    if (gameData.level < 20) {
        blackmarketContent.innerHTML = '<p>Доступ к черному рынку откроется на 20 уровне</p>';
        return;
    }
    
    blackMarketData.forEach(item => {
        const currentPrice = Math.round(item.minPrice + Math.random() * (item.maxPrice - item.minPrice));
        
        const itemElement = document.createElement('div');
        itemElement.className = 'blackmarket-item';
        itemElement.innerHTML = `
            <h4>${item.name}</h4>
            <p>Риск: ${item.risk * 100}%</p>
            <p>Цена: ${currentPrice} ₽</p>
            <button class="btn buy-blackmarket-btn" data-id="${item.id}" data-price="${currentPrice}">Купить</button>
        `;
        
        blackmarketContent.appendChild(itemElement);
    });
    
    // Добавляем обработчики событий для кнопок покупки на черном рынке
    document.querySelectorAll('.buy-blackmarket-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const itemId = parseInt(e.target.getAttribute('data-id'));
            const price = parseInt(e.target.getAttribute('data-price'));
            buyBlackMarketItem(itemId, price);
        });
    });
}

// Покупка товара на черном рынке
function buyBlackMarketItem(itemId, price) {
    const item = blackMarketData.find(i => i.id === itemId);
    
    if (!item) return;
    
    if (gameData.money >= price) {
        // Проверяем, не произошло ли неприятностей
        if (Math.random() < item.risk) {
            // Неудача: вас поймали
            const penalty = price * 2;
            gameData.money -= penalty;
            
            showNotification(`Вас поймали при покупке ${item.name}! Штраф: ${penalty} ₽`);
        } else {
            // Удача: товар куплен и продан с прибылью
            gameData.money -= price;
            const profit = Math.round(price * (1 + Math.random() * 0.5));
            gameData.money += profit;
            
            showNotification(`Вы успешно продали ${item.name} и заработали ${profit - price} ₽ прибыли!`);
        }
        
        saveGame();
        renderPlayerInfo();
    } else {
        showNotification('Недостаточно средств для покупки товара');
    }
}

// Добавление опыта и проверка уровня
function addExp(amount) {
    gameData.exp += amount;
    
    // Проверяем, достигнут ли новый уровень
    while (gameData.exp >= gameData.expNext) {
        gameData.exp -= gameData.expNext;
        gameData.level += 1;
        gameData.expNext = Math.round(gameData.expNext * 1.2);
        
        showNotification(`Поздравляем! Вы достигли ${gameData.level} уровня!`);
        
        // Проверяем, открылся ли черный рынок
        if (gameData.level === 20) {
            document.querySelector('[data-tab="blackmarket"]').style.display = 'block';
            showNotification('Открыт доступ к черному рынку!');
        }
    }
    
    renderPlayerInfo();
}

// Показ уведомлений
function showNotification(message) {
    // В реальной игре здесь можно создать красивую систему уведомлений
    console.log(message);
    alert(message);
}

// Игровой цикл
function startGameLoop() {
    setInterval(() => {
        // Начисляем доход от всех складов
        calculateIncome();
        
        // Проверяем на случайные события
        checkRandomEvents();
        
        // Сохраняем игру
        saveGame();
        renderPlayerInfo();
    }, 60000); // Обновляем каждую минуту
}

// Расчет дохода от складов
function calculateIncome() {
    let totalIncome = 0;
    
    gameData.warehouses.forEach(warehouse => {
        const whType = warehouseTypes.find(wt => wt.id === warehouse.typeId);
        if (whType) {
            const income = whType.income * warehouse.level * warehouse.workers;
            totalIncome += income;
            
            // Добавляем опыт
            addExp(income / 100);
        }
    });
    
    gameData.money += totalIncome;
    
    if (totalIncome > 0) {
        // showNotification(`Ваши склады принесли доход: ${Math.round(totalIncome)} ₽`);
    }
}

// Проверка случайных событий
function checkRandomEvents() {
    gameData.warehouses.forEach(warehouse => {
        incidents.forEach(incident => {
            if (Math.random() < incident.probability) {
                // Произошло событие
                handleIncident(incident, warehouse);
            }
        });
    });
}

// Обработка происшествий
function handleIncident(incident, warehouse) {
    let message = `На складе ${warehouse.id} произошло: ${incident.description}. `;
    
    if (incident.effect.money) {
        const moneyLoss = Math.round(gameData.money * incident.effect.money);
        gameData.money -= moneyLoss;
        message += `Потери: ${moneyLoss} ₽. `;
    }
    
    if (incident.effect.workers) {
        const workersLoss = Math.round(warehouse.workers * incident.effect.workers);
        warehouse.workers = Math.max(1, warehouse.workers - workersLoss);
        message += `Потеряно работников: ${workersLoss}. `;
    }
    
    showNotification(message);
}

// Инициализация игры при загрузке страницы
document.addEventListener('DOMContentLoaded', initGame);

// Сохраняем игру при закрытии страницы
window.addEventListener('beforeunload', saveGame);