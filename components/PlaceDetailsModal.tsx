import { useState } from 'react';
import { X, Star, MapPin, Clock, Phone, Globe, Ticket, Camera, Heart, Share2, Navigation, Accessibility } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Separator } from './ui/separator';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import { motion } from 'motion/react';

// Базовый интерфейс для места
interface BasePlace {
  id: number;
  name: string;
  category: string;
  image: string;
  rating: number;
  description?: string;
  workingHours?: string;
  distance?: string;
  duration?: string;
}

// Расширенный интерфейс с дополнительными полями
interface ExtendedPlace extends BasePlace {
  detailedDescription?: string;
  additionalImages?: string[];
  interestingFacts?: string[];
  address?: string;
  phone?: string;
  website?: string;
  ticketPrice?: string;
  bestTimeToVisit?: string;
  accessibility?: string;
  tags?: string[];
}

interface PlaceDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  place: BasePlace | ExtendedPlace | null;
  onMarkVisited?: () => void;
}

export function PlaceDetailsModal({ isOpen, onClose, place, onMarkVisited }: PlaceDetailsModalProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showAllFacts, setShowAllFacts] = useState(false);
  const [isVisited, setIsVisited] = useState(false);

  if (!place) return null;

  const handleMarkVisited = () => {
    setIsVisited(true);
    onMarkVisited?.();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: place.name,
          text: place.description || 'Интересное место в Ярославле',
          url: window.location.href
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback - копируем в буфер обмена
      try {
        await navigator.clipboard.writeText(`${place.name} - ${place.description || 'Интересное место в Ярославле'} ${window.location.href}`);
      } catch (error) {
        console.log('Error copying to clipboard:', error);
      }
    }
  };

  // Проверяем, является ли место расширенным
  const isExtended = (p: BasePlace | ExtendedPlace): p is ExtendedPlace => {
    return 'detailedDescription' in p || 'additionalImages' in p;
  };

  const extended = isExtended(place) ? place : null;
  
  const allImages = [place.image, ...(extended?.additionalImages || [])];
  const displayedFacts = extended?.interestingFacts 
    ? (showAllFacts ? extended.interestingFacts : extended.interestingFacts.slice(0, 3))
    : [];

  const rarityColors = {
    common: 'bg-gray-100 text-gray-700 border-gray-300',
    rare: 'bg-blue-100 text-blue-700 border-blue-300',
    epic: 'bg-purple-100 text-purple-700 border-purple-300',
    legendary: 'bg-yellow-100 text-yellow-700 border-yellow-300'
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[95vh] overflow-y-auto p-0">
        <div className="relative">
          {/* Image Carousel */}
          <div className="relative h-64 md:h-80">
            <Carousel className="w-full h-full">
              <CarouselContent>
                {allImages.map((image, index) => (
                  <CarouselItem key={index}>
                    <ImageWithFallback 
                      src={image}
                      alt={`${place.name} - фото ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </CarouselItem>
                ))}
              </CarouselContent>
              {allImages.length > 1 && (
                <>
                  <CarouselPrevious className="absolute left-2 top-1/2 transform -translate-y-1/2" />
                  <CarouselNext className="absolute right-2 top-1/2 transform -translate-y-1/2" />
                </>
              )}
            </Carousel>

            {/* Close button */}
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/50 hover:bg-black/70 text-white"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>

            {/* Photo counter */}
            <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-md text-white px-2 py-1 rounded-xl text-xs">
              {currentImageIndex + 1}/{allImages.length}
            </div>

            {/* Visited badge */}
            {isVisited && (
              <div className="absolute top-2 left-2 bg-green-500 text-white px-3 py-1 rounded-xl text-xs font-medium flex items-center">
                <Heart className="h-3 w-3 mr-1 fill-white" />
                Посещено
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Header */}
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <DialogHeader>
                    <DialogTitle className="text-2xl">{place.name}</DialogTitle>
                  </DialogHeader>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{place.rating}</span>
                    </div>
                    <Badge variant="outline" className="rounded-xl">
                      {place.category}
                    </Badge>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={handleShare}>
                    <Share2 className="h-4 w-4" />
                  </Button>
                  {!isVisited && (
                    <Button size="sm" onClick={handleMarkVisited} className="bg-green-500 hover:bg-green-600">
                      <Heart className="h-4 w-4 mr-1" />
                      Я тут!
                    </Button>
                  )}
                </div>
              </div>

              {/* Quick info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{place.distance}</span>
                </div>
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>{place.duration}</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Description */}
            <div className="space-y-3">
              <h3 className="font-semibold">О месте</h3>
              <p className="text-muted-foreground leading-relaxed">
                {extended?.detailedDescription || place.description || 'Подробное описание места скоро появится.'}
              </p>
            </div>

            <Separator />

            {/* Interesting Facts */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold flex items-center">
                  <Camera className="h-4 w-4 mr-2 text-primary" />
                  Интересные факты
                </h3>
                {displayedFacts.length > 3 && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setShowAllFacts(!showAllFacts)}
                  >
                    {showAllFacts ? 'Скрыть' : `Еще ${(extended?.interestingFacts?.length || 0) - 3}`}
                  </Button>
                )}
              </div>
              
              <div className="space-y-3">
                {displayedFacts.map((fact, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start space-x-3 p-3 bg-accent/30 rounded-xl"
                  >
                    <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-semibold text-primary">{index + 1}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{fact}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Practical Information */}
            <div className="space-y-4">
              <h3 className="font-semibold">Практическая информация</h3>
              
              <div className="grid gap-4">
                <Card className="p-4 bg-accent/20">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{extended?.address || 'г. Ярославль'}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Работает: {place.workingHours || '10:00-18:00'}</span>
                    </div>
                    
                    {extended?.phone && (
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{extended.phone}</span>
                      </div>
                    )}
                    
                    {extended?.website && (
                      <div className="flex items-center space-x-2">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{extended.website}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center space-x-2">
                      <Ticket className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Стоимость: {extended?.ticketPrice || 'Уточняйте на месте'}</span>
                    </div>
                  </div>
                </Card>

                {/* Additional info cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Card className="p-3 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
                    <div className="space-y-1">
                      <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                        Лучшее время для посещения
                      </div>
                      <div className="text-sm">{extended?.bestTimeToVisit || 'В любое время'}</div>
                    </div>
                  </Card>
                  
                  <Card className="p-3 bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800">
                    <div className="space-y-1">
                      <div className="text-xs text-green-600 dark:text-green-400 font-medium flex items-center">
                        <Accessibility className="h-3 w-3 mr-1" />
                        Доступность
                      </div>
                      <div className="text-sm">{extended?.accessibility || 'Уточняйте на месте'}</div>
                    </div>
                  </Card>
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="space-y-3">
              <h3 className="font-semibold">Теги</h3>
              <div className="flex flex-wrap gap-2">
                {(extended?.tags || [place.category.toLowerCase()]).map((tag) => (
                  <Badge key={tag} variant="secondary" className="rounded-xl bg-accent/50">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Action Button */}
            <div className="pt-4">
              <Button 
                className="w-full h-12 rounded-2xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
                onClick={onClose}
              >
                <Navigation className="h-4 w-4 mr-2" />
                Построить маршрут
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}