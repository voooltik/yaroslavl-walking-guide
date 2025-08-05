// Telegram Web App utilities
class TelegramWebApp {
    constructor() {
        this.tg = window.Telegram?.WebApp;
        this.isAvailable = !!this.tg;
        this.user = null;
        this.colorScheme = 'light';
        
        if (this.isAvailable) {
            this.init();
        } else {
            console.log('Telegram WebApp not available, using fallback');
            // Создаем mock объект для тестирования вне Telegram
            this.createMockTelegram();
        }
    }
    
    init() {
        try {
            this.tg.ready();
            this.tg.expand();
            
            this.user = this.tg.initDataUnsafe?.user || null;
            this.colorScheme = this.tg.colorScheme || 'light';
            
            // Устанавливаем обработчики событий
            this.setupEventHandlers();
            
            console.log('Telegram WebApp initialized:', {
                user: this.user,
                colorScheme: this.colorScheme,
                version: this.tg.version
            });
        } catch (error) {
            console.error('Error initializing Telegram WebApp:', error);
            this.createMockTelegram();
        }
    }
    
    createMockTelegram() {
        this.user = {
            id: 123456789,
            first_name: "Test",
            last_name: "User",
            username: "testuser",
            language_code: "ru"
        };
        this.colorScheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        this.isAvailable = false;
    }
    
    setupEventHandlers() {
        if (!this.isAvailable) return;
        
        // Обработчик кнопки "Назад"
        this.tg.onEvent('backButtonClicked', () => {
            window.dispatchEvent(new CustomEvent('telegram-back'));
        });
        
        // Обработчик главной кнопки
        this.tg.onEvent('mainButtonClicked', () => {
            window.dispatchEvent(new CustomEvent('telegram-main-button'));
        });
        
        // Обработчик изменения темы
        this.tg.onEvent('themeChanged', () => {
            this.colorScheme = this.tg.colorScheme;
            window.dispatchEvent(new CustomEvent('telegram-theme-changed', {
                detail: { colorScheme: this.colorScheme }
            }));
        });
    }
    
    // Управление кнопкой "Назад"
    showBackButton(callback) {
        if (this.isAvailable) {
            this.tg.BackButton.show();
            if (callback) {
                this.tg.BackButton.onClick(callback);
            }
        }
    }
    
    hideBackButton() {
        if (this.isAvailable) {
            this.tg.BackButton.hide();
        }
    }
    
    // Управление главной кнопкой
    showMainButton(text, callback) {
        if (this.isAvailable) {
            this.tg.MainButton.setText(text);
            this.tg.MainButton.show();
            if (callback) {
                this.tg.MainButton.onClick(callback);
            }
        }
    }
    
    hideMainButton() {
        if (this.isAvailable) {
            this.tg.MainButton.hide();
        }
    }
    
    // Управление цветами
    setHeaderColor(color) {
        if (this.isAvailable) {
            this.tg.setHeaderColor(color);
        }
    }
    
    setBackgroundColor(color) {
        if (this.isAvailable) {
            this.tg.setBackgroundColor(color);
        }
    }
    
    // Тактильная обратная связь
    impactFeedback(style = 'medium') {
        if (this.isAvailable && this.tg.HapticFeedback) {
            this.tg.HapticFeedback.impactOccurred(style);
        }
    }
    
    notificationFeedback(type = 'success') {
        if (this.isAvailable && this.tg.HapticFeedback) {
            this.tg.HapticFeedback.notificationOccurred(type);
        }
    }
    
    selectionFeedback() {
        if (this.isAvailable && this.tg.HapticFeedback) {
            this.tg.HapticFeedback.selectionChanged();
        }
    }
    
    // Уведомления
    showAlert(message, callback) {
        if (this.isAvailable) {
            this.tg.showAlert(message, callback);
        } else {
            alert(message);
            if (callback) callback();
        }
    }
    
    showConfirm(message, callback) {
        if (this.isAvailable) {
            this.tg.showConfirm(message, callback);
        } else {
            const result = confirm(message);
            if (callback) callback(result);
        }
    }
    
    showPopup(params, callback) {
        if (this.isAvailable) {
            this.tg.showPopup(params, callback);
        } else {
            const result = confirm(params.message);
            if (callback) callback(result ? 'ok' : 'cancel');
        }
    }
    
    // Запрос контактов и местоположения
    requestContact(callback) {
        if (this.isAvailable) {
            this.tg.requestContact(callback);
        } else {
            console.log('Contact request not available outside Telegram');
        }
    }
    
    requestLocation(callback) {
        if (this.isAvailable) {
            this.tg.requestLocation(callback);
        } else {
            // Fallback для браузера
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        if (callback) callback({
                            latitude: position.coords.latitude,
                            longitude: position.coords.longitude
                        });
                    },
                    (error) => {
                        console.error('Geolocation error:', error);
                        if (callback) callback(null);
                    }
                );
            } else {
                console.log('Geolocation not available');
                if (callback) callback(null);
            }
        }
    }
    
    // Отправка данных
    sendData(data) {
        if (this.isAvailable) {
            this.tg.sendData(JSON.stringify(data));
        } else {
            console.log('Data to send:', data);
        }
    }
    
    // Закрытие приложения
    close() {
        if (this.isAvailable) {
            this.tg.close();
        } else {
            window.close();
        }
    }
    
    // Открытие ссылки
    openLink(url, options = {}) {
        if (this.isAvailable) {
            this.tg.openLink(url, options);
        } else {
            window.open(url, '_blank');
        }
    }
    
    // Открытие Telegram ссылки
    openTelegramLink(url) {
        if (this.isAvailable) {
            this.tg.openTelegramLink(url);
        } else {
            window.open(url, '_blank');
        }
    }
    
    // Проверка поддержки функций
    isFeatureSupported(feature) {
        if (!this.isAvailable) return false;
        
        const supportedFeatures = {
            haptic: !!this.tg.HapticFeedback,
            mainButton: !!this.tg.MainButton,
            backButton: !!this.tg.BackButton,
            location: !!this.tg.requestLocation,
            contact: !!this.tg.requestContact
        };
        
        return supportedFeatures[feature] || false;
    }
    
    // Получение данных инициализации
    getInitData() {
        if (this.isAvailable) {
            return this.tg.initData;
        }
        return null;
    }
    
    // Проверка валидности данных
    isDataValid() {
        if (this.isAvailable) {
            return this.tg.initDataUnsafe?.hash !== undefined;
        }
        return false;
    }
}

// Создаем глобальный экземпляр
window.telegramWebApp = new TelegramWebApp();

// Экспортируем для совместимости
window.useTelegram = () => window.telegramWebApp;