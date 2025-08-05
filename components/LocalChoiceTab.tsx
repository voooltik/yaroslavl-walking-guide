import { useState } from 'react';
import { Star, MapPin, Clock, Heart, Users, Sparkles, TrendingUp } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Header } from './Header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { PlaceDetailsModal } from './PlaceDetailsModal';
import { OnboardingModal } from './OnboardingModal';
import { useOnboarding } from '../utils/useOnboarding';

interface Place {
  id: number;
  name: string;
  category: string;
  rating: number;
  distance: string;
  image: string;
  description: string;
  reviewsCount: number;
  isNew?: boolean;
  celebrity?: string;
  coordinates: [number, number];
  fullDescription: string;
  workingHours: string;
  address: string;
  phone?: string;
  website?: string;
  features: string[];
  reviews: {
    author: string;
    rating: number;
    text: string;
    date: string;
  }[];
  images: string[];
}

interface PlaceData {
  id: number;
  name: string;
  category: string;
  image: string;
  coordinates: [number, number];
  distance: string;
  duration: string;
  description: string;
  rating: number;
  workingHours: string;
  tags: string[];
}

interface LocalChoiceTabProps {
  isDark: boolean;
  onThemeToggle: () => void;
  places?: PlaceData[];
  onNavigateToPlace?: (place: PlaceData) => void;
}

