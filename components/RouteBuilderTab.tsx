import { useState } from 'react';
import { MapPin, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { Header } from './Header';
import { OnboardingModal } from './OnboardingModal';
import { useOnboarding } from '../utils/useOnboarding';

interface Category {
  id: string;
  name: string;
  tags: { id: string; name: string; emoji: string }[];
}

interface RouteBuilderTabProps {
  isDark: boolean;
  onThemeToggle: () => void;
  onRouteBuilt?: (categories: string[]) => void;
}

export function RouteBuilderTab({ isDark, onThemeToggle, onRouteBuilt }: RouteBuilderTabProps) {
  const [startLocation, setStartLocation] = useState('Советская площадь');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [age, setAge] = useState('');
  const [duration, setDuration] = useState('');
  const [openCategories, setOpenCategories] = useState<string[]>(['culture']);

  const { isOnboardingVisible, steps, completeOnboarding, skipOnboarding } = useOnboarding('route');

  const categories: Category[] = [
    {
      id: 'culture',
      name: 'Культурное',
      tags: [
        { id: 'museums', name: 'Музеи', emoji: '🖼' },
        { id: 'theaters', name: 'Театры', emoji: '🎭' },
        { id: 'monuments', name: 'Памятники', emoji: '🗿' },
        { id: 'temples', name: 'Храмы', emoji: '⛪' },
      ]
    },
    {
      id: 'food',
      name: 'Еда и напитки',
      tags: [
        { id: 'cafes', name: 'Кафе', emoji: '🍴' },
        { id: 'restaurants', name: 'Рестораны', emoji: '🍽' },
        { id: 'bars', name: 'Бары', emoji: '🍺' },
        { id: 'street-food', name: 'Уличная еда', emoji: '🌭' },
      ]
    },
    {
      id: 'active',
      name: 'Активный отдых',
      tags: [
        { id: 'parks', name: 'Парки', emoji: '🌳' },
        { id: 'sports', name: 'Спорт', emoji: '⚽' },
        { id: 'water', name: 'У воды', emoji: '🌊' },
        { id: 'walking', name: 'Пешие прогулки', emoji: '🚶' },
      ]
    }
  ];

  const toggleCategory = (categoryId: string) => {
    setOpenCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev => 
      prev.includes(tagId) 
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
  };

  const handleGpsClick = () => {
    setStartLocation('Красная площадь, 1');
  };

  const handleBuildRoute = () => {
    console.log('Building route with:', {
      startLocation,
      selectedTags,
      age,
      duration
    });
    
    // Получаем названия выбранных категорий
    const selectedCategoryNames = selectedTags.map(tagId => {
      const tag = categories.flatMap(c => c.tags).find(t => t.id === tagId);
      return tag?.name || tagId;
    });
    
    // Вызываем callback для показа модального окна подтверждения
    onRouteBuilt?.(selectedCategoryNames);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <Header 
        title="Выбор маршрута"
        subtitle="Создайте персональный маршрут по Ярославлю"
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
        {/* Starting Point */}
        <Card className="p-6 border-0 bg-card/50 backdrop-blur-sm shadow-lg shadow-black/5">
          <div className="space-y-4">
            <Label className="text-base font-semibold flex items-center">
              <Sparkles className="h-4 w-4 mr-2 text-primary" />
              Откуда начнём?
            </Label>
            <div className="relative">
              <Input
                value={startLocation}
                onChange={(e) => setStartLocation(e.target.value)}
                placeholder="Введите начальную точку"
                className="pr-12 rounded-2xl border-0 bg-accent/30 focus:bg-accent/50 transition-colors"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 rounded-xl hover:bg-primary/10"
                onClick={handleGpsClick}
              >
                <MapPin className="h-4 w-4 text-primary" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Categories */}
        <Card className="border-0 bg-card/50 backdrop-blur-sm shadow-lg shadow-black/5 overflow-hidden">
          <div className="p-6 space-y-4">
            <Label className="text-base font-semibold">Выберите интересующую категорию</Label>
            <div className="space-y-3">
              {categories.map((category) => (
                <div key={category.id} className="rounded-2xl border border-border/50 overflow-hidden">
                  <Collapsible
                    open={openCategories.includes(category.id)}
                    onOpenChange={() => toggleCategory(category.id)}
                  >
                    <CollapsibleTrigger asChild>
                      <Button
                        variant="ghost"
                        className="w-full justify-between p-4 h-auto rounded-none hover:bg-accent/30 transition-colors"
                      >
                        <span className="font-medium">{category.name}</span>
                        {openCategories.includes(category.id) ? (
                          <ChevronUp className="h-4 w-4 text-primary" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="p-4 pt-0 bg-accent/10">
                      <div className="flex flex-wrap gap-2">
                        {category.tags.map((tag) => (
                          <Badge
                            key={tag.id}
                            variant={selectedTags.includes(tag.id) ? "default" : "outline"}
                            className={`px-4 py-2 cursor-pointer transition-all duration-300 hover:scale-105 rounded-2xl ${
                              selectedTags.includes(tag.id) 
                                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' 
                                : 'hover:bg-accent/50 border-border/50'
                            }`}
                            onClick={() => toggleTag(tag.id)}
                          >
                            <span className="mr-1">{tag.emoji}</span>
                            {tag.name}
                          </Badge>
                        ))}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Age and Duration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-6 border-0 bg-card/50 backdrop-blur-sm shadow-lg shadow-black/5">
            <div className="space-y-4">
              <Label className="text-base font-semibold">Ваш возраст</Label>
              <Select value={age} onValueChange={setAge}>
                <SelectTrigger className="rounded-2xl border-0 bg-accent/30 focus:bg-accent/50">
                  <SelectValue placeholder="Выберите возрастную группу" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="children">Детям</SelectItem>
                  <SelectItem value="teens">Подросткам</SelectItem>
                  <SelectItem value="adults">Взрослым</SelectItem>
                  <SelectItem value="any">Без разницы</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Card>

          <Card className="p-6 border-0 bg-card/50 backdrop-blur-sm shadow-lg shadow-black/5">
            <div className="space-y-4">
              <Label className="text-base font-semibold">Сколько времени?</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger className="rounded-2xl border-0 bg-accent/30 focus:bg-accent/50">
                  <SelectValue placeholder="Выберите продолжительность" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 час</SelectItem>
                  <SelectItem value="2">2 часа</SelectItem>
                  <SelectItem value="3">3 часа</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Card>
        </div>

        {/* Selected Tags Summary */}
        {selectedTags.length > 0 && (
          <Card className="p-6 border-0 bg-gradient-to-r from-primary/5 via-accent/20 to-primary/5 backdrop-blur-sm">
            <div className="space-y-3">
              <Label className="text-sm font-semibold flex items-center">
                <Sparkles className="h-3 w-3 mr-2 text-primary" />
                Выбранные категории:
              </Label>
              <div className="flex flex-wrap gap-2">
                {selectedTags.map((tagId) => {
                  const tag = categories.flatMap(c => c.tags).find(t => t.id === tagId);
                  return tag ? (
                    <Badge key={tagId} variant="secondary" className="text-xs rounded-xl bg-primary/10 text-primary border-primary/20">
                      {tag.emoji} {tag.name}
                    </Badge>
                  ) : null;
                })}
              </div>
            </div>
          </Card>
        )}

        {/* Build Route Button */}
        <div className="pt-4">
          <Button 
            className="w-full h-14 rounded-2xl text-base font-semibold bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg shadow-primary/20 transition-all duration-300 hover:scale-[1.02]"
            onClick={handleBuildRoute}
            disabled={!age || !duration || selectedTags.length === 0}
          >
            <Sparkles className="h-5 w-5 mr-2" />
            Построить маршрут
          </Button>
        </div>
      </div>
    </div>
  );
}