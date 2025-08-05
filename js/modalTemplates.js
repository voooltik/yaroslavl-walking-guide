// HTML шаблоны для модальных окон
const ModalTemplates = {
    // Шаблон для подтверждения маршрута
    routeConfirmation: (places) => `
        <div class="p-6">
            <div class="flex items-center justify-between mb-4">
                <h3 class="text-lg font-semibold">Подтвердить маршрут</h3>
                <button class="close-modal p-2 hover:bg-accent rounded-full transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
            </div>
            <div class="space-y-3 mb-6">
                ${places.map((place, index) => `
                    <div class="flex items-center gap-3 p-3 bg-accent/30 rounded-lg">
                        <div class="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                            ${index + 1}
                        </div>
                        <div class="flex-1">
                            <h4 class="font-medium">${place.name}</h4>
                            <p class="text-sm text-muted-foreground">${place.distance} • ${place.duration}</p>
                        </div>
                        <button class="replace-place p-2 hover:bg-accent rounded-full transition-colors" data-place-id="${place.id}">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                            </svg>
                        </button>
                    </div>
                `).join('')}
            </div>
            <div class="flex gap-3">
                <button class="cancel-route flex-1 py-2 px-4 border border-border rounded-lg hover:bg-accent transition-colors">
                    Отмена
                </button>
                <button class="start-route flex-1 py-2 px-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                    Начать маршрут
                </button>
            </div>
        </div>
    `,
    
    // Шаблон статистики маршрута
    routeStats: (stats) => `
        <div class="p-6">
            <div class="text-center mb-6">
                <div class="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                </div>
                <h3 class="text-xl font-semibold mb-2">Маршрут завершен!</h3>
                <p class="text-muted-foreground">Отличная прогулка по Ярославлю</p>
            </div>
            
            <div class="grid grid-cols-2 gap-4 mb-4">
                <div class="bg-accent/30 rounded-lg p-3 text-center">
                    <div class="text-lg font-semibold">${stats.distance}</div>
                    <div class="text-sm text-muted-foreground">Расстояние</div>
                </div>
                <div class="bg-accent/30 rounded-lg p-3 text-center">
                    <div class="text-lg font-semibold">${stats.duration}</div>
                    <div class="text-sm text-muted-foreground">Время</div>
                </div>
                <div class="bg-accent/30 rounded-lg p-3 text-center">
                    <div class="text-lg font-semibold">${stats.steps.toLocaleString()}</div>
                    <div class="text-sm text-muted-foreground">Шагов</div>
                </div>
                <div class="bg-accent/30 rounded-lg p-3 text-center">
                    <div class="text-lg font-semibold">+${stats.experienceGained}</div>
                    <div class="text-sm text-muted-foreground">Опыта</div>
                </div>
            </div>
            
            <div class="space-y-3 mb-6">
                <h4 class="font-medium">Посещенные места:</h4>
                ${stats.placesVisited.map(place => `
                    <div class="flex items-center gap-3 p-2 bg-accent/20 rounded-lg">
                        <img src="${place.image}" alt="${place.name}" class="w-10 h-10 rounded-lg object-cover">
                        <div class="flex-1">
                            <div class="font-medium">${place.name}</div>
                            <div class="text-sm text-muted-foreground">${place.category}</div>
                        </div>
                        <div class="text-green-500">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <button class="close-stats w-full py-3 px-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                Закрыть
            </button>
        </div>
    `,
    
    // Шаблон деталей места
    placeDetails: (place) => {
        const userDataService = window.userDataService;
        const isLiked = userDataService.isPlaceLiked(place.id);
        const isVisited = userDataService.isPlaceVisited(place.id);
        
        return `
            <div class="relative">
                <img src="${place.image}" alt="${place.name}" class="w-full h-48 object-cover rounded-t-xl">
                <button class="close-place-details absolute top-4 right-4 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center backdrop-blur-sm">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
                ${isVisited ? '<div class="absolute top-4 left-4 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium">Посещено</div>' : ''}
            </div>
            
            <div class="p-6 space-y-4">
                <div>
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-xl font-semibold">${place.name}</h3>
                        <button class="toggle-like p-2 rounded-full ${isLiked ? 'text-red-500' : 'text-muted-foreground'} hover:bg-accent transition-colors" data-place-id="${place.id}">
                            <svg class="w-5 h-5" fill="${isLiked ? 'currentColor' : 'none'}" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                            </svg>
                        </button>
                    </div>
                    <div class="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                        <span>⭐ ${place.rating}/5</span>
                        <span>📍 ${place.distance}</span>
                        <span>🚶 ${place.duration}</span>
                    </div>
                    <p class="text-muted-foreground">${place.description}</p>
                </div>
                
                <div class="flex items-center gap-2 text-sm">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    <span>${place.workingHours}</span>
                </div>
                
                <div class="flex flex-wrap gap-2">
                    ${place.tags.map(tag => `
                        <span class="bg-accent/30 text-accent-foreground px-2 py-1 rounded-full text-xs">${tag}</span>
                    `).join('')}
                </div>
                
                ${place.photos && place.photos.length > 1 ? `
                    <div class="space-y-2">
                        <h4 class="font-medium">Фотографии</h4>
                        <div class="grid grid-cols-2 gap-2">
                            ${place.photos.slice(1).map(photo => `
                                <img src="${photo}" alt="${place.name}" class="w-full h-20 object-cover rounded-lg cursor-pointer" onclick="window.app.openPhotoModal('${photo}')">
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                ${place.reviews && place.reviews.length > 0 ? `
                    <div class="space-y-2">
                        <h4 class="font-medium">Отзывы</h4>
                        ${place.reviews.map(review => `
                            <div class="bg-accent/20 rounded-lg p-3">
                                <div class="flex items-center justify-between mb-1">
                                    <span class="font-medium text-sm">${review.author}</span>
                                    <div class="flex">
                                        ${Array.from({length: 5}, (_, i) => `
                                            <svg class="w-3 h-3 ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'}" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                                            </svg>
                                        `).join('')}
                                    </div>
                                </div>
                                <p class="text-sm text-muted-foreground">${review.text}</p>
                                <span class="text-xs text-muted-foreground">${window.Utils.formatDate(review.date)}</span>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
                
                <div class="flex gap-3">
                    ${place.hasMenu ? `
                        <button class="view-menu flex-1 py-2 px-4 border border-border rounded-lg hover:bg-accent transition-colors" data-place-id="${place.id}">
                            Меню
                        </button>
                    ` : ''}
                    <button class="build-route flex-1 py-2 px-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors" data-place-id="${place.id}">
                        Построить маршрут
                    </button>
                </div>
            </div>
        `;
    },
    
    // Шаблон меню
    menu: (place) => `
        <div class="p-6">
            <div class="flex items-center justify-between mb-4">
                <h3 class="text-lg font-semibold">Меню - ${place.name}</h3>
                <button class="close-menu p-2 hover:bg-accent rounded-full transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
            </div>
            
            <div class="space-y-6">
                ${place.menu.categories.map(category => `
                    <div>
                        <h4 class="font-semibold mb-3 text-primary">${category.name}</h4>
                        <div class="space-y-3">
                            ${category.items.map(item => `
                                <div class="flex justify-between items-start gap-3 p-3 bg-accent/20 rounded-lg">
                                    <div class="flex-1">
                                        <h5 class="font-medium">${item.name}</h5>
                                        <p class="text-sm text-muted-foreground mt-1">${item.description}</p>
                                    </div>
                                    <span class="font-semibold text-primary">${item.price}₽</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `,
    
    // Шаблон онбординга
    onboarding: (data) => `
        <div class="text-center space-y-4">
            <div class="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                ${data.icon}
            </div>
            <h3 class="text-xl font-semibold">${data.title}</h3>
            <p class="text-muted-foreground">${data.description}</p>
            
            ${data.steps ? `
                <div class="space-y-3 mt-6">
                    <h4 class="font-medium text-left">Основные функции:</h4>
                    <div class="space-y-2">
                        ${data.steps.map((step, index) => `
                            <div class="flex items-start gap-3 text-left p-2 bg-accent/20 rounded-lg">
                                <div class="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-medium shrink-0 mt-1">
                                    ${index + 1}
                                </div>
                                <div>
                                    <h5 class="font-medium text-sm">${step.title}</h5>
                                    <p class="text-xs text-muted-foreground mt-1">${step.description}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
        </div>
    `
};

// Экспорт шаблонов
window.ModalTemplates = ModalTemplates;