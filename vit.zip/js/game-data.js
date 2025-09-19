// Основные данные игры
const gameData = {
    money: 10000,
    diamonds: 0,
    level: 1,
    exp: 0,
    expNext: 100,
    warehouses: [],
    upgrades: [],
    resources: {
        concrete: 0,
        iron: 0,
        gears: 0,
        chips: 0,
        boards: 0
    },
    pvzBalance: 0,
    lastUpdate: Date.now()
};

// Типы складов
const warehouseTypes = [
    { id: 1, name: "Маленький склад", levels: 280, baseCost: 5000, workers: 30, income: 100, upgradeCostMultiplier: 1.15 },
    { id: 2, name: "Средний склад", levels: 280, baseCost: 20000, workers: 75, income: 250, upgradeCostMultiplier: 1.18 },
    { id: 3, name: "Большой склад", levels: 280, baseCost: 50000, workers: 150, income: 500, upgradeCostMultiplier: 1.2 },
    { id: 4, name: "Терминал", levels: 280, baseCost: 100000, workers: 300, income: 1000, upgradeCostMultiplier: 1.22 },
    { id: 5, name: "Логистический центр", levels: 280, baseCost: 250000, workers: 600, income: 2000, upgradeCostMultiplier: 1.25 },
    // Добавьте еще 115 типов складов по аналогии
];

// Улучшения (300+ улучшений)
const upgradesData = [
    // Улучшения безопасности
    { id: 1, name: "Система видеонаблюдения", category: "security", cost: 5000, effect: { incidentReduction: 0.1 }, description: "Уменьшает вероятность происшествий на 10%" },
    { id: 2, name: "Противопожарная система", category: "security", cost: 8000, effect: { fireProtection: 0.15 }, description: "Защищает от пожаров на 15%" },
    { id: 3, name: "Охранная сигнализация", category: "security", cost: 12000, effect: { theftProtection: 0.2 }, description: "Защищает от краж на 20%" },
    
    // Улучшения эффективности
    { id: 4, name: "Дополнительные ворота", category: "efficiency", cost: 7000, effect: { loadingSpeed: 0.15 }, description: "Увеличивает скорость погрузки на 15%" },
    { id: 5, name: "Погрузчики", category: "efficiency", cost: 15000, effect: { efficiency: 0.2 }, description: "Увеличивает эффективность работы на 20%" },
    { id: 6, name: "Система учета", category: "efficiency", cost: 10000, effect: { income: 0.1 }, description: "Увеличивает доход на 10%" },
    
    // Улучшения оборудования
    { id: 7, name: "Новые стеллажи", category: "equipment", cost: 6000, effect: { capacity: 0.25 }, description: "Увеличивает вместимость на 25%" },
    { id: 8, name: "Конвейерная лента", category: "equipment", cost: 20000, effect: { processingSpeed: 0.3 }, description: "Увеличивает скорость обработки на 30%" },
    
    // Улучшения сотрудников
    { id: 9, name: "Форма для сотрудников", category: "workers", cost: 3000, effect: { productivity: 0.05 }, description: "Увеличивает продуктивность на 5%" },
    { id: 10, name: "Турникеты", category: "workers", cost: 8000, effect: { attendance: 0.1 }, description: "Улучшает учет рабочего времени на 10%" },
    { id: 11, name: "Зона отдыха", category: "workers", cost: 12000, effect: { productivity: 0.1 }, description: "Увеличивает продуктивность на 10%" },
    
    // Добавьте еще 290+ улучшений по аналогии
];

// Ресурсы на рынке
const marketData = {
    concrete: { basePrice: 100, fluctuation: 0.1 },
    iron: { basePrice: 150, fluctuation: 0.15 },
    gears: { basePrice: 200, fluctuation: 0.12 },
    chips: { basePrice: 300, fluctuation: 0.2 },
    boards: { basePrice: 250, fluctuation: 0.18 }
};

// Черный рынок (откроется на 20 уровне)
const blackMarketData = [
    { id: 1, name: "Контрафактная электроника", risk: 0.3, minPrice: 5000, maxPrice: 15000 },
    { id: 2, name: "Нелегальные вещества", risk: 0.7, minPrice: 10000, maxPrice: 30000 },
    { id: 3, name: "Ядерные материалы", risk: 0.9, minPrice: 50000, maxPrice: 200000 },
    // Добавьте другие товары
];

// События и происшествия
const incidents = [
    { id: 1, type: "fire", name: "Пожар", probability: 0.05, effect: { money: -0.2, workers: -0.1 }, description: "На складе произошел пожар" },
    { id: 2, type: "theft", name: "Кража", probability: 0.07, effect: { money: -0.15 }, description: "Произошла кража товаров" },
    { id: 3, type: "accident", name: "Несчастный случай", probability: 0.03, effect: { workers: -0.05, money: -0.1 }, description: "Произошел несчастный случай с работником" },
    { id: 4, type: "inspection", name: "Проверка", probability: 0.04, effect: { money: -0.05 }, description: "Внеплановая проверка органов контроля" },
    // Добавьте другие события
];

// Мини-игры
const minigames = [
    { id: 1, name: "Расстановка коробок", reward: { money: 1000, exp: 50 }, difficulty: 1 },
    // Добавьте другие мини-игры
];