// Основной менеджер модальных окон
class ModalManager {
    constructor() {
        this.activeModals = new Set();
        this.init();
    }
    
    init() {
        // Обработчик клика по оверлею
        const overlay = document.getElementById('modal-overlay');
        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    this.closeTopModal();
                }
            });
        }
        
        // Обработчик ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.activeModals.size > 0) {
                this.closeTopModal();
            }
        });
    }
    
    // Показ модального окна
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        const overlay = document.getElementById('modal-overlay');
        
        if (!modal || !overlay) return;
        
        this.activeModals.add(modalId);
        
        overlay.classList.remove('hidden');
        modal.classList.remove('hidden');
        
        // Анимация появления
        requestAnimationFrame(() => {
            overlay.style.opacity = '1';
            modal.style.opacity = '1';
            modal.style.transform = 'scale(1)';
        });
        
        // Фокус на модальном окне
        modal.focus();
        
        // Telegram haptic feedback
        const telegram = window.telegramWebApp;
        if (telegram.isAvailable) {
            telegram.impactFeedback('light');
        }
    }
    
    // Закрытие модального окна
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        const overlay = document.getElementById('modal-overlay');
        
        if (!modal || !overlay) return;
        
        this.activeModals.delete(modalId);
        
        // Анимация исчезновения
        modal.style.opacity = '0';
        modal.style.transform = 'scale(0.95)';
        
        setTimeout(() => {
            modal.classList.add('hidden');
            
            // Скрываем оверлей если нет других модалок
            if (this.activeModals.size === 0) {
                overlay.style.opacity = '0';
                setTimeout(() => {
                    overlay.classList.add('hidden');
                }, 150);
            }
        }, 150);
    }
    
    // Закрытие верхней модалки
    closeTopModal() {
        if (this.activeModals.size > 0) {
            const modalId = Array.from(this.activeModals).pop();
            this.closeModal(modalId);
        }
    }
    
    // Проверка, открыта ли модалка
    isModalOpen(modalId) {
        return this.activeModals.has(modalId);
    }
    
    // Получение активных модалок
    getActiveModals() {
        return Array.from(this.activeModals);
    }
    
    // Закрытие всех модалок
    closeAllModals() {
        Array.from(this.activeModals).forEach(modalId => {
            this.closeModal(modalId);
        });
    }
}

// Создаем глобальный экземпляр
window.modalManager = new ModalManager();