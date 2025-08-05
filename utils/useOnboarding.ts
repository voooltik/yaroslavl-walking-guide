import { useState, useEffect } from 'react';
import OnboardingService from './onboardingService';
import type { OnboardingStep } from './onboardingService';

interface UseOnboardingReturn {
  shouldShow: boolean;
  steps: OnboardingStep[];
  showOnboarding: () => void;
  completeOnboarding: () => void;
  skipOnboarding: () => void;
  isOnboardingVisible: boolean;
}

export function useOnboarding(tabId: string): UseOnboardingReturn {
  const [isOnboardingVisible, setIsOnboardingVisible] = useState(false);
  const [shouldShow, setShouldShow] = useState(false);
  const onboardingService = OnboardingService.getInstance();

  useEffect(() => {
    const checkShouldShow = () => {
      const shouldShowOnboarding = onboardingService.shouldShowOnboarding(tabId);
      setShouldShow(shouldShowOnboarding);
      
      // Автоматически показываем onboarding при первом посещении
      if (shouldShowOnboarding) {
        // Небольшая задержка для плавности
        setTimeout(() => {
          setIsOnboardingVisible(true);
        }, 500);
      }
    };

    checkShouldShow();
  }, [tabId]);

  const steps = onboardingService.getTabSteps(tabId);

  const showOnboarding = () => {
    setIsOnboardingVisible(true);
  };

  const completeOnboarding = () => {
    setIsOnboardingVisible(false);
    onboardingService.markTabAsVisited(tabId);
    setShouldShow(false);
  };

  const skipOnboarding = () => {
    setIsOnboardingVisible(false);
    onboardingService.markTabAsVisited(tabId);
    setShouldShow(false);
  };

  return {
    shouldShow,
    steps,
    showOnboarding,
    completeOnboarding,
    skipOnboarding,
    isOnboardingVisible,
  };
}