# Cycle Detection and Redo System Guide

Bu rehber, AI eğitim sisteminizde cycle (döngü) tespiti ve redo mekanizmasının nasıl kullanılacağını açıklar.

## 🚀 Özellikler

### 1. Cycle Detection (Döngü Tespiti)
- **Otomatik döngü tespiti**: Benzer eğitim döngülerini tespit eder
- **Sonsuz döngü önleme**: Maksimum retry sayısı ve döngü derinliği kontrolü
- **Performans tabanlı tespit**: Düşük performanslı döngüleri tespit eder
- **Zaman tabanlı kontrol**: Çok sık tekrarlanan işlemleri engeller

### 2. Redo Mechanism (Yeniden Yapma Mekanizması)
- **Güvenli redo**: Cycle tespiti ile güvenli yeniden yapma
- **Derinlik kontrolü**: Maksimum redo derinliği sınırı
- **Parent-child ilişkisi**: Redo zincirini takip eder
- **Otomatik engelleme**: Potansiyel döngüleri otomatik engeller

### 3. Rollback System (Geri Alma Sistemi)
- **Model snapshots**: Model durumlarını kaydetme
- **Sistem durumu**: Tüm sistem durumunu kaydetme
- **Güvenli geri alma**: Bozuk modelleri geri alma
- **Otomatik temizlik**: Eski snapshot'ları temizleme

## 📋 Kullanım Örnekleri

### 1. Normal Eğitim Döngüsü Başlatma

```typescript
import { aiTrainingPipeline } from './services/aiTrainingPipeline';

// Normal eğitim döngüsü
const result = await aiTrainingPipeline.runTrainingCycle();

if (result.success) {
  console.log(`Eğitim döngüsü başarılı: ${result.cycleId}`);
} else if (result.cycleBlocked) {
  console.log(`Döngü engellendi: ${result.message}`);
}
```

### 2. Redo İşlemi

```typescript
// Başarısız döngü ID'si
const failedCycleId = 'cycle_1234567890_abc123';

// Redo yapılabilir mi kontrol et
const canRedo = await aiTrainingPipeline.canRedo(failedCycleId);

if (canRedo.canRedo) {
  // Redo işlemini başlat
  const redoResult = await aiTrainingPipeline.handleRedo(failedCycleId);
  
  if (redoResult.success) {
    console.log(`Redo başarılı: ${redoResult.cycleId}`);
  } else if (redoResult.cycleBlocked) {
    console.log(`Redo engellendi: ${redoResult.message}`);
  }
} else {
  console.log(`Redo yapılamaz: ${canRedo.reason}`);
}
```

### 3. Cycle Bilgilerini Alma

```typescript
// Aktif döngüleri listele
const activeCycles = aiTrainingPipeline.getActiveCycles();
console.log(`Aktif döngü sayısı: ${activeCycles.length}`);

// Döngü geçmişini al
const cycleHistory = aiTrainingPipeline.getCycleHistory();
console.log(`Toplam döngü sayısı: ${cycleHistory.length}`);

// Belirli bir döngünün bilgilerini al
const cycleInfo = aiTrainingPipeline.getCycleInfo('cycle_1234567890_abc123');
if (cycleInfo) {
  console.log(`Döngü durumu: ${cycleInfo.status}`);
  console.log(`Retry sayısı: ${cycleInfo.retryCount}`);
}
```

### 4. Rollback İşlemi

```typescript
import { rollbackService } from './services/rollbackService';

// Rollback noktası oluştur
const rollbackResult = await rollbackService.createRollbackPoint(
  'Eğitim öncesi durum',
  { type: 'manual', reason: 'Güvenli nokta oluşturma' }
);

if (rollbackResult.success) {
  console.log(`Rollback noktası oluşturuldu: ${rollbackResult.rollbackId}`);
}

// Mevcut rollback noktalarını listele
const rollbackPoints = rollbackService.getRollbackPoints();
console.log(`Mevcut rollback noktaları: ${rollbackPoints.length}`);

// Rollback işlemi gerçekleştir
const rollbackId = 'rollback_1234567890_abc123';
const restoreResult = await rollbackService.performRollback(
  rollbackId,
  'Model performansı düştü'
);

if (restoreResult.success) {
  console.log(`Rollback başarılı: ${restoreResult.restoredModels.join(', ')}`);
}
```

## 🔧 API Endpoints

### Cycle Management Endpoints

```bash
# Yeni eğitim döngüsü başlat
POST /api/cycle-management/start-cycle
{
  "isRedo": false,
  "parentCycleId": null
}

# Redo işlemi
POST /api/cycle-management/redo/:cycleId

# Redo yapılabilir mi kontrol et
GET /api/cycle-management/can-redo/:cycleId

# Döngü bilgilerini al
GET /api/cycle-management/cycle/:cycleId

# Aktif döngüleri listele
GET /api/cycle-management/active-cycles

# Döngü geçmişini al
GET /api/cycle-management/cycle-history?limit=50&status=failed

# Döngüyü iptal et
POST /api/cycle-management/cancel/:cycleId

# Eğitim istatistikleri
GET /api/cycle-management/training-stats

# Cycle detection konfigürasyonu
GET /api/cycle-management/config
PUT /api/cycle-management/config
```

