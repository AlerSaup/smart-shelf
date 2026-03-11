# Çalışma Raporu – SmartShelf (Akıllı Depo Rafı Yönetimi)

## 1. Proje Özeti

SmartShelf modülünü sıfırdan geliştirdim. Temel olarak bir depodaki rafları yönetebileceğimiz bir sistem; backend tarafında .NET 9 Web API, frontend tarafında React 18 ile MUI kullandım.

### Backend tarafında yaptıklarım
Önce WarehouseShelf entity'sini oluşturdum — Id, CompanyId, ShelfCode, ShelfName, ZoneType, Capacity, CurrentOccupancy gibi tüm alanları koydum. Sonrasında dokümanda istenen Controller → Manager → Repository → Entity katmanlı yapıyı kurdum.

CRUD endpoint'lerinin hepsini yazdım: listeleme (sayfalama ile), tekil getirme, oluşturma, güncelleme ve soft delete ile silme. Bunların yanı sıra özet bilgileri dönen bir summary endpoint'i de ekledim (toplam raf, aktif raf, doluluk ortalaması).

Multi-tenant tarafını da hallettim; her endpoint'te CompanyId kontrolü var. Eksikse 400, uyuşmuyorsa 403 dönüyor. ShelfCode'un şirket bazında benzersiz olması için unique index koydum, soft delete'li kayıtları hariç tutacak şekilde filtreledim.

Ekstra olarak bir de Corridor entity'si ve controller'ı yazdım. Koridorları ayrı bir tabloda tutuyorum çünkü başta sadece rafların CorridorCode alanından DISTINCT ile çekiyordum, boş koridorlar kayboluyor du.

### Frontend tarafında yaptıklarım
Ana sayfa olan SmartShelfManagement'ta üstte 3 tane özet kartı var (toplam raf, doluluk yüzdesi, aktif raf sayısı). Altında da tablo var — server-side pagination ile çalışıyor, sayfa başına 25 kayıt varsayılan. Arama kutusu ve ZoneType filtresi var, doluluk oranını LinearProgress bar ile gösteriyorum. Ekleme/düzenleme için MUI Dialog kullandım, silme için de ayrı bir onay dialogu koydum. Bunların dışında toplu seçip silme ve CSV export da ekledim.

Bir de Dashboard sayfası yaptım; Recharts ile grafikler koydum (pasta grafik, bar chart falan). WarehouseLayout sayfasında da sürükle-bırak ile rafları koridorlara atayabiliyorsun.

Sidebar, dark mode, routing gibi genel yapıyı da Layout component'inde topladım.

## 2. Teknolojiler

| Teknoloji | Versiyon |
|---|---|
| .NET / ASP.NET Core Web API | 9.0 |
| Entity Framework Core | 9.0.3 |
| EF Core SqlServer + Tools | 9.0.3 |
| MS SQL Server | Express |
| React | 18 |
| TypeScript | 4.x |
| MUI (Material-UI) | 7.x |
| Axios | 1.x |
| Recharts | 3.x |
| React Router DOM | 7.x |
| file-saver | 2.x |

## 3. Karşılaştığım Sorunlar

**SQL Server bağlantısı:** İlk başta migration atarken SQL Server'a bağlanamadım. Connection string'de server adı yanlıştı, `.\SQLEXPRESS` olması gerekiyormuş, onu düzeltince çözüldü.

**JSON isimlendirme sorunu:** Backend varsayılan olarak camelCase dönüyor ama proje kuralı PascalCase istiyor. Program.cs'te `PropertyNamingPolicy = null` yaparak PascalCase döndürdüm, frontend tarafında da bir `transformKeys` fonksiyonu yazıp response'ları camelCase'e çevirdim.

**Frontend undefined hatası:** Backend'den PascalCase gelen veriye frontend'de camelCase ile erişmeye çalışınca undefined hatası aldım. transformKeys dönüşümünü ekleyince düzeldi.

**Drag-and-drop takılması:** Sürükleme sırasında React state'i sürekli güncellenince sayfa kasıyordu. Bunu çözmek için DOM ref'leri kullandım — sürükleme esnasında React'i hiç tetiklemiyorum, sadece bırakınca state'i güncelliyorum.

**Koridorların kaybolması:** Koridorları başta ayrı bir tabloda tutmuyordum, rafların CorridorCode'undan DISTINCT ile çekiyordum. Ama içi boş olan koridorlar kayboluyordu. Sonra ayrı bir Corridor tablosu oluşturdum, sorun çözüldü.

## 4. Mimari Kararlar

Dokümandaki gibi Controller → Manager → Repository → Entity yapısını uyguladım. Controller'da sadece HTTP ve validasyon işleri var, iş mantığı Manager'da, veritabanı işlemleri Repository'de. Entity de doğrudan tablo modeli.

PUT ve DELETE yasak olduğu için tüm yazma işlerini HttpPost ile yaptım (create, update, delete route'ları).

Silme işlemlerinde fiziksel silme yapmak yerine `IsDeleted = true` yapıyorum. Unique index'te de `[IsDeleted] = 0` filtresi var, böylece silinen bir raf koduyla yeni kayıt oluşturulabiliyor.

Listeleme endpoint'inde tüm veriyi frontend'e yollamak yerine Skip/Take ile server-side sayfalama yaptım. Response'ta totalCount, page, pageSize, totalPages dönüyor.

Her endpoint'te CompanyId zorunlu — bir şirketin verisi başka bir şirketten erişilemesin diye kontrol ediyorum.

Güncelleme işlemlerinde `EntityState.Modified` kullandım, dokümanda bunu zorunlu tutuyordu.

## 5. Yapay Zeka Kullanımı

Geliştirme sürecinde GitHub Copilot'tan faydalandım. Özellikle şu aşamalarda kullandım:
- Katmanlı yapının iskeletini oluştururken (entity, dto, repository, manager, controller dosyaları)
- Frontend component'lerini yazarken
- API servis katmanını ve tip tanımlarını hazırlarken
- Hata ayıklama sırasında (özellikle JSON naming ve SQL Server bağlantı sorunları)
- Dashboard ve depo yerleşim sayfalarını geliştirirken
- Dark mode uyumluluğunu sağlarken
