// Yandex Maps integration
class YandexMapService {
    constructor() {
        this.map = null;
        this.isInitialized = false;
        this.apiKey = '8e052fe9-09cb-4d4e-acd3-2ad3f9ebb355';
        this.currentRoute = null;
        this.placemarks = [];
        this.userLocation = [57.6261, 39.8845]; // Центр Ярославля по умолчанию
        this.isLocationDetected = false;
    }
    
    // Инициализация карты
    async init(containerId = 'yandex-map') {
        try {
            if (this.isInitialized) {
                console.log('Map already initialized');
                return this.map;
            }
            
            // Проверяем доступность API
            if (typeof ymaps === 'undefined') {
                throw new Error('Yandex Maps API not loaded');
            }
            
            // Ждем готовности API
            await new Promise((resolve) => {
                ymaps.ready(resolve);
            });
            
            // Создаем карту
            this.map = new ymaps.Map(containerId, {
                center: this.userLocation,
                zoom: 13,
                type: 'yandex#map',
                controls: ['zoomControl', 'typeSelector', 'fullscreenControl']
            }, {
                searchControlProvider: 'yandex#search'
            });
            
            this.isInitialized = true;
            console.log('Yandex Map initialized successfully');
            
            // Пытаемся определить местоположение пользователя
            this.detectUserLocation();
            
            return this.map;
        } catch (error) {
            console.error('Error initializing Yandex Map:', error);
            this.createFallbackMap(containerId);
            throw error;
        }
    }
    
