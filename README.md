# GörevPaneli – ToDo Project

## Proje Hakkında

GörevPaneli, günlük görevleri tek bir ekran üzerinden planlamak, düzenlemek ve takip etmek amacıyla geliştirilmiş bir görev yönetim uygulamasıdır.

Uygulama, kullanıcıların görevlerini kolayca oluşturmasına, mevcut görevlerini güncellemesine, tamamlanan görevleri takip etmesine ve günlük planlarını düzenlemesine olanak sağlar.

Proje, React ve TypeScript kullanılarak geliştirilmiştir. Görev verileri tarayıcının LocalStorage alanında saklanmaktadır.

## Kullanılan Teknolojiler

- React, TypeScript, Vite
- Zod (veri doğrulama), dnd-kit (sürükle-bırak), vite-plugin-pwa (çevrimdışı kullanım)
- Vitest, Testing Library ve Playwright (testler)
- LocalStorage (veri saklama)

## Proje Özellikleri

- Görev ekleme, düzenleme, tamamlama ve silme; silmeyi geri alma
- Tek satırda hızlı ekleme: `yarın rapor hazırla #iş !yüksek`, `her pazartesi toplantı`, `15 ocak sunum`
- Alt görevler ve günlük, haftalık, aylık tekrar
- Liste ve pano (Kanban) görünümü; fare, dokunma veya klavyeyle sürükleme
- Kategori, öncelik, son tarih, arama, filtreleme ve sıralama
- JSON ve CSV dışa aktarma, önizlemeli JSON içe aktarma
- Karanlık mod, uygulama olarak yükleme ve çevrimdışı kullanım
- Son tarihi bugün olan görevler için bildirim

### Bilinmesi gerekenler

- Veriler yalnızca kullandığınız tarayıcıda durur. Tarayıcı verilerini silmeden önce JSON olarak dışa aktarın.
- Hatırlatıcılar yalnızca uygulama açıkken çalışır.
- Bozuk kayıtlar onarılırken özgün veri yedeklenir ve uygulamadan indirilebilir.

## Ekran Görüntüleri

### Görev Paneli

![Görev listesi, hızlı ekleme alanı ve alt görevler](./ToDo_project_ss.jpeg)

### Pano Görünümü

![Yapılacak, Yapılıyor ve Tamamlandı sütunlarından oluşan pano](./proje_ekran_resimleri/pano.jpeg)

### Karanlık Mod

![Karanlık modda görev listesi](./proje_ekran_resimleri/karanlikMoD.jpeg)

### Görev Düzenleme

![Düzenleme formu açıkken görev listesi](./proje_ekran_resimleri/gorevGuncelleme.jpeg)

### Mobil Görünüm

<img src="./proje_ekran_resimleri/mobil.jpeg" alt="Telefon ekranında görev paneli" width="320">

## Kurulum ve Çalıştırma

Projeyi bilgisayarınızda çalıştırmak için aşağıdaki adımları takip edebilirsiniz.

**1. Repository'yi klonlayın:**

```bash
git clone https://github.com/busraagumustass/ToDo-Project.git
```

**2. Proje klasörüne gidin:**

```bash
cd ToDo-Project
```

**3. Gerekli paketleri yükleyin:**

```bash
npm install
```

**4. Uygulamayı başlatın:**

```bash
npm run dev
```

Uygulama, terminalde belirtilen localhost adresi üzerinden görüntülenebilir. Node.js 20.19+ veya 22.12+ gerekir.

### Diğer komutlar

| Komut | Açıklama |
|---|---|
| `npm run build` | Üretim derlemesi |
| `npm run lint` | Kod denetimi |
| `npm test` | Birim ve bileşen testleri |
| `npx playwright install chromium` | Uçtan uca testlerin tarayıcısını kurar (bir kez) |
| `npm run test:e2e` | Uçtan uca testler; önce `npm run build` gerekir |

---

**Proje:** GörevPaneli – ToDo Project

**Geliştirme:** React ve TypeScript ile geliştirilmiştir.
