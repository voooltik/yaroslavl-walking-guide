// Основной файл для работы с модальными окнами
// Объединяет все компоненты модальной системы

// Класс для управления всеми модальными окнами приложения
class AppModals {
    constructor() {
        this.manager = window.modalManager;
        this.events = window.modalEvents;
        this.templates = window.ModalTemplates;
        this.utils = window.ModalUtils;
        
        this.init();
    }
    
    init() {
        console.log('App modals initialized');
        
        // Инициализация Telegram back button
        this.initTelegramIntegration();
        
        // Обработка изменения темы
        this.handleThemeChanges();
    }
    
    // Интеграция с Telegram
    initTelegramIntegration() {
        const telegram = window.telegramWebApp;
        
        if (telegram.isAvailable) {
            // Обработка кнопки "Назад"
            window.addEventListener('telegram-back', () => {
                if (this.manager.activeModals.size > 0) {
                    this.manager.closeTopModal();
                }
            });
            
            // Обработка изменения темы
            window.addEventListener('telegram-theme-changed', (event) => {
                this.updateModalTheme(event.detail.colorScheme);
            });
        }
    }
    
    // Обработка изменений темы
    handleThemeChanges() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && 
                    mutation.attributeName === 'class' &&
                    mutation.target === document.documentElement) {
                    
                    const isDark = document.documentElement.classList.contains('dark');
                    this.updateModalStyles(isDark);
                }
            });
        });
        
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class']
        });
    }
    
    // Обновление стилей модалок при смене темы
    updateModalStyles(isDark) {
        const modals = document.querySelectorAll('[id$="-modal"]');
        modals.forEach(modal => {
            // Дополнительные стили для темной темы если нужно
            if (isDark) {
                modal.classList.add('dark-theme');
            } else {
                modal.classList.remove('dark-theme');
            }
        });
    }
    
    // Обновление темы модалок
    updateModalTheme(colorScheme) {
        const isDark = colorScheme === 'dark';
        this.updateModalStyles(isDark);
    }
    
    // Публичные методы для показа модалок
    showRouteConfirmation(places) {
        if (!places || places.length === 0) {
            console.warn('No places provided for route confirmation');
            return;
        }
        
        this.events.showRouteConfirmationModal(places);
        
        const telegram = window.telegramWebApp;
        if (telegram.isAvailable) {
            telegram.showBackButton(() => {
                this.manager.closeModal('route-confirmation-modal');
                telegram.hideBackButton();
            });
        }
    }
    
    showRouteStats(stats) {
        if (!stats) {
            console.warn('No stats provided for route stats modal');
            return;
        }
        
        this.events.showRouteStatsModal(stats);
        
        const telegram = window.telegramWebApp;
        if (telegram.isAvailable) {
            telegram.showBackButton(() => {
                this.manager.closeModal('route-stats-modal');
                telegram.hideBackButton();
            });
        }
    }
    
    showPlaceDetails(place) {
        if (!place) {
            console.warn('No place provided for place details modal');
            return;
        }
        
        this.events.showPlaceDetailsModal(place);
    }
    
    showMenu(place) {
        if (!place || !place.hasMenu) {
            console.warn('No menu available for this place');
            return;
        }
        
        this.events.showMenuModal(place);
    }
    
    showOnboarding(tabId) {
        if (!tabId) {
            console.warn('No tab ID provided for onboarding');
            return;
        }
        
        this.events.showOnboardingModal(tabId);
    }
    
    // Закрытие всех модалок
    closeAll() {
        this.manager.closeAllModals();
        
        const telegram = window.telegramWebApp;
        if (telegram.isAvailable) {
            telegram.hideBackButton();
            telegram.hideMainButton();
        }
    }
    
    // Проверка открытых модалок
    hasOpenModals() {
        return this.manager.activeModals.size > 0;
    }
    
    // Получение списка открытых модалок
    getOpenModals() {
        return this.manager.getActiveModals();
    }
    
    // Обработка ошибок
    handleError(error, context = 'Modal operation') {
        console.error(`${context}:`, error);
        
        const telegram = window.telegramWebApp;
        if (telegram.isAvailable) {
            telegram.showAlert(`Ошибка: ${error.message}`);
        } else {
            alert(`Ошибка: ${error.message}`);
        }
    }
    
    // Очистка ресурсов
    destroy() {
        this.manager.closeAllModals();
        
        // Удаление обработчиков событий
        window.removeEventListener('telegram-back', this.handleTelegramBack);
        window.removeEventListener('telegram-theme-changed', this.handleThemeChange);
    }
}

// Создаем глобальный экземпляр
window.appModals = new AppModals();

// Совместимость с существующим кодом
window.showRouteConfirmationModal = (places) => window.appModals.showRouteConfirmation(places);
window.showRouteStatsModal = (stats) => window.appModals.showRouteStats(stats);
window.showPlaceDetailsModal = (place) => window.appModals.showPlaceDetails(place);
window.showMenuModal = (place) => window.appModals.showMenu(place);
window.showOnboardingModal = (tabId) => window.appModals.showOnboarding(tabId);