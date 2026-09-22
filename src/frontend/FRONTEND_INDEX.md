# Frontend Repository Index

## Overview
This is an Angular-based mobile application called "Datalayer AI" built with Capacitor for cross-platform deployment (iOS/Android/Web). The app features AI chat functionality, VRM character integration, wallet management, and quest systems.

## Technology Stack

### Core Framework
- **Angular 20** - Main framework
- **TypeScript** - Programming language
- **Capacitor 7** - Cross-platform mobile framework
- **Ionic** - UI framework for mobile

### Key Dependencies
- **@pixiv/three-vrm** - VRM model rendering
- **Three.js** - 3D graphics library

- **@ngrx/store** - State management
- **Firebase** - Authentication, analytics, push notifications
- **LiveKit** - Real-time communication
- **Chart.js** - Data visualization
- **Swiper** - Touch slider
- **Bootstrap** - CSS framework

### Mobile Features
- **Capacitor Plugins**: Speech recognition, camera, file system, notifications
- **Deep linking** support
- **Push notifications**
- **Native device features**

## Project Structure

### Root Configuration Files
```
├── package.json              # Dependencies and scripts
├── angular.json              # Angular CLI configuration
├── capacitor.config.ts       # Capacitor configuration
├── tsconfig.json            # TypeScript configuration
├── firebase.json            # Firebase configuration
└── README.md                # Project documentation
```

### Source Code Structure (`src/`)

#### Main Application (`app/`)
```
├── app.component.*          # Root component
├── app.config.ts           # Application configuration
├── app.routes.ts           # Main routing configuration
├── core/                   # Core services and utilities
├── shared/                 # Shared components and utilities
└── views/                  # Feature modules
```

#### Core Module (`app/core/`)
```
├── services/
│   ├── auth.service.ts           # Authentication service
│   ├── data.service.ts           # Data management service
│   ├── loader.service.ts         # Loading state management
│   ├── network-rest.service.ts   # Network requests
│   ├── referral.service.ts       # Referral system
│   ├── storage.service.ts        # Local storage
│   └── chat-handler.service.ts   # Chat functionality
├── interfaces/
│   ├── event.ts                  # Event interfaces
│   ├── platform.ts               # Platform-specific interfaces
│   ├── quest.ts                  # Quest system interfaces
│   ├── referral.ts               # Referral interfaces
│   ├── reward.ts                 # Reward system interfaces
│   └── user.ts                   # User data interfaces
├── dto/                          # Data transfer objects
├── intercepter/                  # HTTP interceptors
└── +state/                       # NgRx state management
```

#### Shared Module (`app/shared/`)
```
├── components/
│   └── element/
│       ├── vrm-viewer/           # VRM model viewer component
│       ├── vrm-animation/        # VRM animation loader
│       ├── wallet-loader/        # Wallet loading component
│       ├── popular-agents/       # Popular AI agents
│       ├── referral/             # Referral components
│       ├── reward-content/       # Reward display
│       ├── country-code/         # Country code selector
│       ├── dialog/               # Dialog components
│       ├── error/                # Error display
│       ├── header/               # Header component
│       ├── ai-card/              # AI agent cards
│       ├── bottom-navigation/    # Bottom navigation
│       ├── chart/                # Chart components
│       └── connection-success/   # Connection success UI
├── services/                     # Shared services
├── pipes/                        # Custom pipes
├── utils/                        # Utility functions
└── +state/                       # Shared state
```

#### Feature Views (`app/views/`)
```
├── ai/                          # AI Chat & VRM Interface
│   ├── components/
│   │   ├── page/                # Page-level components
│   │   └── elements/            # UI elements

│   │       ├── user-message/        # User message display
│   │       ├── assistant-message/   # AI assistant messages
│   │       ├── chat-input/          # Chat input interface
│   │       ├── wallet-balance/      # Wallet balance display
│   │       ├── wallet-card/         # Wallet card component
│   │       ├── workflow-action/     # Workflow actions
│   │       ├── transfer-tx/         # Transfer transactions
│   │       ├── trending-token/      # Trending tokens
│   │       ├── task-card/           # Task cards
│   │       ├── to-do-card/          # Todo items
│   │       ├── tool-component/      # Tool components
│   │       ├── platform-insights/   # Platform analytics
│   │       ├── reminder-card/       # Reminder cards
│   │       ├── dialog-box/          # Dialog boxes
│   │       ├── host-container/      # Container components
│   │       ├── bottom-sheet-filter/ # Filter bottom sheets
│   │       └── agent-workflow-selector/ # Workflow selection
│   ├── services/                # AI-specific services
│   ├── state/                   # AI state management
│   ├── util/                    # AI utilities
│   ├── routes.ts                # AI routing
│   └── ai.component.*           # Main AI component
├── wallet/                      # Wallet management
├── quests/                      # Quest system
├── onboarding/                  # User onboarding
└── connection/                  # Connection management
```

