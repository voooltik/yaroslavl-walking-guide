// Сервис для работы с пользовательскими данными
class UserDataService {
    constructor() {
        this.storageKey = 'yaroslavl_guide_user_data';
        this.userStats = this.loadUserData();
    }
    
    // Инициализация данных пользователя
    loadUserData() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            const defaultData = {
                userId: this.generateUserId(),
                level: 1,
                experiencePoints: 0,
                placesVisited: 0,
                totalDistance: 0,
                totalTime: 0,
                routesCompleted: 0,
                achievements: [],
                visitedPlaces: new Set(),
                likedPlaces: new Set(),
                completedRoutes: [],
                favoriteCategories: [],
                createdAt: new Date().toISOString(),
                lastActivity: new Date().toISOString()
            };
            
            if (saved) {
                const data = JSON.parse(saved);
                // Конвертируем массивы обратно в Set
                data.visitedPlaces = new Set(data.visitedPlaces || []);
                data.likedPlaces = new Set(data.likedPlaces || []);
                
                // Добавляем недостающие поля из defaultData
                return { ...defaultData, ...data };
            }
            
            this.saveUserData(defaultData);
            return defaultData;
        } catch (error) {
            console.error('Error loading user data:', error);
            return this.createDefaultUserData();
        }
    }
    
    // Создание данных по умолчанию
    createDefaultUserData() {
        const defaultData = {
            userId: this.generateUserId(),
            level: 1,
            experiencePoints: 0,
            placesVisited: 0,
            totalDistance: 0,
            totalTime: 0,
            routesCompleted: 0,
            achievements: [],
            visitedPlaces: new Set(),
            likedPlaces: new Set(),
            completedRoutes: [],
            favoriteCategories: [],
            createdAt: new Date().toISOString(),
            lastActivity: new Date().toISOString()
        };
        
        this.saveUserData(defaultData);
        return defaultData;
    }
    
    // Генерация ID пользователя
    generateUserId() {
        const telegram = window.telegramWebApp;
        if (telegram && telegram.user) {
            return `tg_${telegram.user.id}`;
        }
        
        // Fallback для веб-версии
        let userId = localStorage.getItem('yaroslavl_guide_user_id');
        if (!userId) {
            userId = `web_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            localStorage.setItem('yaroslavl_guide_user_id', userId);
        }
        return userId;
    }
    
    // Сохранение данных
    saveUserData(data = this.userStats) {
        try {
            const dataToSave = { ...data };
            // Конвертируем Set в массивы для сохранения
            dataToSave.visitedPlaces = Array.from(data.visitedPlaces);
            dataToSave.likedPlaces = Array.from(data.likedPlaces);
            dataToSave.lastActivity = new Date().toISOString();
            
            localStorage.setItem(this.storageKey, JSON.stringify(dataToSave));
            console.log('User data saved successfully');
        } catch (error) {
            console.error('Error saving user data:', error);
        }
    }
    
    // Получение статистики пользователя
    getUserStats() {
        return {
            ...this.userStats,
            visitedPlaces: Array.from(this.userStats.visitedPlaces),
            likedPlaces: Array.from(this.userStats.likedPlaces)
        };
    }
    
    // Завершение маршрута
    completeRoute(routeName, distance, duration, placesCount) {
        try {
            this.userStats.routesCompleted += 1;
            this.userStats.totalDistance += distance;
            this.userStats.totalTime += duration;
            this.userStats.placesVisited += placesCount;
            
            // Добавляем опыт
            const experienceGained = placesCount * 100 + Math.floor(distance * 50);
            this.userStats.experiencePoints += experienceGained;
            
            // Проверяем повышение уровня
            this.checkLevelUp();
            
            // Сохраняем маршрут
            const completedRoute = {
                id: Date.now(),
                name: routeName,
                distance: distance,
                duration: duration,
                placesCount: placesCount,
                experienceGained: experienceGained,
                completedAt: new Date().toISOString()
            };
            
            this.userStats.completedRoutes.push(completedRoute);
            
            // Проверяем достижения
            this.checkAchievements();
            
            this.saveUserData();
            
            return {
                experienceGained,
                newLevel: this.userStats.level,
                newAchievements: this.getRecentAchievements()
            };
        } catch (error) {
            console.error('Error completing route:', error);
            return null;
        }
    }
    
    // Проверка повышения уровня
    checkLevelUp() {
        const newLevel = Math.floor(this.userStats.experiencePoints / 1000) + 1;
        if (newLevel > this.userStats.level) {
            this.userStats.level = newLevel;
            this.addAchievement({
                id: `level_${newLevel}`,
                title: `Уровень ${newLevel}`,
                description: `Достигнут ${newLevel} уровень!`,
                icon: '🏆',
                earnedAt: new Date().toISOString()
            });
            return true;
        }
        return false;
    }
    
    // Проверка достижений
    checkAchievements() {
        const achievements = [];
        
        // Первый маршрут
        if (this.userStats.routesCompleted === 1) {
            achievements.push({
                id: 'first_route',
                title: 'Первые шаги',
                description: 'Завершен первый маршрут',
                icon: '👣',
                earnedAt: new Date().toISOString()
            });
        }
        
        // 10 маршрутов
        if (this.userStats.routesCompleted === 10) {
            achievements.push({
                id: 'ten_routes',
                title: 'Исследователь',
                description: 'Завершено 10 маршрутов',
                icon: '🗺️',
                earnedAt: new Date().toISOString()
            });
        }
        
        // 50 км
        if (this.userStats.totalDistance >= 50 && !this.hasAchievement('distance_50')) {
            achievements.push({
                id: 'distance_50',
                title: 'Марафонец',
                description: 'Пройдено 50 км',
                icon: '🏃‍♂️',
                earnedAt: new Date().toISOString()
            });
        }
        
        // 50 мест
        if (this.userStats.placesVisited >= 50 && !this.hasAchievement('places_50')) {
            achievements.push({
                id: 'places_50',
                title: 'Знаток города',
                description: 'Посещено 50 мест',
                icon: '🏛️',
                earnedAt: new Date().toISOString()
            });
        }
        
        // Добавляем новые достижения
        achievements.forEach(achievement => this.addAchievement(achievement));
    }
    
    // Добавление достижения
    addAchievement(achievement) {
        if (!this.hasAchievement(achievement.id)) {
            this.userStats.achievements.push(achievement);
            console.log('New achievement earned:', achievement.title);
        }
    }
    
    // Проверка наличия достижения
    hasAchievement(achievementId) {
        return this.userStats.achievements.some(a => a.id === achievementId);
    }
    
    // Получение недавних достижений
    getRecentAchievements(limit = 3) {
        return this.userStats.achievements
            .sort((a, b) => new Date(b.earnedAt) - new Date(a.earnedAt))
            .slice(0, limit);
    }
    
    // Посещение места
    visitPlace(placeId) {
        this.userStats.visitedPlaces.add(placeId);
        this.saveUserData();
    }
    
    // Лайк места
    likePlace(placeId) {
        this.userStats.likedPlaces.add(placeId);
        this.saveUserData();
    }
    
    // Дизлайк места
    unlikePlace(placeId) {
        this.userStats.likedPlaces.delete(placeId);
        this.saveUserData();
    }
    
    // Проверка, посещено ли место
    isPlaceVisited(placeId) {
        return this.userStats.visitedPlaces.has(placeId);
    }
    
    // Проверка, понравилось ли место
    isPlaceLiked(placeId) {
        return this.userStats.likedPlaces.has(placeId);
    }
    
    // Добавление любимой категории
    addFavoriteCategory(categoryId) {
        if (!this.userStats.favoriteCategories.includes(categoryId)) {
            this.userStats.favoriteCategories.push(categoryId);
            this.saveUserData();
        }
    }
    
    // Удаление любимой категории
    removeFavoriteCategory(categoryId) {
        const index = this.userStats.favoriteCategories.indexOf(categoryId);
        if (index > -1) {
            this.userStats.favoriteCategories.splice(index, 1);
            this.saveUserData();
        }
    }
    
    // Получение статистики по категориям
    getCategoryStats() {
        const categoryStats = {};
        
        window.AppData.categories.forEach(category => {
            const categoryPlaces = window.AppData.places.filter(p => p.category === category.id);
            const visitedCount = categoryPlaces.filter(p => this.isPlaceVisited(p.id)).length;
            const likedCount = categoryPlaces.filter(p => this.isPlaceLiked(p.id)).length;
            
            categoryStats[category.id] = {
                total: categoryPlaces.length,
                visited: visitedCount,
                liked: likedCount,
                progress: categoryPlaces.length > 0 ? (visitedCount / categoryPlaces.length) * 100 : 0
            };
        });
        
        return categoryStats;
    }
    
    // Экспорт данных
    exportData() {
        return JSON.stringify(this.getUserStats(), null, 2);
    }
    
    // Импорт данных
    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            // Валидация данных
            if (data.userId && data.level !== undefined) {
                this.userStats = { ...this.userStats, ...data };
                this.userStats.visitedPlaces = new Set(data.visitedPlaces || []);
                this.userStats.likedPlaces = new Set(data.likedPlaces || []);
                this.saveUserData();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }
    
    // Сброс данных
    resetData() {
        localStorage.removeItem(this.storageKey);
        this.userStats = this.createDefaultUserData();
    }
    
    // Получение рекомендаций
    getRecommendations() {
        const categoryStats = this.getCategoryStats();
        const recommendations = [];
        
        // Рекомендуем категории с низким прогрессом
        Object.entries(categoryStats).forEach(([categoryId, stats]) => {
            if (stats.progress < 50 && stats.progress > 0) {
                const category = window.AppData.categories.find(c => c.id === categoryId);
                const unvisitedPlaces = window.AppData.places
                    .filter(p => p.category === categoryId && !this.isPlaceVisited(p.id))
                    .slice(0, 3);
                
                recommendations.push({
                    type: 'category',
                    category: category,
                    places: unvisitedPlaces,
                    reason: `Исследуйте больше мест в категории "${category.name}"`
                });
            }
        });
        
        // Рекомендуем популярные места
        const popularPlaces = window.AppData.places
            .filter(p => !this.isPlaceVisited(p.id) && p.rating >= 4.5)
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 5);
        
        if (popularPlaces.length > 0) {
            recommendations.push({
                type: 'popular',
                places: popularPlaces,
                reason: 'Популярные места, которые стоит посетить'
            });
        }
        
        return recommendations;
    }
}

// Создаем глобальный экземпляр
window.userDataService = new UserDataService();