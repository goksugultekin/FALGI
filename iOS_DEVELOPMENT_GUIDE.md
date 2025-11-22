# 🍎 iOS Development Guide - Fortune App

## 📱 **Clean iOS-Ready Architecture**

### **Backend Structure:**
```
backend/
├── src/
│   ├── config/
│   │   └── ios.config.ts          # iOS-specific configuration
│   ├── routes/
│   │   └── ios.routes.ts          # iOS-optimized endpoints
│   ├── middleware/
│   │   ├── security.ts            # Enhanced security
│   │   └── rateLimiter.ts         # Mobile-friendly limits
│   ├── services/
│   │   └── ai.service.ts          # Personalized AI
│   └── index.ios.ts               # iOS-optimized server
```

## 🚀 **Quick Start for iOS Development**

### **1. Start iOS-Optimized Server:**
```bash
cd backend
npm run ios
# or
npx ts-node src/index.ios.ts
```

### **2. iOS API Endpoints:**
```
Base URL: http://localhost:5000/api/ios

Health Check:
GET /api/health

Authentication:
POST /api/auth/register
POST /api/auth/login

iOS-Specific:
GET  /api/ios/profile           # User profile
POST /api/ios/fortune/quick    # Fast readings
POST /api/ios/fortune/enhanced # AI readings
GET  /api/ios/readings         # Reading history
PUT  /api/ios/settings         # iOS settings
```

## 📱 **iOS App Integration**

### **Swift API Client:**
```swift
import Foundation

class FortuneAPIClient {
    private let baseURL = "http://localhost:5000/api/ios"
    private let session = URLSession.shared
    
    // Quick Fortune Reading
    func getQuickFortune(type: FortuneType, question: String?) async throws -> FortuneResult {
        let url = URL(string: "\(baseURL)/fortune/quick")!
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("Bearer \(authToken)", forHTTPHeaderField: "Authorization")
        
        let body = [
            "type": type.rawValue,
            "question": question ?? "What does my future hold?"
        ]
        request.httpBody = try JSONSerialization.data(withJSONObject: body)
        
        let (data, _) = try await session.data(for: request)
        return try JSONDecoder().decode(FortuneResult.self, from: data)
    }
    
    // Enhanced AI Reading
    func getEnhancedFortune(type: FortuneType, question: String) async throws -> FortuneResult {
        let url = URL(string: "\(baseURL)/fortune/enhanced")!
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("Bearer \(authToken)", forHTTPHeaderField: "Authorization")
        
        let body = [
            "type": type.rawValue,
            "question": question,
            "useAI": true
        ]
        request.httpBody = try JSONSerialization.data(withJSONObject: body)
        
        let (data, _) = try await session.data(for: request)
        return try JSONDecoder().decode(FortuneResult.self, from: data)
    }
}
```

### **Swift Data Models:**
```swift
struct FortuneResult: Codable {
    let success: Bool
    let type: String
    let result: FortuneData
    let aiEnhanced: Bool?
    let savedId: String?
    let timestamp: String
}

struct FortuneData: Codable {
    let cards: [TarotCard]?
    let interpretation: String?
    let aiInterpretation: String?
    let career: String?
    let love: String?
    let health: String?
    let finance: String?
    let general: String?
    let luckyNumber: Int?
    let luckyColor: String?
}

struct TarotCard: Codable {
    let name: String
    let position: String
    let reversed: Bool
    let meaning: String?
    let imageUrl: String?
}

enum FortuneType: String, CaseIterable {
    case tarot = "tarot"
    case horoscope = "horoscope"
    case magic8ball = "magic8ball"
    case numerology = "numerology"
}
```

## 🎯 **iOS-Specific Features**

### **1. Quick Readings (Fast Response):**
```swift
// Fast readings without AI for quick response
let quickReading = try await apiClient.getQuickFortune(
    type: .tarot,
    question: "What should I focus on?"
)
```

### **2. Enhanced AI Readings:**
```swift
// Personalized AI readings with user data
let enhancedReading = try await apiClient.getEnhancedFortune(
    type: .tarot,
    question: "What does my future hold?"
)
```

### **3. Reading History:**
```swift
// Get user's reading history
let history = try await apiClient.getReadingHistory(page: 1, limit: 20)
```

### **4. iOS Settings:**
```swift
// Update iOS-specific settings
try await apiClient.updateSettings(
    haptics: true,
    notifications: true,
    darkMode: false,
    language: "en"
)
```

## 🔧 **iOS Configuration**

### **Environment Variables:**
```bash
# iOS-specific configuration
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fortune-telling

# iOS API
IOS_API_BASE_URL=https://api.fortuneapp.com

# Rate limits for mobile
RATE_LIMIT_GENERAL_MAX=200
RATE_LIMIT_FORTUNE_FREE=20
RATE_LIMIT_FORTUNE_PREMIUM=200
RATE_LIMIT_FORTUNE_PRO=1000

# Security
JWT_SECRET=your-production-secret
JWT_EXPIRES_IN=7d
```

### **iOS Package.json Scripts:**
```json
{
  "scripts": {
    "ios": "ts-node src/index.ios.ts",
    "ios:dev": "nodemon --exec ts-node src/index.ios.ts",
    "ios:build": "tsc && cp src/index.ios.ts dist/",
    "ios:start": "node dist/index.ios.js"
  }
}
```

## 📊 **iOS Performance Optimizations**

### **1. Response Compression:**
- Gzip compression enabled
- Image optimization
- Lazy loading support

