// Данные о местах в Ярославле
const categories = [
    {
        id: 'historical',
        name: 'Исторические места',
        icon: '🏛️',
        color: 'bg-amber-500'
    },
    {
        id: 'museums',
        name: 'Музеи',
        icon: '🎨',
        color: 'bg-purple-500'
    },
    {
        id: 'parks',
        name: 'Парки и скверы',
        icon: '🌳',
        color: 'bg-green-500'
    },
    {
        id: 'restaurants',
        name: 'Кафе и рестораны',
        icon: '🍽️',
        color: 'bg-red-500'
    },
    {
        id: 'shopping',
        name: 'Торговые центры',
        icon: '🛍️',
        color: 'bg-blue-500'
    },
    {
        id: 'entertainment',
        name: 'Развлечения',
        icon: '🎭',
        color: 'bg-pink-500'
    }
];

const extendedYaroslavlPlaces = [
    {
        id: 1,
        name: "Спасо-Преображенский монастырь",
        category: "historical",
        image: "https://images.unsplash.com/photo-1580500768527-e0e3a2b0b99a?w=800&h=600&fit=crop",
        coordinates: [57.6191, 39.8784],
        distance: "0.5 км",
        duration: "7 мин",
        description: "Древнейший монастырь Ярославля, основанный в XII веке. Здесь хранится единственный список 'Слова о полку Игореве'.",
        rating: 4.8,
        workingHours: "9:00-18:00",
        tags: ["Архитектура", "История", "Культура"],
        isSponsored: false,
        reviews: [
            {
                id: 1,
                author: "Анна К.",
                rating: 5,
                text: "Потрясающее место! Обязательно к посещению.",
                date: "2024-01-15"
            }
        ],
        photos: [
            "https://images.unsplash.com/photo-1580500768527-e0e3a2b0b99a?w=800&h=600&fit=crop",
            "https://images.unsplash.com/photo-1578946207832-0686ffad4fc0?w=800&h=600&fit=crop"
        ]
    },
    {
        id: 2,
        name: "Музей истории города",
        category: "museums",
        image: "https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&h=600&fit=crop",
        coordinates: [57.6225, 39.8831],
        distance: "1.2 км",
        duration: "15 мин",
        description: "Музей, рассказывающий об истории Ярославля от основания до наших дней.",
        rating: 4.5,
        workingHours: "10:00-17:00",
        tags: ["Музей", "История", "Экспозиция"],
        isSponsored: true,
        reviews: [
            {
                id: 2,
                author: "Петр М.",
                rating: 4,
                text: "Интересная экспозиция, много нового узнал о городе.",
                date: "2024-01-10"
            }
        ],
        photos: [
            "https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&h=600&fit=crop"
        ]
    },
    {
        id: 3,
        name: "Парк на Даманском",
        category: "parks",
        image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop",
        coordinates: [57.6156, 39.8567],
        distance: "2.1 км",
        duration: "25 мин",
        description: "Современный парк с прогулочными дорожками, детскими площадками и зонами отдыха.",
        rating: 4.6,
        workingHours: "Круглосуточно",
        tags: ["Отдых", "Семья", "Прогулки"],
        isSponsored: false,
        reviews: [
            {
                id: 3,
                author: "Мария С.",
                rating: 5,
                text: "Прекрасное место для прогулок с детьми.",
                date: "2024-01-12"
            }
        ],
        photos: [
            "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop",
            "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop"
        ]
    },
    {
        id: 4,
        name: "Ресторан 'Волжский берег'",
        category: "restaurants",
        image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop",
        coordinates: [57.6298, 39.8947],
        distance: "0.8 км",
        duration: "10 мин",
        description: "Ресторан русской кухни с видом на Волгу. Свежие продукты и традиционные рецепты.",
        rating: 4.7,
        workingHours: "11:00-23:00",
        tags: ["Русская кухня", "Вид на реку", "Романтика"],
        isSponsored: true,
        hasMenu: true,
        menu: {
            categories: [
                {
                    name: "Салаты",
                    items: [
                        { name: "Оливье классический", price: 350, description: "С отварной говядиной и свежими овощами" },
                        { name: "Винегрет", price: 280, description: "Традиционный русский салат" }
                    ]
                },
                {
                    name: "Горячие блюда",
                    items: [
                        { name: "Борщ московский", price: 420, description: "С говядиной и сметаной" },
                        { name: "Котлеты по-киевски", price: 650, description: "С картофельным пюре" },
                        { name: "Стерлядь по-царски", price: 1200, description: "Запеченная с овощами" }
                    ]
                },
                {
                    name: "Десерты",
                    items: [
                        { name: "Сырники", price: 320, description: "Со сметаной и вареньем" },
                        { name: "Медовик", price: 280, description: "Классический торт" }
                    ]
                }
            ]
        },
        reviews: [
            {
                id: 4,
                author: "Дмитрий В.",
                rating: 5,
                text: "Отличная кухня и прекрасный вид!",
                date: "2024-01-08"
            }
        ],
        photos: [
            "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop",
            "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=600&fit=crop"
        ]
    },
    {
        id: 5,
        name: "ТЦ 'Аура'",
        category: "shopping",
        image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop",
        coordinates: [57.6089, 39.8456],
        distance: "3.2 км",
        duration: "40 мин",
        description: "Современный торговый центр с магазинами, кафе и развлекательными зонами.",
        rating: 4.3,
        workingHours: "10:00-22:00",
        tags: ["Шоппинг", "Кафе", "Развлечения"],
        isSponsored: false,
        reviews: [
            {
                id: 5,
                author: "Елена Т.",
                rating: 4,
                text: "Хороший выбор магазинов, удобная парковка.",
                date: "2024-01-05"
            }
        ],
        photos: [
            "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop"
        ]
    },
    {
        id: 6,
        name: "Театр им. Волкова",
        category: "entertainment",
        image: "https://images.unsplash.com/photo-1503095396549-807759245b35?w=800&h=600&fit=crop",
        coordinates: [57.6205, 39.8912],
        distance: "1.0 км",
        duration: "12 мин",
        description: "Первый русский театр, основанный в 1750 году. Богатая история и великолепные спектакли.",
        rating: 4.9,
        workingHours: "Касса: 10:00-19:00",
        tags: ["Театр", "Культура", "История"],
        isSponsored: false,
        reviews: [
            {
                id: 6,
                author: "Ольга К.",
                rating: 5,
                text: "Прекрасные спектакли в историческом здании!",
                date: "2024-01-20"
            }
        ],
        photos: [
            "https://images.unsplash.com/photo-1503095396549-807759245b35?w=800&h=600&fit=crop",
            "https://images.unsplash.com/photo-1507924538820-ede94a04019d?w=800&h=600&fit=crop"
        ]
    },
    {
        id: 7,
        name: "Кафе 'Пряник'",
        category: "restaurants",
        image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&h=600&fit=crop",
        coordinates: [57.6167, 39.8723],
        distance: "0.7 км",
        duration: "9 мин",
        description: "Уютное кафе с домашней выпечкой и травяными чаями.",
        rating: 4.4,
        workingHours: "8:00-20:00",
        tags: ["Выпечка", "Чай", "Уют"],
        isSponsored: true,
        hasMenu: true,
        menu: {
            categories: [
                {
                    name: "Напитки",
                    items: [
                        { name: "Чай травяной", price: 150, description: "Собственный купаж из местных трав" },
                        { name: "Кофе americano", price: 180, description: "Из свежеобжаренных зерен" }
                    ]
                },
                {
                    name: "Выпечка",
                    items: [
                        { name: "Пряник медовый", price: 120, description: "По старинному рецепту" },
                        { name: "Пирог с яблоками", price: 200, description: "Домашний рецепт" }
                    ]
                }
            ]
        },
        reviews: [
            {
                id: 7,
                author: "Игорь Л.",
                rating: 4,
                text: "Очень вкусная выпечка, как у бабушки!",
                date: "2024-01-18"
            }
        ],
        photos: [
            "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&h=600&fit=crop"
        ]
    },
    {
        id: 8,
        name: "Планетарий им. Терешковой",
        category: "entertainment",
        image: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=800&h=600&fit=crop",
        coordinates: [57.6321, 39.8645],
        distance: "2.8 км",
        duration: "35 мин",
        description: "Современный планетарий с 3D-программами о космосе и астрономии.",
        rating: 4.7,
        workingHours: "10:00-18:00",
        tags: ["Космос", "Наука", "3D"],
        isSponsored: false,
        reviews: [
            {
                id: 8,
                author: "Андрей Н.",
                rating: 5,
                text: "Потрясающие программы! Дети в восторге.",
                date: "2024-01-16"
            }
        ],
        photos: [
            "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=800&h=600&fit=crop"
        ]
    }
];