    // Создание запасной карты при ошибке
    createFallbackMap(containerId) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `
                <div class="flex items-center justify-center h-full bg-muted text-muted-foreground">
                    <div class="text-center space-y-4">
                        <svg class="w-12 h-12 mx-auto opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path>
                        </svg>
                        <div>
                            <p class="font-medium">Карта временно недоступна</p>
                            <p class="text-sm">Проверьте подключение к интернету</p>
                        </div>
                        <button onclick="window.yandexMapService.init('${containerId}')" class="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm hover:bg-primary/90 transition-colors">
                            Попробовать снова
                        </button>
                    </div>
                </div>
            `;
        }
    }
    
    // Определение местоположения пользователя
    async detectUserLocation() {
        try {
            const telegram = window.telegramWebApp;
            
            // Пытаемся получить местоположение через Telegram
            if (telegram.isAvailable) {
                telegram.requestLocation((location) => {
                    if (location) {
                        this.setUserLocation([location.latitude, location.longitude]);
                    } else {
                        this.tryBrowserGeolocation();
                    }
                });
            } else {
                this.tryBrowserGeolocation();
            }
        } catch (error) {
            console.error('Error detecting location:', error);
            this.tryBrowserGeolocation();
        }
    }
    
    // Определение местоположения через браузер
    tryBrowserGeolocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.setUserLocation([position.coords.latitude, position.coords.longitude]);
                },
                (error) => {
                    console.log('Geolocation error:', error.message);
                    // Оставляем местоположение по умолчанию (центр Ярославля)
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000
                }
            );
        }
    }
    
    // Установка местоположения пользователя
    setUserLocation(coordinates) {
        this.userLocation = coordinates;
        this.isLocationDetected = true;
        
        if (this.map) {
            // Центрируем карту на пользователе
            this.map.setCenter(coordinates, 15, {
                duration: 1000
            });
            
            // Добавляем метку пользователя
            this.addUserLocationPlacemark();
        }
        
        console.log('User location set:', coordinates);
    }
    
    // Добавление метки местоположения пользователя
    addUserLocationPlacemark() {
        if (!this.map) return;
        
        // Удаляем предыдущую метку пользователя
        this.removeUserLocationPlacemark();
        
        this.userPlacemark = new ymaps.Placemark(this.userLocation, {
            balloonContent: 'Вы здесь'
        }, {
            preset: 'islands#blueCircleDotIcon'
        });
        
        this.map.geoObjects.add(this.userPlacemark);
    }
    
    // Удаление метки местоположения пользователя
    removeUserLocationPlacemark() {
        if (this.userPlacemark && this.map) {
            this.map.geoObjects.remove(this.userPlacemark);
            this.userPlacemark = null;
        }
    }
    
    // Построение маршрута
    async buildRoute(places) {
        try {
            if (!this.map || !places.length) return null;
            
            // Удаляем предыдущий маршрут
            this.clearRoute();
            
            // Подготавливаем точки маршрута
            const waypoints = [this.userLocation, ...places.map(place => place.coordinates)];
            
            // Создаем мультимаршрут
            const multiRoute = new ymaps.multiRouter.MultiRoute({
                referencePoints: waypoints,
                params: {
                    routingMode: 'pedestrian'
                }
            }, {
                wayPointStartIconLayout: 'islands#redStretchyIcon',
                wayPointFinishIconLayout: 'islands#blueStretchyIcon',
                routeActiveStrokeWidth: 6,
                routeActiveStrokeColor: '#0ea5e9'
            });
            
            this.currentRoute = multiRoute;
            this.map.geoObjects.add(multiRoute);
            
            // Добавляем метки для мест
            this.addPlacemarks(places);
            
            // Ждем построения маршрута
            return new Promise((resolve) => {
                multiRoute.model.events.add('requestsuccess', () => {
                    const routes = multiRoute.getRoutes();
                    if (routes.getLength() > 0) {
                        const route = routes.get(0);
                        const routeInfo = {
                            distance: route.properties.get('distance'),
                            duration: route.properties.get('duration'),
                            waypoints: waypoints,
                            places: places
                        };
                        
                        // Подгоняем масштаб для показа всего маршрута
                        this.map.setBounds(multiRoute.getBounds(), {
                            checkZoomRange: true,
                            zoomMargin: 20
                        });
                        
                        resolve(routeInfo);
                    }
                });
                
                multiRoute.model.events.add('requestfail', () => {
                    console.error('Route building failed');
                    resolve(null);
                });
            });
        } catch (error) {
            console.error('Error building route:', error);
            return null;
        }
    }
    
    // Добавление меток для мест
    addPlacemarks(places) {
        // Очищаем предыдущие метки
        this.clearPlacemarks();
        
        places.forEach((place, index) => {
            const placemark = new ymaps.Placemark(place.coordinates, {
                balloonContentHeader: place.name,
                balloonContentBody: place.description,
                balloonContentFooter: `Рейтинг: ${place.rating}/5`,
                hintContent: place.name
            }, {
                preset: 'islands#redIcon',
                iconContent: (index + 1).toString()
            });
            
            // Добавляем обработчик клика
            placemark.events.add('click', () => {
                this.showPlaceInfo(place);
            });
            
            this.placemarks.push(placemark);
            this.map.geoObjects.add(placemark);
        });
    }
    
    // Очистка меток
    clearPlacemarks() {
        this.placemarks.forEach(placemark => {
            this.map.geoObjects.remove(placemark);
        });
        this.placemarks = [];
    }
    
    // Очистка маршрута
    clearRoute() {
        if (this.currentRoute && this.map) {
            this.map.geoObjects.remove(this.currentRoute);
            this.currentRoute = null;
        }
        this.clearPlacemarks();
    }
    
    // Показ информации о месте
    showPlaceInfo(place) {
        const telegram = window.telegramWebApp;
        
        if (telegram.isAvailable) {
            telegram.showPopup({
                title: place.name,
                message: `${place.description}\n\nРейтинг: ${place.rating}/5\nВремя работы: ${place.workingHours}`,
                buttons: [
                    { id: 'route', type: 'default', text: 'Построить маршрут' },
                    { id: 'close', type: 'cancel', text: 'Закрыть' }
                ]
            }, (buttonId) => {
                if (buttonId === 'route') {
                    this.buildRouteToPlace(place);
                }
            });
        } else {
            // Fallback для веб-версии
            if (confirm(`${place.name}\n\n${place.description}\n\nПостроить маршрут к этому месту?`)) {
                this.buildRouteToPlace(place);
            }
        }
    }
    
    // Построение маршрута к одному месту
    async buildRouteToPlace(place) {
        return this.buildRoute([place]);
    }
    
    // Центрирование на месте
    centerOnPlace(place) {
        if (this.map) {
            this.map.setCenter(place.coordinates, 16, {
                duration: 1000
            });
        }
    }
    
    // Показать все места на карте
    showAllPlaces(places) {
        if (!this.map || !places.length) return;
        
        this.clearRoute();
        this.addPlacemarks(places);
        
        // Вычисляем границы для показа всех мест
        const coordinates = places.map(place => place.coordinates);
        coordinates.push(this.userLocation);
        
        const bounds = ymaps.util.bounds.fromPoints(coordinates);
        this.map.setBounds(bounds, {
            checkZoomRange: true,
            zoomMargin: 50
        });
    }
    
    // Получение текущего центра карты
    getCenter() {
        return this.map ? this.map.getCenter() : this.userLocation;
    }
    
    // Получение текущего зума
    getZoom() {
        return this.map ? this.map.getZoom() : 13;
    }
    
    // Поиск мест рядом
    async searchNearby(query, radius = 1000) {
        try {
            if (!this.map) return [];
            
            const searchOptions = {
                provider: 'yandex#search',
                boundedBy: this.map.getBounds(),
                strictBounds: true,
                results: 10
            };
            
            return new Promise((resolve) => {
                ymaps.geocode(query, searchOptions).then((result) => {
                    const places = [];
                    result.geoObjects.each((geoObject) => {
                        const coords = geoObject.geometry.getCoordinates();
                        const properties = geoObject.properties;
                        
                        places.push({
                            name: properties.get('name'),
                            description: properties.get('description'),
                            coordinates: coords,
                            address: properties.get('text')
                        });
                    });
                    resolve(places);
                });
            });
        } catch (error) {
            console.error('Error searching nearby places:', error);
            return [];
        }
    }
    
    // Уничтожение карты
    destroy() {
        if (this.map) {
            this.clearRoute();
            this.clearPlacemarks();
            this.removeUserLocationPlacemark();
            this.map.destroy();
            this.map = null;
            this.isInitialized = false;
        }
    }
    
    // Обновление размера карты
    resize() {
        if (this.map) {
            this.map.container.fitToViewport();
        }
    }
    
    // Установка темы карты
    setTheme(isDark) {
        if (this.map) {
            const mapType = isDark ? 'yandex#dark' : 'yandex#map';
            this.map.setType(mapType);
        }
    }
}

// Создаем глобальный экземпляр
window.yandexMapService = new YandexMapService();