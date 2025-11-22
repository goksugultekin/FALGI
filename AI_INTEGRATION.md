# AI Integration Guide

Bu uygulama artık gerçek AI entegrasyonu ile geliştirilmiştir! ChatGPT API kullanarak daha gerçekçi ve kişiselleştirilmiş fal deneyimleri sunar.

## 🚀 Özellikler

### ✨ AI Destekli Sayfalar:
- **Tarot Reading**: AI tarafından yorumlanan tarot kartları
- **AI Fal Sohbet**: Gerçek AI ile sohbet
- **Horoscope**: AI tarafından oluşturulan burç yorumları
- **Numerology**: AI destekli numeroloji hesaplamaları

### 🔄 Fallback Sistemi:
- AI API anahtarı yoksa otomatik olarak mock sistemlere geçer
- Kullanıcı deneyimi kesintisiz devam eder
- Console'da hangi sistemin kullanıldığı belirtilir

## 🛠️ Kurulum

### 1. OpenAI API Anahtarı Alın (ChatGPT Pro İçin)
1. [OpenAI Platform](https://platform.openai.com/) hesabınızla giriş yapın
2. **API Keys** bölümünden yeni API anahtarı oluşturun
3. **ChatGPT Pro** hesabınız varsa GPT-4 modelini kullanabilirsiniz
4. Kredinizi yükleyin (GPT-4 daha pahalıdır ama çok daha iyi sonuçlar verir)

### 2. Environment Variables Ayarlayın
Proje kök dizininde `.env.local` dosyası oluşturun:

```bash
# OpenAI API Key (ChatGPT Pro için)
VITE_OPENAI_API_KEY=your_openai_api_key_here
VITE_OPENAI_MODEL=gpt-4

# Diğer AI servisleri (opsiyonel)
VITE_ANTHROPIC_API_KEY=your_anthropic_api_key_here
VITE_GOOGLE_AI_API_KEY=your_google_ai_api_key_here
```

### 3. Uygulamayı Başlatın
```bash
npm run dev
```

## 🎯 AI Prompt Sistemi

### Tarot Reading
- **Sistem Prompt**: Mistik tarot okuyucu kişiliği
- **Kullanıcı Prompt**: Soru + çekilen kartlar + spread türü
- **Çıktı**: Detaylı, kişiselleştirilmiş yorum

### AI Chat
- **Sistem Prompt**: Bilge falcı ve ruhsal danışman
- **Kullanıcı Prompt**: Kullanıcının mesajı
- **Çıktı**: Ruhsal rehberlik ve içgörü

### Horoscope
- **Sistem Prompt**: Uzman astrolog
- **Kullanıcı Prompt**: Burç + zaman dilimi
- **Çıktı**: Kapsamlı burç yorumu

### Numerology
- **Sistem Prompt**: Numeroloji uzmanı
- **Kullanıcı Prompt**: Yaşam yolu numarası + doğum tarihi
- **Çıktı**: Detaylı numeroloji analizi

## 💡 Kullanım İpuçları

### API Anahtarı Olmadan:
- Uygulama otomatik olarak mock sistemlere geçer
- Tüm özellikler çalışmaya devam eder
- Console'da "AI service not available" mesajı görünür

### ChatGPT Pro API Anahtarı İle:
- **GPT-4** modeli ile çok daha gelişmiş AI yorumları
- Daha derin, kişiselleştirilmiş ve detaylı deneyim
- Her seferinde farklı, profesyonel kalitede içerik
- Mistik konularda çok daha uzman düzeyde yorumlar

## 🔧 Teknik Detaylar

### AI Service Class
```typescript
// src/config/ai.ts
export class AIService {
  async generateTarotReading(question: string, cards: string[], spread: string)
  async generateChatResponse(message: string)
  async generateHoroscope(sign: string, period: string)
  async generateNumerologyReading(lifePathNumber: number, birthDate: string)
}
```

### Error Handling
- API anahtarı yoksa graceful fallback
- Network hatalarında mock sistemlere geçiş
- Kullanıcıya hata mesajı göstermez

### Response Parsing
- AI yanıtları otomatik olarak parse edilir
- Structured data extraction
- Fallback değerler ile güvenli parsing

## 📊 Maliyet Optimizasyonu

### Token Kullanımı (GPT-4 İçin):
- Max 800 token per request (GPT-4 için artırıldı)
- Temperature: 0.8 (yaratıcılık ve mistik yanıtlar için optimize)
- Gelişmiş prompt engineering (GPT-4 için özel prompt'lar)
- Daha uzun ve detaylı yanıtlar

### Öneriler:
- API anahtarınızı güvenli tutun
- Kullanım limitlerini izleyin
- Gereksiz istekleri önleyin

## 🚀 Gelecek Geliştirmeler

- [ ] Anthropic Claude entegrasyonu
- [ ] Google AI entegrasyonu
- [ ] Daha gelişmiş response parsing
- [ ] Kullanıcı tercihlerine göre AI model seçimi
- [ ] Conversation memory
- [ ] Multi-language AI support

## 🆘 Sorun Giderme

### API Anahtarı Çalışmıyor:
1. `.env.local` dosyasının doğru konumda olduğunu kontrol edin
2. API anahtarının doğru olduğunu doğrulayın
3. OpenAI hesabınızda kredi olduğunu kontrol edin

### Yavaş Yanıtlar:
- AI API'si bazen yavaş olabilir
- Mock sistemler anında yanıt verir
- Network bağlantınızı kontrol edin

### Hata Mesajları:
- Console'u kontrol edin
- Network sekmesinde API isteklerini inceleyin
- Fallback sistemler otomatik devreye girer

---

**Not**: Bu entegrasyon tamamen opsiyoneldir. AI API anahtarı olmadan da uygulama tam fonksiyonel olarak çalışır.
