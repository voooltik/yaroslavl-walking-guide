import { useState } from 'react';
import { Heart, MapPin, Star, Clock, Info, Share2, Tag } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Header } from './Header';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';

interface Place {
  id: number;
  name: string;
  category: string;
  rating: number;
  distance: string;
  openUntil: string;
  images: string[];
  description: string;
  tags: string[];
  sponsored?: boolean;
}

interface PlacesTabProps {
  isDark: boolean;
  onThemeToggle: () => void;
}

export function PlacesTab({ isDark, onThemeToggle }: PlacesTabProps) {
  const categories = [
    { id: 'all', name: 'Все', emoji: '🗺' },
    { id: 'temples', name: 'Храмы', emoji: '⛪' },
    { id: 'museums', name: 'Музеи', emoji: '🖼' },
    { id: 'parks', name: 'Парки', emoji: '🌳' },
    { id: 'restaurants', name: 'Рестораны', emoji: '🍽' },
    { id: 'theaters', name: 'Театры', emoji: '🎭' },
  ];

  const allPlaces: Place[] = [
    {
      id: 1,
      name: 'Спасо-Преображенский монастырь',
      category: 'temples',
      rating: 4.8,
      distance: '0.5 км',
      openUntil: '18:00',
      images: [
        'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=600&fit=crop',
        'https://images.unsplash.com/photo-1520637836862-4d197d17c18a?w=400&h=600&fit=crop',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop'
      ],
      description: 'Древнейший храм Ярославля, основан в XII веке. Сердце исторического центра города с уникальной архитектурой.',
      tags: ['История', 'Архитектура', 'Духовность'],
      sponsored: true
    },
    {
      id: 2,
      name: 'Музей истории города',
      category: 'museums',
      rating: 4.6,
      distance: '1.2 км',
      openUntil: '17:00',
      images: [
        'https://images.unsplash.com/photo-1565874089346-8d79a2a3def9?w=400&h=600&fit=crop',
        'https://images.unsplash.com/photo-1582582621959-48d27397dc69?w=400&h=600&fit=crop'
      ],
      description: 'Интерактивная экспозиция об истории Ярославля от основания до наших дней. Современные технологии и артефакты.',
      tags: ['Культура', 'Образование', 'История']
    },
    {
      id: 3,
      name: 'Ресторан "Подворье"',
      category: 'restaurants',
      rating: 4.4,
      distance: '1.5 км',
      openUntil: '23:00',
      images: [
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=600&fit=crop',
        'https://images.unsplash.com/photo-1551218808-94e220e084d2?w=400&h=600&fit=crop'
      ],
      description: 'Традиционная русская кухня в уютной атмосфере старинного подворья. Авторские блюда от шеф-повара.',
      tags: ['Еда', 'Традиции', 'Уют'],
      sponsored: true
    }
  ];

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [likedPlaces, setLikedPlaces] = useState<number[]>([]);

  // Сортировка мест: спонсорские места первыми
  const filteredPlaces = (selectedCategory === 'all' 
    ? allPlaces 
    : allPlaces.filter(place => place.category === selectedCategory)
  ).sort((a, b) => {
    if (a.sponsored && !b.sponsored) return -1;
    if (!a.sponsored && b.sponsored) return 1;
    return 0;
  });

  const toggleLike = (placeId: number) => {
    setLikedPlaces(prev => 
      prev.includes(placeId) 
        ? prev.filter(id => id !== placeId)
        : [...prev, placeId]
    );
  };

  const handleSharePlace = async (place: Place) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: place.name,
          text: `Посмотрите это место в Ярославле: ${place.description}`,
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
        title="Выбор места"
        subtitle="Найдите интересные места в Ярославле"
        isDark={isDark}
        onThemeToggle={onThemeToggle}
      />

      <div className="p-4 pb-24 space-y-6">
        {/* Category Filter */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Категории</h3>
            <Badge variant="outline" className="rounded-xl">
              {filteredPlaces.length} мест
            </Badge>
          </div>
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                className="rounded-2xl whitespace-nowrap shadow-md"
                onClick={() => setSelectedCategory(category.id)}
              >
                <span className="mr-1">{category.emoji}</span>
                {category.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Places Grid */}
        <div className="space-y-6">
          {filteredPlaces.map((place) => (
            <Card key={place.id} className="overflow-hidden border-0 shadow-xl backdrop-blur-sm bg-card/80">
              {/* Image Gallery */}
              <div className="relative h-64">
                <Carousel className="w-full h-full">
                  <CarouselContent>
                    {place.images.map((image, index) => (
                      <CarouselItem key={index}>
                        <ImageWithFallback 
                          src={image}
                          alt={`${place.name} - фото ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  {place.images.length > 1 && (
                    <>
                      <CarouselPrevious className="absolute left-2 top-1/2 transform -translate-y-1/2" />
                      <CarouselNext className="absolute right-2 top-1/2 transform -translate-y-1/2" />
                    </>
                  )}
                </Carousel>
                
                {/* Sponsored Badge */}
                {place.sponsored && (
                  <div className="absolute top-4 left-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-2 rounded-2xl text-sm font-semibold shadow-lg">
                    <Tag className="h-3 w-3 mr-1 inline" />
                    Спонсор
                  </div>
                )}

                {/* Rating Badge */}
                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white px-3 py-2 rounded-2xl flex items-center space-x-1 shadow-lg">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">{place.rating}</span>
                </div>

                {/* Photo Counter */}
                {place.images.length > 1 && (
                  <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md text-white px-2 py-1 rounded-xl text-xs">
                    1/{place.images.length}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="absolute bottom-4 right-4 flex space-x-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="h-10 w-10 p-0 rounded-2xl bg-black/20 backdrop-blur-md border-0 hover:bg-black/40 transition-all duration-300 hover:scale-110"
                    onClick={() => handleSharePlace(place)}
                  >
                    <Share2 className="h-4 w-4 text-white" />
                  </Button>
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

              {/* Place Info */}
              <div className="p-6 space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{place.name}</h3>
                    <Badge variant="outline" className="rounded-xl border-primary/30 text-primary">
                      {categories.find(c => c.id === place.category)?.name}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-3 w-3" />
                      <span>{place.distance}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="h-3 w-3" />
                      <span>до {place.openUntil}</span>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {place.description}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {place.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs rounded-xl bg-accent/50">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3 pt-2">
                  <Button variant="outline" className="flex-1 rounded-2xl">
                    <Info className="h-4 w-4 mr-2" />
                    Подробнее
                  </Button>
                  <Button className="flex-1 rounded-2xl">
                    <MapPin className="h-4 w-4 mr-2" />
                    Иду
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}