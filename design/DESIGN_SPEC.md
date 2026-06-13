# NightTicker App - Design Specification

## Brand Identity

### Core Values
- **검색 품질**: 3초 안에 원하는 종목 찾기
- **숫자 가독성**: 가격과 등락률이 즉시 보여야 함
- **단순함**: 금융 정보 서비스답게 깔끔하고 신뢰감 있게

### Color Palette

```
Primary Background:  #0A1628 (Deep Navy)
Secondary Background: #0F1F35 (Navy)
Card Background:     #152238 (Light Navy)

Text Primary:        #FFFFFF
Text Secondary:      #94A3B8 (Slate 400)
Text Muted:          #64748B (Slate 500)

Accent Green:        #22C55E (상승)
Accent Red:          #EF4444 (하락)
Accent Gold:         #F59E0B (강조/별)
Accent Blue:         #3B82F6 (링크/버튼)
```

### Typography

```
Font Family: System Default (San Francisco / Roboto)

Heading:     Bold, 24-32px
Subheading:  SemiBold, 18-20px
Body:        Regular, 14-16px
Caption:     Regular, 12px
Price:       Bold, 20-28px (숫자 강조)
Change:      SemiBold, 14-16px
```

---

## 1. App Icon (1024x1024)

### Concept
달(Night) + 상승 차트 라인 = NightTicker의 핵심 가치

### Design Elements
```
┌────────────────────────────┐
│                            │
│    ◗                       │  <- 초승달 (우상단)
│      ╱                     │
│     ╱                      │
│    ╱                       │  <- 상승 차트 라인 (그린 또는 화이트)
│   ╱                        │
│  •                         │  <- 시작점
│                            │
└────────────────────────────┘
Background: #0A1628 (Deep Navy)
Moon: #FFFFFF or #F59E0B (Gold)
Chart Line: #22C55E (Green) or #FFFFFF
```

### Specifications
- **Size**: 1024x1024 px
- **Format**: PNG (transparent not required)
- **Safe Zone**: 중앙 66% 영역에 핵심 요소 배치
- **Corner Radius**: 시스템이 자동 적용

### Files to Generate
1. `icon.png` - 1024x1024, 정사각형 아이콘
2. `adaptive-icon.png` - 1024x1024, 전경 (달+차트만, 투명 배경)
3. `adaptive-icon-background.png` - 배경색 #0A1628

### Style Guidelines
- 라인 두께: 40-60px (1024 기준)
- 달 크기: 전체의 15-20%
- 차트 라인: 45도 각도 상승
- 텍스트 없음 (심볼만)

---

## 2. Splash Screen

### Design
```
┌─────────────────────────────────┐
│                                 │
│                                 │
│                                 │
│          [App Icon]             │  <- 200x200 정도
│                                 │
│        NightTicker              │  <- 로고 텍스트 (선택)
│                                 │
│                                 │
│                                 │
└─────────────────────────────────┘
Background: #0A1628
```

### Specifications
- **Size**: 1284x2778 px (기준, 리사이즈 가능)
- **Icon Size**: 중앙 200x200
- **Text**: Optional, "NightTicker" in white, 24px
- **Animation**: None (빠른 로딩 우선)

### File
- `splash.png`

---

## 3. Store Screenshots (6장)

### Layout Template
```
┌─────────────────────────────────┐
│  ┌─────────────────────────┐   │
│  │     HEADLINE TEXT       │   │  <- 40px, Bold, White
│  └─────────────────────────┘   │
│                                 │
│  ┌─────────────────────────┐   │
│  │                         │   │
│  │   [Phone Mockup with    │   │  <- 실제 앱 화면
│  │    App Screenshot]      │   │
│  │                         │   │
│  └─────────────────────────┘   │
│                                 │
└─────────────────────────────────┘
Background: Gradient #0A1628 → #152238
```

### Screenshot Contents

#### 1. Home (Watchlist)
- **KO**: "내 관심 종목, 한눈에"
- **EN**: "Your Watchlist at a Glance"
- **Content**: 홈 화면 - 즐겨찾기 종목 리스트

#### 2. Search
- **KO**: "3초 안에 찾기"
- **EN**: "Find in 3 Seconds"
- **Content**: 검색 화면 - "애플" 검색 결과

#### 3. Ranking (Gainers)
- **KO**: "오늘의 상승 TOP"
- **EN**: "Today's Top Gainers"
- **Content**: 랭킹 화면 - 상승 탭 선택

#### 4. Ranking (Losers)
- **KO**: "오늘의 하락 TOP"
- **EN**: "Today's Top Losers"
- **Content**: 랭킹 화면 - 하락 탭 선택

#### 5. Stock Detail
- **KO**: "실시간 시세 확인"
- **EN**: "Real-time Prices"
- **Content**: Apple 종목 상세 페이지

#### 6. Multi-language
- **KO**: "6개 언어 지원"
- **EN**: "6 Languages Supported"
- **Content**: 언어 설정 화면 or 다국어 비교

### Specifications
- **Size**: 1080x1920 (Phone Portrait)
- **Device Frame**: Pixel 7 or Galaxy S23 (optional)
- **Format**: PNG or JPEG

---

## 4. Feature Graphic (1024x500)

### Design
```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│   [Icon]  NightTicker                                   │
│                                                         │
│   야간 · 주말 · 휴일                                     │
│   글로벌 시세를 빠르게                                   │
│                                                         │
│                                    [Phone Mockup]       │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Specifications
- **Size**: 1024x500 px
- **Background**: Gradient #0A1628 → #0F1F35
- **Left Side**: Icon + App Name + Tagline
- **Right Side**: Phone mockup with app (optional)

### Text
- **App Name**: "NightTicker" - 48px, Bold, White
- **Tagline KO**: "야간 · 주말 · 휴일 / 글로벌 시세를 빠르게"
- **Tagline EN**: "Night · Weekend · Holiday / Global Markets, Fast"

---

## 5. Design Assets Checklist

### Required Files
```
/design/assets/
├── icon.png                    (1024x1024)
├── adaptive-icon.png           (1024x1024, foreground)
├── adaptive-icon-background.png (배경색)
├── splash.png                  (1284x2778)
├── feature-graphic.png         (1024x500)
├── screenshots/
│   ├── ko/
│   │   ├── 01-home.png
│   │   ├── 02-search.png
│   │   ├── 03-gainers.png
│   │   ├── 04-losers.png
│   │   ├── 05-detail.png
│   │   └── 06-languages.png
│   └── en/
│       ├── 01-home.png
│       ├── 02-search.png
│       ├── 03-gainers.png
│       ├── 04-losers.png
│       ├── 05-detail.png
│       └── 06-languages.png
```

---

## 6. Design Tools Recommendation

1. **Figma** - 아이콘, UI 목업
2. **Canva** - 스토어 스크린샷, Feature Graphic
3. **Shots.so** - 폰 목업 생성
4. **Screely** - 스크린샷 프레임

---

## Notes

- 모든 텍스트는 다크 배경에 화이트로 선명하게
- 숫자(가격, 등락률)는 항상 큰 사이즈로
- 상승은 Green(#22C55E), 하락은 Red(#EF4444)
- 글로벌 시장 앱이므로 플래그 이모지 활용