## ⚙️ Konfigürasyon

### Cycle Detection Konfigürasyonu

```typescript
import { cycleDetectionService } from './services/cycleDetectionService';

// Konfigürasyonu güncelle
cycleDetectionService.updateConfig({
  maxRetries: 5,                    // Maksimum retry sayısı
  cycleTimeout: 45 * 60 * 1000,     // 45 dakika timeout
  similarityThreshold: 0.85,        // Benzerlik eşiği
  maxConsecutiveFailures: 3,         // Maksimum ardışık hata
  enableRedo: true,                  // Redo'yu etkinleştir
  maxRedoDepth: 5                    // Maksimum redo derinliği
});
```

### Rollback Konfigürasyonu

```typescript
import { rollbackService } from './services/rollbackService';

// Rollback konfigürasyonu
const rollbackConfig = {
  maxSnapshots: 15,                  // Maksimum snapshot sayısı
  snapshotInterval: 12 * 60 * 60 * 1000, // 12 saat snapshot aralığı
  autoRollback: true,               // Otomatik rollback
  rollbackTriggers: {
    performanceThreshold: 0.6,       // %60 performans düşüşü
    errorThreshold: 3,               // 3 ardışık hata
    timeThreshold: 20 * 60 * 1000   // 20 dakika timeout
  },
  retentionPeriod: 10 * 24 * 60 * 60 * 1000 // 10 gün saklama
};
```

## 🚨 Hata Durumları ve Çözümler

### 1. Cycle Blocked (Döngü Engellendi)

**Durum**: `"Too many similar cycles detected"`
**Çözüm**: 
- Farklı parametrelerle eğitim yapın
- Eğitim verilerini güncelleyin
- Cycle detection konfigürasyonunu ayarlayın

### 2. Maximum Retries Exceeded (Maksimum Retry Aşıldı)

**Durum**: `"Maximum retries (3) exceeded"`
**Çözüm**:
- Rollback yaparak önceki duruma dönün
- Eğitim parametrelerini gözden geçirin
- Sistem kaynaklarını kontrol edin

### 3. Redo Depth Exceeded (Redo Derinliği Aşıldı)

**Durum**: `"Maximum redo depth (3) exceeded"`
**Çözüm**:
- Yeni bir eğitim döngüsü başlatın
- Rollback yaparak temiz bir duruma dönün
- Cycle detection kurallarını gözden geçirin

## 📊 Monitoring ve Debugging

### 1. Cycle Status Monitoring

```typescript
// Tüm aktif döngüleri izle
const activeCycles = aiTrainingPipeline.getActiveCycles();
activeCycles.forEach(cycle => {
  console.log(`Döngü: ${cycle.cycleId}`);
  console.log(`Durum: ${cycle.status}`);
  console.log(`Faz: ${cycle.phase}`);
  console.log(`Retry: ${cycle.retryCount}/${cycle.maxRetries}`);
});
```

### 2. Performance Monitoring

```typescript
// Eğitim istatistiklerini al
const stats = await aiTrainingPipeline.getTrainingStatistics();
console.log('Eğitim İstatistikleri:', {
  totalData: stats.totalData,
  highQualityData: stats.highQualityData,
  averageRating: stats.averageRating,
  cycleInfo: stats.cycleInfo
});
```

### 3. Cycle Detection Status

```typescript
// Cycle detection durumunu kontrol et
const status = cycleDetectionService.getCycleDetectionStatus();
console.log('Cycle Detection Durumu:', {
  activeCycles: status.activeCycles.length,
  cycleHistory: status.cycleHistory.length,
  config: status.config
});
```

## 🔄 Best Practices

### 1. Cycle Prevention
- Her eğitim döngüsünden önce rollback noktası oluşturun
- Farklı parametrelerle eğitim yapın
- Düzenli olarak eski döngüleri temizleyin

### 2. Redo Management
- Redo yapmadan önce neden başarısız olduğunu analiz edin
- Maksimum redo derinliğini aşmayın
- Redo zincirini düzenli olarak kontrol edin

### 3. Rollback Strategy
- Önemli değişikliklerden önce rollback noktası oluşturun
- Düzenli olarak eski rollback noktalarını temizleyin
- Rollback işleminden sonra sistem durumunu doğrulayın

## 🛠️ Troubleshooting

### 1. Cycle Detection Çalışmıyor
- Cycle detection service'in başlatıldığından emin olun
- Konfigürasyon parametrelerini kontrol edin
- Log dosyalarını inceleyin

### 2. Redo İşlemi Başarısız
- Cycle detection kurallarını kontrol edin
- Maksimum retry sayısını kontrol edin
- Redo derinliğini kontrol edin

### 3. Rollback İşlemi Başarısız
- Rollback noktasının aktif olduğundan emin olun
- Model dosyalarının mevcut olduğunu kontrol edin
- Sistem kaynaklarını kontrol edin

Bu rehber, AI eğitim sisteminizde cycle detection ve redo mekanizmalarını etkili bir şekilde kullanmanızı sağlayacaktır. Herhangi bir sorunuz olursa, sistem loglarını kontrol edin ve gerekirse konfigürasyon parametrelerini ayarlayın.








