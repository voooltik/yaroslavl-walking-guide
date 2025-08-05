import { Award, Calendar, Footprints, MapPin, Camera, Settings, X } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';

interface ProfileSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileSheet({ isOpen, onClose }: ProfileSheetProps) {
  const stats = [
    { label: 'Пройдено', value: '47.2 км', icon: Footprints },
    { label: 'Маршрутов', value: '12', icon: MapPin },
    { label: 'Дней активности', value: '8', icon: Calendar },
    { label: 'Фотографий', value: '34', icon: Camera },
  ];

  const achievements = [
    { name: 'Первый шаг', description: 'Завершили первый маршрут', unlocked: true },
    { name: 'Исследователь', description: 'Посетили 10 мест', unlocked: true },
    { name: 'Фотограф', description: 'Сделали 25 фотографий', unlocked: true },
    { name: 'Путешественник', description: 'Прошли 50 км', unlocked: false },
  ];

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="top" className="h-[85vh] overflow-y-auto">
        <SheetHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <SheetTitle>Профиль</SheetTitle>
          <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0">
            <X className="h-4 w-4" />
          </Button>
        </SheetHeader>

        <div className="space-y-6">
          {/* Profile Header */}
          <div className="text-center space-y-4">
            <Avatar className="h-20 w-20 mx-auto">
              <AvatarFallback className="text-xl">АП</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-medium">Анна Петрова</h2>
              <p className="text-muted-foreground">Исследователь Ярославля</p>
            </div>
            <Button variant="outline" className="rounded-xl">
              <Settings className="h-4 w-4 mr-2" />
              Настройки
            </Button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            {stats.map((stat) => (
              <Card key={stat.label} className="p-4 text-center space-y-2">
                <stat.icon className="h-6 w-6 mx-auto text-primary" />
                <div className="space-y-1">
                  <p className="text-2xl font-medium">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </Card>
            ))}
          </div>

          {/* Level Progress */}
          <Card className="p-4 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Уровень исследователя</h3>
              <span className="text-sm text-muted-foreground">Уровень 3</span>
            </div>
            <Progress value={68} className="h-2" />
            <p className="text-sm text-muted-foreground">
              До следующего уровня: 850 опыта
            </p>
          </Card>

          {/* Achievements */}
          <div className="space-y-4">
            <h3 className="font-medium">Достижения</h3>
            <div className="space-y-3">
              {achievements.map((achievement) => (
                <Card key={achievement.name} className={`p-4 ${!achievement.unlocked ? 'opacity-50' : ''}`}>
                  <div className="flex items-center space-x-3">
                    <div className={`h-12 w-12 rounded-full flex items-center justify-center ${
                      achievement.unlocked ? 'bg-primary text-primary-foreground' : 'bg-muted'
                    }`}>
                      <Award className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{achievement.name}</h4>
                      <p className="text-sm text-muted-foreground">{achievement.description}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}