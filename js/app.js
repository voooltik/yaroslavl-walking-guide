// Основное приложение
class YaroslavlGuideApp {
    constructor() {
        this.isInitialized = false;
        this.hasActiveRoute = false;
        this.currentRoute = [];
        this.selectedCategories = [];
        this.routeStartedFromExternalTab = false;
        
        // Сервисы
        this.telegram = window.telegramWebApp;
        this.userDataService = window.userDataService;
        this.onboardingService = window.onboardingService;
        this.modalManager = window.modalManager;
        this.appModals = window.appModals;
        this.tabManager = window.tabManager;
        this.yandexMap = window.yandexMapService;
        
        this.init();
    }
    
    async init() {
        try {
            console.log('Initializing Yaroslavl Guide App...');
            
            // Показываем экран загрузки
            this.showLoadingScreen();
            
            // Инициализация компонентов
            await this.initializeComponents();
            
            // Применение темы
            this.initializeTheme();
            
            // Инициализация обработчиков событий
            this.initializeEventHandlers();
            
            // Проверка онбординга
            this.checkInitialOnboarding();
            
            // Скрываем экран загрузки и показываем приложение
            this.hideLoadingScreen();
            
            this.isInitialized = true;
            console.log('App initialized successfully');
            
        } catch (error) {
            console.error('App initialization failed:', error);
            this.showErrorScreen(error);
        }
    }
    
    // Показ экрана загрузки
    showLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        const mainContent = document.getElementById('main-content');
        const bottomNav = document.getElementById('bottom-nav');
        
