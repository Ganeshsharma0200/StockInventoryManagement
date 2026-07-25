export class Haptics {
  static pulse(pattern = 20) {
    if ('vibrate' in navigator) navigator.vibrate(pattern);
  }
}
