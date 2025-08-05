import { useState, useEffect } from 'react';
import { BottomNavigation } from './components/BottomNavigation';
import { RouteBuilderTab } from './components/RouteBuilderTab';
import { RouteTab } from './components/RouteTab';
import { TinderPlacesTab } from './components/TinderPlacesTab';
import { ProfileTab } from './components/ProfileTab';
import { BonusesTab } from './components/BonusesTab';
import { LocalChoiceTab } from './components/LocalChoiceTab';
import { RouteStatsModal } from './components/RouteStatsModal';
import { RouteConfirmationModal } from './components/RouteConfirmationModal';
import { useTelegram } from './utils/telegram';
import UserDataService from './utils/userDataService';
import { extendedYaroslavlPlaces } from './utils/placesData';

// Интерфейсы для данных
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

// Маппинг расширенных данных в базовый формат
const yaroslavlPlaces: PlaceData[] = extendedYaroslavlPlaces.map(place => ({
  id: place.id,
  name: place.name,
  category: place.category,
  image: place.image,
  coordinates: place.coordinates,
  distance: place.distance,
  duration: place.duration,
  description: place.description,
  rating: place.rating,
  workingHours: place.workingHours,
  tags: place.tags
}));

// Компонент для отображения ошибок
function ErrorBoundary({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
      <div className="text-center space-y-4 max-w-md">
        <h2 className="text-xl font-semibold text-destructive">Произошла ошибка</h2>
        <p className="text-muted-foreground">{error.message}</p>
        <button 
          onClick={onRetry}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          Попробовать снова
        </button>
        <details className="text-left mt-4">
          <summary className="cursor-pointer text-sm text-muted-foreground">Подробности ошибки</summary>
          <pre className="text-xs mt-2 p-2 bg-muted rounded overflow-auto">{error.stack}</pre>
        </details>
      </div>
    </div>
  );
}

