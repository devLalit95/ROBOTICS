# Development Rules - Smart Scholarship Eligibility Assistant

## 1. Technology Stack Rules

### 1.1 Frontend Rules
- **Framework**: React.js + Vite (mandatory)
- **UI Library**: Material UI + Tailwind CSS (mandatory)
- **Router**: React Router (mandatory)
- **HTTP Client**: Axios (mandatory)
- **Design System**: MUST follow design.md specifications exclusively
- **Icons**: Lucide Icons ONLY (no other icon libraries)
- **Font**: Inter font family ONLY

### 1.2 Backend Rules
- **Main Backend**: Spring Boot (mandatory)
- **Security**: JWT-based authentication (mandatory)
- **Database**: PostgreSQL (mandatory)
- **ORM**: Spring Data JPA + Hibernate (mandatory)
- **Validation**: Bean Validation (mandatory)

### 1.3 AI/RAG Service Rules
- **Framework**: Python + FastAPI (mandatory)
- **Vector Database**: Qdrant (mandatory)
- **LLM API**: Gemini API (mandatory - as specified by user)
- **Document Processing**: PyMuPDF for PDF extraction (mandatory)
- **Embeddings**: Sentence Transformers (mandatory)
- **Data Validation**: Pydantic (mandatory)

### 1.4 RPA Rules
- **RPA Platform**: UiPath (mandatory)
- **Target**: Simulated scholarship portal (for prototype)
- **Error Handling**: Must log all errors, never fail silently

### 1.5 Optional Components
- **Redis**: Optional for caching (not required for initial prototype)
- **Decision**: Add Redis only if performance requires it

## 2. Design System Rules (from design.md)

### 2.1 Color Usage Rules
- **MUST** use CSS variables from design.md §3.2
- **NEVER** hardcode hex values in components
- **MUST** support both light and dark themes
- **Semantic colors only**: primary, ai, success, warning, error, info
- **NO** gradients except single subtle background on login page
- **NO** neon or saturated accent colors

### 2.2 Typography Rules
- **Font**: Inter ONLY (no secondary fonts)
- **MUST** use font-size tokens from design.md §4
- **NO** arbitrary font sizes
- **Line heights**: tight (1.2), normal (1.5), relaxed (1.7) ONLY
- **Font weights**: regular (400), medium (500), semibold (600), bold (700) ONLY

### 2.3 Spacing Rules
- **Base unit**: 4px
- **MUST** use spacing tokens from design.md §5
- **NO** arbitrary pixel values for margin/padding
- **Spacing tokens**: --space-1 (4px) through --space-24 (96px)

### 2.4 Component Rules
- **Naming**: PascalCase, noun-first, domain-prefixed
- **Examples**: ScholarshipCard, EligibilityCard, AIMessage, SourceCard
- **NO** generic names: Card2, Wrapper, Box, Item
- **MUST** reuse existing components before creating new ones
- **Material UI override**: MUST override MUI theme with design.md tokens

### 2.5 Layout Rules
- **Desktop**: Persistent left sidebar (264px) + top bar + content
- **Tablet**: Collapsed sidebar (72px) + overlay on tap
- **Mobile**: Slide-in drawer from top bar
- **Container max-width**: 1280px (except data-dense admin tables)
- **Grid**: 12-column desktop, 8-column tablet, 4-column mobile

### 2.6 Accessibility Rules
- **WCAG 2.1 AA**: Minimum requirement
- **Color contrast**: 4.5:1 for text, 3:1 for UI components
- **Keyboard navigation**: All elements reachable via Tab
- **Focus states**: Visible on every focusable element
- **ARIA labels**: Required for icon-only buttons
- **Touch targets**: Minimum 40×40px on mobile
- **Reduced motion**: Must respect prefers-reduced-motion

### 2.7 Animation Rules
- **Durations**: fast (120ms), normal (200ms), slow (300ms) ONLY
- **NO** scroll-triggered animations
- **NO** random animations
- **Loading**: Skeleton for page loads, spinner for actions <2s
- **AI responses**: Stream text, no fade/slide wrapper

## 3. Development Workflow Rules

### 3.1 File Structure Rules
```
src/
├── components/
│   ├── ui/              # Generic primitives (Button, Input, Modal)
│   ├── navigation/      # Navbar, Sidebar, Breadcrumbs, Tabs
│   ├── scholarship/     # ScholarshipCard, ScholarshipFilters
│   ├── eligibility/     # EligibilityCard, RuleBuilder, WhatIfSimulator
│   ├── ai/              # AIMessage, SourceCard, AssistantPanel
│   ├── documents/       # DocumentCard, FileUpload
│   └── application/     # ApplicationTimeline, AutomationStepRow
├── pages/
├── layouts/             # AppShell, AuthLayout
├── hooks/
├── services/            # API modules
├── store/
├── utils/
├── styles/
│   ├── globals.css
│   ├── tokens.css
│   └── components.css
└── assets/
```

