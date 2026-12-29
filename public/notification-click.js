// Service worker'a eklenir: bildirime tıklanınca açık sekmeye geçer, yoksa uygulamayı açar.
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(([client]) => (client ? client.focus() : self.clients.openWindow(self.registration.scope))),
  )
})
