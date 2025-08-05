// Сервис онбординга для новых пользователей
class OnboardingService {
    constructor() {
        this.storageKey = 'yaroslavl_guide_onboarding';
        this.onboardingData = this.loadOnboardingData();
    }
    
    // Загрузка данных онбординга
    loadOnboardingData() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            const defaultData = {
                hasSeenWelcome: false,
                completedTabs: {
                    route: false,
                    places: false,
                    local: false,
                    bonuses: false,
                    profile: false
                },
                currentStep: 'welcome',
                lastShown: null
            };
            
            if (saved) {
                return { ...defaultData, ...JSON.parse(saved) };
            }
            
            return defaultData;
        } catch (error) {
            console.error('Error loading onboarding data:', error);
            return {
                hasSeenWelcome: false,
                completedTabs: {
                    route: false,
                    places: false,
                    local: false,
                    bonuses: false,
                    profile: false
                },
                currentStep: 'welcome',
                lastShown: null
            };
        }
    }
    
    // Сохранение данных онбординга
    saveOnboardingData() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.onboardingData));
        } catch (error) {
            console.error('Error saving onboarding data:', error);
        }
    }
    
    // Проверка, нужно ли показать онбординг для вкладки
    shouldShowOnboarding(tabId) {
        return !this.onboardingData.completedTabs[tabId];
    }
    
    // Отметка завершения онбординга для вкладки
    completeTabOnboarding(tabId) {
        this.onboardingData.completedTabs[tabId] = true;
        this.onboardingData.lastShown = new Date().toISOString();
        this.saveOnboardingData();
    }
    
    // Проверка, завершен ли весь онбординг
    isOnboardingCompleted() {
        return Object.values(this.onboardingData.completedTabs).every(completed => completed);
    }
    
    // Получение данных онбординга для конкретной вкладки
    getTabOnboardingData(tabId) {
        const onboardingContent = {
            route: {
                title: "Создание маршрутов",
                steps: [
                    {
                        title: "Добро пожаловать в гид по Ярославлю!",
                        description: "Здесь вы можете создать персональный маршрут для прогулки по городу.",
                        icon: "🏛️"
                    },
                    {
                        title: "Выбор категорий",
                        description: "Выберите интересные вам категории мест: исторические памятники, музеи, парки, кафе и многое другое.",
                        icon: "📍"
                    },
                    {
                        title: "Автоматическое построение",
                        description: "Приложение автоматически построит оптимальный маршрут с учетом ваших предпочтений.",
                        icon: "🗺️"
                    },
                    {
                        title: "Навигация",
                        description: "Следуйте по маршруту с помощью встроенной навигации и получайте информацию о каждом месте.",
                        icon: "🧭"
                    }
                ]
            },
            places: {
                title: "Выбор мест",
                steps: [
                    {
                        title: "Откройте для себя Ярославль",
                        description: "Просматривайте места как в Tinder - свайпайте или используйте кнопки.",
                        icon: "👆"
                    },
                    {
                        title: "Лайки и дизлайки",
                        description: "Ставьте лайки местам, которые вам интересны, или пропускайте неподходящие.",
                        icon: "❤️"
                    },
                    {
                        title: "Автоматические маршруты",
                        description: "После выбора нескольких мест приложение предложит построить к ним маршрут.",
                        icon: "🚀"
                    },
                    {
                        title: "Подробная информация",
                        description: "Нажмите на карточку для получения детальной информации о месте.",
                        icon: "ℹ️"
                    }
                ]
            },
            local: {
                title: "Местные жители",
                steps: [
                    {
                        title: "Истории от ярославцев",
                        description: "Узнайте город глазами местных жителей - их истории и рекомендации.",
                        icon: "👥"
                    },
                    {
                        title: "Персональные маршруты",
                        description: "Каждый житель предлагает свой уникальный маршрут по любимым местам.",
                        icon: "🎯"
                    },
                    {
                        title: "Инсайдерские советы",
                        description: "Получите советы о лучшем времени для посещения и скрытых жемчужинах города.",
                        icon: "💡"
                    }
                ]
            },
            bonuses: {
                title: "Бонусы и скидки",
                steps: [
                    {
                        title: "Специальные предложения",
                        description: "Получайте скидки и бонусы от партнеров приложения.",
                        icon: "🎁"
                    },
                    {
                        title: "QR-коды",
                        description: "Используйте QR-коды для активации скидок в заведениях.",
                        icon: "📱"
                    },
                    {
                        title: "Быстрая навигация",
                        description: "Нажмите 'Построить маршрут' для быстрого пути к месту с бонусом.",
                        icon: "⚡"
                    }
                ]
            },
            profile: {
                title: "Ваш профиль",
                steps: [
                    {
                        title: "Статистика путешествий",
                        description: "Отслеживайте свой прогресс: пройденное расстояние, посещенные места, уровень.",
                        icon: "📊"
                    },
                    {
                        title: "Достижения",
                        description: "Получайте достижения за активность и исследование города.",
                        icon: "🏆"
                    },
                    {
                        title: "История маршрутов",
                        description: "Просматривайте историю всех пройденных маршрутов и любимые места.",
                        icon: "📖"
                    }
                ]
            }
        };
        
        return onboardingContent[tabId] || null;
    }
    
    // Получение текущего шага онбординга
    getCurrentStep() {
        return this.onboardingData.currentStep;
    }
    
    // Установка текущего шага
    setCurrentStep(step) {
        this.onboardingData.currentStep = step;
        this.saveOnboardingData();
    }
    
    // Проверка, показан ли уже приветственный экран
    hasSeenWelcome() {
        return this.onboardingData.hasSeenWelcome;
    }
    
    // Отметка просмотра приветственного экрана
    markWelcomeSeen() {
        this.onboardingData.hasSeenWelcome = true;
        this.saveOnboardingData();
    }
    
    // Получение следующей непройденной вкладки
    getNextUncompletedTab() {
        const tabOrder = ['route', 'places', 'local', 'bonuses', 'profile'];
        return tabOrder.find(tab => !this.onboardingData.completedTabs[tab]);
    }
    
    // Получение прогресса онбординга
    getOnboardingProgress() {
        const completedCount = Object.values(this.onboardingData.completedTabs)
            .filter(completed => completed).length;
        const totalTabs = Object.keys(this.onboardingData.completedTabs).length;
        
        return {
            completed: completedCount,
            total: totalTabs,
            percentage: Math.round((completedCount / totalTabs) * 100)
        };
    }
    
    // Сброс онбординга
    resetOnboarding() {
        this.onboardingData = {
            hasSeenWelcome: false,
            completedTabs: {
                route: false,
                places: false,
                local: false,
                bonuses: false,
                profile: false
            },
            currentStep: 'welcome',
            lastShown: null
        };
        this.saveOnboardingData();
    }
    
    // Пропуск онбординга для всех вкладок
    skipAllOnboarding() {
        Object.keys(this.onboardingData.completedTabs).forEach(tab => {
            this.onboardingData.completedTabs[tab] = true;
        });
        this.onboardingData.hasSeenWelcome = true;
        this.onboardingData.currentStep = 'completed';
        this.saveOnboardingData();
    }
    
    // Проверка, нужно ли показать подсказку
    shouldShowHint(hintId) {
        const hints = this.onboardingData.hintsShown || [];
        return !hints.includes(hintId);
    }
    
    // Отметка показа подсказки
    markHintShown(hintId) {
        if (!this.onboardingData.hintsShown) {
            this.onboardingData.hintsShown = [];
        }
        if (!this.onboardingData.hintsShown.includes(hintId)) {
            this.onboardingData.hintsShown.push(hintId);
            this.saveOnboardingData();
        }
    }
    
    // Получение рекомендуемого действия для пользователя
    getRecommendedAction() {
        if (!this.hasSeenWelcome()) {
            return {
                type: 'welcome',
                title: 'Добро пожаловать!',
                description: 'Пройдите быстрый тур по приложению',
                action: 'Начать тур'
            };
        }
        
        const nextTab = this.getNextUncompletedTab();
        if (nextTab) {
            const tabData = this.getTabOnboardingData(nextTab);
            return {
                type: 'tab_onboarding',
                tab: nextTab,
                title: `Изучите раздел "${tabData.title}"`,
                description: 'Узнайте, как использовать этот раздел',
                action: 'Показать гид'
            };
        }
        
        return {
            type: 'explore',
            title: 'Исследуйте Ярославль!',
            description: 'Создайте свой первый маршрут',
            action: 'Создать маршрут'
        };
    }
}

// Создаем глобальный экземпляр
window.onboardingService = new OnboardingService();