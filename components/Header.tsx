import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  title: string;
  subtitle?: string;
  isDark: boolean;
  onThemeToggle: () => void;
}

export function Header({ title, subtitle, isDark, onThemeToggle }: HeaderProps) {
  return (
    <header className="sticky-header safe-area-top">
      <div className="flex items-center justify-between px-4 py-3 min-h-[60px]">
        <div className="flex-1 min-w-0 space-y-1">
          <h1 className="text-xl font-semibold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-muted-foreground truncate">{subtitle}</p>
          )}
        </div>
        <div className="ml-4 flex-shrink-0">
          <ThemeToggle isDark={isDark} onToggle={onThemeToggle} />
        </div>
      </div>
    </header>
  );
}