// Компонент загрузки
function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-primary border-t-transparent mx-auto"></div>
        <p className="text-muted-foreground">Загрузка приложения...</p>
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('route');
  const [isDark, setIsDark] = useState(true);
  const [routeStatsOpen, setRouteStatsOpen] = useState(false);
  const [routeConfirmationOpen, setRouteConfirmationOpen] = useState(false);
  const [hasActiveRoute, setHasActiveRoute] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [currentRoute, setCurrentRoute] = useState<PlaceData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [routeStartedFromExternalTab, setRouteStartedFromExternalTab] = useState(false);
  const [routeStats, setRouteStats] = useState<{
    distance: string;
    duration: string;
    steps: number;
    placesVisited: Array<{
      id: number;
      name: string;
      image: string;
      category: string;
    }>;
    experienceGained: number;
  } | null>(null);

  const telegram = useTelegram();
  const userDataService = UserDataService.getInstance();

  // Инициализация приложения
  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('Initializing app...');
        
        // Небольшая задержка для симуляции загрузки
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Инициализация пользовательских данных
        const userStats = userDataService.getUserStats();
        console.log('User stats loaded:', {
          userId: userStats.userId,
          level: userStats.level,
          placesVisited: userStats.placesVisited,
          experiencePoints: userStats.experiencePoints
        });
        
        // Инициализация темы
        let initialTheme = isDark;

        // Проверяем тему из Telegram
        if (telegram.isAvailable) {
          console.log('Telegram WebApp detected:', {
            colorScheme: telegram.colorScheme,
            user: telegram.user
          });
          initialTheme = telegram.colorScheme === 'dark';
        } else {
          console.log('Telegram WebApp not available, using fallback');
          // Проверяем localStorage
          const savedTheme = localStorage.getItem('theme');
          if (savedTheme) {
            initialTheme = savedTheme === 'dark';
          } else {
            // Системные настройки
            initialTheme = window.matchMedia('(prefers-color-scheme: dark)').matches;
          }
        }

        setIsDark(initialTheme);
        console.log('Theme set to:', initialTheme ? 'dark' : 'light');
        
        setIsLoading(false);
      } catch (err) {
        console.error('App initialization error:', err);
        setError(err instanceof Error ? err : new Error('Неизвестная ошибка инициализации'));
        setIsLoading(false);
      }
    };

    initializeApp();
  }, []);

  // Применение темы
  useEffect(() => {
    if (isLoading) return;
    
    try {
      document.documentElement.classList.toggle('dark', isDark);
      localStorage.setItem('theme', isDark ? 'dark' : 'light');

      // Обновляем цвета Telegram
      if (telegram.isAvailable) {
        telegram.setHeaderColor(isDark ? '#1e293b' : '#ffffff');
        telegram.setBackgroundColor(isDark ? '#0f172a' : '#fafafa');
      }
    } catch (err) {
      console.error('Theme application error:', err);
    }
  }, [isDark, isLoading, telegram]);

  // Обработка кнопки "Назад" от Telegram
  useEffect(() => {
    if (isLoading) return;
    
    const handleTelegramBack = () => {
      try {
        if (routeStatsOpen) {
          setRouteStatsOpen(false);
          telegram.hideBackButton();
        } else if (routeConfirmationOpen) {
          setRouteConfirmationOpen(false);
          telegram.hideBackButton();
        } else if (hasActiveRoute) {
          telegram.showConfirm('Завершить маршрут?', (confirmed) => {
            if (confirmed) {
              setHasActiveRoute(false);
              telegram.hideBackButton();
              telegram.notificationFeedback('success');
            }
          });
        }
      } catch (err) {
        console.error('Telegram back handler error:', err);
      }
    };

    window.addEventListener('telegram-back', handleTelegramBack);
    return () => window.removeEventListener('telegram-back', handleTelegramBack);
  }, [routeStatsOpen, routeConfirmationOpen, hasActiveRoute, telegram, isLoading]);

  const toggleTheme = () => {
    try {
      setIsDark(!isDark);
      telegram.selectionFeedback();
    } catch (err) {
      console.error('Theme toggle error:', err);
    }
  };

  const handleRouteBuilt = (categories: string[]) => {
    try {
      setSelectedCategories(categories);
      
      // Фильтруем места по выбранным категориям
      const filteredPlaces = yaroslavlPlaces.filter(place => 
        categories.length === 0 || categories.includes(place.category)
      );
      
      // Выбираем случайные места для маршрута (3-5 мест)
      const routeLength = Math.min(Math.max(3, Math.floor(Math.random() * 3) + 3), filteredPlaces.length);
      const shuffled = [...filteredPlaces].sort(() => 0.5 - Math.random());
      const routePlaces = shuffled.slice(0, routeLength);
      
      setCurrentRoute(routePlaces);
      setRouteConfirmationOpen(true);
      
      if (telegram.isAvailable) {
        telegram.showBackButton(() => {
          setRouteConfirmationOpen(false);
          telegram.hideBackButton();
        });
        telegram.impactFeedback('medium');
      }
    } catch (err) {
      console.error('Route building error:', err);
      setError(err instanceof Error ? err : new Error('Ошибка построения маршрута'));
    }
  };

  const handleStartRoute = () => {
    try {
      setRouteConfirmationOpen(false);
      setHasActiveRoute(true);
      
      // Отмечаем, что маршрут был запущен из внешней вкладки (если мы не на вкладке маршрута)
      if (activeTab !== 'route') {
        setRouteStartedFromExternalTab(true);
      }
      
      // Небольшая задержка для плавности перехода
      setTimeout(() => {
        setActiveTab('route');
      }, 300);
      
      if (telegram.isAvailable) {
        telegram.showMainButton('Завершить маршрут', () => {
          handleCompleteRoute();
        });
        telegram.notificationFeedback('success');
        
        // Дополнительная обратная связь при переключении вкладки
        setTimeout(() => {
          telegram.selectionFeedback();
        }, 300);
      }
      
      console.log('Starting route navigation and switching to route tab...');
      
      // Симуляция завершения маршрута через некоторое время (для демо)
      setTimeout(() => {
        if (hasActiveRoute) {
          handleCompleteRoute();
        }
      }, 30000); // 30 секунд для демо
    } catch (err) {
      console.error('Route start error:', err);
      setError(err instanceof Error ? err : new Error('Ошибка запуска маршрута'));
    }
  };

  const handleCompleteRoute = () => {
    try {
      setHasActiveRoute(false);
      setRouteStartedFromExternalTab(false); // Сбрасываем флаг
      
      // Генерируем статистику маршрута
      const totalDistance = currentRoute.reduce((sum, place) => {
        const distance = parseFloat(place.distance.replace(' км', ''));
        return sum + distance;
      }, 0);
      
      const totalDuration = currentRoute.reduce((sum, place) => {
        const duration = parseInt(place.duration.replace(' мин', ''));
        return sum + duration;
      }, 0);

      const stats = {
        distance: `${totalDistance.toFixed(1)} км`,
        duration: `${Math.floor(totalDuration / 60)}ч ${totalDuration % 60}м`,
        steps: Math.floor(totalDistance * 1300), // Примерно 1300 шагов на км
        placesVisited: currentRoute.map(place => ({
          id: place.id,
          name: place.name,
          image: place.image,
          category: place.category
        })),
        experienceGained: currentRoute.length * 100 + Math.floor(totalDistance * 50)
      };

      // Сохраняем завершенный маршрут в статистику пользователя
      const routeName = selectedCategories.length > 0 
        ? `Маршрут по ${selectedCategories.join(', ')}`
        : 'Общий маршрут';
      
      userDataService.completeRoute(routeName, totalDistance, totalDuration, currentRoute.length);
      
      setRouteStats(stats);
      setRouteStatsOpen(true);
      
      if (telegram.isAvailable) {
        telegram.hideMainButton();
        telegram.showBackButton(() => {
          setRouteStatsOpen(false);
          telegram.hideBackButton();
        });
        telegram.notificationFeedback('success');
      }
    } catch (err) {
      console.error('Route completion error:', err);
      setError(err instanceof Error ? err : new Error('Ошибка завершения маршрута'));
    }
  };

  const handleReplacePlace = (placeId: number) => {
    try {
      console.log(`Replacing place with id: ${placeId}`);
      
      // Находим категорию заменяемого места
      const placeToReplace = currentRoute.find(p => p.id === placeId);
      if (!placeToReplace) return;
      
      // Находим альтернативы той же категории
      const alternatives = yaroslavlPlaces.filter(place => 
        place.category === placeToReplace.category && 
        !currentRoute.some(routePlace => routePlace.id === place.id)
      );
      
      if (alternatives.length > 0) {
        const newPlace = alternatives[Math.floor(Math.random() * alternatives.length)];
        const updatedRoute = currentRoute.map(place => 
          place.id === placeId ? newPlace : place
        );
        setCurrentRoute(updatedRoute);
        
        if (telegram.isAvailable) {
          telegram.impactFeedback('light');
        }
      }
    } catch (err) {
      console.error('Place replacement error:', err);
    }
  };

  // Функция для построения маршрута к одному месту
  const handleNavigateToPlace = (place: PlaceData) => {
    try {
      // Создаем маршрут из одного места
      const routePlaces = [place];
      setCurrentRoute(routePlaces);
      setSelectedCategories([place.category]);
      setRouteConfirmationOpen(true);
      
      if (telegram.isAvailable) {
        telegram.showBackButton(() => {
          setRouteConfirmationOpen(false);
          telegram.hideBackButton();
        });
        telegram.impactFeedback('medium');
      }
      
      console.log('Building route to single place:', place.name);
    } catch (err) {
      console.error('Navigation error:', err);
      setError(err instanceof Error ? err : new Error('Ошибка построения маршрута'));
    }
  };

  const renderActiveTab = () => {
    try {
      switch (activeTab) {
        case 'route':
          return hasActiveRoute ? (
            <RouteTab 
              isDark={isDark} 
              onThemeToggle={toggleTheme}
              selectedCategories={selectedCategories}
              routePlaces={currentRoute}
              onCompleteRoute={handleCompleteRoute}
              showWelcomeMessage={routeStartedFromExternalTab}
            />
          ) : (
            <RouteBuilderTab 
              isDark={isDark} 
              onThemeToggle={toggleTheme}
              onRouteBuilt={handleRouteBuilt}
            />
          );
        case 'places':
          return <TinderPlacesTab 
            isDark={isDark} 
            onThemeToggle={toggleTheme} 
            places={yaroslavlPlaces} 
            onNavigateToPlace={handleNavigateToPlace}
          />;
        case 'profile':
          return <ProfileTab isDark={isDark} onThemeToggle={toggleTheme} user={telegram.user} />;
        case 'bonuses':
          return <BonusesTab 
            isDark={isDark} 
            onThemeToggle={toggleTheme} 
            places={yaroslavlPlaces}
            onNavigateToPlace={handleNavigateToPlace}
          />;
        case 'local':
          return <LocalChoiceTab 
            isDark={isDark} 
            onThemeToggle={toggleTheme}
            places={yaroslavlPlaces}
            onNavigateToPlace={handleNavigateToPlace}
          />;
        default:
          return (
            <RouteBuilderTab 
              isDark={isDark} 
              onThemeToggle={toggleTheme}
              onRouteBuilt={handleRouteBuilt}
            />
          );
      }
    } catch (err) {
      console.error('Tab rendering error:', err);
      throw err;
    }
  };

  // Обработка смены вкладки с тактильной обратной связью
  const handleTabChange = (tabId: string) => {
    try {
      setActiveTab(tabId);
      if (telegram.isAvailable) {
        telegram.selectionFeedback();
      }
    } catch (err) {
      console.error('Tab change error:', err);
    }
  };

  const handleRetry = () => {
    setError(null);
    setIsLoading(true);
    // Перезагрузка страницы для полного перезапуска
    window.location.reload();
  };

  // Показать ошибку, если есть
  if (error) {
    return <ErrorBoundary error={error} onRetry={handleRetry} />;
  }

  // Показать загрузку
  if (isLoading) {
    return <LoadingScreen />;
  }

  try {
    return (
      <div className={`min-h-screen bg-background text-foreground transition-colors duration-500 ${isDark ? 'dark' : ''}`}>
        {/* Main Content with proper spacing for bottom navigation */}
        <main className="relative pb-20">
          {renderActiveTab()}
        </main>

        {/* Route Confirmation Modal */}
        <RouteConfirmationModal
          isOpen={routeConfirmationOpen}
          onClose={() => {
            setRouteConfirmationOpen(false);
            if (telegram.isAvailable) {
              telegram.hideBackButton();
            }
          }}
          places={currentRoute}
          onStartRoute={handleStartRoute}
          onReplacePlace={handleReplacePlace}
        />

        {/* Route Stats Modal */}
        <RouteStatsModal
          isOpen={routeStatsOpen}
          onClose={() => {
            setRouteStatsOpen(false);
            if (telegram.isAvailable) {
              telegram.hideBackButton();
            }
          }}
          stats={routeStats}
        />

        {/* Bottom Navigation - fixed at bottom */}
        <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />
      </div>
    );
  } catch (err) {
    console.error('App render error:', err);
    return <ErrorBoundary error={err instanceof Error ? err : new Error('Ошибка рендеринга')} onRetry={handleRetry} />;
  }
}