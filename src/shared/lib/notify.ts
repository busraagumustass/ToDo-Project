// Android Chrome yalnızca service worker üzerinden bildirim gösterebilir;
// `new Notification()` orada hata fırlatır. Gösterilemezse false döner.
export async function showNotification(title: string, body: string, tag: string): Promise<boolean> {
  const options = { body, tag, icon: 'icon-192.png' }
  try {
    const registration = await navigator.serviceWorker?.getRegistration()
    if (registration?.active) {
      await registration.showNotification(title, options)
    } else {
      const notification = new Notification(title, options)
      notification.onclick = () => window.focus()
    }
    return true
  } catch {
    return false
  }
}
