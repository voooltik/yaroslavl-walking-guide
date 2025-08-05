import { useState } from 'react';
import { MapPin, Clock, Activity, Star, Share2, Camera, Trophy } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Place {
  id: number;
  name: string;
  image: string;
  category: string;
  userRating?: number;
}

interface RouteStats {
  distance: string;
  duration: string;
  steps: number;
  placesVisited: Place[];
  experienceGained: number;
}

interface RouteStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: RouteStats | null;
}

export function RouteStatsModal({ isOpen, onClose, stats }: RouteStatsModalProps) {
  // Если нет статистики, не показываем модальное окно
  if (!stats) {
    return null;
  }
  const [placeRatings, setPlaceRatings] = useState<Record<number, number>>({});

  const handleRatePlace = (placeId: number, rating: number) => {
    setPlaceRatings(prev => ({ ...prev, [placeId]: rating }));
  };

  const handleShareRoute = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Мой маршрут по Ярославлю',
          text: `Прошёл ${stats.distance} за ${stats.duration} и посетил ${stats.placesVisited.length} мест!`,
          url: window.location.href
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    }
  };

  const StarRating = ({ placeId, currentRating }: { placeId: number; currentRating?: number }) => {
    const rating = placeRatings[placeId] || currentRating || 0;
    
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => handleRatePlace(placeId, star)}
            className="transition-colors hover:scale-110 transform duration-200"
          >
            <Star 
              className={`h-5 w-5 ${
                star <= rating 
                  ? 'fill-yellow-400 text-yellow-400' 
                  : 'text-muted-foreground hover:text-yellow-400'
              }`} 
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center">Маршрут завершён! 🎉</DialogTitle>
          <DialogDescription className="text-center">
            Посмотрите статистику вашего путешествия и оцените посещённые места
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Experience Gained */}
          <Card className="p-4 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <div className="text-center space-y-2">
              <div className="p-3 bg-primary/10 rounded-2xl w-fit mx-auto">
                <Trophy className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">+{stats.experienceGained} опыта</h3>
              <p className="text-sm text-muted-foreground">Отличная прогулка!</p>
            </div>
          </Card>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3">
            <Card className="p-4 text-center border-0 bg-accent/30">
              <div className="space-y-2">
                <MapPin className="h-5 w-5 text-blue-500 mx-auto" />
                <p className="font-semibold">{stats.distance}</p>
                <p className="text-xs text-muted-foreground">Расстояние</p>
              </div>
            </Card>

            <Card className="p-4 text-center border-0 bg-accent/30">
              <div className="space-y-2">
                <Clock className="h-5 w-5 text-green-500 mx-auto" />
                <p className="font-semibold">{stats.duration}</p>
                <p className="text-xs text-muted-foreground">Время</p>
              </div>
            </Card>

            <Card className="p-4 text-center border-0 bg-accent/30">
              <div className="space-y-2">
                <Activity className="h-5 w-5 text-purple-500 mx-auto" />
                <p className="font-semibold">{stats.steps.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Шаги</p>
              </div>
            </Card>
          </div>

          {/* Places Rating */}
          <div className="space-y-4">
            <h3 className="font-semibold">Оцените посещённые места</h3>
            <div className="space-y-3">
              {stats.placesVisited.map((place) => (
                <Card key={place.id} className="p-4 border-0 bg-accent/20">
                  <div className="flex items-center space-x-3">
                    <ImageWithFallback 
                      src={place.image}
                      alt={place.name}
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium">{place.name}</h4>
                      <Badge variant="outline" className="text-xs rounded-xl">
                        {place.category}
                      </Badge>
                    </div>
                    <div>
                      <StarRating placeId={place.id} currentRating={place.userRating} />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button 
              variant="outline" 
              className="flex-1 rounded-2xl"
              onClick={handleShareRoute}
            >
              <Share2 className="h-4 w-4 mr-2" />
              Поделиться
            </Button>
            <Button 
              variant="outline" 
              className="flex-1 rounded-2xl"
            >
              <Camera className="h-4 w-4 mr-2" />
              Фото
            </Button>
          </div>

          <Button 
            className="w-full rounded-2xl" 
            onClick={onClose}
          >
            Завершить
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}