import { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Clock, Phone, CheckCircle, Eye, Heart } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Header } from './Header';
import { YandexMap } from './YandexMap';
import { PlaceDetailsModal } from './PlaceDetailsModal';
import { motion } from 'motion/react';
import UserDataService from '../utils/userDataService';
import { extendedYaroslavlPlaces, ExtendedPlaceData } from '../utils/placesData';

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

interface RouteTabProps {
  isDark: boolean;
  onThemeToggle: () => void;
  selectedCategories: string[];
  routePlaces: PlaceData[];
  onCompleteRoute: () => void;
  showWelcomeMessage?: boolean;
}

export function RouteTab({ 
  isDark, 
  onThemeToggle, 
  selectedCategories, 
  routePlaces, 
  onCompleteRoute,
  showWelcomeMessage = false
}: RouteTabProps) {
  const [currentPlaceIndex, setCurrentPlaceIndex] = useState(0);
  const [visitedPlaces, setVisitedPlaces] = useState<Set<number>>(new Set());
  const [selectedPlaceForDetails, setSelectedPlaceForDetails] = useState<ExtendedPlaceData | null>(null);
  const [isPlaceDetailsOpen, setIsPlaceDetailsOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(showWelcomeMessage);
  const mapRef = useRef<any>(null);
  const userDataService = UserDataService.getInstance();

  // Загружаем уже посещенные места
  useEffect(() => {
    const userStats = userDataService.getUserStats();
    const visitedIds = new Set(userStats.visitedPlaces.map(p => p.placeId));
    setVisitedPlaces(visitedIds);
  }, []);

  // Автоматически скрываем приветственное сообщение через 3 секунды
  useEffect(() => {
    if (showWelcome) {
      const timer = setTimeout(() => {
        setShowWelcome(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showWelcome]);

  const progress = routePlaces.length > 0 ? ((currentPlaceIndex + 1) / routePlaces.length) * 100 : 0;

  const handleNextPlace = () => {
    if (currentPlaceIndex < routePlaces.length - 1) {
      setCurrentPlaceIndex(currentPlaceIndex + 1);
      // Центрируем карту на следующем месте
      const nextPlace = routePlaces[currentPlaceIndex + 1];
      if (mapRef.current && nextPlace) {
        mapRef.current.setCenter(nextPlace.coordinates);
      }
    } else {
      onCompleteRoute();
    }
  };

  const handleMarkVisited = (placeId: number, placeName: string) => {
    userDataService.addVisitedPlace(placeId, placeName);
    setVisitedPlaces(prev => new Set([...prev, placeId]));
  };

  const handleShowPlaceDetails = (place: PlaceData) => {
    // Находим расширенную информацию о месте
    const extendedPlace = extendedYaroslavlPlaces.find(p => p.id === place.id);
    if (extendedPlace) {
      setSelectedPlaceForDetails(extendedPlace);
      setIsPlaceDetailsOpen(true);
    }
  };

  const currentPlace = routePlaces[currentPlaceIndex];

  if (!currentPlace) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
        <Header 
          title="Маршрут"
          subtitle="Готовимся к путешествию"
          isDark={isDark}
          onThemeToggle={onThemeToggle}
        />
        <div className="p-4 pb-20 flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <div className="text-6xl">🗺️</div>
            <h2 className="text-xl font-semibold">Маршрут не выбран</h2>
            <p className="text-muted-foreground">Вернитесь к построению маршрута</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <Header 
        title="Активный маршрут"
        subtitle={`${currentPlaceIndex + 1} из ${routePlaces.length} мест`}
        isDark={isDark}
        onThemeToggle={onThemeToggle}
      />

      <div className="p-4 pb-24 space-y-6">
        {/* Welcome Message */}
        {showWelcome && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="p-4 border-0 bg-gradient-to-r from-primary/10 via-accent/20 to-primary/5 backdrop-blur-sm shadow-lg">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary/10 rounded-xl">
                  <Navigation className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-primary">Маршрут запущен!</h3>
                  <p className="text-sm text-muted-foreground">Добро пожаловать в активный маршрут. Следуйте указаниям ниже.</p>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Progress */}
        <Card className="p-4 border-0 bg-card/50 backdrop-blur-sm">
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="font-medium">Прогресс маршрута</span>
              <span className="text-muted-foreground">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-3" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Начало</span>
              <span>Финиш</span>
            </div>
          </div>
        </Card>

        {/* Map */}
        <Card className="overflow-hidden border-0 bg-card/50 backdrop-blur-sm">
          <div className="h-64">
            <YandexMap
              ref={mapRef}
              center={currentPlace.coordinates}
              zoom={16}
              places={routePlaces}
              currentPlace={currentPlace}
              className="w-full h-full"
            />
          </div>
        </Card>

        {/* Current Place */}
        <motion.div
          key={currentPlace.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="border-0 bg-card/50 backdrop-blur-sm overflow-hidden">
            <div className="relative">
              <ImageWithFallback 
                src={currentPlace.image}
                alt={currentPlace.name}
                className="w-full h-48 object-cover"
              />
              
              {/* Current place indicator */}
              <div className="absolute top-3 left-3">
                <Badge className="bg-primary text-primary-foreground shadow-lg">
                  Текущее место
                </Badge>
              </div>

              {/* Visited indicator */}
              {visitedPlaces.has(currentPlace.id) && (
                <div className="absolute top-3 right-3">
                  <Badge variant="outline" className="bg-green-500 text-white border-green-500 shadow-lg">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Посещено
                  </Badge>
                </div>
              )}
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold">{currentPlace.name}</h2>
                  <Badge variant="outline" className="rounded-xl">
                    {currentPlace.category}
                  </Badge>
                </div>
                
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <MapPin className="h-4 w-4" />
                    <span>{currentPlace.distance}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{currentPlace.duration}</span>
                  </div>
                </div>

                <p className="text-muted-foreground leading-relaxed">
                  {currentPlace.description}
                </p>

                <div className="flex flex-wrap gap-2">
                  {currentPlace.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs rounded-xl bg-accent/50">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {/* I'm Here and Details buttons */}
                <div className="grid grid-cols-2 gap-3">
                  {!visitedPlaces.has(currentPlace.id) ? (
                    <Button 
                      className="bg-green-500 hover:bg-green-600 text-white"
                      onClick={() => handleMarkVisited(currentPlace.id, currentPlace.name)}
                    >
                      <Heart className="h-4 w-4 mr-2" />
                      Я тут!
                    </Button>
                  ) : (
                    <Button variant="outline" disabled className="text-green-600 border-green-200">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Посещено
                    </Button>
                  )}
                  
                  <Button 
                    variant="outline"
                    onClick={() => handleShowPlaceDetails(currentPlace)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Подробнее
                  </Button>
                </div>

                {/* Navigation button */}
                <Button 
                  className="w-full h-12 rounded-2xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg shadow-primary/20"
                  onClick={handleNextPlace}
                >
                  <Navigation className="h-4 w-4 mr-2" />
                  {currentPlaceIndex < routePlaces.length - 1 
                    ? 'Следующее место' 
                    : 'Завершить маршрут'
                  }
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Route Overview */}
        <Card className="border-0 bg-card/50 backdrop-blur-sm">
          <div className="p-6">
            <h3 className="font-semibold mb-4">Все места маршрута</h3>
            <div className="space-y-3">
              {routePlaces.map((place, index) => (
                <div 
                  key={place.id}
                  className={`flex items-center space-x-3 p-3 rounded-xl transition-all duration-300 ${
                    index === currentPlaceIndex 
                      ? 'bg-primary/10 border border-primary/20' 
                      : index < currentPlaceIndex 
                        ? 'bg-green-50 dark:bg-green-950/30' 
                        : 'bg-accent/20'
                  }`}
                >
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                    index === currentPlaceIndex 
                      ? 'bg-primary text-primary-foreground' 
                      : index < currentPlaceIndex 
                        ? 'bg-green-500 text-white'
                        : 'bg-muted text-muted-foreground'
                  }`}>
                    {index < currentPlaceIndex ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      index + 1
                    )}
                  </div>
                  
                  <ImageWithFallback 
                    src={place.image}
                    alt={place.name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  
                  <div className="flex-1">
                    <h4 className="font-medium">{place.name}</h4>
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                      <span>{place.distance}</span>
                      <span>•</span>
                      <span>{place.duration}</span>
                    </div>
                  </div>

                  {visitedPlaces.has(place.id) && (
                    <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50 dark:bg-green-950">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Посещено
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Place Details Modal */}
      <PlaceDetailsModal
        isOpen={isPlaceDetailsOpen}
        onClose={() => setIsPlaceDetailsOpen(false)}
        place={selectedPlaceForDetails}
        onMarkVisited={() => {
          if (selectedPlaceForDetails) {
            handleMarkVisited(selectedPlaceForDetails.id, selectedPlaceForDetails.name);
          }
        }}
      />
    </div>
  );
}