export function LocalChoiceTab({ isDark, onThemeToggle, places: externalPlaces = [], onNavigateToPlace }: LocalChoiceTabProps) {
  const [likedPlaces, setLikedPlaces] = useState<number[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const { isOnboardingVisible, steps, completeOnboarding, skipOnboarding } = useOnboarding('local');

  const topPlaces: Place[] = [
    {
      id: 1,
      name: 'Спасо-Преображенский собор',
      category: 'Храмы',
      rating: 4.9,
      reviewsCount: 1247,
      distance: '0.5 км',
      image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1520637836862-4d197d17c18a?w=400&h=300&fit=crop'
      ],
      description: 'Древнейший храм Ярославля, сердце исторического центра',
      fullDescription: 'Спасо-Преображенский собор — древнейший храм Ярославля, построенный в начале XVI века. Это главный храм Спасо-Преображенского монастыря, который является сердцем исторического центра города. Собор знаменит своими уникальными фресками и архитектурой, представляющей образец древнерусского зодчества.',
      workingHours: '9:00 - 18:00',
      address: 'Богоявленская пл., 25',
      coordinates: [57.6206, 39.8814],
      features: ['Фрески XVI века', 'Музейные экспозиции', 'Экскурсии'],
      reviews: [
        {
          author: 'Мария К.',
          rating: 5,
          text: 'Потрясающее место! Фрески просто завораживают своей красотой.',
          date: '2 дня назад'
        },
        {
          author: 'Александр П.',
          rating: 5,
          text: 'Обязательно к посещению. Чувствуется дух истории.',
          date: '1 неделю назад'
        }
      ]
    },
    {
      id: 2,
      name: 'Волжская набережная',
      category: 'Парки',
      rating: 4.8,
      reviewsCount: 892,
      distance: '0.8 км',
      image: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=400&h=300&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop'
      ],
      description: 'Живописная прогулочная зона вдоль Волги',
      fullDescription: 'Волжская набережная — это великолепная прогулочная зона, протянувшаяся вдоль берега Волги. Отсюда открываются потрясающие виды на реку и противоположный берег. Набережная благоустроена современными дорожками, скамейками и смотровыми площадками. Это идеальное место для прогулок, фотосессий и отдыха.',
      workingHours: 'Круглосуточно',
      address: 'Волжская набережная',
      coordinates: [57.6194, 39.8897],
      features: ['Смотровые площадки', 'Скамейки', 'Фонтаны', 'Детские площадки'],
      reviews: [
        {
          author: 'Елена С.',
          rating: 5,
          text: 'Красивейшие виды на Волгу! Особенно красиво на закате.',
          date: '3 дня назад'
        }
      ]
    }
  ];

  const newPlaces: Place[] = [
    {
      id: 3,
      name: 'Арт-пространство "Креатив"',
      category: 'Культура',
      rating: 4.7,
      reviewsCount: 156,
      distance: '1.2 км',
      image: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=300&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=300&fit=crop'
      ],
      description: 'Новое творческое пространство с выставками и мастер-классами',
      fullDescription: 'Арт-пространство "Креатив" — это новое место в Ярославле для любителей современного искусства. Здесь регулярно проходят выставки местных и приглашенных художников, мастер-классы по различным направлениям творчества, лекции об искусстве и встречи с интересными людьми.',
      workingHours: '11:00 - 21:00',
      address: 'ул. Свободы, 15',
      coordinates: [57.6267, 39.8934],
      features: ['Выставки', 'Мастер-классы', 'Лекции', 'Кафе'],
      reviews: [
        {
          author: 'Анна В.',
          rating: 5,
          text: 'Отличное новое место! Современные выставки и приятная атмосфера.',
          date: '1 день назад'
        }
      ],
      isNew: true
    }
  ];

  const celebrityPlaces: Place[] = [
    {
      id: 5,
      name: 'Ресторан "Боярский двор"',
      category: 'Рестораны',
      rating: 4.8,
      reviewsCount: 534,
      distance: '1.1 км',
      image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400&h=300&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400&h=300&fit=crop'
      ],
      description: 'Ресторан с традиционной кухней в историческом здании',
      fullDescription: 'Ресторан "Боярский двор" расположен в историческом здании XVII века и специализируется на традиционной русской кухне. Интерьер выполнен в стиле русского боярского дома, а меню включает блюда по старинным рецептам. Это место рекомендует известный актер Михаил Боярский.',
      workingHours: '12:00 - 23:00',
      address: 'ул. Первомайская, 55',
      coordinates: [57.6234, 39.8876],
      features: ['Историческое здание', 'Русская кухня', 'Камин', 'Живая музыка'],
      reviews: [
        {
          author: 'Дмитрий К.',
          rating: 5,
          text: 'Атмосферное место с отличной кухней. Борщ просто великолепный!',
          date: '2 дня назад'
        }
      ],
      celebrity: 'Михаил Боярский'
    }
  ];

  const toggleLike = (placeId: number) => {
    setLikedPlaces(prev => 
      prev.includes(placeId) 
        ? prev.filter(id => id !== placeId)
        : [...prev, placeId]
    );
  };

  const showDetails = (place: Place) => {
    setSelectedPlace(place);
    setDetailsOpen(true);
  };

  const navigateToPlace = (place: Place) => {
    // Преобразуем Place в PlaceData или находим в externalPlaces
    let targetPlace = externalPlaces.find(p => p.name === place.name);
    
    if (!targetPlace) {
      // Создаем PlaceData на основе Place
      targetPlace = {
        id: place.id + 20000, // Уникальный ID для местных мест
        name: place.name,
        category: place.category,
        image: place.image,
        coordinates: place.coordinates,
        distance: place.distance,
        duration: '45 мин', // Базовое время посещения
        description: place.description,
        rating: place.rating,
        workingHours: place.workingHours,
        tags: place.features.map(f => f.toLowerCase())
      };
    }

    if (onNavigateToPlace) {
      onNavigateToPlace(targetPlace);
    }
  };

  const PlaceCard = ({ place }: { place: Place }) => (
    <Card className="overflow-hidden border-0 shadow-xl backdrop-blur-sm bg-card/80">
      <div className="image-container h-48">
        <ImageWithFallback 
          src={place.image}
          alt={place.name}
          className="w-full h-full object-cover"
        />
        
        {/* Special Badges */}
        <div className="absolute top-4 left-4 flex space-x-2">
          {place.isNew && (
            <Badge className="bg-green-500 text-white rounded-2xl shadow-lg">
              <Sparkles className="h-3 w-3 mr-1" />
              Новое
            </Badge>
          )}
          {place.celebrity && (
            <Badge className="bg-purple-500 text-white rounded-2xl shadow-lg">
              <Users className="h-3 w-3 mr-1" />
              Выбор звёзд
            </Badge>
          )}
        </div>

        {/* Rating */}
        <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white px-3 py-2 rounded-2xl flex items-center space-x-1 shadow-lg">
          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
          <span className="text-sm font-medium">{place.rating}</span>
        </div>

        {/* Like Button */}
        <div className="absolute bottom-4 right-4">
          <Button
            variant="secondary"
            size="sm"
            className="h-10 w-10 p-0 rounded-2xl bg-black/20 backdrop-blur-md border-0 hover:bg-black/40 transition-all duration-300 hover:scale-110"
            onClick={() => toggleLike(place.id)}
          >
            <Heart className={`h-4 w-4 ${likedPlaces.includes(place.id) ? 'fill-red-500 text-red-500' : 'text-white'}`} />
          </Button>
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-semibold line-clamp-1 flex-1">{place.name}</h3>
            <Badge variant="outline" className="rounded-xl border-primary/30 text-primary shrink-0">
              {place.category}
            </Badge>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center space-x-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              <span>{place.rating} ({place.reviewsCount})</span>
            </div>
            <div className="flex items-center space-x-1">
              <MapPin className="h-3 w-3" />
              <span>{place.distance}</span>
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 break-words">
            {place.description}
          </p>

          {place.celebrity && (
            <div className="flex items-center space-x-2 p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800">
              <Users className="h-4 w-4 text-purple-500" />
              <span className="text-sm text-purple-700 dark:text-purple-300">
                Рекомендует <strong>{place.celebrity}</strong>
              </span>
            </div>
          )}
        </div>

        <div className="flex space-x-3 pt-2">
          <Button 
            variant="outline" 
            className="flex-1 rounded-2xl"
            onClick={() => showDetails(place)}
          >
            <Clock className="h-4 w-4 mr-2" />
            Подробнее
          </Button>
          <Button 
            className="flex-1 rounded-2xl"
            onClick={() => navigateToPlace(place)}
          >
            <MapPin className="h-4 w-4 mr-2" />
            Посетить
          </Button>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <Header 
        title="Выбор жителей"
        subtitle="Лучшие места по мнению местных и знаменитостей"
        isDark={isDark}
        onThemeToggle={onThemeToggle}
      />

      {/* Onboarding Modal */}
      <OnboardingModal
        isOpen={isOnboardingVisible}
        steps={steps}
        onComplete={completeOnboarding}
        onSkip={skipOnboarding}
      />

      <div className="content-container p-4">
        <Tabs defaultValue="top" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 rounded-2xl bg-accent/30 p-1">
            <TabsTrigger value="top" className="rounded-xl">
              <TrendingUp className="h-4 w-4 mr-2" />
              Топ мест
            </TabsTrigger>
            <TabsTrigger value="new" className="rounded-xl">
              <Sparkles className="h-4 w-4 mr-2" />
              Новое
            </TabsTrigger>
            <TabsTrigger value="celebrity" className="rounded-xl">
              <Users className="h-4 w-4 mr-2" />
              Звёзды
            </TabsTrigger>
          </TabsList>

          <TabsContent value="top" className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Самые популярные места</h3>
              </div>
              <div className="space-y-6">
                {topPlaces.map((place, index) => (
                  <div key={place.id} className="relative">
                    <div className="absolute -left-8 top-6 bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-sm font-semibold z-10">
                      {index + 1}
                    </div>
                    <PlaceCard place={place} />
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="new" className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Sparkles className="h-5 w-5 text-green-500" />
                <h3 className="font-semibold">Новое в городе</h3>
              </div>
              <div className="space-y-6">
                {newPlaces.map((place) => (
                  <PlaceCard key={place.id} place={place} />
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="celebrity" className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-purple-500" />
                <h3 className="font-semibold">Выбор знаменитостей</h3>
              </div>
              <div className="space-y-6">
                {celebrityPlaces.map((place) => (
                  <PlaceCard key={place.id} place={place} />
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Place Details Modal */}
      <PlaceDetailsModal
        isOpen={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        place={selectedPlace}
        onMarkVisited={() => {
          // Логика отмечания как посещенное место можно добавить позже
        }}
      />
    </div>
  );
}