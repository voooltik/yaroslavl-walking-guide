// Типы для Telegram WebApp API
interface TelegramUser {
  id: number
  first_name: string
  last_name?: string
  username?: string
  language_code?: string
  is_premium?: boolean
  photo_url?: string
}

interface TelegramWebApp {
  initData: string
  initDataUnsafe: {
    user?: TelegramUser
    start_parameter?: string
    auth_date?: number
    hash?: string
  }
  colorScheme: 'light' | 'dark'
  themeParams: {
    bg_color: string
    text_color: string
    hint_color: string
    link_color: string
    button_color: string
    button_text_color: string
    secondary_bg_color: string
  }
  isExpanded: boolean
  viewportHeight: number
  viewportStableHeight: number
  ready: () => void
  expand: () => void
  close: () => void
  enableClosingConfirmation: () => void
  disableClosingConfirmation: () => void
  showAlert: (message: string, callback?: () => void) => void
  showConfirm: (message: string, callback?: (confirmed: boolean) => void) => void
  showPopup: (params: { title?: string; message: string; buttons?: Array<{ id: string; type?: string; text: string }> }, callback?: (buttonId: string) => void) => void
  setHeaderColor: (color: string) => void
  setBackgroundColor: (color: string) => void
  BackButton: {
    isVisible: boolean
    show: () => void
    hide: () => void
    onClick: (callback: () => void) => void
    offClick: (callback: () => void) => void
  }
  MainButton: {
    text: string
    color: string
    textColor: string
    isVisible: boolean
    isActive: boolean
    isProgressVisible: boolean
    setText: (text: string) => void
    show: () => void
    hide: () => void
    enable: () => void
    disable: () => void
    showProgress: (leaveActive?: boolean) => void
    hideProgress: () => void
    onClick: (callback: () => void) => void
    offClick: (callback: () => void) => void
  }
  HapticFeedback: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void
    selectionChanged: () => void
  }
  sendData?: (data: string) => void
}

declare global {
  interface Window {
    Telegram?: {
      WebApp: TelegramWebApp
    }
    TelegramApp?: {
      user: TelegramUser | null
      startParam: string | null
      tg: TelegramWebApp | null
    }
  }
}

// Утилиты для работы с Telegram API
export class TelegramService {
  private static instance: TelegramService
  private tg: TelegramWebApp | null = null

  private constructor() {
    this.tg = window.Telegram?.WebApp || null
  }

  public static getInstance(): TelegramService {
    if (!TelegramService.instance) {
      TelegramService.instance = new TelegramService()
    }
    return TelegramService.instance
  }

  // Проверка доступности Telegram API
  public isAvailable(): boolean {
    return !!this.tg
  }

  // Получение данных пользователя
  public getUser(): TelegramUser | null {
    return window.TelegramApp?.user || this.tg?.initDataUnsafe?.user || null
  }

  // Получение темы
  public getColorScheme(): 'light' | 'dark' {
    return this.tg?.colorScheme || 'light'
  }

  // Управление кнопкой "Назад"
  public showBackButton(callback: () => void): void {
    if (this.tg?.BackButton) {
      this.tg.BackButton.show()
      this.tg.BackButton.onClick(callback)
    }
  }

  public hideBackButton(): void {
    if (this.tg?.BackButton) {
      this.tg.BackButton.hide()
    }
  }

  // Управление главной кнопкой
  public showMainButton(text: string, callback: () => void): void {
    if (this.tg?.MainButton) {
      this.tg.MainButton.setText(text)
      this.tg.MainButton.show()
      this.tg.MainButton.onClick(callback)
    }
  }

  public hideMainButton(): void {
    if (this.tg?.MainButton) {
      this.tg.MainButton.hide()
    }
  }

  public setMainButtonLoading(loading: boolean): void {
    if (this.tg?.MainButton) {
      if (loading) {
        this.tg.MainButton.showProgress()
      } else {
        this.tg.MainButton.hideProgress()
      }
    }
  }

  // Тактильная обратная связь
  public impactFeedback(style: 'light' | 'medium' | 'heavy' = 'medium'): void {
    if (this.tg?.HapticFeedback) {
      this.tg.HapticFeedback.impactOccurred(style)
    }
  }

  public notificationFeedback(type: 'error' | 'success' | 'warning'): void {
    if (this.tg?.HapticFeedback) {
      this.tg.HapticFeedback.notificationOccurred(type)
    }
  }

  public selectionFeedback(): void {
    if (this.tg?.HapticFeedback) {
      this.tg.HapticFeedback.selectionChanged()
    }
  }

  // Модальные окна
  public showAlert(message: string, callback?: () => void): void {
    if (this.tg) {
      this.tg.showAlert(message, callback)
    } else {
      alert(message)
      callback?.()
    }
  }

  public showConfirm(message: string, callback?: (confirmed: boolean) => void): void {
    if (this.tg) {
      this.tg.showConfirm(message, callback)
    } else {
      const confirmed = confirm(message)
      callback?.(confirmed)
    }
  }

  // Настройка темы
  public setHeaderColor(color: string): void {
    if (this.tg) {
      this.tg.setHeaderColor(color)
    }
  }

  public setBackgroundColor(color: string): void {
    if (this.tg) {
      this.tg.setBackgroundColor(color)
    }
  }

  // Закрытие приложения
  public close(): void {
    if (this.tg) {
      this.tg.close()
    }
  }

  // Получение параметров запуска
  public getStartParam(): string | null {
    return window.TelegramApp?.startParam || this.tg?.initDataUnsafe?.start_parameter || null
  }

  // Отправка данных в бот (если нужно)
  public sendData(data: any): void {
    if (this.tg) {
      this.tg.sendData(JSON.stringify(data))
    }
  }
}

// Хук для использования в React компонентах
export const useTelegram = () => {
  const telegram = TelegramService.getInstance()
  
  return {
    user: telegram.getUser(),
    isAvailable: telegram.isAvailable(),
    colorScheme: telegram.getColorScheme(),
    startParam: telegram.getStartParam(),
    showBackButton: telegram.showBackButton.bind(telegram),
    hideBackButton: telegram.hideBackButton.bind(telegram),
    showMainButton: telegram.showMainButton.bind(telegram),
    hideMainButton: telegram.hideMainButton.bind(telegram),
    setMainButtonLoading: telegram.setMainButtonLoading.bind(telegram),
    impactFeedback: telegram.impactFeedback.bind(telegram),
    notificationFeedback: telegram.notificationFeedback.bind(telegram),
    selectionFeedback: telegram.selectionFeedback.bind(telegram),
    showAlert: telegram.showAlert.bind(telegram),
    showConfirm: telegram.showConfirm.bind(telegram),
    setHeaderColor: telegram.setHeaderColor.bind(telegram),
    setBackgroundColor: telegram.setBackgroundColor.bind(telegram),
    close: telegram.close.bind(telegram),
    sendData: telegram.sendData.bind(telegram)
  }
}

export default TelegramService