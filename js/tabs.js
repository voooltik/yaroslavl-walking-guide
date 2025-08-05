// Управление вкладками и навигацией
class TabManager {
    constructor() {
        this.activeTab = 'route';
        this.tabs = ['route', 'places', 'local', 'bonuses', 'profile'];
        this.onboardingService = window.onboardingService;
        this.userDataService = window.userDataService;
        this.appModals = window.appModals;
        
        this.init();
    }
    
    init() {
        this.initNavigation();
        this.initTabContent();
        this.checkOnboarding();
        
        // Показываем начальную вкладку
        this.showTab(this.activeTab);
    }
    
    // Инициализация навигации
    initNavigation() {
        const navTabs = document.querySelectorAll('.nav-tab');
        
        navTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                const tabId = tab.dataset.tab;
                this.switchTab(tabId);
            });
        });
    }
    
    // Инициализация контента вкладок
    initTabContent() {
        // Скрываем все вкладки
        this.tabs.forEach(tabId => {
            const tabElement = document.getElementById(`${tabId}-tab`);
            if (tabElement) {
                tabElement.classList.add('hidden');
            }
        });
        
        // Инициализируем контент для каждой вкладки
        this.initRouteTab();
        this.initPlacesTab();
        this.initLocalTab();
        this.initBonusesTab();
        this.initProfileTab();
    }
    
    // Переключение вкладки
    switchTab(tabId) {
        if (!this.tabs.includes(tabId)) {
            console.warn(`Unknown tab: ${tabId}`);
            return;
        }
        
        // Скрываем текущую вкладку
        this.hideTab(this.activeTab);
        
        // Показываем новую вкладку
        this.showTab(tabId);
        
        // Обновляем навигацию
        this.updateNavigation(tabId);
        
        // Проверяем онбординг
        this.checkTabOnboarding(tabId);
        
        // Telegram haptic feedback
        const telegram = window.telegramWebApp;
        if (telegram.isAvailable) {
            telegram.selectionFeedback();
        }
        
        this.activeTab = tabId;
    }
    
    // Показ вкладки
    showTab(tabId) {
        const tabElement = this.getTabElement(tabId);
        if (tabElement) {
            tabElement.classList.remove('hidden');
            
            // Дополнительные действия для конкретных вкладок
            this.onTabShow(tabId);
        }
    }
    
    // Скрытие вкладки
    hideTab(tabId) {
        const tabElement = this.getTabElement(tabId);
        if (tabElement) {
            tabElement.classList.add('hidden');
            
            // Дополнительные действия для конкретных вкладок
            this.onTabHide(tabId);
        }
    }
    
    // Получение элемента вкладки
    getTabElement(tabId) {
        return document.getElementById(`${tabId}-tab`);
    }
    
    // Обновление навигации
    updateNavigation(activeTabId) {
        const navTabs = document.querySelectorAll('.nav-tab');
        
        navTabs.forEach(tab => {
            const tabId = tab.dataset.tab;
            if (tabId === activeTabId) {
                tab.classList.remove('text-muted-foreground');
                tab.classList.add('text-foreground');
            } else {
                tab.classList.remove('text-foreground');
                tab.classList.add('text-muted-foreground');
            }
        });
    }
    
    // Проверка онбординга
    checkOnboarding() {
        if (!this.onboardingService.hasSeenWelcome()) {
            this.showWelcomeOnboarding();
        }
    }
    
    // Проверка онбординга для конкретной вкладки
    checkTabOnboarding(tabId) {
        if (this.onboardingService.shouldShowOnboarding(tabId)) {
            setTimeout(() => {
                this.appModals.showOnboarding(tabId);
            }, 500); // Небольшая задержка для плавности
        }
    }
    
    // Показ приветственного онбординга
    showWelcomeOnboarding() {
        const welcomeData = {
            icon: '👋',
            title: 'Добро пожаловать в гид по Ярославлю!',
            description: 'Откройте для себя красоту древнего города с нашим интерактивным гидом'
        };
        
        const modal = document.getElementById('onboarding-modal');
        const content = modal.querySelector('#onboarding-content');
        
        if (content) {
            content.innerHTML = window.ModalTemplates.onboarding(welcomeData);
            window.modalManager.showModal('onboarding-modal');
        }
    }
    
    // Действия при показе вкладки
    onTabShow(tabId) {
        switch (tabId) {
            case 'route':
                this.onRouteTabShow();
                break;
            case 'places':
                this.onPlacesTabShow();
                break;
            case 'local':
                this.onLocalTabShow();
                break;
            case 'bonuses':
                this.onBonusesTabShow();
                break;
            case 'profile':
                this.onProfileTabShow();
                break;
        }
    }
    
    // Действия при скрытии вкладки
    onTabHide(tabId) {
        switch (tabId) {
            case 'route':
                this.onRouteTabHide();
                break;
            case 'places':
                this.onPlacesTabHide();
                break;
        }
    }
    
    // Инициализация вкладки маршрутов
    initRouteTab() {
        const buildBtn = document.getElementById('build-route-btn');
        if (buildBtn) {
            buildBtn.addEventListener('click', () => {
                this.handleBuildRoute();
            });
        }
        
        // Инициализация категорий
        this.renderCategories();
    }
    
    // Рендер категорий
    renderCategories() {
        const grid = document.getElementById('categories-grid');
        if (!grid) return;
        
        grid.innerHTML = window.AppData.categories.map(category => `
            <label class="category-item flex flex-col items-center p-4 border border-border rounded-xl cursor-pointer hover:bg-accent/50 transition-colors">
                <input type="checkbox" class="sr-only category-checkbox" value="${category.id}">
                <div class="w-12 h-12 ${category.color} rounded-full flex items-center justify-center text-white text-xl mb-2">
                    ${category.icon}
                </div>
                <span class="text-sm font-medium text-center">${category.name}</span>
            </label>
        `).join('');
        
        // Обработчики для категорий
        grid.addEventListener('change', this.updateBuildButton.bind(this));
        grid.addEventListener('click', this.handleCategoryClick.bind(this));
    }
    
    // Обработка клика по категории
    handleCategoryClick(e) {
        const item = e.target.closest('.category-item');
        if (!item) return;
        
        const checkbox = item.querySelector('.category-checkbox');
        const isChecked = checkbox.checked;
        
        if (isChecked) {
            item.classList.add('bg-accent');
            item.classList.add('border-primary');
        } else {
            item.classList.remove('bg-accent');
            item.classList.remove('border-primary');
        }
        
        const telegram = window.telegramWebApp;
        if (telegram.isAvailable) {
            telegram.impactFeedback('light');
        }
    }
    
    // Обновление кнопки построения маршрута
    updateBuildButton() {
        const checkboxes = document.querySelectorAll('.category-checkbox:checked');
        const buildBtn = document.getElementById('build-route-btn');
        
        if (buildBtn) {
            if (checkboxes.length > 0) {
                buildBtn.disabled = false;
                buildBtn.textContent = `Построить маршрут (${checkboxes.length})`;
            } else {
                buildBtn.disabled = false; // Разрешаем построение общего маршрута
                buildBtn.textContent = 'Построить общий маршрут';
            }
        }
    }
    
    // Обработка построения маршрута
    handleBuildRoute() {
        const checkedCategories = Array.from(document.querySelectorAll('.category-checkbox:checked'))
            .map(cb => cb.value);
        
        if (window.app && window.app.handleRouteBuilt) {
            window.app.handleRouteBuilt(checkedCategories);
        }
    }
    
    // Инициализация вкладки мест
    initPlacesTab() {
        this.renderTinderCards();
        this.initTinderControls();
    }
    
    // Рендер карточек в стиле Tinder
    renderTinderCards() {
        const container = document.getElementById('cards-container');
        if (!container) return;
        
        const places = window.AppData.getRandomPlaces(10);
        
        container.innerHTML = places.map((place, index) => `
            <div class="tinder-card absolute inset-4 bg-card rounded-xl border border-border overflow-hidden shadow-lg" 
                 data-place-id="${place.id}" 
                 style="z-index: ${10 - index}; transform: translateY(${index * 4}px) scale(${1 - index * 0.02});">
                <img src="${place.image}" alt="${place.name}" class="w-full h-64 object-cover">
                <div class="p-4 space-y-2">
                    <h3 class="text-lg font-semibold">${place.name}</h3>
                    <div class="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>⭐ ${place.rating}/5</span>
                        <span>📍 ${place.distance}</span>
                        <span>🚶 ${place.duration}</span>
                    </div>
                    <p class="text-muted-foreground line-clamp-2">${place.description}</p>
                    <div class="flex flex-wrap gap-1">
                        ${place.tags.slice(0, 3).map(tag => `
                            <span class="bg-accent/30 text-accent-foreground px-2 py-1 rounded-full text-xs">${tag}</span>
                        `).join('')}
                    </div>
                </div>
            </div>
        `).join('');
        
        // Добавляем обработчики свайпов
        this.initSwipeHandlers();
    }
    
    // Инициализация контролов Tinder
    initTinderControls() {
        const skipBtn = document.getElementById('skip-btn');
        const likeBtn = document.getElementById('like-btn');
        
        if (skipBtn) {
            skipBtn.addEventListener('click', () => this.handleSkip());
        }
        
        if (likeBtn) {
            likeBtn.addEventListener('click', () => this.handleLike());
        }
    }
    
    // Обработка свайпов
    initSwipeHandlers() {
        const cards = document.querySelectorAll('.tinder-card');
        
        cards.forEach(card => {
            let startX = 0;
            let currentX = 0;
            let isDragging = false;
            
            card.addEventListener('touchstart', (e) => {
                startX = e.touches[0].clientX;
                isDragging = true;
            });
            
            card.addEventListener('touchmove', (e) => {
                if (!isDragging) return;
                
                currentX = e.touches[0].clientX - startX;
                const rotation = currentX * 0.1;
                
                card.style.transform = `translateX(${currentX}px) rotate(${rotation}deg)`;
                
                // Показываем индикаторы
                if (currentX > 50) {
                    card.classList.add('swiping-right');
                    card.classList.remove('swiping-left');
                } else if (currentX < -50) {
                    card.classList.add('swiping-left');
                    card.classList.remove('swiping-right');
                } else {
                    card.classList.remove('swiping-right', 'swiping-left');
                }
            });
            
            card.addEventListener('touchend', () => {
                if (!isDragging) return;
                isDragging = false;
                
                if (Math.abs(currentX) > 100) {
                    // Свайп завершен
                    if (currentX > 0) {
                        this.swipeRight(card);
                    } else {
                        this.swipeLeft(card);
                    }
                } else {
                    // Возвращаем карточку назад
                    card.style.transform = '';
                    card.classList.remove('swiping-right', 'swiping-left');
                }
                
                currentX = 0;
            });
            
            // Клик для показа деталей
            card.addEventListener('click', () => {
                if (Math.abs(currentX) < 10) { // Только если не было свайпа
                    const placeId = parseInt(card.dataset.placeId);
                    const place = window.AppData.places.find(p => p.id === placeId);
                    if (place) {
                        window.appModals.showPlaceDetails(place);
                    }
                }
            });
        });
    }
    
    // Свайп влево (пропустить)
    swipeLeft(card) {
        card.style.transform = 'translateX(-100%) rotate(-30deg)';
        card.style.opacity = '0';
        
        setTimeout(() => {
            card.remove();
            this.checkForMoreCards();
        }, 300);
        
        const telegram = window.telegramWebApp;
        if (telegram.isAvailable) {
            telegram.impactFeedback('light');
        }
    }
    
    // Свайп вправо (лайк)
    swipeRight(card) {
        const placeId = parseInt(card.dataset.placeId);
        this.userDataService.likePlace(placeId);
        
        card.style.transform = 'translateX(100%) rotate(30deg)';
        card.style.opacity = '0';
        
        setTimeout(() => {
            card.remove();
            this.checkForMoreCards();
        }, 300);
        
        const telegram = window.telegramWebApp;
        if (telegram.isAvailable) {
            telegram.impactFeedback('medium');
        }
    }
    
    // Обработка кнопки "Пропустить"
    handleSkip() {
        const topCard = document.querySelector('.tinder-card:last-child');
        if (topCard) {
            this.swipeLeft(topCard);
        }
    }
    
    // Обработка кнопки "Лайк"
    handleLike() {
        const topCard = document.querySelector('.tinder-card:last-child');
        if (topCard) {
            this.swipeRight(topCard);
        }
    }
    
    // Проверка необходимости добавления новых карточек
    checkForMoreCards() {
        const remainingCards = document.querySelectorAll('.tinder-card').length;
        
        if (remainingCards < 3) {
            this.addMoreCards();
        }
        
        if (remainingCards === 0) {
            this.showNoMoreCards();
        }
    }
    
    // Добавление новых карточек
    addMoreCards() {
        const container = document.getElementById('cards-container');
        if (!container) return;
        
        const newPlaces = window.AppData.getRandomPlaces(5);
        const existingCards = container.querySelectorAll('.tinder-card').length;
        
        newPlaces.forEach((place, index) => {
            const cardElement = document.createElement('div');
            cardElement.className = 'tinder-card absolute inset-4 bg-card rounded-xl border border-border overflow-hidden shadow-lg';
            cardElement.dataset.placeId = place.id;
            cardElement.style.zIndex = existingCards - index;
            cardElement.style.transform = `translateY(${(existingCards + index) * 4}px) scale(${1 - (existingCards + index) * 0.02})`;
            
            cardElement.innerHTML = `
                <img src="${place.image}" alt="${place.name}" class="w-full h-64 object-cover">
                <div class="p-4 space-y-2">
                    <h3 class="text-lg font-semibold">${place.name}</h3>
                    <div class="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>⭐ ${place.rating}/5</span>
                        <span>📍 ${place.distance}</span>
                        <span>🚶 ${place.duration}</span>
                    </div>
                    <p class="text-muted-foreground line-clamp-2">${place.description}</p>
                    <div class="flex flex-wrap gap-1">
                        ${place.tags.slice(0, 3).map(tag => `
                            <span class="bg-accent/30 text-accent-foreground px-2 py-1 rounded-full text-xs">${tag}</span>
                        `).join('')}
                    </div>
                </div>
            `;
            
            container.appendChild(cardElement);
            this.initSwipeHandlers();
        });
    }
    
    // Показ сообщения об отсутствии карточек
    showNoMoreCards() {
        const container = document.getElementById('cards-container');
        if (!container) return;
        
        container.innerHTML = `
            <div class="flex items-center justify-center h-full text-center">
                <div class="space-y-4">
                    <div class="text-4xl">🎉</div>
                    <h3 class="text-lg font-semibold">Все места просмотрены!</h3>
                    <p class="text-muted-foreground">Попробуйте обновить список или создать маршрут из понравившихся мест</p>
                    <button onclick="window.tabManager.renderTinderCards()" class="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                        Показать больше мест
                    </button>
                </div>
            </div>
        `;
    }
    
    // Инициализация остальных вкладок
    initLocalTab() {
        this.renderLocals();
    }
    
    initBonusesTab() {
        this.renderBonuses();
    }
    
    initProfileTab() {
        this.renderProfile();
    }
    
    // Рендер местных жителей
    renderLocals() {
        const grid = document.getElementById('locals-grid');
        if (!grid) return;
        
        grid.innerHTML = window.AppData.locals.map(local => `
            <div class="bg-card border border-border rounded-xl p-4 cursor-pointer hover:bg-accent/50 transition-colors" 
                 onclick="window.appModals.showLocalDetails(${local.id})">
                <div class="flex items-start gap-4">
                    <img src="${local.avatar}" alt="${local.name}" class="w-16 h-16 rounded-full object-cover shrink-0">
                    <div class="flex-1">
                        <h3 class="font-semibold">${local.name}</h3>
                        <p class="text-sm text-muted-foreground">${local.age} лет • ${local.occupation}</p>
                        <p class="text-sm mt-2 line-clamp-2">${local.story}</p>
                        <div class="mt-3 text-xs text-primary">
                            💡 ${local.tip}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    // Рендер бонусов
    renderBonuses() {
        const grid = document.getElementById('bonuses-grid');
        if (!grid) return;
        
        grid.innerHTML = window.AppData.bonuses.map(bonus => `
            <div class="bg-card border border-border rounded-xl p-4">
                <div class="flex items-start gap-4">
                    <div class="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                        <span class="text-2xl">${bonus.type === 'restaurant' ? '🍽️' : bonus.type === 'cafe' ? '☕' : '🎭'}</span>
                    </div>
                    <div class="flex-1">
                        <h3 class="font-semibold">${bonus.title}</h3>
                        <p class="text-sm text-muted-foreground mt-1">${bonus.description}</p>
                        <p class="text-xs text-muted-foreground mt-2">Действует до: ${window.Utils.formatDate(bonus.validUntil)}</p>
                        <div class="flex gap-2 mt-3">
                            <button onclick="window.appModals.showBonusQR('${bonus.qrCode}')" 
                                    class="flex-1 py-2 px-3 bg-primary text-primary-foreground rounded-lg text-sm hover:bg-primary/90 transition-colors">
                                QR-код
                            </button>
                            <button onclick="window.app.buildRouteToPlace(${bonus.place.id})" 
                                    class="flex-1 py-2 px-3 border border-border rounded-lg text-sm hover:bg-accent transition-colors">
                                Маршрут
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    // Рендер профиля
    renderProfile() {
        const content = document.getElementById('profile-content');
        if (!content) return;
        
        const stats = this.userDataService.getUserStats();
        const telegram = window.telegramWebApp;
        
        content.innerHTML = `
            <div class="bg-card border border-border rounded-xl p-6 text-center">
                <div class="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span class="text-2xl">${telegram.user?.first_name?.[0] || '👤'}</span>
                </div>
                <h2 class="text-xl font-semibold">${telegram.user?.first_name || 'Путешественник'} ${telegram.user?.last_name || ''}</h2>
                <p class="text-muted-foreground">Уровень ${stats.level}</p>
                <div class="mt-4 bg-accent/30 rounded-full h-2">
                    <div class="bg-primary h-2 rounded-full" style="width: ${(stats.experiencePoints % 1000) / 10}%"></div>
                </div>
                <p class="text-sm text-muted-foreground mt-2">${stats.experiencePoints % 1000}/1000 опыта до следующего уровня</p>
            </div>
            
            <div class="grid grid-cols-2 gap-4">
                <div class="bg-card border border-border rounded-xl p-4 text-center">
                    <div class="text-2xl font-bold text-primary">${stats.routesCompleted}</div>
                    <div class="text-sm text-muted-foreground">Маршрутов</div>
                </div>
                <div class="bg-card border border-border rounded-xl p-4 text-center">
                    <div class="text-2xl font-bold text-primary">${stats.placesVisited}</div>
                    <div class="text-sm text-muted-foreground">Мест</div>
                </div>
                <div class="bg-card border border-border rounded-xl p-4 text-center">
                    <div class="text-2xl font-bold text-primary">${window.Utils.formatDistance(stats.totalDistance * 1000)}</div>
                    <div class="text-sm text-muted-foreground">Пройдено</div>
                </div>
                <div class="bg-card border border-border rounded-xl p-4 text-center">
                    <div class="text-2xl font-bold text-primary">${window.Utils.formatDuration(stats.totalTime)}</div>
                    <div class="text-sm text-muted-foreground">Времени</div>
                </div>
            </div>
            
            ${stats.achievements.length > 0 ? `
                <div class="bg-card border border-border rounded-xl p-4">
                    <h3 class="font-semibold mb-3">Достижения</h3>
                    <div class="space-y-2">
                        ${stats.achievements.slice(0, 5).map(achievement => `
                            <div class="flex items-center gap-3 p-2 bg-accent/20 rounded-lg">
                                <span class="text-xl">${achievement.icon}</span>
                                <div>
                                    <div class="font-medium text-sm">${achievement.title}</div>
                                    <div class="text-xs text-muted-foreground">${achievement.description}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
        `;
    }
    
    // Обработчики событий для показа/скрытия вкладок
    onRouteTabShow() {
        // Дополнительная логика при показе вкладки маршрутов
    }
    
    onRouteTabHide() {
        // Дополнительная логика при скрытии вкладки маршрутов
    }
    
    onPlacesTabShow() {
        // Обновляем карточки если нужно
        const cards = document.querySelectorAll('.tinder-card');
        if (cards.length < 3) {
            this.addMoreCards();
        }
    }
    
    onPlacesTabHide() {
        // Дополнительная логика при скрытии вкладки мест
    }
    
    onLocalTabShow() {
        // Дополнительная логика при показе вкладки жителей
    }
    
    onBonusesTabShow() {
        // Дополнительная логика при показе вкладки бонусов
    }
    
    onProfileTabShow() {
        // Обновляем профиль при каждом показе
        this.renderProfile();
    }
    
    // Получение текущей активной вкладки
    getCurrentTab() {
        return this.activeTab;
    }
    
    // Программное переключение на вкладку
    goToTab(tabId) {
        this.switchTab(tabId);
    }
}

// Создаем глобальный экземпляр
window.tabManager = new TabManager();