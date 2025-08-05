// Вспомогательные утилиты
const Utils = {
    // Форматирование расстояния
    formatDistance(distance) {
        if (distance < 1000) {
            return `${Math.round(distance)} м`;
        } else {
            return `${(distance / 1000).toFixed(1)} км`;
        }
    },
    
    // Форматирование времени
    formatDuration(minutes) {
        if (minutes < 60) {
            return `${minutes} мин`;
        } else {
            const hours = Math.floor(minutes / 60);
            const remainingMinutes = minutes % 60;
            if (remainingMinutes === 0) {
                return `${hours}ч`;
            }
            return `${hours}ч ${remainingMinutes}м`;
        }
    },
    
    // Форматирование времени в секундах
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        return this.formatDuration(minutes);
    },
    
    // Вычисление расстояния между двумя точками (формула гаверсинуса)
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Радиус Земли в км
        const dLat = this.toRadians(lat2 - lat1);
        const dLon = this.toRadians(lon2 - lon1);
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c * 1000; // Возвращаем в метрах
    },
    
    // Преобразование градусов в радианы
    toRadians(degrees) {
        return degrees * (Math.PI / 180);
    },
    
    // Вычисление времени пешком (примерно 5 км/ч)
    calculateWalkingTime(distanceInMeters) {
        const walkingSpeedKmh = 5;
        const walkingSpeedMs = walkingSpeedKmh * 1000 / 60; // метров в минуту
        return Math.round(distanceInMeters / walkingSpeedMs);
    },
    
    // Обрезка текста
    truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substr(0, maxLength) + '...';
    },
    
    // Создание задержки
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },
    
    // Дебаунс функция
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Троттлинг функция
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        }
    },
    
    // Генерация случайного ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },
    
    // Форматирование даты
    formatDate(date, format = 'dd.mm.yyyy') {
        const d = new Date(date);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        
        switch (format) {
            case 'dd.mm.yyyy':
                return `${day}.${month}.${year}`;
            case 'dd.mm.yyyy hh:mm':
                return `${day}.${month}.${year} ${hours}:${minutes}`;
            case 'relative':
                return this.getRelativeTime(d);
            default:
                return d.toLocaleDateString('ru-RU');
        }
    },
    
    // Относительное время
    getRelativeTime(date) {
        const now = new Date();
        const diffMs = now - new Date(date);
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        
        if (diffMins < 1) return 'только что';
        if (diffMins < 60) return `${diffMins} мин назад`;
        if (diffHours < 24) return `${diffHours} ч назад`;
        if (diffDays < 7) return `${diffDays} дн назад`;
        return this.formatDate(date);
    },
    
    // Валидация email
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },
    
    // Валидация телефона
    isValidPhone(phone) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    },
    
    // Копирование в буфер обмена
    async copyToClipboard(text) {
        try {
            if (navigator.clipboard) {
                await navigator.clipboard.writeText(text);
                return true;
            } else {
                // Fallback для старых браузеров
                const textArea = document.createElement('textarea');
                textArea.value = text;
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                const successful = document.execCommand('copy');
                document.body.removeChild(textArea);
                return successful;
            }
        } catch (error) {
            console.error('Copy failed:', error);
            return false;
        }
    },
    
    // Создание QR кода (заглушка)
    generateQRCode(text) {
        // В реальном приложении здесь была бы интеграция с QR библиотекой
        return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="white"/><text x="100" y="100" text-anchor="middle" dominant-baseline="middle" font-family="monospace" font-size="12">${encodeURIComponent(text)}</text></svg>`;
    },
    
    // Проверка поддержки функций браузера
    detectFeatures() {
        return {
            geolocation: 'geolocation' in navigator,
            localStorage: typeof(Storage) !== 'undefined',
            serviceWorker: 'serviceWorker' in navigator,
            pushNotifications: 'PushManager' in window,
            vibration: 'vibrate' in navigator,
            share: 'share' in navigator,
            clipboard: 'clipboard' in navigator
        };
    },
    
    // Определение типа устройства
    getDeviceType() {
        const userAgent = navigator.userAgent;
        if (/tablet|ipad|playbook|silk/i.test(userAgent)) {
            return 'tablet';
        }
        if (/mobile|iphone|ipod|android|blackberry|opera|mini|windows\sce|palm|smartphone|iemobile/i.test(userAgent)) {
            return 'mobile';
        }
        return 'desktop';
    },
    
    // Определение операционной системы
    getOS() {
        const userAgent = navigator.userAgent;
        if (userAgent.indexOf('Win') !== -1) return 'Windows';
        if (userAgent.indexOf('Mac') !== -1) return 'MacOS';
        if (userAgent.indexOf('X11') !== -1) return 'UNIX';
        if (userAgent.indexOf('Linux') !== -1) return 'Linux';
        if (/Android/.test(userAgent)) return 'Android';
        if (/iPhone|iPad|iPod/.test(userAgent)) return 'iOS';
        return 'Unknown';
    },
    
    // Проверка подключения к интернету
    isOnline() {
        return navigator.onLine;
    },
    
    // Сохранение файла
    downloadFile(content, filename, mimeType = 'text/plain') {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },
    
    // Анимация скролла
    smoothScrollTo(element, duration = 500) {
        const targetPosition = element.offsetTop;
        const startPosition = window.pageYOffset;
        const distance = targetPosition - startPosition;
        let startTime = null;
        
        function animation(currentTime) {
            if (startTime === null) startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const run = this.easeInOutQuad(timeElapsed, startPosition, distance, duration);
            window.scrollTo(0, run);
            if (timeElapsed < duration) requestAnimationFrame(animation);
        }
        
        requestAnimationFrame(animation.bind(this));
    },
    
    // Функция easing для анимации
    easeInOutQuad(t, b, c, d) {
        t /= d / 2;
        if (t < 1) return c / 2 * t * t + b;
        t--;
        return -c / 2 * (t * (t - 2) - 1) + b;
    },
    
    // Обработка ошибок
    handleError(error, context = 'Unknown') {
        console.error(`Error in ${context}:`, error);
        
        const telegram = window.telegramWebApp;
        if (telegram.isAvailable) {
            telegram.showAlert(`Произошла ошибка: ${error.message}`);
        }
        
        // Отправка ошибки в аналитику (заглушка)
        this.trackError(error, context);
    },
    
    // Трекинг ошибок (заглушка)
    trackError(error, context) {
        // Здесь была бы интеграция с системой аналитики
        console.log('Tracking error:', { error: error.message, context, timestamp: new Date().toISOString() });
    },
    
    // Трекинг событий (заглушка)
    trackEvent(eventName, parameters = {}) {
        // Здесь была бы интеграция с системой аналитики
        console.log('Tracking event:', { eventName, parameters, timestamp: new Date().toISOString() });
    },
    
    // Вибрация (если поддерживается)
    vibrate(pattern = [100]) {
        if ('vibrate' in navigator) {
            navigator.vibrate(pattern);
        }
    },
    
    // Уведомления
    async requestNotificationPermission() {
        if ('Notification' in window) {
            const permission = await Notification.requestPermission();
            return permission === 'granted';
        }
        return false;
    },
    
    // Показ уведомления
    showNotification(title, options = {}) {
        if ('Notification' in window && Notification.permission === 'granted') {
            return new Notification(title, {
                icon: '/public/favicon.png',
                badge: '/public/favicon.png',
                ...options
            });
        }
        return null;
    },
    
    // Проверка PWA режима
    isPWA() {
        return window.matchMedia('(display-mode: standalone)').matches ||
               window.navigator.standalone === true ||
               document.referrer.includes('android-app://');
    }
};

// Экспорт утилит
window.Utils = Utils;

// Инициализация обработчиков событий для утилит
document.addEventListener('DOMContentLoaded', () => {
    // Обработка изменения подключения к интернету
    window.addEventListener('online', () => {
        console.log('Connection restored');
        Utils.trackEvent('connection_restored');
    });
    
    window.addEventListener('offline', () => {
        console.log('Connection lost');
        Utils.trackEvent('connection_lost');
    });
    
    // Обработка ошибок JavaScript
    window.addEventListener('error', (event) => {
        Utils.handleError(event.error, 'Global error handler');
    });
    
    // Обработка необработанных промисов
    window.addEventListener('unhandledrejection', (event) => {
        Utils.handleError(new Error(event.reason), 'Unhandled promise rejection');
    });
});