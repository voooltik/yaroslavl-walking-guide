import { Route, Search, User, Gift, Users } from 'lucide-react';

interface BottomNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  const tabs = [
    { id: 'route', label: 'Маршрут', icon: Route },
    { id: 'places', label: 'Выбор места', icon: Search },
    { id: 'profile', label: 'Я', icon: User },
    { id: 'bonuses', label: 'Бонусы', icon: Gift },
    { id: 'local', label: 'Выбор жителей', icon: Users },
  ];

  return (
    <nav className="fixed-bottom z-bottom-nav bg-card/95 backdrop-blur-xl border-t border-border/50 shadow-lg safe-area-bottom">
      <div className="flex justify-around items-center py-3 px-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className={`relative flex flex-col items-center px-3 py-2 rounded-2xl transition-all duration-300 min-w-0 flex-1 ${
              activeTab === id
                ? 'text-primary scale-105'
                : 'text-muted-foreground hover:text-foreground hover:scale-105'
            }`}
          >
            {/* Active indicator */}
            {activeTab === id && (
              <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-primary rounded-full" />
            )}
            
            {/* Icon with background */}
            <div className={`relative p-2 rounded-xl transition-all duration-300 ${
              activeTab === id 
                ? 'bg-primary/10 shadow-lg shadow-primary/20' 
                : 'hover:bg-accent/50'
            }`}>
              <Icon className="h-5 w-5" />
            </div>
            
            <span className={`text-xs mt-1 transition-all duration-300 text-center w-full leading-tight ${
              activeTab === id ? 'font-semibold' : 'font-medium'
            }`}>
              {label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}