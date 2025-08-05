// Вспомогательные функции для модальных окон
const ModalUtils = {
    // Анимация появления модального окна
    animateIn(modalElement, overlayElement) {
        overlayElement.style.opacity = '0';
        modalElement.style.opacity = '0';
        modalElement.style.transform = 'scale(0.95)';
        
        overlayElement.classList.remove('hidden');
        modalElement.classList.remove('hidden');
        
        requestAnimationFrame(() => {
            overlayElement.style.transition = 'opacity 150ms ease-out';
            modalElement.style.transition = 'opacity 150ms ease-out, transform 150ms ease-out';
            
            overlayElement.style.opacity = '1';
            modalElement.style.opacity = '1';
            modalElement.style.transform = 'scale(1)';
        });
    },
    
    // Анимация исчезновения модального окна
    animateOut(modalElement, overlayElement, callback) {
        modalElement.style.transition = 'opacity 150ms ease-in, transform 150ms ease-in';
        overlayElement.style.transition = 'opacity 150ms ease-in';
        
        modalElement.style.opacity = '0';
        modalElement.style.transform = 'scale(0.95)';
        overlayElement.style.opacity = '0';
        
        setTimeout(() => {
            modalElement.classList.add('hidden');
            overlayElement.classList.add('hidden');
            
            // Сброс стилей
            modalElement.style.transition = '';
            overlayElement.style.transition = '';
            modalElement.style.opacity = '';
            modalElement.style.transform = '';
            overlayElement.style.opacity = '';
            
            if (callback) callback();
        }, 150);
    },
    
    // Создание модального окна программно
    createModal(id, className = '') {
        const modal = document.createElement('div');
        modal.id = id;
        modal.className = `fixed inset-0 z-modal flex items-center justify-center p-4 hidden ${className}`;
        
        const content = document.createElement('div');
        content.className = 'bg-card rounded-xl border border-border max-w-md w-full max-h-[80vh] overflow-y-auto';
        
        modal.appendChild(content);
        document.body.appendChild(modal);
        
        return { modal, content };
    },
    
    // Удаление модального окна
    removeModal(id) {
        const modal = document.getElementById(id);
        if (modal) {
            modal.remove();
        }
    },
    
    // Блокировка скролла страницы
    disableBodyScroll() {
        document.body.style.overflow = 'hidden';
        document.body.style.paddingRight = this.getScrollbarWidth() + 'px';
    },
    
    // Разблокировка скролла страницы
    enableBodyScroll() {
        document.body.style.overflow = '';
        document.body.style.paddingRight = '';
    },
    
    // Получение ширины скроллбара
    getScrollbarWidth() {
        const outer = document.createElement('div');
        outer.style.visibility = 'hidden';
        outer.style.overflow = 'scroll';
        outer.style.msOverflowStyle = 'scrollbar';
        document.body.appendChild(outer);
        
        const inner = document.createElement('div');
        outer.appendChild(inner);
        
        const scrollbarWidth = outer.offsetWidth - inner.offsetWidth;
        
        outer.parentNode.removeChild(outer);
        
        return scrollbarWidth;
    },
    
    // Установка фокуса на первый интерактивный элемент
    setInitialFocus(modalElement) {
        const focusableElements = modalElement.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (focusableElements.length > 0) {
            focusableElements[0].focus();
        } else {
            modalElement.focus();
        }
    },
    
    // Управление фокусом внутри модального окна
    trapFocus(modalElement) {
        const focusableElements = modalElement.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        const handleKeyDown = (e) => {
            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === firstElement) {
                        lastElement.focus();
                        e.preventDefault();
                    }
                } else {
                    if (document.activeElement === lastElement) {
                        firstElement.focus();
                        e.preventDefault();
                    }
                }
            }
        };
        
        modalElement.addEventListener('keydown', handleKeyDown);
        
        return () => {
            modalElement.removeEventListener('keydown', handleKeyDown);
        };
    },
    
    // Центрирование модального окна
    centerModal(modalElement) {
        const rect = modalElement.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const viewportWidth = window.innerWidth;
        
        if (rect.height > viewportHeight) {
            modalElement.style.alignItems = 'flex-start';
            modalElement.style.paddingTop = '20px';
            modalElement.style.paddingBottom = '20px';
        } else {
            modalElement.style.alignItems = 'center';
        }
        
        if (rect.width > viewportWidth) {
            modalElement.style.justifyContent = 'flex-start';
            modalElement.style.paddingLeft = '20px';
            modalElement.style.paddingRight = '20px';
        } else {
            modalElement.style.justifyContent = 'center';
        }
    },
    
    // Проверка доступности модального окна
    makeAccessible(modalElement) {
        if (!modalElement.hasAttribute('role')) {
            modalElement.setAttribute('role', 'dialog');
        }
        
        if (!modalElement.hasAttribute('aria-modal')) {
            modalElement.setAttribute('aria-modal', 'true');
        }
        
        if (!modalElement.hasAttribute('tabindex')) {
            modalElement.setAttribute('tabindex', '-1');
        }
    },
    
    // Создание кнопки закрытия
    createCloseButton(className = 'close-modal') {
        const button = document.createElement('button');
        button.className = `${className} p-2 hover:bg-accent rounded-full transition-colors`;
        button.innerHTML = `
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
        `;
        button.setAttribute('aria-label', 'Закрыть');
        
        return button;
    },
    
    // Обработка изменения размера окна
    handleResize(modalElement) {
        const resizeHandler = () => {
            this.centerModal(modalElement);
        };
        
        window.addEventListener('resize', resizeHandler);
        
        return () => {
            window.removeEventListener('resize', resizeHandler);
        };
    },
    
    // Валидация данных модального окна
    validateModalData(data, requiredFields = []) {
        for (const field of requiredFields) {
            if (!data[field]) {
                console.warn(`Missing required field: ${field}`);
                return false;
            }
        }
        return true;
    },
    
    // Создание загрузочного состояния
    createLoadingState() {
        return `
            <div class="flex items-center justify-center py-8">
                <div class="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
            </div>
        `;
    },
    
    // Создание состояния ошибки
    createErrorState(message = 'Произошла ошибка') {
        return `
            <div class="text-center py-8">
                <div class="text-destructive mb-2">
                    <svg class="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                    </svg>
                </div>
                <p class="text-muted-foreground">${message}</p>
            </div>
        `;
    },
    
    // Создание пустого состояния
    createEmptyState(message = 'Нет данных для отображения') {
        return `
            <div class="text-center py-8">
                <div class="text-muted-foreground mb-2">
                    <svg class="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
                    </svg>
                </div>
                <p class="text-muted-foreground">${message}</p>
            </div>
        `;
    }
};

// Экспорт утилит
window.ModalUtils = ModalUtils;