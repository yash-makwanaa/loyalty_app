# Social Trading Feature - Implementation Plan

## Executive Summary

This document outlines the implementation plan for integrating social trading features into the prediction market platform, enabling users to create/join groups, share trading activities, and view feeds similar to Strava's club model.

## Research & Analysis

### Strava Clubs Model (Reference)
- **Clubs**: Public/Private groups organized around activities
- **Membership**: Open join (public) or invite-only (private)
- **Feed**: Activity feed showing members' workouts/activities
- **Features**: 
  - Search clubs by location/sport type
  - View club members and their activities
  - Create events within clubs
  - Leaderboards and stats
  - Privacy controls (public/private)

### Social Trading Platforms Analysis
- **eToro**: Copy trading, social feed, follow traders
- **ZuluTrade**: Social trading signals, performance tracking
- **Key Patterns**:
  - Activity feed showing trades/positions
  - Group-based communities
  - Performance metrics and leaderboards
  - Real-time updates via WebSockets/SSE

## Architecture Decision

### Option 1: New Service (Recommended)
Create a dedicated **`social-trading`** service (Node.js/TypeScript) to handle:
- Group management
- Activity feed aggregation
- Member relationships
- Feed filtering and pagination

**Pros**: 
- Clear separation of concerns
- Independent scaling
- Easier to maintain

**Cons**: 
- Additional service to manage

### Option 2: Extend Polymarket Service
Add social features to existing Polymarket service.

**Pros**: 
- Fewer services
- Direct access to trading data

**Cons**: 
- Service becomes bloated
- Harder to scale independently

**Decision**: **Option 1** - Create new `social-trading` service

## Data Models

### MongoDB Collections (social-trading service)

#### 1. Group Collection
```typescript
interface IGroup {
  id: string;                    // UUID
  name: string;                   // Group name
  description?: string;           // Optional description
  type: 'public' | 'private';     // Group visibility
  inviteCode?: string;            // For private groups (unique, 8-char alphanumeric)
  creatorId: string;              // User ID of creator
  imageUrl?: string;              // Group profile image
  bannerUrl?: string;             // Group banner image
  memberCount: number;            // Denormalized count
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;              // Soft delete
}
```

#### 2. GroupMember Collection
```typescript
interface IGroupMember {
  id: string;                    // UUID
  groupId: string;               // Reference to Group
  userId: string;                // Reference to User
  role: 'member' | 'admin';      // Role (future: admin support)
  joinedAt: Date;
  leftAt?: Date;                 // For tracking when user left
  isActive: boolean;             // Active membership flag
}
```

#### 3. ActivityFeed Collection
```typescript
interface IActivityFeed {
  id: string;                    // UUID
  userId: string;                // User who performed the activity
  groupId?: string;              // Optional: if activity is group-specific
  activityType: 'trade' | 'order' | 'position_closed' | 'position_opened';
  source: 'polymarket' | 'perps' | 'web3';  // Source service
  sourceId: string;              // ID from source service (orderId, txHash, etc.)
  
  // Polymarket-specific fields
  marketId?: string;
  tokenId?: string;
  outcome?: string;
  action?: 'buy' | 'sell';
  amount?: number;
  price?: number;
  pnl?: number;                  // Profit/Loss if closed
  leverage?: number;             // For perps
  
  // Metadata
  metadata: {
    marketTitle?: string;
    marketDescription?: string;
    tokenSymbol?: string;
    imageUrl?: string;
  };
  
  // Visibility
  visibility: 'public' | 'group' | 'private';
  sharedGroups: string[];        // Array of group IDs where this is shared
  
  createdAt: Date;
  updatedAt: Date;
}
```

#### 4. GroupInvite Collection (Future - for private groups)
```typescript
interface IGroupInvite {
  id: string;
  groupId: string;
  inviteCode: string;            // Unique invite code
  createdBy: string;             // User ID
  maxUses?: number;              // Optional: limit uses
  usedCount: number;
  expiresAt?: Date;              // Optional: expiration
  createdAt: Date;
}
```

## API Design

### Base Path: `/api/social-trading`

### Groups Endpoints

#### 1. Create Group
```
POST /api/social-trading/groups
Body: {
  name: string;
  description?: string;
  type: 'public' | 'private';
  imageUrl?: string;
}
Response: {
  id: string;
  name: string;
  type: string;
  inviteCode?: string;  // If private
  memberCount: number;
  createdAt: string;
}
```

