# VyaparAgent AI - Architecture & Design Document

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Layer                              │
│                    (Web Browser / Client)                       │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                    ┌────────────┴─────────────┐
                    │   React Vite Frontend    │
                    │  (Port 5173)             │
                    └────────────┬─────────────┘
                                 │
                    HTTP/REST API (Port 5000)
                                 │
        ┌────────────────────────┴─────────────────────────┐
        │                                                  │
        │        Express.js Backend                       │
        │  ┌─────────────────────────────────┐            │
        │  │     Routing Layer               │            │
        │  │  - /api/agent                   │            │
        │  │  - /api/inventory               │            │
        │  │  - /api/orders                  │            │
        │  │  - /api/invoices                │            │
        │  │  - /api/analytics               │            │
        │  └─────────────────────────────────┘            │
        │            ↓                                    │
        │  ┌─────────────────────────────────┐            │
        │  │   Business Logic Layer          │            │
        │  │  - Services                     │            │
        │  │  - Controllers                  │            │
        │  │  - Middleware                   │            │
        │  └─────────────────────────────────┘            │
        │            ↓                                    │
        │  ┌─────────────────────────────────┐            │
        │  │    AI Agent Layer               │            │
        │  │  ┌──────────────────────────┐   │            │
        │  │  │  Google Gemini API       │   │            │
        │  │  │  - Function Calling      │   │            │
        │  │  │  - Tool Orchestration    │   │            │
        │  │  │  - Intent Detection      │   │            │
        │  │  └──────────────────────────┘   │            │
        │  └─────────────────────────────────┘            │
        │            ↓                                    │
        │  ┌─────────────────────────────────┐            │
        │  │   Database Layer (Prisma)       │            │
        │  │  - ORM mapping                  │            │
        │  │  - Query execution              │            │
        │  └─────────────────────────────────┘            │
        │                                                 │
        └─────────────────────────┬──────────────────────┘
                                  │
                    ┌─────────────┴──────────────┐
                    │                           │
                ┌───────────────┐        ┌──────────────┐
                │  MySQL        │        │ Google Cloud │
                │  Database     │        │ (Gemini API) │
                │  (Port 3306)  │        │              │
                └───────────────┘        └──────────────┘
```

## 🎯 Component Architecture

### Frontend Components Hierarchy

```
App
├── LandingPage
│   └── Hero + Features + Benefits
│
└── DashboardLayout
    ├── Sidebar
    │   └── Navigation Menu
    ├── TopNav
    │   └── Notifications + User Profile
    └── Pages
        ├── OperationsConsole (MAIN)
        │   ├── ChatBox
        │   └── ExecutionLogs
        ├── InventoryPage
        │   ├── ProductCards
        │   ├── SearchBar
        │   └── AddProductModal
        ├── OrdersPage
        │   └── OrderTable
        └── AnalyticsPage
            ├── StatCards
            ├── Charts
            └── Metrics
```

### Backend Services Architecture

```
routes/
├── agent.js → processBusinessRequest()
├── inventory.js → inventory CRUD
├── order.js → order management
├── invoice.js → invoice retrieval
└── analytics.js → analytics data

agents/
└── businessAgent.js
    ├── processBusinessRequest()
    ├── toolImplementations
    └── Gemini integration

services/
└── (Future expansion)

tools/
└── (Tool definitions)
```

## 🔄 Data Flow

### User Request → AI Response Flow

```
1. User Input
   └──> "Need 20 cement bags"
        └──> /api/agent/process

2. Backend Processing
   └──> businessAgent.processBusinessRequest()
        ├── Intent Detection (Gemini)
        ├── Tool Selection (Gemini Function Calling)
        └── Tool Execution (Sequential)

