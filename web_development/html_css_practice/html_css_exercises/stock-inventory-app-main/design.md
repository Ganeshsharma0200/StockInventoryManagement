# Stock Inventory Pro - Design Plan

## Overview
A professional stock inventory management mobile app for small businesses with role-based access, product management, stock tracking, and analytics. Designed for iOS and Android with mobile-first, one-handed usage in portrait orientation (9:16).

## Design Principles
- **Professional & Clean**: Minimal visual clutter, clear hierarchy
- **Mobile-First**: Optimized for portrait orientation, one-handed usage
- **Accessibility**: Large touch targets, readable typography, high contrast
- **iOS-Native Feel**: Follows Apple Human Interface Guidelines (HIG)
- **Business-Focused**: Data-driven, clear metrics, actionable insights

## Color Palette
- **Primary Blue**: #0A7EA4 (Trust, professionalism)
- **Accent Green**: #10B981 (Success, positive actions)
- **Warning Orange**: #F59E0B (Low stock alerts)
- **Error Red**: #EF4444 (Critical alerts)
- **Background**: #FFFFFF (Light), #151718 (Dark)
- **Surface**: #F5F5F5 (Light), #1E2022 (Dark)
- **Text Primary**: #11181C (Light), #ECEDEE (Dark)
- **Text Secondary**: #687076 (Light), #9BA1A6 (Dark)
- **Border**: #E5E7EB (Light), #334155 (Dark)

## Screen List

### Authentication Screens
1. **Login Screen**
   - Email/username input
   - Password input
   - "Remember Me" toggle
   - Login button
   - Error messaging
   - Branding/logo at top

2. **Onboarding Screen**
   - Welcome message
   - App features overview (3-4 slides)
   - "Get Started" button
   - Skip option

### Admin Screens
3. **Dashboard (Admin)**
   - Key metrics cards:
     * Total Products
     * Total Stock Value
     * Low Stock Items Count
   - Quick action buttons (Add Product, Stock IN/OUT)
   - Charts section:
     * Stock Value Overview (pie/bar chart)
     * Fast Moving Products (bar chart)
     * Low Stock Items (list)
   - Refresh/sync button

4. **Products List**
   - Search bar (name/SKU)
   - Filter buttons (Category, Stock Level)
   - Product cards with:
     * Product name
     * SKU/Barcode
     * Current quantity
     * Stock status (In Stock/Low Stock)
     * Price info
   - Add Product button (FAB or top button)
   - Pull-to-refresh

5. **Add/Edit Product**
   - Form fields:
     * Product Name (required)
     * Barcode/SKU (required)
     * Category (dropdown)
     * Supplier Name
     * Purchase Price
     * Selling Price
     * Quantity Available
   - Save/Cancel buttons
   - Delete button (edit mode only)

6. **Stock Management**
   - Two tabs: "Stock IN" / "Stock OUT"
   - Stock IN tab:
     * Product selector
     * Quantity input
     * Supplier (optional)
     * Notes field
     * Submit button
   - Stock OUT tab:
     * Product selector
     * Quantity input
     * Reason (dropdown: Sale, Damage, Return, etc.)
     * Notes field
     * Submit button
   - Recent movements list below

7. **Stock Movement History**
   - List of all movements:
     * Date & time
     * Product name
     * IN/OUT indicator
     * Quantity
     * User name
     * Reason/Notes
   - Filter by date range
   - Filter by product
   - Export option

8. **Reports**
   - Report type selector (Daily, Weekly, Monthly)
   - Date range picker
   - Report preview with:
     * Total movements
     * Total IN quantity
     * Total OUT quantity
     * Stock value changes
   - Export buttons (PDF, Excel)

9. **Staff Management**
   - List of staff members:
     * Name
     * Email
     * Role
     * Status (Active/Inactive)
   - Add Staff button
   - Edit/Delete options
   - View activity log

10. **Settings (Admin)**
    - App settings:
      * Business name
      * Low stock threshold (default 10)
      * Currency
    - User preferences:
      * Theme (Light/Dark)
      * Notifications toggle
      * Language
    - Logout button