### 3.2 Component Development Rules
1. **Check existing components first** - never duplicate
2. **Follow design.md specifications** - no visual decisions without reference
3. **Use CSS variables** - never hardcode values
4. **Implement all states** - loading, error, empty, hover, focus, disabled
5. **Test accessibility** - keyboard nav, screen reader, contrast
6. **Test responsive** - all 5 breakpoints (mobile, tablet, laptop, desktop, large desktop)
7. **Use Lucide Icons** - 1.5px stroke, consistent sizes
8. **Add proper ARIA** - landmarks, labels, live regions

### 3.3 API Development Rules
1. **RESTful design** - proper HTTP methods, status codes
2. **JWT authentication** - all protected endpoints
3. **Input validation** - Bean Validation on backend
4. **Error handling** - Never expose stack traces
5. **Pagination** - For list endpoints
6. **Rate limiting** - Consider for production
7. **CORS** - Configure properly for frontend

### 3.4 AI/RAG Development Rules
1. **RAG pipeline**: Query → Embedding → Qdrant Search → Context → LLM
2. **Source transparency**: Always show source documents
3. **AI labeling**: Mark AI-generated content clearly
4. **Rule engine**: Use deterministic rules where possible
5. **Gemini API**: Use for LLM operations
6. **Error handling**: Graceful degradation when AI unavailable
7. **Context management**: Never exceed token limits

### 3.5 Database Rules
1. **PostgreSQL only** - no other databases
2. **Schema migration** - Use Flyway or similar
3. **Indexing** - Proper indexes on query columns
4. **Relations** - Use JPA relationships properly
5. **Transactions** - Proper @Transactional boundaries
6. **Connection pooling** - Configure HikariCP

### 3.6 RPA Development Rules
1. **Simulated portal** - Use for prototype, not real government sites
2. **Error logging** - Log every failure
3. **Retry logic** - Implement for transient failures
4. **Status reporting** - Real-time step-by-step status
5. **Data validation** - Validate before form filling

## 4. Code Quality Rules

### 4.1 General Rules
- **Modular architecture** - Clear separation of concerns
- **DRY principle** - Don't repeat yourself
- **SOLID principles** - Follow for backend services
- **Clean code** - Meaningful names, small functions
- **Comments** - Only for "why", not "what"
- **Type safety** - Use TypeScript where applicable

### 4.2 Frontend Rules
- **Functional components** - No class components
- **Hooks** - Use React hooks for state/effects
- **Props validation** - Use PropTypes or TypeScript
- **State management** - Use Context API or Redux as needed
- **Error boundaries** - Implement for route-level error handling
- **Code splitting** - Use React.lazy for large components

### 4.3 Backend Rules
- **Service layer** - Separate business logic from controllers
- **Repository pattern** - Use Spring Data JPA repositories
- **DTOs** - Use for API request/response
- **Exception handling** - Global exception handler
- **Logging** - Use SLF4J with proper levels
- **Configuration** - Use Spring Boot @ConfigurationProperties

### 4.4 AI Service Rules
- **Async operations** - Use FastAPI async for I/O operations
- **Type hints** - Use Python type hints
- **Environment variables** - Use for API keys and configs
- **Error handling** - Proper exception handling
- **Logging** - Use Python logging module
- **Testing** - Unit tests for core logic

## 5. Testing Rules

### 5.1 Frontend Testing
- **Unit tests**: Jest + React Testing Library
- **Component tests**: Test user interactions
- **Integration tests**: Critical user flows
- **Accessibility tests**: Axe-core or similar
- **Performance tests**: Lighthouse CI

### 5.2 Backend Testing
- **Unit tests**: JUnit 5 for service layer
- **Integration tests**: @SpringBootTest for API endpoints
- **Repository tests**: @DataJpaTest for database
- **Security tests**: Test authentication/authorization

### 5.3 AI Service Testing
- **Unit tests**: Pytest for core logic
- **Integration tests**: Test with mock Qdrant/LLM
- **Performance tests**: Measure RAG response times

## 6. Security Rules

### 6.1 Authentication & Authorization
- **JWT tokens**: Secure storage, proper expiration
- **Password hashing**: BCrypt or Argon2
- **Role-based access**: STUDENT, ADMIN roles
- **Session management**: Proper logout, token refresh

### 6.2 Data Protection
- **Input validation**: Both frontend and backend
- **SQL injection prevention**: Use parameterized queries
- **XSS prevention**: Proper output encoding
- **CSRF protection**: Implement for state-changing operations
- **File uploads**: Validate type, size, content

### 6.3 API Security
- **HTTPS**: Required in production
- **Rate limiting**: Prevent abuse
- **CORS**: Restrict to frontend domain
- **API keys**: Never expose in frontend code
- **Sensitive data**: Never log PII

## 7. Documentation Rules

### 7.1 Code Documentation
- **API docs**: OpenAPI/Swagger for backend
- **Component docs**: JSDoc for React components
- **README**: Project setup, installation, usage
- **Changelog**: Track significant changes

