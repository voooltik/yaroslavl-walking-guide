import { useEffect, useRef } from 'react';

interface MapPoint {
  id: number;
  name: string;
  coordinates: [number, number];
  category: string;
}

interface YandexMapProps {
  points: MapPoint[];
  center?: [number, number];
  zoom?: number;
  className?: string;
}

export function YandexMap({ points, center = [57.6261, 39.8845], zoom = 12, className = "" }: YandexMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    // Загружаем API Яндекс.Карт
    const loadYandexMaps = () => {
      if (typeof window !== 'undefined' && !window.ymaps) {
        const script = document.createElement('script');
        script.src = `https://api-maps.yandex.ru/2.1/?apikey=8e052fe9-09cb-4d4e-acd3-2ad3f9ebb355&lang=ru_RU`;
        script.async = true;
        script.onload = initMap;
        document.head.appendChild(script);
      } else if (window.ymaps) {
        initMap();
      }
    };

    const initMap = () => {
      if (!window.ymaps || !mapRef.current) return;

      window.ymaps.ready(() => {
        // Создаем карту
        const map = new window.ymaps.Map(mapRef.current, {
          center: center,
          zoom: zoom,
          controls: ['zoomControl', 'routeButtonControl']
        });

        mapInstanceRef.current = map;

        // Добавляем точки маршрута
        points.forEach((point, index) => {
          const placemark = new window.ymaps.Placemark(
            point.coordinates,
            {
              balloonContent: `<strong>${point.name}</strong><br/>${point.category}`,
              iconContent: (index + 1).toString()
            },
            {
              preset: 'islands#blueCircleIcon',
              iconColor: '#0ea5e9'
            }
          );
          
          map.geoObjects.add(placemark);
        });

        // Если точек больше одной, строим маршрут
        if (points.length > 1) {
          const route = new window.ymaps.multiRouter.MultiRoute({
            referencePoints: points.map(p => p.coordinates),
            params: {
              routingMode: 'pedestrian'
            }
          }, {
            boundsAutoApply: true,
            routeActiveStrokeWidth: 4,
            routeActiveStrokeColor: '#0ea5e9'
          });

          map.geoObjects.add(route);
        }
      });
    };

    loadYandexMaps();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.destroy();
      }
    };
  }, [points, center, zoom]);

  return (
    <div 
      ref={mapRef} 
      className={`w-full h-full rounded-2xl overflow-hidden ${className}`}
      style={{ minHeight: '300px' }}
    />
  );
}

// Типы для window.ymaps
declare global {
  interface Window {
    ymaps?: {
      ready: (callback: () => void) => void;
      Map: new (element: HTMLElement | null, options: {
        center: [number, number];
        zoom: number;
        controls: string[];
      }) => YandexMapInstance;
      Placemark: new (
        coordinates: [number, number],
        properties: { balloonContent: string; iconContent: string },
        options: { preset: string; iconColor: string }
      ) => YandexPlacemark;
      multiRouter: {
        MultiRoute: new (
          options: {
            referencePoints: [number, number][];
            params: { routingMode: string };
          },
          routeOptions?: {
            boundsAutoApply: boolean;
            routeActiveStrokeWidth: number;
            routeActiveStrokeColor: string;
          }
        ) => YandexMultiRoute;
      };
    };
  }
}

interface YandexMapInstance {
  geoObjects: {
    add: (object: YandexPlacemark | YandexMultiRoute) => void;
    remove: (object: YandexPlacemark | YandexMultiRoute) => void;
  };
  destroy: () => void;
}

interface YandexPlacemark {}
interface YandexMultiRoute {}