// Данные о местных жителях
const locals = [
    {
        id: 1,
        name: "Анна Смирнова",
        age: 34,
        occupation: "Экскурсовод",
        avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b5bc?w=400&h=400&fit=crop&crop=face",
        story: "Родилась и выросла в Ярославле. Уже 10 лет веду экскурсии по историческому центру.",
        favoritePlace: "Спасо-Преображенский монастырь",
        favoriteTime: "Раннее утро",
        tip: "Обязательно посетите монастырь на рассвете - в это время здесь особенная атмосфера",
        routes: [
            {
                name: "Исторический центр",
                places: [1, 6, 2],
                description: "Классический маршрут по главным достопримечательностям"
            }
        ]
    },
    {
        id: 2,
        name: "Михаил Кузнецов",
        age: 28,
        occupation: "Фотограф",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
        story: "Фотографирую Ярославль уже 8 лет. Знаю все лучшие точки для съемки.",
        favoritePlace: "Стрелка рек Волги и Которосли",
        favoriteTime: "Золотой час",
        tip: "Для лучших фото приходите за час до заката - свет идеальный для съемки",
        routes: [
            {
                name: "Фотомаршрут",
                places: [3, 1, 4],
                description: "Лучшие места для фотосессий в городе"
            }
        ]
    },
    {
        id: 3,
        name: "Елена Волкова",
        age: 42,
        occupation: "Повар",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face",
        story: "Работаю в ресторанах Ярославля 15 лет. Знаю все лучшие места, где поесть.",
        favoritePlace: "Центральный рынок",
        favoriteTime: "Обеденное время",
        tip: "Попробуйте местные пряники в кафе 'Пряник' - делают по старинным рецептам",
        routes: [
            {
                name: "Гастрономический тур",
                places: [4, 7],
                description: "Лучшие заведения с традиционной кухней"
            }
        ]
    }
];