### 7.2 Process Documentation
- **Update process.md**: Track all implemented modules
- **Document decisions**: Record architectural decisions
- **Known issues**: Track and document bugs

## 8. Deployment Rules

### 8.1 Environment Rules
- **Development**: Local setup with Docker Compose
- **Staging**: Mirror production configuration
- **Production**: Proper secrets management
- **Database**: Proper backup strategy

### 8.2 CI/CD Rules
- **Version control**: Git with proper branching
- **Pipeline**: Automated testing on PR
- **Build**: Docker images for all services
- **Deployment**: Zero-downtime deployments

## 9. Anti-Patterns (from design.md §39)

### 9.1 Visual Anti-Patterns
- **NEVER** use colors outside the token list
- **NEVER** introduce new border-radius values
- **NEVER** add excessive gradients
- **NEVER** use glassmorphism
- **NEVER** stack multiple shadow levels
- **NEVER** mix icon libraries (Lucide ONLY)
- **NEVER** use emoji as functional UI icons
- **NEVER** add decoration without purpose

### 9.2 Technical Anti-Patterns
- **NEVER** hardcode configuration values
- **NEVER** expose API keys in code
- **NEVER** ignore error handling
- **NEVER** skip accessibility
- **NEVER** deploy without testing
- **NEVER** commit sensitive data
- **NEVER** use deprecated libraries

## 10. Quality Checklist (from design.md §40)

Before marking any component/page complete:

- [ ] Visual hierarchy - one clear primary action
- [ ] Typography - only tokens from design.md §4
- [ ] Spacing - only tokens from design.md §5
- [ ] Alignment - grid-aligned, consistent gutters
- [ ] Color consistency - only tokens from design.md §3
- [ ] Responsive behavior - all 5 breakpoints verified
- [ ] Accessibility - keyboard nav, contrast, ARIA labels
- [ ] Loading states - skeleton or spinner implemented
- [ ] Error states - plain-language message + recovery action
- [ ] Empty states - icon + message + action present
- [ ] Hover states - defined for all interactive elements
- [ ] Focus states - visible on all focusable elements
- [ ] Disabled states - visually distinct, aria-disabled set
- [ ] Interaction feedback - button/loading/success feedback
- [ ] Mobile usability - tap targets ≥ 40px
- [ ] Data density - tables/lists legible
- [ ] Component consistency - reused existing component
- [ ] AI source transparency - AI content labeled, sources shown

## 11. Mandatory Implementation Order

### Phase 1: Foundation
1. Project setup (React + Vite, Spring Boot, FastAPI)
2. Design system implementation (tokens.css, globals.css)
3. Database schema setup
4. Authentication system
5. Basic UI components (Button, Input, Modal, Card)

### Phase 2: Core Features
6. User registration and login
7. Student profile management
8. Scholarship data structure
9. Scholarship listing page
10. Scholarship details page

### Phase 3: AI/RAG Integration
11. Document upload and processing
12. Qdrant integration
13. RAG pipeline implementation
14. AI assistant interface
15. Gemini API integration

### Phase 4: Eligibility Engine
16. Eligibility rule engine
17. Eligibility checker interface
18. Eligibility results display
19. What-if simulator

### Phase 5: Application & RPA
20. Application preparation
21. Document management
22. RPA workflow setup
23. RPA integration

### Phase 6: Admin Features
24. Admin dashboard
25. Scholarship management
26. Rule management
27. User management
28. Audit logging

### Phase 7: Polish
29. Notifications system
30. Settings page
31. Performance optimization
32. Comprehensive testing
33. Documentation

## 12. Review Process

### 12.1 Code Review Requirements
- All code must be reviewed before merging
- Check against design.md specifications
- Check against rules.md
- Verify accessibility compliance
- Verify responsive behavior
- Test all error states

### 12.2 Design Review Requirements
- Visual consistency with design.md
- Component reuse verification
- Token usage verification
- Accessibility verification
- Responsive behavior verification

## 13. Emergency Rules

### 13.1 When Design Conflicts
- **ALWAYS** refer to design.md as the source of truth
- If design.md is ambiguous, create a design issue
- Never make independent visual decisions

### 13.2 When Requirements Conflict
- **ALWAYS** refer to SOFTWARE REQUIREMENTS_Robotics.md
- If requirements are ambiguous, clarify with stakeholders
- Never assume requirements

### 13.3 When Security Concerns Arise
- **IMMEDIATELY** stop and assess
- Never ship with known security issues
- Follow security best practices
- Document security decisions

## 14. Success Criteria

A module is considered complete when:
1. All functional requirements are met
2. All design.md specifications are followed
3. All rules.md rules are followed
4. All accessibility requirements are met
5. All responsive breakpoints work
6. All error states are handled
7. All loading states are implemented
8. Tests are written and passing
9. Code is reviewed and approved
10. Documentation is updated

---

**Last Updated**: 2025-09-23
**Version**: 1.0
**Status**: Active