### Staff Screens
11. **Dashboard (Staff)**
    - Limited metrics:
      * Total Products
      * Low Stock Items Count
    - Quick action buttons (Stock IN, Stock OUT)
    - Recent movements list
    - No edit/delete permissions

12. **Products List (Staff)**
    - View-only products list
    - Search and filter available
    - Cannot add/edit/delete products

13. **Stock IN/OUT (Staff)**
    - Same as admin but cannot view other staff's movements
    - Can only perform stock movements

14. **Reports (Staff)**
    - View-only reports
    - Limited to own movements
    - Cannot export

15. **Settings (Staff)**
    - User preferences only:
      * Theme (Light/Dark)
      * Notifications toggle
      * Language
    - Logout button

## Key User Flows

### Admin Flow: Add Product
1. Admin taps "Add Product" button
2. Form screen opens with empty fields
3. Admin fills in product details
4. Admin taps "Save"
5. Product added to database
6. Success notification
7. Return to products list

### Admin Flow: Stock IN
1. Admin taps "Stock IN" button
2. Stock management screen opens (IN tab active)
3. Admin selects product from dropdown
4. Admin enters quantity
5. Admin enters optional supplier/notes
6. Admin taps "Submit"
7. Quantity updated in database
8. Movement recorded in history
9. Success notification
10. Return to dashboard

### Admin Flow: View Reports
1. Admin taps "Reports" tab
2. Report type selector shown
3. Admin selects "Weekly"
4. Date range picker appears
5. Admin selects date range
6. Report generated and displayed
7. Admin can export to PDF or Excel
8. File downloaded/shared

### Staff Flow: Stock OUT
1. Staff taps "Stock OUT" button
2. Stock management screen opens (OUT tab active)
3. Staff selects product from dropdown
4. Staff enters quantity
5. Staff selects reason (Sale, Damage, etc.)
6. Staff enters optional notes
7. Staff taps "Submit"
8. Quantity updated in database
9. Movement recorded in history
10. Success notification

## Navigation Structure

### Tab Bar (Bottom)
- **Home**: Dashboard
- **Products**: Products list
- **Stock**: Stock IN/OUT
- **Reports**: Reports & History
- **Settings**: App settings & profile

### Navigation Stack
- Each tab has its own stack
- Modal screens for forms (Add/Edit Product, Stock IN/OUT)
- Settings screen accessible from tab or header

## Typography
- **Heading 1** (32px, Bold): Screen titles
- **Heading 2** (24px, Semibold): Section titles
- **Heading 3** (18px, Semibold): Card titles
- **Body** (16px, Regular): Main text
- **Caption** (14px, Regular): Secondary text
- **Label** (12px, Semibold): Form labels, badges

## Spacing & Layout
- **Base unit**: 4px
- **Padding**: 16px (4 units) for screens, 12px for cards
- **Gap**: 8px (2 units) between elements
- **Border radius**: 12px for cards, 8px for buttons
- **Icon size**: 24px (standard), 32px (large), 16px (small)

## Interactive Elements
- **Buttons**: 48px minimum height, 16px horizontal padding
- **Input fields**: 48px height, 12px padding
- **List items**: 56px height, 16px padding
- **Cards**: 12px border radius, subtle shadow
- **Touch feedback**: Opacity change (0.7) on press

## Animations & Transitions
- **Screen transitions**: Slide from right (iOS style)
- **Button press**: Scale 0.97 + opacity change
- **List updates**: Fade in/out (200ms)
- **Modals**: Slide up from bottom
- **Charts**: Animate on load (400ms)

## Accessibility
- Minimum touch target: 48x48px
- Color contrast ratio: 4.5:1 for text
- Icon + text labels for all buttons
- Haptic feedback on important actions
- Support for system font sizes
- Dark mode support

## Responsive Design
- Portrait orientation (9:16 aspect ratio)
- One-handed usage priority
- Bottom navigation for easy thumb reach
- Large touch targets
- Readable text at arm's length
