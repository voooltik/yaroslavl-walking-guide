import { useState } from 'react';
import { MapPin, Clock, Navigation, X, RefreshCw, Share2, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface RoutePlace {
  id: number;
  name: string;
  category: string;
  image: string;
  distance: string;
  duration: string;
  description: string;
}

interface RouteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  places: RoutePlace[];
  onStartRoute: () => void;
  onReplacePlace: (placeId: number) => void;
}

export function RouteConfirmationModal({ 
  isOpen, 
  onClose, 
  places, 
  onStartRoute, 
  onReplacePlace 
}: RouteConfirmationModalProps) {
  const [replacingPlaceId, setReplacingPlaceId] = useState<number | null>(null);
  const [justReplacedId, setJustReplacedId] = useState<number | null>(null);

  const totalDuration = places.reduce((acc, place) => {
    const minutes = parseInt(place.duration.replace(' мин', '').trim());
    return acc + (isNaN(minutes) ? 0 : minutes);
  }, 0);

  const totalDistance = places.reduce((acc, place) => {
    const km = parseFloat(place.distance.replace(' км', '').trim());
    return acc + (isNaN(km) ? 0 : km);
  }, 0);

  const handleReplacePlace = async (placeId: number) => {
    setReplacingPlaceId(placeId);
    
    try {
      await onReplacePlace(placeId);
      
      // Показываем успешную замену
      setJustReplacedId(placeId);
      setTimeout(() => {
        setJustReplacedId(null);
      }, 2000);
    } catch (error) {
      console.error('Error replacing place:', error);
    } finally {
      setReplacingPlaceId(null);
    }
  };

  const handleShareRoute = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Маршрут по Ярославлю',
          text: `Планирую посетить ${places.length} мест за ${Math.round(totalDuration / 60)} часов`,
          url: window.location.href
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback - копируем ссылку в буфер обмена
      try {
        await navigator.clipboard.writeText(window.location.href);
        // Можно добавить уведомление о копировании
      } catch (error) {
        console.log('Error copying to clipboard:', error);
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ваш маршрут готов!</DialogTitle>
          <DialogDescription>
            Проверьте план маршрута и начните путешествие по Ярославлю
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Route Summary */}
          <Card className="p-4 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="font-semibold text-lg">{places.length}</div>
                <div className="text-xs text-muted-foreground">Места</div>
              </div>
              <div>
                <div className="font-semibold text-lg">{totalDistance.toFixed(1)} км</div>
                <div className="text-xs text-muted-foreground">Расстояние</div>
              </div>
              <div>
                <div className="font-semibold text-lg">{Math.round(totalDuration / 60)}ч {totalDuration % 60}м</div>
                <div className="text-xs text-muted-foreground">Время</div>
              </div>
            </div>
          </Card>

          {/* Places List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Места маршрута</h3>
              <Button variant="outline" size="sm" onClick={handleShareRoute} className="rounded-xl">
                <Share2 className="h-3 w-3 mr-1" />
                Поделиться
              </Button>
            </div>
            
            <div className="space-y-3">
              {places.map((place, index) => (
                <Card 
                  key={place.id} 
                  className={`p-4 border-0 relative transition-all duration-300 ${
                    justReplacedId === place.id 
                      ? 'bg-green-100 dark:bg-green-900/30 border-green-500/50' 
                      : 'bg-accent/20'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    {/* Place Number */}
                    <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-semibold">
                      {index + 1}
                    </div>
                    
                    {/* Place Image */}
                    <ImageWithFallback 
                      src={place.image}
                      alt={place.name}
                      className="w-16 h-16 rounded-xl object-cover"
                    />
                    
                    {/* Place Info */}
                    <div className="flex-1 space-y-2">
                      <div>
                        <h4 className="font-medium">{place.name}</h4>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {place.description}
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                        <Badge variant="outline" className="text-xs rounded-xl">
                          {place.category}
                        </Badge>
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-3 w-3" />
                          <span>{place.distance}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3" />
                          <span>{place.duration}</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Replace Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="rounded-xl"
                      onClick={() => handleReplacePlace(place.id)}
                      disabled={replacingPlaceId === place.id}
                    >
                      {replacingPlaceId === place.id ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : justReplacedId === place.id ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <RefreshCw className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  
                  {/* Connector Line */}
                  {index < places.length - 1 && (
                    <div className="absolute left-7 bottom-0 w-0.5 h-4 bg-border translate-y-full"></div>
                  )}
                  
                  {/* Success indicator */}
                  {justReplacedId === place.id && (
                    <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-xl text-xs animate-pulse">
                      Заменено!
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button 
              variant="outline" 
              className="flex-1 rounded-2xl"
              onClick={onClose}
            >
              <X className="h-4 w-4 mr-2" />
              Отменить
            </Button>
            <Button 
              className="flex-1 rounded-2xl shadow-lg bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
              onClick={onStartRoute}
            >
              <Navigation className="h-4 w-4 mr-2" />
              Начать маршрут
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}