#### 2. List Groups (Search)
```
GET /api/social-trading/groups?search=<query>&type=<public|private>&limit=<n>&offset=<n>
Response: {
  groups: IGroup[];
  total: number;
  limit: number;
  offset: number;
}
```

#### 3. Get Group Details
```
GET /api/social-trading/groups/:groupId
Response: {
  group: IGroup;
  isMember: boolean;
  memberCount: number;
  creator: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
}
```

#### 4. Join Group
```
POST /api/social-trading/groups/:groupId/join
Body: {
  inviteCode?: string;  // Required for private groups
}
Response: {
  success: boolean;
  groupId: string;
  memberId: string;
}
```

#### 5. Leave Group
```
DELETE /api/social-trading/groups/:groupId/leave
Response: {
  success: boolean;
}
```

#### 6. Delete Group (Creator only)
```
DELETE /api/social-trading/groups/:groupId
Response: {
  success: boolean;
}
```

#### 7. Get Group Members
```
GET /api/social-trading/groups/:groupId/members?limit=<n>&offset=<n>
Response: {
  members: {
    userId: string;
    userName: string;
    avatarUrl?: string;
    joinedAt: string;
    role: string;
  }[];
  total: number;
}
```

### Feed Endpoints

#### 8. Get Activity Feed
```
GET /api/social-trading/feed?groupId=<groupId>&limit=<n>&offset=<n>&activityType=<type>
Query Params:
  - groupId: Optional - filter by group
  - limit: Default 20
  - offset: Default 0
  - activityType: Optional - filter by type
Response: {
  activities: IActivityFeed[];
  total: number;
  hasMore: boolean;
}
```

#### 9. Get User Feed (Specific user's activities)
```
GET /api/social-trading/users/:userId/feed?limit=<n>&offset=<n>
Response: {
  activities: IActivityFeed[];
  total: number;
}
```

#### 10. Get Group Feed
```
GET /api/social-trading/groups/:groupId/feed?limit=<n>&offset=<n>
Response: {
  activities: IActivityFeed[];
  total: number;
}
```

## Kafka Events

### New Topic: `SOCIAL_TRADING`

#### Events Produced by Social Trading Service

1. **group_created**
```typescript
{
  event_type: 'GROUP_CREATED',
  data: {
    group_id: string;
    creator_id: string;
    group_name: string;
    group_type: 'public' | 'private';
    tracker_id: string;
  }
}
```

2. **group_joined**
```typescript
{
  event_type: 'GROUP_JOINED',
  data: {
    group_id: string;
    user_id: string;
    tracker_id: string;
  }
}
```

3. **group_left**
```typescript
{
  event_type: 'GROUP_LEFT',
  data: {
    group_id: string;
    user_id: string;
    tracker_id: string;
  }
}
```

4. **group_deleted**
```typescript
{
  event_type: 'GROUP_DELETED',
  data: {
    group_id: string;
    creator_id: string;
    tracker_id: string;
  }
}
```

#### Events Consumed by Social Trading Service

1. **POLYMARKET.order_placed** (from Polymarket service)
```typescript
{
  event_type: 'ORDER_PLACED',
  data: {
    user_id: string;
    order_id: string;
    token_id: string;
    market_id: string;
    action: 'buy' | 'sell';
    amount: number;
    price: number;
    order_type: 'market' | 'limit';
    tracker_id: string;
  }
}
```

2. **POLYMARKET.order_filled** (from Polymarket service)
```typescript
{
  event_type: 'ORDER_FILLED',
  data: {
    user_id: string;
    order_id: string;
    token_id: string;
    market_id: string;
    action: 'buy' | 'sell';
    amount: number;
    price: number;
    tracker_id: string;
  }
}
```

3. **POLYMARKET.position_closed** (from Polymarket service)
```typescript
{
  event_type: 'POSITION_CLOSED',
  data: {
    user_id: string;
    position_id: string;
    market_id: string;
    token_id: string;
    pnl: number;
    pnl_percentage: number;
    tracker_id: string;
  }
}
```

4. **USER.user_profile_deleted** (from Identity service)
```typescript
{
  event_type: 'USER_PROFILE_DELETED',
  data: {
    user_id: string;
    tracker_id: string;
  }
}
```

## Integration Points

### 1. Polymarket Service Integration

**Modify Polymarket Service** to publish events when trades occur:

#### Update `src/polymarket/src/actions/place-market-order.ts`
```typescript
// After successful order placement
const kafkaEvent: IEvent = {
  event_type: 'ORDER_PLACED',
  data: {
    user_id: userId,
    order_id: orderID,
    token_id: tokenId,
    market_id: marketId,  // Extract from tokenId
    action: isBuy ? 'buy' : 'sell',
    amount: amount,
    price: price,
    order_type: 'market',
    tracker_id: trackerId,
  },
};
producer.sendMessage(TOPICS.SOCIAL_TRADING, kafkaEvent);
```

