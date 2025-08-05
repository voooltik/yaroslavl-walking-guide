import { useTelegram } from './telegram';

export interface UserStats {
  userId: string;
  firstName: string;
  lastName?: string;
  username?: string;
  photoUrl?: string;
  totalDistance: number;
  totalTime: number; // в минутах
  placesVisited: number;
  routesCompleted: number;
  experiencePoints: number;
  level: number;
  achievements: Achievement[];
  visitedPlaces: VisitedPlace[];
  completedRoutes: CompletedRoute[];
  joinDate: string;
  lastActiveDate: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface VisitedPlace {
  placeId: number;
  placeName: string;
  visitDate: string;
  rating?: number;
  review?: string;
  photos?: string[];
}

export interface CompletedRoute {
  id: string;
  name: string;
  completedAt: string;
  duration: number; // в минутах
  distance: number; // в км
  placesVisited: number;
  experienceGained: number;
}

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_steps',
    title: 'Первые шаги',
    description: 'Совершите свою первую прогулку',
    icon: '👣',
    unlockedAt: '',
    rarity: 'common'
  },
  {
    id: 'explorer',
    title: 'Исследователь',
    description: 'Посетите 5 различных мест',
    icon: '🗺️',
    unlockedAt: '',
    rarity: 'common'
  },
  {
    id: 'culture_lover',
    title: 'Ценитель культуры',
    description: 'Посетите 3 музея или театра',
    icon: '🎭',
    unlockedAt: '',
    rarity: 'rare'
  },
  {
    id: 'nature_walker',
    title: 'Любитель природы',
    description: 'Прогуляйтесь по 3 паркам',
    icon: '🌳',
    unlockedAt: '',
    rarity: 'rare'
  },
  {
    id: 'history_buff',
    title: 'Знаток истории',
    description: 'Посетите 5 исторических мест',
    icon: '🏛️',
    unlockedAt: '',
    rarity: 'epic'
  },
  {
    id: 'marathon_walker',
    title: 'Марафонец',
    description: 'Пройдите 10 км за один день',
    icon: '🏃',
    unlockedAt: '',
    rarity: 'epic'
  },
  {
    id: 'yaroslavl_expert',
    title: 'Эксперт Ярославля',
    description: 'Посетите все основные достопримечательности',
    icon: '🏆',
    unlockedAt: '',
    rarity: 'legendary'
  }
];

class UserDataService {
  private static instance: UserDataService;
  private telegram = useTelegram();

  private constructor() {}

  public static getInstance(): UserDataService {
    if (!UserDataService.instance) {
      UserDataService.instance = new UserDataService();
    }
    return UserDataService.instance;
  }

  private getUserKey(): string {
    const user = this.telegram.user;
    return user ? `yaroslavl_guide_user_${user.id}` : 'yaroslavl_guide_user_default';
  }

  public getUserStats(): UserStats {
    const userKey = this.getUserKey();
    const savedData = localStorage.getItem(userKey);
    
    if (savedData) {
      return JSON.parse(savedData);
    }

    // Создаем новый профиль пользователя
    const user = this.telegram.user;
    const newUserStats: UserStats = {
      userId: user?.id.toString() || 'default',
      firstName: user?.first_name || 'Путешественник',
      lastName: user?.last_name,
      username: user?.username,
      photoUrl: user?.photo_url,
      totalDistance: 0,
      totalTime: 0,
      placesVisited: 0,
      routesCompleted: 0,
      experiencePoints: 0,
      level: 1,
      achievements: DEFAULT_ACHIEVEMENTS.map(a => ({ ...a, unlockedAt: '' })),
      visitedPlaces: [],
      completedRoutes: [],
      joinDate: new Date().toISOString(),
      lastActiveDate: new Date().toISOString()
    };

    this.saveUserStats(newUserStats);
    return newUserStats;
  }

  public saveUserStats(stats: UserStats): void {
    const userKey = this.getUserKey();
    stats.lastActiveDate = new Date().toISOString();
    localStorage.setItem(userKey, JSON.stringify(stats));
  }

