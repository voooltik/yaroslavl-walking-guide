import { Star, MapPin, Heart, Share2, Camera, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Header } from './Header';

interface TopPlacesTabProps {
  isDark: boolean;
  onThemeToggle: () => void;
}

export function TopPlacesTab({ isDark, onThemeToggle }: TopPlacesTabProps) {
  const topPlaces = [
    {
      id: 1,
      name: 'Спасо-Преображенский собор',
      rating: 4.9,
      reviews: 1247,
      category: 'Храмы',
      description: 'Древнейший храм Ярославля, сердце исторического центра',
      image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop',
      openUntil: '18:00',
      distance: '0.5 км',
      isLiked: true
    },
    {
      id: 2,
      name: 'Волжская набережная',
      rating: 4.8,
      reviews: 892,
      category: 'Парки',
      description: 'Живописная прогулочная зона вдоль Волги',
      image: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=400&h=300&fit=crop',
      openUntil: 'Круглосуточно',
      distance: '0.8 км',
      isLiked: false
    },
    {
      id: 3,
      name: 'Музей "Музыка и время"',
      rating: 4.7,
      reviews: 634,
      category: 'Музеи',
      description: 'Уникальная коллекция часов и музыкальных инструментов',
      image: 'https://images.unsplash.com/photo-1565874089346-8d79a2a3def9?w=400&h=300&fit=crop',
      openUntil: '17:00',
      distance: '1.1 км',
      isLiked: true
    },
    {
      id: 4,
      name: 'Театр им. Фёдора Волкова',
      rating: 4.6,
      reviews: 445,
      category: 'Театры',
      description: 'Первый русский профессиональный театр',
      image: 'https://images.unsplash.com/photo-1507924538820-ede94a04019d?w=400&h=300&fit=crop',
      openUntil: '19:00',
      distance: '1.3 км',
      isLiked: false
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <Header 
        title="Топ мест"
        subtitle="Самые популярные достопримечательности Ярославля"
        isDark={isDark}
        onThemeToggle={onThemeToggle}
      />

      <div className="p-4 pb-24 space-y-6">
        {/* Filter/Sort Options */}
        <div className="flex space-x-2 overflow-x-auto pb-2">
          <Badge variant="default" className="px-4 py-2 rounded-2xl whitespace-nowrap shadow-lg shadow-primary/20">
            По рейтингу
          </Badge>
          <Badge variant="outline" className="px-4 py-2 rounded-2xl whitespace-nowrap border-border/50 hover:bg-accent/50">
            По близости
          </Badge>
          <Badge variant="outline" className="px-4 py-2 rounded-2xl whitespace-nowrap border-border/50 hover:bg-accent/50">
            Популярные
          </Badge>
        </div>

        {/* Top Places List */}
        <div className="space-y-6">
          {topPlaces.map((place, index) => (
            <Card key={place.id} className="overflow-hidden border-0 shadow-xl backdrop-blur-sm bg-card/80">
              {/* Place Image */}
              <div className="relative h-48">
                <ImageWithFallback 
                  src={place.image}
                  alt={place.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 bg-primary text-primary-foreground px-3 py-2 rounded-2xl text-sm font-semibold shadow-lg">
                  #{index + 1}
                </div>
                <div className="absolute top-4 right-4 flex space-x-2">
                  <Button 
                    size="sm" 
                    variant="secondary" 
                    className="h-10 w-10 p-0 rounded-2xl bg-black/20 backdrop-blur-md border-0 hover:bg-black/40 transition-all duration-300 hover:scale-110"
                  >
                    <Heart className={`h-4 w-4 ${place.isLiked ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="secondary" 
                    className="h-10 w-10 p-0 rounded-2xl bg-black/20 backdrop-blur-md border-0 hover:bg-black/40 transition-all duration-300 hover:scale-110"
                  >
                    <Share2 className="h-4 w-4 text-white" />
                  </Button>
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="bg-black/40 backdrop-blur-md rounded-2xl p-4 text-white">
                    <h3 className="font-semibold text-lg">{place.name}</h3>
                    <p className="text-sm opacity-90">{place.description}</p>
                  </div>
                </div>
              </div>

              {/* Place Details */}
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold">{place.rating}</span>
                      <span className="text-sm text-muted-foreground">({place.reviews})</span>
                    </div>
                    <Badge variant="outline" className="text-xs rounded-xl border-primary/30 text-primary">
                      {place.category}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    <span>{place.distance}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>до {place.openUntil}</span>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline" className="rounded-2xl border-border/50 hover:bg-accent/50">
                      <Camera className="h-3 w-3 mr-1" />
                      Фото
                    </Button>
                    <Button size="sm" className="rounded-2xl shadow-md">
                      Посетить
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}