// Данные о бонусах
const bonuses = [
    {
        id: 1,
        title: "Скидка 20% в ресторане 'Волжский берег'",
        description: "При предъявлении QR-кода из приложения",
        place: extendedYaroslavlPlaces.find(p => p.id === 4),
        validUntil: "2024-12-31",
        discount: 20,
        type: "restaurant",
        qrCode: "VOLGA20",
        used: false
    },
    {
        id: 2,
        title: "Бесплатный травяной чай",
        description: "При заказе любого десерта в кафе 'Пряник'",
        place: extendedYaroslavlPlaces.find(p => p.id === 7),
        validUntil: "2024-11-30",
        discount: 0,
        type: "cafe",
        qrCode: "TEATIME",
        used: false
    },
    {
        id: 3,
        title: "2 билета по цене 1",
        description: "На любую программу в планетарии им. Терешковой",
        place: extendedYaroslavlPlaces.find(p => p.id === 8),
        validUntil: "2024-10-31",
        discount: 50,
        type: "entertainment",
        qrCode: "SPACE2FOR1",
        used: false
    }
];

// Функция для получения случайных мест
function getRandomPlaces(count = 3, excludeIds = []) {
    const availablePlaces = extendedYaroslavlPlaces.filter(place => !excludeIds.includes(place.id));
    return availablePlaces.sort(() => 0.5 - Math.random()).slice(0, count);
}

// Функция для фильтрации мест по категориям
function filterPlacesByCategories(categoryIds) {
    if (categoryIds.length === 0) return extendedYaroslavlPlaces;
    return extendedYaroslavlPlaces.filter(place => categoryIds.includes(place.category));
}

// Функция для поиска мест
function searchPlaces(query) {
    const searchTerm = query.toLowerCase();
    return extendedYaroslavlPlaces.filter(place => 
        place.name.toLowerCase().includes(searchTerm) ||
        place.description.toLowerCase().includes(searchTerm) ||
        place.tags.some(tag => tag.toLowerCase().includes(searchTerm))
    );
}

// Экспорт данных для использования в других файлах
window.AppData = {
    categories,
    places: extendedYaroslavlPlaces,
    locals,
    bonuses,
    getRandomPlaces,
    filterPlacesByCategories,
    searchPlaces
};