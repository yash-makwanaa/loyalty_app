# Social Trading API Test Guide

## Base URLs

- **Local (port-forward):** `http://localhost:3160`
- **Staging:** `https://backend.staging.casho.co`

## Authentication

All endpoints (except `/health`) require JWT authentication:
```
Authorization: Bearer <your_jwt_token>
```

## API Endpoints

### 1. Health Check
```bash
GET /health
```
No authentication required.

**Example:**
```bash
curl http://localhost:3160/health
```

### 2. Create Group
```bash
POST /api/social-trading/groups
Content-Type: application/json
Authorization: Bearer <token>

{
  "name": "My Trading Group",
  "description": "Group description",
  "type": "public"  // or "private"
}
```

**Example:**
```bash
curl -X POST http://localhost:3160/api/social-trading/groups \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -H "x-request-id: test-123" \
  -d '{
    "name": "Test Group",
    "description": "A test group",
    "type": "public"
  }'
```

### 3. List Groups
```bash
GET /api/social-trading/groups?search=<term>&type=<public|private>&limit=20&offset=0
Authorization: Bearer <token>
```

**Example:**
```bash
curl http://localhost:3160/api/social-trading/groups \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "x-request-id: test-123"
```

### 4. Get Group by ID
```bash
GET /api/social-trading/groups/:groupId
Authorization: Bearer <token>
```

**Example:**
```bash
curl http://localhost:3160/api/social-trading/groups/<group-id> \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 5. Join Group
```bash
POST /api/social-trading/groups/:groupId/join
Content-Type: application/json
Authorization: Bearer <token>

{
  "inviteCode": "ABC123"  // Required for private groups
}
```

**Example:**
```bash
curl -X POST http://localhost:3160/api/social-trading/groups/<group-id>/join \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{}'
```

### 6. Leave Group
```bash
DELETE /api/social-trading/groups/:groupId/leave
Authorization: Bearer <token>
```

**Example:**
```bash
curl -X DELETE http://localhost:3160/api/social-trading/groups/<group-id>/leave \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 7. Delete Group (Creator only)
```bash
DELETE /api/social-trading/groups/:groupId
Authorization: Bearer <token>
```

### 8. Get Group Members
```bash
GET /api/social-trading/groups/:groupId/members?limit=20&offset=0
Authorization: Bearer <token>
```

**Example:**
```bash
curl http://localhost:3160/api/social-trading/groups/<group-id>/members \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 9. Get Feed (All activities)
```bash
GET /api/social-trading/feed?groupId=<id>&activityType=<type>&limit=20&offset=0
Authorization: Bearer <token>
```

**Example:**
```bash
curl http://localhost:3160/api/social-trading/feed \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 10. Get User Feed
```bash
GET /api/social-trading/feed/users/:userId?limit=20&offset=0
Authorization: Bearer <token>
```

**Example:**
```bash
curl http://localhost:3160/api/social-trading/feed/users/<user-id> \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 11. Get Group Feed
```bash
GET /api/social-trading/feed/groups/:groupId?limit=20&offset=0
Authorization: Bearer <token>
```

**Example:**
```bash
curl http://localhost:3160/api/social-trading/feed/groups/<group-id> \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Using the Test Script

```bash
# Set up port-forwarding first
kubectl port-forward svc/social-trading-service 3160:3160

# Run the test script
./scripts/test-social-trading-api.sh YOUR_JWT_TOKEN
```

## Expected Responses

### Success Responses
- **201 Created:** Group created, member joined
- **200 OK:** Successful GET requests
- **200 OK:** Successful DELETE/UPDATE operations

### Error Responses
- **401 Unauthorized:** Missing or invalid token
- **400 Bad Request:** Invalid input or business logic error
- **404 Not Found:** Resource not found

## Testing Workflow

1. **Get your JWT token** from the app after logging in
2. **Create a group:**
   ```bash
   POST /api/social-trading/groups
   ```
3. **List groups** to verify creation
4. **Join the group** (if it's public or use invite code for private)
5. **Place a trade** in the app (this will create an activity feed entry)
6. **Get the feed** to see your trade activity
7. **Get group feed** to see activities from group members
8. **Get group members** to see who's in the group

## Notes

- All endpoints require `x-request-id` header for tracking
- Activity feed entries are created automatically when you place trades (if you're in groups)
- Private groups require an invite code to join
- Only group creators can delete their groups
- Feed includes activities from your groups and public activities

