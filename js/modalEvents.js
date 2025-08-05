// Обработчики событий для модальных окон
class ModalEvents {
    constructor() {
        this.modalManager = window.modalManager;
        this.init();
    }
    
    init() {
        this.initRouteConfirmationEvents();
        this.initRouteStatsEvents();
        this.initPlaceDetailsEvents();
        this.initMenuEvents();
        this.initOnboardingEvents();
    }
    
    // События модали подтверждения маршрута
    initRouteConfirmationEvents() {
        document.addEventListener('click', (e) => {
            // Закрытие модали
            if (e.target.closest('.close-modal') && this.modalManager.isModalOpen('route-confirmation-modal')) {
                this.closeRouteConfirmationModal();
            }
            
            if (e.target.closest('.cancel-route')) {
                this.closeRouteConfirmationModal();
            }
            
            // Начало маршрута
            if (e.target.closest('.start-route')) {
                this.handleStartRoute();
            }
            
            // Замена места
            if (e.target.closest('.replace-place')) {
                const placeId = parseInt(e.target.closest('.replace-place').dataset.placeId);
                this.handleReplacePlace(placeId);
            }
        });
    }
    
    // События модали статистики маршрута
    initRouteStatsEvents() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('.close-stats')) {
                this.closeRouteStatsModal();
            }
        });
    }
    
    // События модали деталей места
    initPlaceDetailsEvents() {
        document.addEventListener('click', (e) => {
            // Закрытие модали
            if (e.target.closest('.close-place-details')) {
                this.modalManager.closeModal('place-details-modal');
            }
            
            // Лайк/дизлайк места
            if (e.target.closest('.toggle-like')) {
                const placeId = parseInt(e.target.closest('.toggle-like').dataset.placeId);
                this.handleToggleLike(placeId);
            }
            
            // Построение маршрута
            if (e.target.closest('.build-route')) {
                const placeId = parseInt(e.target.closest('.build-route').dataset.placeId);
                this.handleBuildRouteToPlace(placeId);
            }
            
            // Просмотр меню
            if (e.target.closest('.view-menu')) {
                const placeId = parseInt(e.target.closest('.view-menu').dataset.placeId);
                this.handleViewMenu(placeId);
            }
        });
    }
    
    // События модали меню
    initMenuEvents() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('.close-menu')) {
                this.modalManager.closeModal('menu-modal');
            }
        });
    }
    
    // События модали онбординга
    initOnboardingEvents() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('#skip-onboarding')) {
                this.handleSkipOnboarding();
            }
            
            if (e.target.closest('#continue-onboarding')) {
                this.handleContinueOnboarding();
            }
        });
    }
    
    // Обработчики для подтверждения маршрута
    closeRouteConfirmationModal() {
        this.modalManager.closeModal('route-confirmation-modal');
        
        const telegram = window.telegramWebApp;
        if (telegram.isAvailable) {
            telegram.hideBackButton();
        }
    }
    
    handleStartRoute() {
        if (window.app && window.app.handleStartRoute) {
            window.app.handleStartRoute();
        }
        this.modalManager.closeModal('route-confirmation-modal');
    }
    
    handleReplacePlace(placeId) {
        if (window.app && window.app.handleReplacePlace) {
            window.app.handleReplacePlace(placeId);
        }
        
        const telegram = window.telegramWebApp;
        if (telegram.isAvailable) {
            telegram.impactFeedback('light');
        }
    }
    
    // Обработчики для статистики маршрута
    closeRouteStatsModal() {
        this.modalManager.closeModal('route-stats-modal');
        
        const telegram = window.telegramWebApp;
        if (telegram.isAvailable) {
            telegram.hideBackButton();
        }
    }
    
    // Обработчики для деталей места
    handleToggleLike(placeId) {
        const userDataService = window.userDataService;
        const place = window.AppData.places.find(p => p.id === placeId);
        
        if (!place) return;
        
        if (userDataService.isPlaceLiked(placeId)) {
            userDataService.unlikePlace(placeId);
        } else {
            userDataService.likePlace(placeId);
        }
        
        // Обновляем UI
        this.updateLikeButton(placeId);
        
        const telegram = window.telegramWebApp;
        if (telegram.isAvailable) {
            telegram.impactFeedback('light');
        }
    }
    
    handleBuildRouteToPlace(placeId) {
        const place = window.AppData.places.find(p => p.id === placeId);
        if (!place) return;
        
        this.modalManager.closeModal('place-details-modal');
        
        if (window.app && window.app.handleNavigateToPlace) {
            window.app.handleNavigateToPlace(place);
        }
    }
    
    handleViewMenu(placeId) {
        const place = window.AppData.places.find(p => p.id === placeId);
        if (!place || !place.hasMenu) return;
        
        this.showMenuModal(place);
    }
    
    // Обработчики онбординга
    handleSkipOnboarding() {
        const onboardingService = window.onboardingService;
        if (onboardingService) {
            onboardingService.skipAllOnboarding();
        }
        
        this.modalManager.closeModal('onboarding-modal');
    }
    
    handleContinueOnboarding() {
        this.modalManager.closeModal('onboarding-modal');
        
        // Здесь можно добавить логику для продолжения онбординга
        if (window.app && window.app.continueOnboarding) {
            window.app.continueOnboarding();
        }
    }
    
    // Вспомогательные методы
    updateLikeButton(placeId) {
        const userDataService = window.userDataService;
        const isLiked = userDataService.isPlaceLiked(placeId);
        const button = document.querySelector(`.toggle-like[data-place-id="${placeId}"]`);
        
        if (button) {
            const svg = button.querySelector('svg');
            if (isLiked) {
                button.classList.remove('text-muted-foreground');
                button.classList.add('text-red-500');
                svg.setAttribute('fill', 'currentColor');
            } else {
                button.classList.remove('text-red-500');
                button.classList.add('text-muted-foreground');
                svg.setAttribute('fill', 'none');
            }
        }
    }
    
    // Показ различных модалок
    showRouteConfirmationModal(places) {
        const modal = document.getElementById('route-confirmation-modal');
        const content = modal.querySelector('#route-places-list');
        
        if (!content) return;
        
        content.innerHTML = window.ModalTemplates.routeConfirmation(places);
        this.modalManager.showModal('route-confirmation-modal');
    }
    
    showRouteStatsModal(stats) {
        const modal = document.getElementById('route-stats-modal');
        const content = modal.querySelector('#stats-content');
        
        if (!content || !stats) return;
        
        content.innerHTML = window.ModalTemplates.routeStats(stats);
        this.modalManager.showModal('route-stats-modal');
    }
    
    showPlaceDetailsModal(place) {
        const modal = document.getElementById('place-details-modal');
        const content = modal.querySelector('#place-details-content');
        
        if (!content) return;
        
        content.innerHTML = window.ModalTemplates.placeDetails(place);
        this.modalManager.showModal('place-details-modal');
    }
    
    showMenuModal(place) {
        const modal = document.getElementById('menu-modal');
        const content = modal.querySelector('#menu-content');
        
        if (!content) return;
        
        content.innerHTML = window.ModalTemplates.menu(place);
        this.modalManager.showModal('menu-modal');
    }
    
    showOnboardingModal(tabId) {
        const onboardingService = window.onboardingService;
        const data = onboardingService.getTabOnboardingData(tabId);
        
        if (!data) return;
        
        const modal = document.getElementById('onboarding-modal');
        const content = modal.querySelector('#onboarding-content');
        
        if (!content) return;
        
        content.innerHTML = window.ModalTemplates.onboarding(data);
        this.modalManager.showModal('onboarding-modal');
    }
}

// Создаем глобальный экземпляр
window.modalEvents = new ModalEvents();