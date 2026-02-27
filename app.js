const express = require('express');
const app = express();
const port = 3000;

// Начальные данные: массив товаров
let products = [
    { id: 1, name: 'Ноутбук', price: 75000 },
    { id: 2, name: 'Мышь', price: 1500 },
    { id: 3, name: 'Клавиатура', price: 3500 },
    { id: 4, name: 'Монитор', price: 25000 }
];

// Middleware для парсинга JSON (обязательно для работы с req.body)
app.use(express.json());

// Middleware для логирования запросов (собственное middleware)
app.use((req, res, next) => {
    console.log(`${new Date().toLocaleTimeString()} - ${req.method} ${req.url}`);
    next();
});

/**
 * Главная страница
 * GET http://localhost:3000/
 */
app.get('/', (req, res) => {
    res.send(`
        <h1>API управления товарами</h1>
        <p>Доступные маршруты:</p>
        <ul>
            <li><b>GET /products</b> - получить все товары</li>
            <li><b>GET /products/:id</b> - получить товар по ID</li>
            <li><b>POST /products</b> - добавить новый товар</li>
            <li><b>PUT /products/:id</b> - полностью обновить товар</li>
            <li><b>PATCH /products/:id</b> - частично обновить товар</li>
            <li><b>DELETE /products/:id</b> - удалить товар</li>
        </ul>
        <p>Для тестирования используйте Postman или любой другой API-клиент.</p>
    `);
});

/**
 * CREATE (Создание) - POST /products
 * Добавляет новый товар в список
 * 
 * Тело запроса (JSON):
 * {
 *   "name": "Название товара",
 *   "price": 1000
 * }
 */
app.post('/products', (req, res) => {
    const { name, price } = req.body;

    // Валидация входных данных
    if (!name || !price) {
        return res.status(400).json({ 
            error: 'Необходимо указать name и price' 
        });
    }

    if (typeof price !== 'number' || price <= 0) {
        return res.status(400).json({ 
            error: 'Цена должна быть положительным числом' 
        });
    }

    // Создаем новый товар с уникальным ID (используем timestamp)
    const newProduct = {
        id: Date.now(),
        name,
        price
    };

    products.push(newProduct);
    
    // Возвращаем созданный товар с кодом 201 (Created)
    res.status(201).json(newProduct);
});

/**
 * READ (Чтение всех) - GET /products
 * Возвращает список всех товаров
 */
app.get('/products', (req, res) => {
    res.json(products);
});

/**
 * READ (Чтение одного) - GET /products/:id
 * Возвращает товар по его ID
 */
app.get('/products/:id', (req, res) => {
    const productId = parseInt(req.params.id);
    const product = products.find(p => p.id === productId);

    if (!product) {
        return res.status(404).json({ 
            error: `Товар с ID ${productId} не найден` 
        });
    }

    res.json(product);
});

/**
 * UPDATE (Полное обновление) - PUT /products/:id
 * Полностью заменяет данные товара
 * 
 * Тело запроса (JSON):
 * {
 *   "name": "Новое название",
 *   "price": 2000
 * }
 */
app.put('/products/:id', (req, res) => {
    const productId = parseInt(req.params.id);
    const productIndex = products.findIndex(p => p.id === productId);
    const { name, price } = req.body;

    if (productIndex === -1) {
        return res.status(404).json({ 
            error: `Товар с ID ${productId} не найден` 
        });
    }

    // Валидация
    if (!name || !price) {
        return res.status(400).json({ 
            error: 'PUT требует указать name и price' 
        });
    }

    if (typeof price !== 'number' || price <= 0) {
        return res.status(400).json({ 
            error: 'Цена должна быть положительным числом' 
        });
    }

    // Полное обновление товара
    products[productIndex] = {
        id: productId,
        name,
        price
    };

    res.json(products[productIndex]);
});

/**
 * UPDATE (Частичное обновление) - PATCH /products/:id
 * Обновляет только указанные поля товара
 * 
 * Тело запроса (JSON) - можно указать любое поле:
 * {
 *   "name": "Новое название"  // или только price
 * }
 */
app.patch('/products/:id', (req, res) => {
    const productId = parseInt(req.params.id);
    const product = products.find(p => p.id === productId);
    const { name, price } = req.body;

    if (!product) {
        return res.status(404).json({ 
            error: `Товар с ID ${productId} не найден` 
        });
    }

    // Частичное обновление: обновляем только переданные поля
    if (name !== undefined) {
        if (typeof name !== 'string' || name.trim() === '') {
            return res.status(400).json({ 
                error: 'Название должно быть непустой строкой' 
            });
        }
        product.name = name;
    }

    if (price !== undefined) {
        if (typeof price !== 'number' || price <= 0) {
            return res.status(400).json({ 
                error: 'Цена должна быть положительным числом' 
            });
        }
        product.price = price;
    }

    res.json(product);
});

/**
 * DELETE (Удаление) - DELETE /products/:id
 * Удаляет товар по ID
 */
app.delete('/products/:id', (req, res) => {
    const productId = parseInt(req.params.id);
    const productExists = products.some(p => p.id === productId);

    if (!productExists) {
        return res.status(404).json({ 
            error: `Товар с ID ${productId} не найден` 
        });
    }

    products = products.filter(p => p.id !== productId);
    
    // Возвращаем подтверждение удаления
    res.json({ 
        message: `Товар с ID ${productId} успешно удален`,
        products // опционально: возвращаем обновленный список
    });
});

// ============= ИСПРАВЛЕННЫЙ БЛОК: Обработка несуществующих маршрутов (404) =============
// Вместо app.use('*', ...) используем app.use() без указания пути
app.use((req, res) => {
    res.status(404).json({ 
        error: 'Маршрут не найден' 
    });
});

// Запуск сервера
app.listen(port, () => {
    console.log(`=================================`);
    console.log(`Сервер успешно запущен!`);
    console.log(`Адрес: http://localhost:${port}`);
    console.log(`Тестируйте API через Postman`);
    console.log(`=================================`);
});