  public addVisitedPlace(placeId: number, placeName: string, rating?: number): void {
    const stats = this.getUserStats();
    
    // Проверяем, не посещали ли уже это место
    const alreadyVisited = stats.visitedPlaces.some(p => p.placeId === placeId);
    
    if (!alreadyVisited) {
      const visitedPlace: VisitedPlace = {
        placeId,
        placeName,
        visitDate: new Date().toISOString(),
        rating
      };
      
      stats.visitedPlaces.push(visitedPlace);
      stats.placesVisited = stats.visitedPlaces.length;
      stats.experiencePoints += 100; // Базовые очки за посещение места
      
      // Проверяем достижения
      this.checkAchievements(stats);
      
      this.saveUserStats(stats);
    }
  }

  public completeRoute(routeName: string, distance: number, duration: number, placesCount: number): void {
    const stats = this.getUserStats();
    
    const completedRoute: CompletedRoute = {
      id: Date.now().toString(),
      name: routeName,
      completedAt: new Date().toISOString(),
      duration,
      distance,
      placesVisited: placesCount,
      experienceGained: placesCount * 100 + Math.floor(distance * 50)
    };
    
    stats.completedRoutes.push(completedRoute);
    stats.routesCompleted = stats.completedRoutes.length;
    stats.totalDistance += distance;
    stats.totalTime += duration;
    stats.experiencePoints += completedRoute.experienceGained;
    
    // Пересчитываем уровень
    stats.level = Math.floor(stats.experiencePoints / 500) + 1;
    
    // Проверяем достижения
    this.checkAchievements(stats);
    
    this.saveUserStats(stats);
  }

  private checkAchievements(stats: UserStats): void {
    const now = new Date().toISOString();
    
    // Первые шаги
    if (stats.placesVisited >= 1 && !stats.achievements.find(a => a.id === 'first_steps')?.unlockedAt) {
      const achievement = stats.achievements.find(a => a.id === 'first_steps');
      if (achievement) achievement.unlockedAt = now;
    }
    
    // Исследователь
    if (stats.placesVisited >= 5 && !stats.achievements.find(a => a.id === 'explorer')?.unlockedAt) {
      const achievement = stats.achievements.find(a => a.id === 'explorer');
      if (achievement) achievement.unlockedAt = now;
    }
    
    // Ценитель культуры
    const cultureCount = stats.visitedPlaces.filter(p => 
      p.placeName.includes('музей') || p.placeName.includes('театр') || p.placeName.includes('Музей') || p.placeName.includes('Театр')
    ).length;
    if (cultureCount >= 3 && !stats.achievements.find(a => a.id === 'culture_lover')?.unlockedAt) {
      const achievement = stats.achievements.find(a => a.id === 'culture_lover');
      if (achievement) achievement.unlockedAt = now;
    }
    
    // Любитель природы
    const natureCount = stats.visitedPlaces.filter(p => 
      p.placeName.includes('парк') || p.placeName.includes('сад') || p.placeName.includes('набережная')
    ).length;
    if (natureCount >= 3 && !stats.achievements.find(a => a.id === 'nature_walker')?.unlockedAt) {
      const achievement = stats.achievements.find(a => a.id === 'nature_walker');
      if (achievement) achievement.unlockedAt = now;
    }
    
    // Марафонец (10 км за день)
    const today = new Date().toDateString();
    const todayDistance = stats.completedRoutes
      .filter(r => new Date(r.completedAt).toDateString() === today)
      .reduce((sum, r) => sum + r.distance, 0);
    
    if (todayDistance >= 10 && !stats.achievements.find(a => a.id === 'marathon_walker')?.unlockedAt) {
      const achievement = stats.achievements.find(a => a.id === 'marathon_walker');
      if (achievement) achievement.unlockedAt = now;
    }
    
    // Эксперт Ярославля
    if (stats.placesVisited >= 15 && !stats.achievements.find(a => a.id === 'yaroslavl_expert')?.unlockedAt) {
      const achievement = stats.achievements.find(a => a.id === 'yaroslavl_expert');
      if (achievement) achievement.unlockedAt = now;
    }
  }

  public getUnlockedAchievements(): Achievement[] {
    const stats = this.getUserStats();
    return stats.achievements.filter(a => a.unlockedAt);
  }

  public isPlaceVisited(placeId: number): boolean {
    const stats = this.getUserStats();
    return stats.visitedPlaces.some(p => p.placeId === placeId);
  }
}

export default UserDataService;