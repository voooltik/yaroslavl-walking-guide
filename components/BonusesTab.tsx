import { Gift, Percent, Clock, MapPin, Navigation, Share2, Tag } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Header } from './Header';
import { OnboardingModal } from './OnboardingModal';
import { useOnboarding } from '../utils/useOnboarding';

interface BonusPlace {
  id: number;
  name: string;
  discount: string;
  description: string;
  validUntil: string;
  category: string;
  image: string;
  distance: string;
  estimatedTime: string;
  promoCode: string;
  coordinates: [number, number];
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

interface BonusesTabProps {
  isDark: boolean;
  onThemeToggle: () => void;
  places?: PlaceData[];
  onNavigateToPlace?: (place: PlaceData) => void;
}

export function BonusesTab({ isDark, onThemeToggle, places: externalPlaces = [], onNavigateToPlace }: BonusesTabProps) {
  const { isOnboardingVisible, steps, completeOnboarding, skipOnboarding } = useOnboarding('bonuses');

  const promoPlaces: BonusPlace[] = [
    {
      id: 1,
      name: 'Кафе "Старый город"',
      discount: '20%',
      description: 'Скидка на завтраки до 12:00. Уютная атмосфера и домашняя кухня.',
      validUntil: '31 янв',
      category: 'Рестораны',
      image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400&h=200&fit=crop',
      distance: '0.3 км',
      estimatedTime: '5 мин',
      promoCode: 'BREAKFAST20',
      coordinates: [57.6245, 39.8812]
    },
    {
      id: 2,
      name: 'Музей "Музыка и время"',
      discount: '30%',
      description: 'Льготный билет по промокоду. Уникальная коллекция музыкальных инструментов.',
      validUntil: '15 фев',
      category: 'Музеи',
      image: 'https://images.unsplash.com/photo-1565874089346-8d79a2a3def9?w=400&h=200&fit=crop',
      distance: '1.1 км',
      estimatedTime: '15 мин',
      promoCode: 'MUSIC30',
      coordinates: [57.6242, 39.8886]
    },
    {
      id: 3,
      name: 'Сувенирная лавка "Память"',
      discount: 'Подарок',
      description: 'Бесплатный магнит при покупке от 500₽. Эксклюзивные сувениры из Ярославля.',
      validUntil: '28 фев',
      category: 'Сувениры',
      image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=400&h=200&fit=crop',
      distance: '0.7 км',
      estimatedTime: '10 мин',
      promoCode: 'GIFT500',
      coordinates: [57.6223, 39.8834]
    },
    {
      id: 4,
      name: 'Спа-центр "Релакс"',
      discount: '25%',
      description: 'Скидка на все процедуры. Профессиональный массаж и косметология.',
      validUntil: '10 мар',
      category: 'Красота',
      image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=200&fit=crop',
      distance: '2.1 км',
      estimatedTime: '25 мин',
      promoCode: 'RELAX25',
      coordinates: [57.6289, 39.8945]
    }
  ];

  const handleCreateRoute = (place: BonusPlace) => {
    // Находим соответствующее место в основных данных или создаем PlaceData
    let targetPlace = externalPlaces.find(p => p.coordinates[0] === place.coordinates[0] && p.coordinates[1] === place.coordinates[1]);
    
    if (!targetPlace) {
      // Создаем PlaceData на основе BonusPlace
      targetPlace = {
        id: place.id + 10000, // Уникальный ID для бонусных мест
        name: place.name,
        category: place.category,
        image: place.image,
        coordinates: place.coordinates,
        distance: place.distance,
        duration: place.estimatedTime,
        description: place.description,
        rating: 4.5, // Базовый рейтинг для бонусных мест
        workingHours: '09:00-21:00',
        tags: ['бонус', 'акция', place.category.toLowerCase()]
      };
    }

    if (onNavigateToPlace) {
      onNavigateToPlace(targetPlace);
    }
  };

  const handleGetPromo = (place: BonusPlace) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(place.promoCode);
    }
    console.log(`Getting promo for ${place.name}: ${place.promoCode}`);
  };

  const handleSharePromo = async (place: BonusPlace) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Акция в ${place.name}`,
          text: `${place.description} - скидка ${place.discount}! Промокод: ${place.promoCode}`,
          url: window.location.href
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <Header 
        title="Бонусы и акции"
        subtitle="Специальные предложения для путешественников"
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

      <div className="content-container p-4 space-y-6">
        {/* Stats */}
        <Card className="p-6 bg-gradient-to-r from-primary/10 via-accent/20 to-primary/5 border-0 shadow-lg backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-primary/10 rounded-2xl">
                <Gift className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Активные акции</h3>
                <p className="text-sm text-muted-foreground">Экономьте на посещении мест</p>
              </div>
            </div>
            <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/30 rounded-xl px-4 py-2">
              {promoPlaces.length} предложений
            </Badge>
          </div>
        </Card>

        {/* Info Card */}
        <Card className="p-4 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
          <div className="flex items-center space-x-2 text-blue-800 dark:text-blue-200">
            <Navigation className="h-4 w-4" />
            <span className="text-sm">Нажмите "Проложить маршрут" чтобы начать навигацию к месту с бонусом</span>
          </div>
        </Card>

        {/* Promo Places */}
        <div className="space-y-4">
          <h2 className="font-semibold text-lg">Акции партнеров</h2>
          {promoPlaces.map((place) => (
            <Card key={place.id} className="overflow-hidden border-0 shadow-lg backdrop-blur-sm bg-card/80">
              <div className="flex">
                <div className="w-28 h-28 shrink-0 image-container">
                  <ImageWithFallback 
                    src={place.image}
                    alt={place.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 bg-gradient-to-r from-red-500 to-orange-500 text-white px-2 py-1 rounded-xl text-xs font-semibold shadow-md flex items-center z-10">
                    <Tag className="h-2 w-2 mr-1 shrink-0" />
                    -{place.discount}
                  </div>
                </div>
                <div className="p-4 flex-1 space-y-3 min-w-0">
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold line-clamp-1 flex-1">{place.name}</h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-xl shrink-0"
                        onClick={() => handleSharePromo(place)}
                      >
                        <Share2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 break-words">{place.description}</p>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                      <Badge variant="outline" className="text-xs rounded-xl border-border/50">
                        {place.category}
                      </Badge>
                      <div className="flex items-center space-x-1">
                        <MapPin className="h-3 w-3" />
                        <span>{place.distance}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-3 w-3" />
                        <span>{place.estimatedTime}</span>
                      </div>
                    </div>
                    <div className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                      до {place.validUntil}
                    </div>
                  </div>

                  {/* Promo Code */}
                  <div className="bg-accent/30 rounded-xl p-3 border border-dashed border-primary/30">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs text-muted-foreground">Промокод:</span>
                        <p className="font-mono font-semibold text-primary">{place.promoCode}</p>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="rounded-xl border-primary/30 hover:bg-primary/5"
                        onClick={() => handleGetPromo(place)}
                      >
                        <Percent className="h-3 w-3 mr-2" />
                        Скопировать
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Action Button */}
              <div className="p-4 pt-0">
                <Button 
                  className="w-full rounded-2xl"
                  onClick={() => handleCreateRoute(place)}
                >
                  <Navigation className="h-4 w-4 mr-2" />
                  Проложить маршрут
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}