### **2. Caching Strategy:**
```swift
// iOS client-side caching
class FortuneCache {
    private let cache = NSCache<NSString, FortuneResult>()
    private let ttl: TimeInterval = 3600 // 1 hour
    
    func getCachedReading(for key: String) -> FortuneResult? {
        return cache.object(forKey: key as NSString)
    }
    
    func cacheReading(_ reading: FortuneResult, for key: String) {
        cache.setObject(reading, forKey: key as NSString)
    }
}
```

### **3. Offline Support:**
```swift
// Offline reading storage
class OfflineManager {
    private let userDefaults = UserDefaults.standard
    
    func saveOfflineReading(_ reading: FortuneResult) {
        var readings = getOfflineReadings()
        readings.append(reading)
        userDefaults.set(try? JSONEncoder().encode(readings), forKey: "offline_readings")
    }
    
    func getOfflineReadings() -> [FortuneResult] {
        guard let data = userDefaults.data(forKey: "offline_readings"),
              let readings = try? JSONDecoder().decode([FortuneResult].self, from: data) else {
            return []
        }
        return readings
    }
}
```

## 🎨 **iOS UI Integration**

### **SwiftUI Views:**
```swift
struct FortuneReadingView: View {
    @StateObject private var viewModel = FortuneViewModel()
    @State private var selectedType: FortuneType = .tarot
    @State private var question: String = ""
    
    var body: some View {
        VStack(spacing: 20) {
            // Fortune type picker
            Picker("Type", selection: $selectedType) {
                ForEach(FortuneType.allCases, id: \.self) { type in
                    Text(type.rawValue.capitalized).tag(type)
                }
            }
            .pickerStyle(SegmentedPickerStyle())
            
            // Question input
            TextField("Ask your question...", text: $question)
                .textFieldStyle(RoundedBorderTextFieldStyle())
            
            // Get reading button
            Button("Get Reading") {
                Task {
                    await viewModel.getReading(type: selectedType, question: question)
                }
            }
            .buttonStyle(.borderedProminent)
            
            // Display result
            if let result = viewModel.currentReading {
                FortuneResultView(result: result)
            }
        }
        .padding()
    }
}
```

### **Haptic Feedback:**
```swift
import UIKit

class HapticManager {
    static let shared = HapticManager()
    
    func cardDraw() {
        let impact = UIImpactFeedbackGenerator(style: .medium)
        impact.impactOccurred()
    }
    
    func readingComplete() {
        let notification = UINotificationFeedbackGenerator()
        notification.notificationOccurred(.success)
    }
    
    func error() {
        let notification = UINotificationFeedbackGenerator()
        notification.notificationOccurred(.error)
    }
}
```

## 🔐 **iOS Security Features**

### **1. Biometric Authentication:**
```swift
import LocalAuthentication

class BiometricAuth {
    func authenticateUser() async -> Bool {
        let context = LAContext()
        var error: NSError?
        
        guard context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error) else {
            return false
        }
        
        do {
            let result = try await context.evaluatePolicy(
                .deviceOwnerAuthenticationWithBiometrics,
                localizedReason: "Authenticate to access your fortune readings"
            )
            return result
        } catch {
            return false
        }
    }
}
```

### **2. Keychain Storage:**
```swift
import Security

class KeychainManager {
    func saveToken(_ token: String) {
        let data = token.data(using: .utf8)!
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrAccount as String: "fortune_token",
            kSecValueData as String: data
        ]
        SecItemDelete(query as CFDictionary)
        SecItemAdd(query as CFDictionary, nil)
    }
    
    func getToken() -> String? {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrAccount as String: "fortune_token",
            kSecReturnData as String: true
        ]
        
        var result: AnyObject?
        let status = SecItemCopyMatching(query as CFDictionary, &result)
        
        if status == errSecSuccess,
           let data = result as? Data,
           let token = String(data: data, encoding: .utf8) {
            return token
        }
        return nil
    }
}
```

## 📈 **iOS Analytics & Monitoring**

### **1. User Journey Tracking:**
```swift
class AnalyticsManager {
    func trackReadingStarted(type: FortuneType) {
        // Track reading initiation
        Analytics.logEvent("reading_started", parameters: [
            "type": type.rawValue,
            "timestamp": Date().timeIntervalSince1970
        ])
    }
    
    func trackReadingCompleted(type: FortuneType, aiEnhanced: Bool) {
        // Track reading completion
        Analytics.logEvent("reading_completed", parameters: [
            "type": type.rawValue,
            "ai_enhanced": aiEnhanced,
            "timestamp": Date().timeIntervalSince1970
        ])
    }
}
```

### **2. Performance Monitoring:**
```swift
class PerformanceMonitor {
    func trackAPICall<T>(_ operation: () async throws -> T) async throws -> T {
        let startTime = Date()
        let result = try await operation()
        let duration = Date().timeIntervalSince(startTime)
        
        Analytics.logEvent("api_call_duration", parameters: [
            "duration": duration,
            "timestamp": startTime.timeIntervalSince1970
        ])
        
        return result
    }
}
```

## 🚀 **Production Deployment**

### **1. iOS Server Deployment:**
```bash
# Build for production
npm run ios:build

# Start production server
npm run ios:start

# Or with PM2
pm2 start dist/index.ios.js --name "fortune-ios-api"
```

### **2. iOS App Store Preparation:**
```swift
// App Store configuration
struct AppStoreConfig {
    static let appID = "1234567890"
    static let inAppPurchases = [
        "com.fortuneapp.premium.monthly": "Premium Monthly",
        "com.fortuneapp.premium.yearly": "Premium Yearly",
        "com.fortuneapp.pro.monthly": "Pro Monthly",
        "com.fortuneapp.pro.yearly": "Pro Yearly"
    ]
}
```

Your Fortune App is now **iOS-ready** with clean, production-quality code optimized for mobile development! 🍎✨














