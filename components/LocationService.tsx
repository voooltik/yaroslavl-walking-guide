import { useState, useEffect } from 'react';

interface Location {
  latitude: number;
  longitude: number;
}

interface LocationServiceProps {
  onLocationUpdate?: (location: Location) => void;
}

// Расширяем глобальный объект window для Яндекс.Карт
declare global {
  interface Window {
    ymaps?: {
      ready: (callback: () => void) => void;
      multiRouter: {
        MultiRoute: new (options: {
          referencePoints: [number, number][];
          params: { routingMode: string };
        }) => any;
      };
    };
  }
}

export function useGeolocation() {
  const [location, setLocation] = useState<Location | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Геолокация не поддерживается вашим браузером');
      setLoading(false);
      return;
    }

    const success = (position: GeolocationPosition) => {
      setLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      setLoading(false);
    };

    const error = (error: GeolocationPositionError) => {
      // Используем координаты центра Ярославля как fallback
      setLocation({
        latitude: 57.6261,
        longitude: 39.8845,
      });
      setError('Не удалось получить вашу геолокацию. Используем центр Ярославля.');
      setLoading(false);
    };

    navigator.geolocation.getCurrentPosition(success, error, {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0,
    });
  }, []);

  return { location, error, loading };
}

export function buildRouteWithYandex(from: Location, to: Location) {
  if (typeof window !== 'undefined' && window.ymaps) {
    window.ymaps.ready(() => {
      const multiRoute = new window.ymaps.multiRouter.MultiRoute({
        referencePoints: [
          [from.latitude, from.longitude],
          [to.latitude, to.longitude]
        ],
        params: {
          routingMode: 'pedestrian'
        }
      });

      // Открываем карту в новом окне или используем существующую
      const routeUrl = `https://yandex.ru/maps/?rtext=${from.latitude},${from.longitude}~${to.latitude},${to.longitude}&rtt=pd`;
      window.open(routeUrl, '_blank');
    });
  } else {
    // Fallback если Яндекс.Карты не загружены
    const routeUrl = `https://yandex.ru/maps/?rtext=${from.latitude},${from.longitude}~${to.latitude},${to.longitude}&rtt=pd`;
    window.open(routeUrl, '_blank');
  }
}

export function shareLocation(location: Location, placeName?: string) {
  const message = placeName 
    ? `Направляюсь к ${placeName}: https://yandex.ru/maps/?ll=${location.longitude},${location.latitude}&z=16`
    : `Моя геопозиция: https://yandex.ru/maps/?ll=${location.longitude},${location.latitude}&z=16`;
  
  if (navigator.share) {
    navigator.share({
      title: 'Местоположение',
      text: message,
      url: `https://yandex.ru/maps/?ll=${location.longitude},${location.latitude}&z=16`
    });
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(message);
  }
}