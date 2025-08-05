# Ярославль Гид - Интерактивное приложение для пеших прогулок

Современное мобильное приложение-гид для пеших прогулок по Ярославлю с возможностью переключения между светлой и темной темами, адаптированное под Telegram Mini App.

## 🚀 Быстрый старт

### Локальная разработка

1. **Клонируйте репозиторий:**
```bash
git clone <ваш-репозиторий>
cd yaroslavl-guide-app
```

2. **Установите зависимости:**
```bash
npm install
```

3. **Запустите приложение:**
```bash
npm run dev
```

Приложение будет доступно по адресу: `http://localhost:3000`

### Сборка для продакшена

```bash
npm run build
```

Собранные файлы будут в папке `dist/`

## 📱 Функциональность

### Основные возможности:
- **Маршруты** - Создание персональных маршрутов с картой Яндекс
- **Выбор места** - Tinder-стиль для выбора мест с свайпами
- **Выбор жителей** - Знакомство с местными экспертами
- **Бонусы** - Система достижений и наград
- **Профиль** - Статистика и персональные данные

### Особенности:
- 🌙 Поддержка темной и светлой темы
- 📱 Адаптация под Telegram Mini App
- 🗺️ Интеграция с Яндекс.Картами
- 👆 Touch-friendly интерфейс
- 🎨 Стекломорфизм и градиенты
- ⚡ Плавные анимации

## 🛠️ Технический стек

- **React 18** - Основной фреймворк
- **TypeScript** - Типизация
- **Vite** - Сборщик и dev-сервер
- **Tailwind CSS v4** - Стилизация
- **Shadcn/ui** - UI компоненты
- **Lucide React** - Иконки
- **Motion** - Анимации
- **Radix UI** - Примитивы для UI

## 📁 Структура проекта

```
├── components/          # React компоненты
│   ├── ui/             # shadcn/ui компоненты
│   └── figma/          # Figma-специфичные компоненты
├── utils/              # Утилиты
├── styles/             # Глобальные стили
├── public/             # Статические файлы
└── src/               # Точка входа
```

## 🚀 Деплой

### GitHub Pages

1. **Настройте GitHub Pages в репозитории:**
   - Перейдите в Settings > Pages
   - Выберите Source: GitHub Actions

2. **Создайте файл `.github/workflows/deploy.yml`:**
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Setup Pages
        uses: actions/configure-pages@v4
      
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: './dist'

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

3. **Обновите `vite.config.ts` для GitHub Pages:**
```typescript
export default defineConfig({
  // ... остальная конфигурация
  base: '/ваш-репозиторий/', // Замените на название вашего репозитория
})
```

### Vercel (рекомендуется)

1. Подключите репозиторий к Vercel
2. Настройки развертывания:
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

### Netlify

1. Подключите репозиторий к Netlify
2. Настройки развертывания:
   - Build command: `npm run build`
   - Publish directory: `dist`

## 🔧 Конфигурация

### Яндекс.Карты API

API ключ уже настроен в `index.html`:
```html
<script src="https://api-maps.yandex.ru/2.1/?lang=ru_RU&apikey=8e052fe9-09cb-4d4e-acd3-2ad3f9ebb355"></script>
```

### Telegram WebApp

Настройка автоматически загружается из:
```html
<script src="https://telegram.org/js/telegram-web-app.js"></script>
```

## 🐛 Отладка

### Проблемы с темной темой
Проверьте консоль браузера на наличие ошибок инициализации

### Проблемы с Telegram WebApp
- Убедитесь, что приложение открыто в Telegram
- Проверьте поддержку WebApp в версии Telegram

### Проблемы со свайпами
- Очистите кеш браузера
- Проверьте работу touch событий в dev tools

## 📄 Лицензия

MIT License - подробности в файле LICENSE

## 🤝 Участие в разработке

1. Форкните репозиторий
2. Создайте ветку для новой функции
3. Внесите изменения
4. Создайте Pull Request

## 📞 Поддержка

При возникновении проблем создайте Issue в GitHub репозитории с подробным описанием проблемы.