3. Tool Execution
   ├── checkInventory()
   │   └──> Query Database
   │        └──> Return stock data
   │
   ├── createOrder()
   │   └──> Insert into Orders
   │        └──> Update Inventory
   │
   ├── generateInvoice()
   │   └──> Create Invoice
   │        └──> Link to Order
   │
   ├── createLowStockAlert()
   │   └──> Check threshold
   │        └──> Create alert if needed
   │
   └── notifyOwner()
       └──> Send notification

4. Logging & Response
   ├── Save execution logs to database
   ├── Format response with status
   └── Send to frontend

5. Frontend Update
   └──> Display response + logs
        ├── Chat message
        ├── Execution timeline
        └── Real-time updates
```

## 📊 Database Schema

### Entity Relationships

```
Users (1) ──── (Many) Orders
                         │
                         ├──── (1) Invoices
                         └──── (Many) AgentLogs

Inventory (1) ──── (Many) Orders
                   (Many) LowStockAlerts
                   (Many) AgentLogs
```

### Key Tables

| Table | Purpose |
|-------|---------|
| users | Business owners |
| inventory | Product catalog |
| orders | Customer orders |
| invoices | Order invoices |
| agent_logs | AI execution history |
| low_stock_alerts | Stock alerts |

## 🤖 AI Agent Workflow

### Tool Orchestration Process

```
User Request
    │
    ├──> Gemini API
    │    ├── System Prompt
    │    ├── Tool Definitions
    │    └── User Prompt
    │
    ├──> Gemini Response
    │    ├── Reasoning
    │    └── Tool Calls Array
    │
    ├──> Tool Execution Engine
    │    ├── Parse tool calls
    │    ├── Validate parameters
    │    ├── Execute in sequence
    │    └── Collect results
    │
    ├──> Response Formatting
    │    ├── Format AI response
    │    ├── Build logs
    │    └── Create timeline
    │
    └──> Send to Frontend
         ├── Message
         ├── Logs
         └── Order ID
```

## 🎨 Frontend State Management

### Component State Strategy

```
AppContext
├── user → Current user data
├── notifications → Toast messages
├── loading → Global loading state
└── addNotification() → Helper function

Page-Level State
├── messages → Chat messages
├── inventory → Product list
├── orders → Order list
├── logs → Execution logs
└── selectedItem → Active selection
```

## 📈 Scalability Considerations

### Current: Single Server
- Works for small teams
- Simple deployment
- Easy debugging

### Future: Microservices
```
API Gateway
├── User Service
├── Inventory Service
├── Order Service
├── Invoice Service
└── Analytics Service
```

### Caching Strategy
- Redis for sessions
- Cache inventory lists
- Cache popular queries

### Database Optimization
- Indexes on frequently queried fields
- Pagination for large datasets
- Connection pooling

## 🔐 Security Architecture

### Authentication & Authorization
- JWT tokens (future)
- Rate limiting (future)
- CORS configuration

### Data Security
- Parameterized queries (Prisma handles)
- Environment variables for secrets
- HTTPS in production

### API Security
- Input validation
- Error handling
- Logging & monitoring

## 📊 Performance Architecture

### Frontend Optimization
- Code splitting with React Router
- Image optimization
- Lazy loading
- CSS-in-JS with Tailwind

### Backend Optimization
- Database query optimization
- Caching layer (Redis)
- Connection pooling
- Request compression

### API Optimization
- Pagination
- Filtering
- Sorting
- Response compression

## 🔄 Deployment Architecture

### Development
```
Developer → Git Push → Local Dev Server → Code Testing
```

### Production
```
Git → GitHub → CI/CD Pipeline → Build → Test → Deploy
    → Vercel (Frontend) + Render (Backend) → CDN + Database
```

## 📊 Monitoring & Logging Architecture

### Application Metrics
- Response times
- Error rates
- User actions
- Database queries

### Infrastructure Monitoring
- CPU/Memory usage
- Database connections
- API availability
- Error logs

### User Analytics
- Feature usage
- User flow
- Conversion funnel
- Performance metrics

---

**Architecture Last Updated: 2024**