        if (loadingScreen) loadingScreen.classList.remove('hidden');
        if (mainContent) mainContent.classList.add('hidden');
        if (bottomNav) bottomNav.classList.add('hidden');
    }
    
    // Скрытие экрана загрузки
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        const mainContent = document.getElementById('main-content');
        const bottomNav = document.getElementById('bottom-nav');
        
        if (loadingScreen) loadingScreen.classList.add('hidden');
        if (mainContent) mainContent.classList.remove('hidden');
        if (bottomNav) bottomNav.classList.remove('hidden');
    }
    
    // Показ экрана ошибки
    showErrorScreen(error) {
        const errorScreen = document.getElementById('error-screen');
        const errorMessage = document.getElementById('error-message');
        const errorDetails = document.getElementById('error-details');
        const loadingScreen = document.getElementById('loading-screen');
        const mainContent = document.getElementById('main-content');
        
        if (loadingScreen) loadingScreen.classList.add('hidden');
        if (mainContent) mainContent.classList.add('hidden');
        
        if (errorScreen) {
            errorScreen.classList.remove('hidden');
            
            if (errorMessage) {
                errorMessage.textContent = error.message || 'Неизвестная ошибка';
            }
            
            if (errorDetails) {
                errorDetails.textContent = error.stack || error.toString();
            }
        }
    }
    
    // Инициализация компонентов
    async initializeComponents() {
        // Инициализация карты (если нужно)
        if (document.getElementById('yandex-map')) {
            try {
                await this.yandexMap.init();
            } catch (error) {
                console.warn('Map initialization failed:', error);
            }
        }
        
        // Небольшая задержка для демонстрации загрузки
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    // Инициализация темы
    initializeTheme() {
        let isDark = false;
        
        // Проверяем тему из Telegram
        if (this.telegram.isAvailable) {
            isDark = this.telegram.colorScheme === 'dark';
        } else {
            // Проверяем сохраненную тему
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme) {
                isDark = savedTheme === 'dark';
            } else {
                // Системные настройки
                isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            }
        }
        
        this.setTheme(isDark);
    }
    
    // Установка темы
    setTheme(isDark) {
        document.documentElement.classList.toggle('dark', isDark);
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        
        // Обновляем цвета Telegram
        if (this.telegram.isAvailable) {
            this.telegram.setHeaderColor(isDark ? '#1e293b' : '#ffffff');
            this.telegram.setBackgroundColor(isDark ? '#0f172a' : '#fafafa');
        }
        
        // Обновляем тему карты
        if (this.yandexMap.isInitialized) {
            this.yandexMap.setTheme(isDark);
        }
    }
    
    // Переключение темы
    toggleTheme() {
        const isDark = !document.documentElement.classList.contains('dark');
        this.setTheme(isDark);
        
        if (this.telegram.isAvailable) {
            this.telegram.selectionFeedback();
        }
    }
    
    // Инициализация обработчиков событий
    initializeEventHandlers() {
        // Кнопки переключения темы
        document.addEventListener('click', (e) => {
            if (e.target.closest('[id$="theme-toggle"], [id*="theme-toggle"]')) {
                e.preventDefault();
                this.toggleTheme();
            }
        });
        
        // Кнопка повтора при ошибке
        const retryBtn = document.getElementById('retry-btn');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                window.location.reload();
            });
        }
        
        // Telegram обработчики
        if (this.telegram.isAvailable) {
            window.addEventListener('telegram-back', () => {
                this.handleTelegramBack();
            });
            
            window.addEventListener('telegram-main-button', () => {
                this.handleTelegramMainButton();
            });
            
            window.addEventListener('telegram-theme-changed', (event) => {
                this.setTheme(event.detail.colorScheme === 'dark');
            });
        }
        
        // Обработчики маршрутов
        this.initRouteHandlers();
    }
    
    // Инициализация обработчиков маршрутов
    initRouteHandlers() {
        const completeRouteBtn = document.getElementById('complete-route-btn');
        const nextPlaceBtn = document.getElementById('next-place-btn');
        
        if (completeRouteBtn) {
            completeRouteBtn.addEventListener('click', () => {
                this.handleCompleteRoute();
            });
        }
        
        if (nextPlaceBtn) {
            nextPlaceBtn.addEventListener('click', () => {
                this.handleNextPlace();
            });
        }
    }
    
    // Проверка начального онбординга
    checkInitialOnboarding() {
        if (!this.onboardingService.hasSeenWelcome()) {
            // Показываем приветственное сообщение через некоторое время
            setTimeout(() => {
                this.showWelcomeOnboarding();
            }, 2000);
        }
    }
    
    // Показ приветственного онбординга
    showWelcomeOnboarding() {
        const welcomeData = {
            icon: '🏛️',
            title: 'Добро пожаловать в Ярославль!',
            description: 'Откройте для себя красоту древнего города с нашим интерактивным гидом. Создавайте маршруты, находите интересные места и изучайте историю города.'
        };
        
        const modal = document.getElementById('onboarding-modal');
        const content = modal.querySelector('#onboarding-content');
        
        if (content) {
            content.innerHTML = window.ModalTemplates.onboarding(welcomeData);
            this.modalManager.showModal('onboarding-modal');
            
            // Отмечаем, что приветствие показано
            this.onboardingService.markWelcomeSeen();
        }
    }
    
    // Обработка кнопки "Назад" от Telegram
    handleTelegramBack() {
        if (this.appModals.hasOpenModals()) {
            this.appModals.closeAll();
        } else if (this.hasActiveRoute) {
            this.telegram.showConfirm('Завершить маршрут?', (confirmed) => {
                if (confirmed) {
                    this.handleCompleteRoute();
                }
            });
        }
    }
    
    // Обработка главной кнопки Telegram
    handleTelegramMainButton() {
        if (this.hasActiveRoute) {
            this.handleCompleteRoute();
        }
    }
    
    // Построение маршрута
    handleRouteBuilt(categories) {
        try {
            this.selectedCategories = categories;
            
            // Фильтруем места по выбранным категориям
            const filteredPlaces = window.AppData.filterPlacesByCategories(categories);
            
            // Выбираем случайные места для маршрута (3-5 мест)
            const routeLength = Math.min(Math.max(3, Math.floor(Math.random() * 3) + 3), filteredPlaces.length);
            const shuffled = [...filteredPlaces].sort(() => 0.5 - Math.random());
            const routePlaces = shuffled.slice(0, routeLength);
            
            // Добавляем расстояния и время (в реальном приложении это было бы из API)
            this.currentRoute = routePlaces.map((place, index) => ({
                ...place,
                distance: `${(Math.random() * 2 + 0.5).toFixed(1)} км`,
                duration: `${Math.floor(Math.random() * 20 + 5)} мин`
            }));
            
            this.appModals.showRouteConfirmation(this.currentRoute);
            
            if (this.telegram.isAvailable) {
                this.telegram.showBackButton(() => {
                    this.modalManager.closeModal('route-confirmation-modal');
                    this.telegram.hideBackButton();
                });
                this.telegram.impactFeedback('medium');
            }
        } catch (error) {
            console.error('Route building error:', error);
            this.handleError(error, 'Ошибка построения маршрута');
        }
    }
    
    // Начало маршрута
    handleStartRoute() {
        try {
            this.modalManager.closeModal('route-confirmation-modal');
            this.hasActiveRoute = true;
            
            // Отмечаем, что маршрут был запущен из внешней вкладки
            if (this.tabManager.getCurrentTab() !== 'route') {
                this.routeStartedFromExternalTab = true;
            }
            
            // Переключаемся на вкладку маршрута
            this.tabManager.goToTab('route');
            
            // Показываем активный маршрут
            this.showActiveRoute();
            
            if (this.telegram.isAvailable) {
                this.telegram.showMainButton('Завершить маршрут', () => {
                    this.handleCompleteRoute();
                });
                this.telegram.notificationFeedback('success');
            }
            
            console.log('Route started');
            
        } catch (error) {
            console.error('Route start error:', error);
            this.handleError(error, 'Ошибка запуска маршрута');
        }
    }
    
    // Показ активного маршрута
    showActiveRoute() {
        // Скрываем построитель маршрутов
        const routeBuilderTab = document.getElementById('route-builder-tab');
        const routeTab = document.getElementById('route-tab');
        
        if (routeBuilderTab) routeBuilderTab.classList.add('hidden');
        if (routeTab) routeTab.classList.remove('hidden');
        
        // Обновляем информацию о маршруте
        this.updateRouteInfo();
        
        // Строим маршрут на карте
        if (this.yandexMap.isInitialized) {
            this.yandexMap.buildRoute(this.currentRoute);
        }
        
        // Показываем приветственное сообщение если нужно
        if (this.routeStartedFromExternalTab) {
            this.showRouteWelcomeMessage();
        }
    }
    
    // Показ приветственного сообщения для маршрута
    showRouteWelcomeMessage() {
        const welcomeCard = document.getElementById('route-welcome-card');
        if (welcomeCard) {
            welcomeCard.innerHTML = `
                <h3 class="text-lg font-semibold mb-2">Маршрут активен!</h3>
                <p class="text-muted-foreground mb-4">Следуйте по маршруту, посещайте места и получайте новые впечатления от Ярославля.</p>
                <div class="flex items-center text-sm text-primary">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    Нажмите "Завершить маршрут" когда закончите прогулку
                </div>
            `;
        }
    }
    
    // Обновление информации о маршруте
    updateRouteInfo() {
        const routeProgress = document.getElementById('route-progress');
        const currentPlaceInfo = document.getElementById('current-place-info');
        
        if (routeProgress && this.currentRoute.length > 0) {
            routeProgress.textContent = `Место 1 из ${this.currentRoute.length}`;
        }
        
        if (currentPlaceInfo && this.currentRoute.length > 0) {
            const currentPlace = this.currentRoute[0];
            currentPlaceInfo.innerHTML = `
                <div class="flex items-start gap-3">
                    <img src="${currentPlace.image}" alt="${currentPlace.name}" class="w-16 h-16 rounded-lg object-cover shrink-0">
                    <div class="flex-1">
                        <h3 class="font-semibold">${currentPlace.name}</h3>
                        <div class="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                            <span>⭐ ${currentPlace.rating}/5</span>
                            <span>📍 ${currentPlace.distance}</span>
                            <span>🚶 ${currentPlace.duration}</span>
                        </div>
                        <p class="text-sm text-muted-foreground line-clamp-2">${currentPlace.description}</p>
                    </div>
                </div>
            `;
        }
    }
    
    // Переход к следующему месту
    handleNextPlace() {
        if (this.currentRoute.length > 1) {
            // Отмечаем текущее место как посещенное
            const currentPlace = this.currentRoute.shift();
            this.userDataService.visitPlace(currentPlace.id);
            
            // Обновляем информацию
            this.updateRouteInfo();
            
            if (this.telegram.isAvailable) {
                this.telegram.impactFeedback('light');
            }
        } else {
            // Это было последнее место
            this.handleCompleteRoute();
        }
    }
    
    // Завершение маршрута
    handleCompleteRoute() {
        try {
            this.hasActiveRoute = false;
            this.routeStartedFromExternalTab = false;
            
            // Отмечаем все места как посещенные
            this.currentRoute.forEach(place => {
                this.userDataService.visitPlace(place.id);
            });
            
            // Генерируем статистику маршрута
            const totalDistance = this.currentRoute.reduce((sum, place) => {
                const distance = parseFloat(place.distance.replace(' км', ''));
                return sum + distance;
            }, 0);
            
            const totalDuration = this.currentRoute.reduce((sum, place) => {
                const duration = parseInt(place.duration.replace(' мин', ''));
                return sum + duration;
            }, 0);
            
            const stats = {
                distance: `${totalDistance.toFixed(1)} км`,
                duration: `${Math.floor(totalDuration / 60)}ч ${totalDuration % 60}м`,
                steps: Math.floor(totalDistance * 1300), // Примерно 1300 шагов на км
                placesVisited: this.currentRoute.map(place => ({
                    id: place.id,
                    name: place.name,
                    image: place.image,
                    category: place.category
                })),
                experienceGained: this.currentRoute.length * 100 + Math.floor(totalDistance * 50)
            };
            
            // Сохраняем завершенный маршрут
            const routeName = this.selectedCategories.length > 0 
                ? `Маршрут по ${this.selectedCategories.join(', ')}`
                : 'Общий маршрут';
            
            this.userDataService.completeRoute(routeName, totalDistance, totalDuration, this.currentRoute.length);
            
            // Показываем статистику
            this.appModals.showRouteStats(stats);
            
            // Возвращаемся к построителю маршрутов
            this.showRouteBuilder();
            
            if (this.telegram.isAvailable) {
                this.telegram.hideMainButton();
                this.telegram.showBackButton(() => {
                    this.modalManager.closeModal('route-stats-modal');
                    this.telegram.hideBackButton();
                });
                this.telegram.notificationFeedback('success');
            }
            
            console.log('Route completed');
            
        } catch (error) {
            console.error('Route completion error:', error);
            this.handleError(error, 'Ошибка завершения маршрута');
        }
    }
    
    // Показ построителя маршрутов
    showRouteBuilder() {
        const routeBuilderTab = document.getElementById('route-builder-tab');
        const routeTab = document.getElementById('route-tab');
        
        if (routeBuilderTab) routeBuilderTab.classList.remove('hidden');
        if (routeTab) routeTab.classList.add('hidden');
        
        // Очищаем карту
        if (this.yandexMap.isInitialized) {
            this.yandexMap.clearRoute();
        }
    }
    
    // Замена места в маршруте
    handleReplacePlace(placeId) {
        try {
            const placeToReplace = this.currentRoute.find(p => p.id === placeId);
            if (!placeToReplace) return;
            
            // Находим альтернативы той же категории
            const alternatives = window.AppData.places.filter(place => 
                place.category === placeToReplace.category && 
                !this.currentRoute.some(routePlace => routePlace.id === place.id)
            );
            
            if (alternatives.length > 0) {
                const newPlace = alternatives[Math.floor(Math.random() * alternatives.length)];
                const updatedRoute = this.currentRoute.map(place => 
                    place.id === placeId ? {
                        ...newPlace,
                        distance: `${(Math.random() * 2 + 0.5).toFixed(1)} км`,
                        duration: `${Math.floor(Math.random() * 20 + 5)} мин`
                    } : place
                );
                
                this.currentRoute = updatedRoute;
                
                // Обновляем модалку
                const modal = document.getElementById('route-confirmation-modal');
                const content = modal.querySelector('#route-places-list');
                if (content) {
                    content.innerHTML = window.ModalTemplates.routeConfirmation(this.currentRoute);
                }
                
                if (this.telegram.isAvailable) {
                    this.telegram.impactFeedback('light');
                }
            }
        } catch (error) {
            console.error('Place replacement error:', error);
        }
    }
    
    // Построение маршрута к одному месту
    handleNavigateToPlace(place) {
        try {
            const routePlaces = [{
                ...place,
                distance: `${(Math.random() * 2 + 0.5).toFixed(1)} км`,
                duration: `${Math.floor(Math.random() * 20 + 5)} мин`
            }];
            
            this.currentRoute = routePlaces;
            this.selectedCategories = [place.category];
            
            this.appModals.showRouteConfirmation(this.currentRoute);
            
            if (this.telegram.isAvailable) {
                this.telegram.showBackButton(() => {
                    this.modalManager.closeModal('route-confirmation-modal');
                    this.telegram.hideBackButton();
                });
                this.telegram.impactFeedback('medium');
            }
            
            console.log('Building route to single place:', place.name);
        } catch (error) {
            console.error('Navigation error:', error);
            this.handleError(error, 'Ошибка построения маршрута');
        }
    }
    
    // Переключение лайка места
    togglePlaceLike(placeId) {
        const userDataService = this.userDataService;
        
        if (userDataService.isPlaceLiked(placeId)) {
            userDataService.unlikePlace(placeId);
        } else {
            userDataService.likePlace(placeId);
        }
        
        if (this.telegram.isAvailable) {
            this.telegram.impactFeedback('light');
        }
    }
    
    // Продолжение онбординга
    continueOnboarding() {
        const nextTab = this.onboardingService.getNextUncompletedTab();
        if (nextTab) {
            this.tabManager.goToTab(nextTab);
            setTimeout(() => {
                this.appModals.showOnboarding(nextTab);
            }, 500);
        }
    }
    
    // Обработка ошибок
    handleError(error, message = 'Произошла ошибка') {
        console.error(message, error);
        
        if (this.telegram.isAvailable) {
            this.telegram.showAlert(`${message}: ${error.message}`);
        } else {
            alert(`${message}: ${error.message}`);
        }
        
        // Трекинг ошибки
        window.Utils.trackError(error, message);
    }
    
    // Получение текущего состояния приложения
    getState() {
        return {
            isInitialized: this.isInitialized,
            hasActiveRoute: this.hasActiveRoute,
            currentRoute: this.currentRoute,
            selectedCategories: this.selectedCategories,
            activeTab: this.tabManager.getCurrentTab()
        };
    }
    
    // Очистка ресурсов
    destroy() {
        this.appModals.destroy();
        
        if (this.yandexMap.isInitialized) {
            this.yandexMap.destroy();
        }
    }
}

// Инициализация приложения при загрузке DOM
document.addEventListener('DOMContentLoaded', () => {
    window.app = new YaroslavlGuideApp();
});

// Обработка ошибок JavaScript
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    
    if (window.app) {
        window.app.handleError(event.error, 'Глобальная ошибка');
    }
});

// Обработка необработанных промисов
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    
    if (window.app) {
        window.app.handleError(new Error(event.reason), 'Необработанная ошибка промиса');
    }
});