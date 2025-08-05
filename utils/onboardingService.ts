interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  position?: 'top' | 'bottom' | 'center';
  icon?: string;
}

interface OnboardingData {
  [tabId: string]: {
    visited: boolean;
    steps: OnboardingStep[];
  };
}

class OnboardingService {
  private static instance: OnboardingService;
  private storageKey = 'yaroslavl_guide_onboarding';

  static getInstance(): OnboardingService {
    if (!OnboardingService.instance) {
      OnboardingService.instance = new OnboardingService();
    }
    return OnboardingService.instance;
  }

  private getOnboardingData(): OnboardingData {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  }

  private saveOnboardingData(data: OnboardingData): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save onboarding data:', error);
    }
  }

  isTabVisited(tabId: string): boolean {
    const data = this.getOnboardingData();
    return data[tabId]?.visited || false;
  }

  markTabAsVisited(tabId: string): void {
    const data = this.getOnboardingData();
    if (!data[tabId]) {
      data[tabId] = { visited: true, steps: [] };
    } else {
      data[tabId].visited = true;
    }
    this.saveOnboardingData(data);
  }

  getTabSteps(tabId: string): OnboardingStep[] {
    const steps: { [key: string]: OnboardingStep[] } = {
      route: [
        {
          id: 'route_welcome',
          title: '🗺 Маршруты',
          description: 'Создавайте персональные маршруты по Ярославлю! Выберите категории мест, которые вас интересуют, и мы построим оптимальный путь.',
          position: 'center',
          icon: '🚀'
        }
      ],
      places: [
        {
          id: 'places_welcome',
          title: '❤️ Выбор мест',
          description: 'Свайпайте места как в Tinder! Влево — пропустить, вправо — добавить в маршрут. Или используйте кнопки "Пропустить" и "Идти".',
          position: 'center',
          icon: '👆'
        }
      ],
      profile: [
        {
          id: 'profile_welcome',
          title: '👤 Ваш профиль',
          description: 'Отслеживайте свою статистику: пройденные маршруты, посещённые места, заработанный опыт и уровень исследователя!',
          position: 'center',
          icon: '📊'
        }
      ],
      bonuses: [
        {
          id: 'bonuses_welcome',
          title: '🎁 Бонусные места',
          description: 'Откройте скрытые жемчужины Ярославля! Здесь вы найдёте особые места с бонусами и эксклюзивными предложениями.',
          position: 'center',
          icon: '💎'
        }
      ],
      local: [
        {
          id: 'local_welcome',
          title: '🏠 Местные жители',
          description: 'Познакомьтесь с интересными людьми Ярославля! Читайте их истории и получайте инсайдерские советы о городе.',
          position: 'center',
          icon: '🤝'
        }
      ]
    };

    return steps[tabId] || [];
  }

  shouldShowOnboarding(tabId: string): boolean {
    return !this.isTabVisited(tabId) && this.getTabSteps(tabId).length > 0;
  }

  resetOnboarding(): void {
    try {
      localStorage.removeItem(this.storageKey);
    } catch (error) {
      console.error('Failed to reset onboarding:', error);
    }
  }
}

export default OnboardingService;
export type { OnboardingStep };