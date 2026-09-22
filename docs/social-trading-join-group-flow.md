# Social Trading - Join Group Flow Implementation

## Overview

Implemented a complete join group flow that appears after user signup and profile creation. The flow includes three screens:
1. **Join Group Screen** - Enter 6-digit invite code
2. **Join Existing Group Screen** - Browse and join public groups
3. **You're In Screen** - Confirmation with group details and members list

## Backend Changes

### 1. Invite Code Updates
- **Changed from 8 to 6 digits**: Updated `generateInviteCode()` function
- **All groups get invite codes**: Both public and private groups now have 6-digit alphanumeric invite codes
- **Updated schema**: Group model now enforces 6-character invite codes

### 2. New Endpoints

#### `POST /api/social-trading/groups/join-by-code`
- Join a group using a 6-digit invite code
- Returns group details and members list
- **Request Body:**
  ```json
  {
    "inviteCode": "ABC123"
  }
  ```

#### `GET /api/social-trading/groups/:groupId`
- Enhanced to return group details with members list
- **Response:**
  ```json
  {
    "group": { ... },
    "isMember": true,
    "members": [ ... ]
  }
  ```

#### `POST /api/social-trading/groups/:groupId/join`
- Enhanced to return group details and members list after joining

### 3. Default Group Initialization
- "Super OGs" group is created automatically with a 6-digit invite code
- Group is public and available for all users to join

## Frontend Changes

### 1. New Service: `SocialTradingService`
- Located: `src/app/core/services/social-trading.service.ts`
- Methods:
  - `getGroups()` - Get list of groups (filterable by type)
  - `getGroupById()` - Get group details with members
  - `joinGroupByInviteCode()` - Join using invite code
  - `joinGroup()` - Join by group ID
  - `leaveGroup()` - Leave a group
  - `createGroup()` - Create a new group

### 2. New Components

#### Join Group Component
- **Path**: `/auth/join-group`
- **File**: `src/app/views/onboarding/components/page/join-group/`
- **Features**:
  - 6-digit code input with visual display boxes
  - Custom keypad for entering code
  - "Join an existing group" button
  - Next button (enabled only when 6 digits entered)
  - Error handling for invalid codes

#### Join Existing Group Component
- **Path**: `/auth/join-existing-group`
- **File**: `src/app/views/onboarding/components/page/join-existing-group/`
- **Features**:
  - Lists all public groups
  - Shows group image, name, and member count
  - Click to join functionality
  - Loading and error states

#### You're In Component
- **Path**: `/auth/you-are-in`
- **File**: `src/app/views/onboarding/components/page/you-are-in/`
- **Features**:
  - Displays group image and name
  - Shows member count
  - Lists group members (non-clickable)
  - Next button to proceed to home

### 3. Routing Updates
- Added routes for all three new components in `onboarding/routes.ts`
- Updated navigation flow after profile creation to show join group screen

### 4. Navigation Flow
**Before**: Profile creation → Notification screen → Home
**After**: Profile creation → Join Group screen → (Join by code OR Browse groups) → You're In → Home

## User Flow

1. **User completes profile** → Redirected to `/auth/join-group`

2. **Join Group Screen**:
   - User can enter 6-digit invite code using keypad
   - OR click "Join an existing group" button
   - Next button enabled only when 6 digits entered

3. **If entering code**:
   - User enters code → Clicks Next
   - API validates code → Joins group
   - Redirects to "You're In" screen

4. **If browsing groups**:
   - User clicks "Join an existing group"
   - Sees list of public groups (including "Super OGs")
   - Clicks on a group → Joins → Redirects to "You're In" screen

5. **You're In Screen**:
   - Shows group details
   - Lists members
   - User clicks Next → Proceeds to home/notification flow

## Files Modified

### Backend
- `src/social-trading/src/utils/index.ts` - Updated invite code generation
- `src/social-trading/src/models/group.ts` - Updated schema for 6-digit codes
- `src/social-trading/src/api/groups/controller.ts` - Added join-by-code endpoint, enhanced responses
- `src/social-trading/src/api/groups/index.ts` - Added new route
- `src/social-trading/src/utils/initialize.ts` - Generate invite code for default group

### Frontend
- `src/app/core/services/social-trading.service.ts` - New service
- `src/app/core/services/network-rest.service.ts` - Added getHttpOptions helper
- `src/app/views/onboarding/routes.ts` - Added new routes
- `src/app/views/onboarding/components/page/create-account/create-account.component.ts` - Updated navigation
- `src/environments/environment.ts` - Added apiUrl
- New components:
  - `join-group/` (component, html, scss)
  - `join-existing-group/` (component, html, scss)
  - `you-are-in/` (component, html, scss)

## Testing

### Backend API Testing
```bash
# Join by invite code
curl -X POST https://backend.staging.casho.co/api/social-trading/groups/join-by-code \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"inviteCode": "ABC123"}'

# Get public groups
curl https://backend.staging.casho.co/api/social-trading/groups?type=public \
  -H "Authorization: Bearer YOUR_TOKEN"

# Join group by ID
curl -X POST https://backend.staging.casho.co/api/social-trading/groups/GROUP_ID/join \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Frontend Testing
1. Complete signup and profile creation
2. Verify redirect to join group screen
3. Test entering invite code
4. Test browsing and joining public groups
5. Verify "You're In" screen displays correctly
6. Verify navigation to home after clicking Next

## Notes

- All groups (public and private) now have 6-digit invite codes
- The "Super OGs" default group is automatically created with an invite code
- Members list in "You're In" screen shows user IDs (can be enhanced to show actual user names from Identity service)
- Error handling is implemented at all levels
- Loading states are shown during API calls
- The flow is integrated into the existing onboarding process

