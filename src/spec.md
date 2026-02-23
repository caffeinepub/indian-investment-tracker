# Indian Investment Tracker - AI-Powered App

## Current State

New project. No existing codebase.

## Requested Changes (Diff)

### Add

**Authentication & Security**
- Mobile number-based authentication with OTP verification
- 4-digit PIN login after initial OTP verification
- Secure session management with encrypted data storage

**Profile Management**
- First-time user profile creation flow (name, DOB, email, phone)
- Profile editing capabilities
- Nominee details management (name, relationship, contact)
- Address management (permanent and temporary addresses)

**DigiLocker Integration**
- Integration with DigiLocker India API
- Aadhaar verification and data fetch
- PAN verification and data fetch
- Automatic investment details fetch post-PAN verification (where available)

**Investment Tracking System**
- Support for 20+ investment categories:
  - National Savings Schemes
  - Pension Schemes (Private, NPS)
  - ULIP
  - Debt Funds
  - Senior Citizen Savings Scheme
  - Real Estate
  - Sovereign Gold Bonds / Silver Bonds
  - PPF
  - Equity (Mutual Funds, Stocks, Bonds)
  - Post Office Schemes
  - Fixed Deposits (Bank, Corporate)
  - Chits
  - Other Investments
- Manual investment entry (add, edit, delete)
- Document upload for investment proof
- Investment value tracking (invested amount, current value, P/L)

**Dashboard Analytics**
- Total portfolio value in INR (₹)
- Total invested amount
- Current value
- Profit/Loss calculation
- Investment category breakdown with pie chart/graph visualization

**AI-Powered Features**
- Automatic investment categorization
- Portfolio diversification suggestions
- Risk level analysis
- Investment insights and summaries

**Navigation**
- Sidebar menu with sections:
  - Profile
  - Nominee Details
  - Address
  - Investment Categories

### Modify

N/A (new project)

### Remove

N/A (new project)

## Implementation Plan

**1. Backend (Motoko)**
- User authentication system with OTP and PIN management
- User profile CRUD operations
- Investment data model and CRUD operations
- Document storage integration
- DigiLocker API integration via HTTP outcalls
- AI analysis endpoints for:
  - Investment categorization
  - Risk assessment
  - Portfolio insights
  - Diversification recommendations
- Secure data encryption for sensitive information
- INR currency calculations and P/L tracking

**2. Frontend (React + TypeScript + Tailwind)**
- Login flow:
  - Mobile number input screen
  - OTP verification screen
  - PIN setup (first time) / PIN login screen
- First-time profile creation form
- Dashboard with:
  - Portfolio summary cards
  - Pie chart for category breakdown
  - P/L indicators
  - AI insights display
- Sidebar navigation
- Profile management pages:
  - Personal details
  - Nominee details
  - Address details
- Investment management:
  - Category-wise investment listing
  - Add/Edit/Delete investment forms
  - Document upload interface
- DigiLocker integration UI:
  - Aadhaar verification flow
  - PAN verification flow
  - Consent screens

**3. Components**
- Authorization for user access control
- Blob storage for investment documents
- HTTP outcalls for DigiLocker and external financial APIs

**4. Data Security**
- All sensitive data encrypted at rest
- Secure PIN hashing
- OTP expiry management
- Session token management

## UX Notes

- All currency displayed in INR (₹) only
- Mobile-first responsive design
- Simple, clean interface for Indian users
- Clear visual indicators for profit (green) and loss (red)
- Progressive disclosure: collect critical info first, then optional details
- Accessibility: support for Hindi and English
- Loading states during DigiLocker verification
- Clear error messages for failed verifications
- Confirmation dialogs for delete operations
- Auto-save for form inputs
- Offline capability for viewing existing data (read-only)