#### Update `src/polymarket/src/kafka/config.ts`
```typescript
enum TOPICS {
  USER = 'USER',
  WEB3 = 'WEB3',
  SCHEDULER = 'SCHEDULER',
  SOCIAL_TRADING = 'SOCIAL_TRADING',  // Add this
}
```

### 2. Identity Service Integration

- Use existing `USER.user_profile_deleted` event
- Social Trading service already consumes this for cleanup

### 3. Notification Service Integration (Future)

- Notify users when:
  - Someone joins their group
  - New activity in followed groups
  - Group invite accepted

## Service Implementation Structure

### New Service: `social-trading`

```
src/social-trading/
├── src/
│   ├── index.ts                 # Express server entry point
│   ├── database.ts             # MongoDB connection
│   ├── models/
│   │   ├── group.ts            # Group model
│   │   ├── group-member.ts     # GroupMember model
│   │   ├── activity-feed.ts    # ActivityFeed model
│   │   └── index.ts
│   ├── api/
│   │   ├── groups/
│   │   │   ├── controller.ts
│   │   │   └── index.ts
│   │   ├── feed/
│   │   │   ├── controller.ts
│   │   │   └── index.ts
│   │   ├── members/
│   │   │   ├── controller.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── kafka/
│   │   ├── config.ts
│   │   ├── consumer.ts
│   │   └── events/
│   │       ├── polymarket.ts   # Consume Polymarket events
│   │       ├── user.ts         # Consume User events
│   │       └── index.ts
│   ├── services/
│   │   ├── feed-service.ts     # Feed aggregation logic
│   │   ├── group-service.ts    # Group management logic
│   │   └── index.ts
│   └── utils/
│       └── constants.ts
├── Dockerfile
├── package.json
├── tsconfig.json
└── README.md
```

## Implementation Steps

### Phase 1: Foundation (Week 1-2)

1. **Create Social Trading Service**
   - [ ] Initialize Node.js/TypeScript project
   - [ ] Set up Express server
   - [ ] Configure MongoDB connection
   - [ ] Set up Kafka consumer/producer
   - [ ] Add to `skaffold.yaml`
   - [ ] Create Kubernetes manifests

2. **Implement Data Models**
   - [ ] Create Group schema
   - [ ] Create GroupMember schema
   - [ ] Create ActivityFeed schema
   - [ ] Add indexes for performance

3. **Basic Group APIs**
   - [ ] POST /groups (create)
   - [ ] GET /groups (list/search)
   - [ ] GET /groups/:id (details)
   - [ ] POST /groups/:id/join
   - [ ] DELETE /groups/:id/leave
   - [ ] DELETE /groups/:id (delete)

### Phase 2: Feed System (Week 2-3)

4. **Activity Feed APIs**
   - [ ] GET /feed (all activities)
   - [ ] GET /groups/:id/feed (group feed)
   - [ ] GET /users/:id/feed (user feed)
   - [ ] Implement pagination
   - [ ] Implement filtering

5. **Polymarket Integration**
   - [ ] Update Polymarket service to publish events
   - [ ] Create Kafka consumer in Social Trading
   - [ ] Store activities in ActivityFeed collection
   - [ ] Link activities to user's groups

6. **Feed Aggregation Logic**
   - [ ] Implement feed query logic
   - [ ] Optimize with indexes
   - [ ] Add caching (Redis) if needed

### Phase 3: Enhancements (Week 3-4)

7. **Member Management**
   - [ ] GET /groups/:id/members
   - [ ] Implement member count updates
   - [ ] Handle user deletion cleanup

8. **Search & Discovery**
   - [ ] Enhance group search
   - [ ] Add filters (type, member count, etc.)
   - [ ] Implement trending/popular groups

9. **Performance Optimization**
   - [ ] Add database indexes
   - [ ] Implement feed caching
   - [ ] Optimize queries
   - [ ] Add pagination limits

### Phase 4: Testing & Polish (Week 4-5)

10. **Testing**
    - [ ] Unit tests for services
    - [ ] Integration tests for APIs
    - [ ] Load testing for feeds
    - [ ] End-to-end testing

11. **Documentation**
    - [ ] API documentation (Swagger)
    - [ ] Update README
    - [ ] Add deployment guide

## Database Indexes