#### Assets & Styling (`src/`)
```
├── assets/                      # Static assets
├── styles.scss                  # Global styles
├── colors.scss                  # Color variables
├── typography.scss              # Typography styles
└── spacing.scss                 # Spacing utilities
```

#### Environments (`src/environments/`)
```
├── environment.ts               # Development environment
├── environment.dev.ts           # Development configuration
├── environment.staging.ts       # Staging configuration
└── environment.prod.ts          # Production configuration
```

## Key Features

### 1. VRM Integration
- **VRM Viewer Component**: Advanced 3D VRM model rendering with Three.js
- **Lip Sync**: Real-time audio-driven lip synchronization
- **Animation Support**: VRM animation loading and playback
- **Expression Control**: Dynamic facial expression management

### 2. AI Chat System
- **Real-time Chat**: LiveKit integration for real-time communication
- **Message Components**: Structured message display for different types
- **Workflow Actions**: AI-powered workflow automation
- **Tool Integration**: Various AI tools and utilities

### 3. Wallet Management
- **Multi-chain Support**: Support for multiple blockchain networks
- **Balance Display**: Real-time wallet balance updates
- **Transaction History**: Transfer and swap transaction tracking
- **Token Management**: Trending tokens and token lists

### 4. Quest System
- **Quest Management**: User quest tracking and completion
- **Reward System**: Reward distribution and display
- **Progress Tracking**: Quest progress monitoring

### 5. Authentication & Security
- **Firebase Auth**: Phone and Google authentication
- **Token Management**: JWT token handling
- **Security Interceptors**: HTTP request security

### 6. Mobile Features
- **Push Notifications**: Firebase push notification integration
- **Speech Recognition**: Voice input capabilities
- **Deep Linking**: App deep linking support
- **Native Device Features**: Camera, file system, clipboard access

## State Management

### NgRx Store Structure
- **Hydration**: State persistence across app sessions
- **Clear State**: State cleanup utilities
- **Feature States**: Separate state management for each feature
- **Effects**: Side effect management for async operations

### Key State Slices
- **User State**: Authentication and user data
- **AI State**: Chat and AI interaction state
- **Wallet State**: Wallet and transaction data
- **Quest State**: Quest progress and rewards

## Routing Structure

### Main Routes
- `/auth` - Authentication and onboarding
- `/connection` - Connection management
- `/wallet` - Wallet interface
- `/quests` - Quest system
- `/ai` - AI chat and VRM interface

### Lazy Loading
All feature modules are lazy-loaded for optimal performance:
- Onboarding routes
- Connection routes
- Wallet routes
- Quest routes
- AI routes

## Development Workflow

### Environment Configuration
- **Development**: Local development with hot reload
- **Staging**: Staging environment for testing
- **Production**: Production deployment configuration

### Build Process
- **Development**: `ng serve` for local development
- **Build**: `ng build` for production builds
- **Mobile**: Capacitor sync for mobile deployment

### Mobile Deployment
- **Android**: Gradle build with Firebase integration
- **iOS**: Xcode build with native capabilities
- **Web**: Standard web deployment

## Key Components Deep Dive

### VRM Viewer Component
- **Advanced 3D Rendering**: Three.js-based VRM model display
- **Lip Sync Engine**: Real-time audio analysis and mouth movement
- **Camera Controls**: Orbit controls for model interaction
- **Animation System**: VRM animation loading and playback
- **Expression Management**: Dynamic facial expression control


- **Interactive Features**: Touch and gesture support

### AI Chat Interface
- **Real-time Messaging**: LiveKit-powered chat system
- **Message Types**: Support for various message formats
- **Workflow Integration**: AI-powered workflow automation
- **Tool Components**: Integrated AI tools and utilities

## Performance Optimizations

### Code Splitting
- Lazy-loaded feature modules
- Component-level code splitting
- Asset optimization

### Mobile Optimizations
- Capacitor native performance
- Touch-optimized interactions
- Battery-efficient rendering

### State Management
- NgRx for predictable state
- Selective state updates
- Memory leak prevention

## Security Features

### Authentication
- Firebase authentication
- JWT token management
- Secure HTTP interceptors

### Data Protection
- Encrypted storage
- Secure API communication
- Input validation

## Testing & Quality

### Testing Framework
- Jasmine for unit testing
- Karma for test running
- Angular testing utilities

### Code Quality
- TypeScript strict mode
- ESLint configuration
- Prettier formatting

## Deployment

### Web Deployment
- Angular build optimization
- Static asset serving
- CDN integration

### Mobile Deployment
- Capacitor build process
- Native platform builds
- App store deployment

## Monitoring & Analytics

### Error Tracking
- Sentry integration for error monitoring
- Performance tracking
- User analytics

### Firebase Analytics
- User behavior tracking
- Performance monitoring
- Crash reporting

This frontend repository represents a sophisticated mobile application with advanced AI integration, 3D/2D character rendering, and comprehensive wallet management capabilities, built with modern Angular practices and mobile-first design principles. 