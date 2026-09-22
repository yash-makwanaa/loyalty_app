# Social Trading - Pending Items

## 🔴 Critical (Required for Deployment)

1. **Missing Environment Variable:**
   - `MONGO_INITDB_ROOT_USERNAME` - Not in config.yaml
   - Need to add to `k8s-v2/overlay/staging/social-trading/patch.config.yaml`

2. **Secrets Configuration:**
   - `MONGO_INITDB_ROOT_PASSWORD` - Needs to be set in secret.yaml
   - `JWT_KEY` - Already references common-secret (should be OK)

3. **Kafka Topic Creation:**
   - `SOCIAL_TRADING` topic needs to be created in Kafka
   - `POLYMARKET` topic needs to exist (should already exist)

## 🟡 Important (For Full Functionality)

4. **Additional Event Publishing:**
   - `ORDER_FILLED` event - Not yet implemented in Polymarket
   - `POSITION_CLOSED` event - Not yet implemented in Polymarket
   - Currently only `ORDER_PLACED` is published

5. **Service Name Fix:**
   - Service name in deployment is `service` but ingress expects `social-trading-service`
   - With namePrefix `social-trading-`, it becomes `social-trading-service` ✅ (This is correct)

## 🟢 Nice to Have (Future Enhancements)

6. **Activity Metadata Enrichment:**
   - Fetch market titles/descriptions from Polymarket API
   - Currently using tokenId as tokenSymbol (placeholder)

7. **User Profile Integration:**
   - Fetch user names/avatars from Identity service
   - Currently only returns userId in member lists

8. **Activity Deduplication:**
   - Prevent duplicate activities if same event processed twice
   - Currently relies on sourceId uniqueness

9. **Feed Caching:**
   - Redis caching for frequently accessed feeds
   - Currently queries MongoDB directly

10. **Real-time Updates:**
    - WebSocket/SSE for live feed updates
    - Currently requires polling

## ✅ Completed

- ✅ Service code implementation
- ✅ Data models with indexes
- ✅ API endpoints
- ✅ Kafka event handlers
- ✅ Kubernetes manifests (base + staging)
- ✅ Ingress configuration
- ✅ Skaffold configuration
- ✅ Polymarket ORDER_PLACED event publishing