```typescript
// Group Collection
GroupSchema.index({ name: 'text', description: 'text' });  // Text search
GroupSchema.index({ type: 1, createdAt: -1 });             // List public groups
GroupSchema.index({ creatorId: 1 });                        // Find user's groups
GroupSchema.index({ inviteCode: 1 }, { unique: true, sparse: true }); // Private groups

// GroupMember Collection
GroupMemberSchema.index({ groupId: 1, userId: 1 }, { unique: true }); // Unique membership
GroupMemberSchema.index({ userId: 1, isActive: 1 });      // User's groups
GroupMemberSchema.index({ groupId: 1, isActive: 1 });      // Group members

// ActivityFeed Collection
ActivityFeedSchema.index({ userId: 1, createdAt: -1 });   // User feed
ActivityFeedSchema.index({ groupId: 1, createdAt: -1 });  // Group feed
ActivityFeedSchema.index({ sharedGroups: 1, createdAt: -1 }); // Multi-group feed
ActivityFeedSchema.index({ activityType: 1, createdAt: -1 }); // Filter by type
ActivityFeedSchema.index({ source: 1, sourceId: 1 });      // Deduplication
ActivityFeedSchema.index({ createdAt: -1 });               // Global feed
```

## Feed Aggregation Strategy

### Approach: Store activities directly, query by filters

**Why**: 
- Real-time updates
- Simple query logic
- Easy to filter by group/user/type

**Query Pattern**:
```typescript
// Get feed for user's groups
const userGroups = await GroupMember.find({ userId, isActive: true })
  .select('groupId');
const groupIds = userGroups.map(g => g.groupId);

const feed = await ActivityFeed.find({
  $or: [
    { userId: currentUserId },           // User's own activities
    { groupId: { $in: groupIds } },      // Activities from user's groups
    { sharedGroups: { $in: groupIds } }  // Activities shared to user's groups
  ],
  visibility: { $ne: 'private' }
})
.sort({ createdAt: -1 })
.limit(limit)
.skip(offset);
```

## Privacy & Visibility Model

### Activity Visibility Levels

1. **Public**: Visible to everyone (all feeds)
2. **Group**: Visible only to group members
3. **Private**: Visible only to the user

### Default Behavior
- When user joins a group, their future activities are automatically shared to that group
- Users can change visibility per activity (future enhancement)
- Group admins can see all group activities (future enhancement)

## Future Enhancements (Post-MVP)

1. **Admin Features**
   - Group admins
   - Remove members
   - Moderate content

2. **Private Groups**
   - Invite codes
   - Invite management
   - Approval workflow

3. **Advanced Feed Features**
   - Reactions/comments
   - Share activities across groups
   - Activity visibility controls

4. **Analytics**
   - Group stats
   - Member performance
   - Leaderboards

5. **Notifications**
   - Real-time feed updates
   - Group activity notifications
   - Member join/leave notifications

## Security Considerations

1. **Authorization**
   - Verify user owns group before delete
   - Verify user is member before accessing group feed
   - Rate limiting on group creation

2. **Data Privacy**
   - Don't expose private activities
   - Validate group membership
   - Sanitize user inputs

3. **Invite Codes**
   - Generate secure random codes
   - Rate limit invite code usage
   - Expire old codes

## Monitoring & Metrics

1. **Key Metrics**
   - Groups created per day
   - Active groups
   - Feed query performance
   - Activity ingestion rate

2. **Alerts**
   - High feed query latency
   - Kafka consumer lag
   - Database connection issues

## Deployment Checklist

- [ ] Add service to `skaffold.yaml`
- [ ] Create Kubernetes manifests in `k8s-v2/base/social-trading/`
- [ ] Add ingress route `/api/social-trading`
- [ ] Configure environment variables
- [ ] Set up MongoDB database
- [ ] Configure Kafka topics
- [ ] Deploy to staging
- [ ] Run integration tests
- [ ] Deploy to production

## API Examples

### Create Public Group
```bash
POST /api/social-trading/groups
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Crypto Traders",
  "description": "Share your crypto trades",
  "type": "public"
}
```

### Join Group
```bash
POST /api/social-trading/groups/123e4567-e89b-12d3-a456-426614174000/join
Authorization: Bearer <token>
```

### Get Feed
```bash
GET /api/social-trading/feed?groupId=123e4567-e89b-12d3-a456-426614174000&limit=20&offset=0
Authorization: Bearer <token>
```

## Conclusion

This implementation plan provides a comprehensive roadmap for building the social trading feature. The phased approach allows for iterative development and testing, ensuring a robust and scalable solution.

