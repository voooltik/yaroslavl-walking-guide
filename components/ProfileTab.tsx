import { useState } from 'react';
import { User, Trophy, MapPin, Calendar, Share2, Edit3, Star, Medal, Target, TrendingUp } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Header } from './Header';
import UserDataService, { Achievement } from '../utils/userDataService';
import { motion } from 'motion/react';
import { OnboardingModal } from './OnboardingModal';
import { useOnboarding } from '../utils/useOnboarding';

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

interface ProfileTabProps {
  isDark: boolean;
  onThemeToggle: () => void;
  user?: TelegramUser | null;
}

export function ProfileTab({ isDark, onThemeToggle, user }: ProfileTabProps) {
  const [activeAchievementTab, setActiveAchievementTab] = useState('unlocked');
  const userDataService = UserDataService.getInstance();
  const userStats = userDataService.getUserStats();
  const { isOnboardingVisible, steps, completeOnboarding, skipOnboarding } = useOnboarding('profile');

  const unlockedAchievements = userStats.achievements.filter(a => a.unlockedAt);
  const lockedAchievements = userStats.achievements.filter(a => !a.unlockedAt);

  // Вычисляем прогресс до следующего уровня
  const currentLevelXP = (userStats.level - 1) * 500;
  const nextLevelXP = userStats.level * 500;
  const progressToNextLevel = ((userStats.experiencePoints - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100;

  const handleShareProfile = async () => {
    const shareText = `Мой прогресс в Ярославль Гид:
🏆 Уровень ${userStats.level}
📍 Посещено мест: ${userStats.placesVisited}
🚶 Пройдено: ${userStats.totalDistance.toFixed(1)} км
⭐ Достижений: ${unlockedAchievements.length}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Мой профиль в Ярославль Гид',
          text: shareText,
          url: window.location.href
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
      } catch (error) {
        console.log('Error copying to clipboard:', error);
      }
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-600 bg-gray-100 dark:bg-gray-800';
      case 'rare': return 'text-blue-600 bg-blue-100 dark:bg-blue-900';
      case 'epic': return 'text-purple-600 bg-purple-100 dark:bg-purple-900';
      case 'legendary': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}ч ${mins}м`;
    }
    return `${mins}м`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <Header 
        title="Профиль"
        subtitle="Ваш прогресс и достижения"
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
        {/* Profile Header */}
        <Card className="p-6 border-0 bg-gradient-to-r from-primary/10 via-accent/20 to-primary/10 backdrop-blur-sm">
          <div className="flex items-center space-x-4">
            <Avatar className="h-16 w-16 border-2 border-primary/20">
              <AvatarImage 
                src={user?.photo_url || userStats.photoUrl} 
                alt={userStats.firstName}
              />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
                {userStats.firstName.charAt(0)}{userStats.lastName?.charAt(0) || ''}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 space-y-2">
              <div>
                <h2 className="text-xl font-semibold">
                  {userStats.firstName} {userStats.lastName || ''}
                </h2>
                {userStats.username && (
                  <p className="text-sm text-muted-foreground">@{userStats.username}</p>
                )}
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm font-medium">Уровень {userStats.level}</span>
                </div>
                <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>С {formatDate(userStats.joinDate)}</span>
                </div>
              </div>

              {/* Level Progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Опыт до {userStats.level + 1} уровня</span>
                  <span>{userStats.experiencePoints}/{nextLevelXP}</span>
                </div>
                <Progress value={progressToNextLevel} className="h-2" />
              </div>
            </div>
            
            <Button variant="outline" size="sm" onClick={handleShareProfile}>
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 text-center border-0 bg-card/50 backdrop-blur-sm">
            <div className="space-y-2">
              <MapPin className="h-6 w-6 mx-auto text-primary" />
              <div className="text-2xl font-bold">{userStats.placesVisited}</div>
              <div className="text-xs text-muted-foreground">Мест посещено</div>
            </div>
          </Card>
          
          <Card className="p-4 text-center border-0 bg-card/50 backdrop-blur-sm">
            <div className="space-y-2">
              <TrendingUp className="h-6 w-6 mx-auto text-green-500" />
              <div className="text-2xl font-bold">{userStats.totalDistance.toFixed(1)}</div>
              <div className="text-xs text-muted-foreground">Км пройдено</div>
            </div>
          </Card>
          
          <Card className="p-4 text-center border-0 bg-card/50 backdrop-blur-sm">
            <div className="space-y-2">
              <Target className="h-6 w-6 mx-auto text-blue-500" />
              <div className="text-2xl font-bold">{userStats.routesCompleted}</div>
              <div className="text-xs text-muted-foreground">Маршрутов</div>
            </div>
          </Card>
          
          <Card className="p-4 text-center border-0 bg-card/50 backdrop-blur-sm">
            <div className="space-y-2">
              <Trophy className="h-6 w-6 mx-auto text-yellow-500" />
              <div className="text-2xl font-bold">{unlockedAchievements.length}</div>
              <div className="text-xs text-muted-foreground">Достижений</div>
            </div>
          </Card>
        </div>

        {/* Experience Stats */}
        <Card className="p-6 border-0 bg-card/50 backdrop-blur-sm">
          <h3 className="font-semibold mb-4 flex items-center">
            <Medal className="h-5 w-5 mr-2 text-primary" />
            Статистика активности
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-accent/30 rounded-xl">
              <div className="text-lg font-semibold text-primary">{formatTime(userStats.totalTime)}</div>
              <div className="text-sm text-muted-foreground">Общее время</div>
            </div>
            
            <div className="text-center p-4 bg-accent/30 rounded-xl">
              <div className="text-lg font-semibold text-primary">{userStats.experiencePoints}</div>
              <div className="text-sm text-muted-foreground">Очков опыта</div>
            </div>
            
            <div className="text-center p-4 bg-accent/30 rounded-xl">
              <div className="text-lg font-semibold text-primary">
                {userStats.totalDistance > 0 ? Math.floor(userStats.totalDistance * 1300) : 0}
              </div>
              <div className="text-sm text-muted-foreground">Шагов пройдено</div>
            </div>
          </div>
        </Card>

        {/* Achievements */}
        <Card className="border-0 bg-card/50 backdrop-blur-sm">
          <div className="p-6">
            <h3 className="font-semibold mb-4 flex items-center">
              <Trophy className="h-5 w-5 mr-2 text-primary" />
              Достижения
            </h3>
            
            <Tabs value={activeAchievementTab} onValueChange={setActiveAchievementTab}>
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="unlocked">
                  Открыто ({unlockedAchievements.length})
                </TabsTrigger>
                <TabsTrigger value="locked">
                  Заблокировано ({lockedAchievements.length})
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="unlocked" className="space-y-3">
                {unlockedAchievements.length > 0 ? (
                  unlockedAchievements.map((achievement, index) => (
                    <motion.div
                      key={achievement.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="p-4 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-200 dark:border-green-800">
                        <div className="flex items-center space-x-3">
                          <div className="text-2xl">{achievement.icon}</div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <h4 className="font-medium">{achievement.title}</h4>
                              <Badge variant="outline" className={`text-xs ${getRarityColor(achievement.rarity)}`}>
                                {achievement.rarity}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{achievement.description}</p>
                            <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                              Получено {formatDate(achievement.unlockedAt)}
                            </p>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Trophy className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Пока нет достижений</p>
                    <p className="text-sm">Совершите первую прогулку!</p>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="locked" className="space-y-3">
                {lockedAchievements.map((achievement, index) => (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="p-4 bg-accent/20 border-border/50 opacity-70">
                      <div className="flex items-center space-x-3">
                        <div className="text-2xl grayscale">{achievement.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium text-muted-foreground">{achievement.title}</h4>
                            <Badge variant="outline" className={`text-xs ${getRarityColor(achievement.rarity)} opacity-50`}>
                              {achievement.rarity}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{achievement.description}</p>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </TabsContent>
            </Tabs>
          </div>
        </Card>

        {/* Recent Activity */}
        {userStats.visitedPlaces.length > 0 && (
          <Card className="border-0 bg-card/50 backdrop-blur-sm">
            <div className="p-6">
              <h3 className="font-semibold mb-4 flex items-center">
                <MapPin className="h-5 w-5 mr-2 text-primary" />
                Последние посещения
              </h3>
              
              <div className="space-y-3">
                {userStats.visitedPlaces.slice(-3).reverse().map((place, index) => (
                  <motion.div
                    key={`${place.placeId}-${index}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-3 bg-accent/30 rounded-xl"
                  >
                    <div>
                      <div className="font-medium">{place.placeName}</div>
                      <div className="text-sm text-muted-foreground">
                        {formatDate(place.visitDate)}
                      </div>
                    </div>
                    {place.rating && (
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm">{place.rating}</span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}