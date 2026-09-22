# Social Trading Feature - Deployment Checklist

## 🚀 Pre-Deployment Requirements

### ✅ Completed
- [x] Service code implementation
- [x] Data models (Group, GroupMember, ActivityFeed)
- [x] API endpoints (Groups, Feed, Members)
- [x] Kafka event handlers
- [x] Kubernetes base manifests
- [x] Staging overlay configurations
- [x] Ingress route configuration
- [x] Skaffold configuration
- [x] Local testing successful

### ⚠️ Pending - Critical (Must Complete Before Deployment)

#### 1. **MongoDB Secret Configuration** 🔴
**File**: `k8s-v2/overlay/staging/social-trading/patch.secret.yaml`

**Current State**: Empty secret (no password set)
```yaml
apiVersion: v1
kind: Secret
metadata:
  name: secret
type: Opaque
data: {}
```

**Required Action**:
```bash
# Generate base64 encoded password (use same as other services)
echo -n "password123" | base64
# Output: cGFzc3dvcmQxMjM=
```

**Update** `patch.secret.yaml`:
```yaml
apiVersion: v1
kind: Secret
metadata:
  name: secret
type: Opaque
data:
  MONGO_INITDB_ROOT_PASSWORD: cGFzc3dvcmQxMjM=  # Add this line
```

**Reference**: See `k8s-v2/overlay/staging/polymarket/patch.secret.yaml` for pattern

---

#### 2. **MongoDB Database Creation** 🔴
**Action Required**: Create database `socialtrading_db` in MongoDB

**Option A - Manual**:
```bash
# Connect to MongoDB (staging cluster)
mongosh "mongodb://mongouser:<password>@staging-mongodb.cluster-cj8uweywwmfm.ap-south-2.docdb.amazonaws.com:27017/socialtrading_db?authSource=admin&replicaSet=rs0&readPreference=secondaryPreferred"

# Create database (if needed - usually auto-created on first write)
use socialtrading_db
db.createCollection("groups")
db.createCollection("groupmembers")
db.createCollection("activityfeeds")
```

**Option B - Init Job** (Recommended):
Create an init job similar to other services to create the database automatically.

---

#### 3. **Kafka Topic Creation** 🔴
**Action Required**: Create `SOCIAL_TRADING` topic in Kafka

**Topics Needed**:
- `SOCIAL_TRADING` - For social trading events
- `POLYMARKET` - Should already exist (verify)

**Create Topic**:
```bash
# Connect to Kafka pod
kubectl exec -it <kafka-pod> -- kafka-topics --create \
  --topic SOCIAL_TRADING \
  --bootstrap-server localhost:9092 \
  --partitions 3 \
  --replication-factor 1
```

**Verify Topics**:
```bash
kubectl exec -it <kafka-pod> -- kafka-topics --list \
  --bootstrap-server localhost:9092
```

---

#### 4. **ConfigMap Verification** ⚠️
**File**: `k8s-v2/overlay/staging/social-trading/patch.config.yaml`

**Current State**: ✅ Complete and verified:
- [x] `MONGO_HOST` - ✅ Set to staging cluster: `staging-mongodb.cluster-cj8uweywwmfm.ap-south-2.docdb.amazonaws.com`
- [x] `MONGO_PORT` - ✅ Set to `27017`
- [x] `MONGO_INITDB_ROOT_USERNAME` - ✅ Set to `mongouser`
- [x] `MONGO_INITDB_DATABASE` - ✅ Set to `socialtrading_db`
- [x] `MONGO_ENV` - ✅ Set to `cloud`
- [x] `KAFKA_BROKER` - ✅ Inherited from `common-config` (AWS MSK)

**Note**: `MONGO_INITDB_ROOT_PASSWORD` comes from secret (see #1)

---

### ⚠️ Pending - Important (For Full Functionality)

#### 5. **Polymarket Event Publishing** 🟡
**Status**: Partially implemented

**Completed**:
- ✅ `ORDER_PLACED` event published from Polymarket

**Missing**:
- ⚠️ `ORDER_FILLED` event - Not yet implemented
- ⚠️ `POSITION_CLOSED` event - Not yet implemented

**Files to Update**:
- `src/polymarket/src/api/order/controller.ts` - Add event publishing on order fill
- `src/polymarket/src/api/order/controller.ts` - Add event publishing on position close

**Impact**: Activity feed will only show order placements, not fills or position closures.

---

#### 6. **Production Overlay** 🟡
**Status**: Not created

**Action Required**: Create production overlay similar to staging:
```bash
k8s-v2/overlay/prod/social-trading/
├── kustomization.yaml
├── patch.app.yaml
├── patch.consumer.yaml
├── patch.config.yaml
└── patch.secret.yaml
```

**Reference**: See `k8s-v2/overlay/prod/polymarket/` for pattern

---

### 📋 Deployment Steps

#### Step 1: Configure Secrets
```bash
# Edit secret file
vim k8s-v2/overlay/staging/social-trading/patch.secret.yaml

# Add MongoDB password (base64 encoded)
# Use same password as other services for consistency
```

#### Step 2: Create MongoDB Database
```bash
# Option A: Manual creation (see above)
# Option B: Create init job (recommended)
```

#### Step 3: Create Kafka Topics
```bash
# Create SOCIAL_TRADING topic
kubectl exec -it <kafka-pod> -- kafka-topics --create \
  --topic SOCIAL_TRADING \
  --bootstrap-server localhost:9092 \
  --partitions 3 \
  --replication-factor 1

# Verify
kubectl exec -it <kafka-pod> -- kafka-topics --list \
  --bootstrap-server localhost:9092
```

#### Step 4: Build and Deploy
```bash
# Using Skaffold (recommended)
cd /path/to/repo
skaffold run -p staging --default-repo=<your-registry>

# Or using kubectl
kubectl apply -k k8s-v2/overlay/staging/social-trading
```

#### Step 5: Verify Deployment
```bash
# Check pods
kubectl get pods -l app=social-trading

# Check services
kubectl get svc -l app=social-trading

# Check logs
kubectl logs -l app=social-trading --tail=50

# Test health endpoint
kubectl port-forward svc/social-trading-service 3160:3160
curl http://localhost:3160/health
```

---

### 🔍 Post-Deployment Verification

#### 1. **Service Health**
```bash
# Check pod status
kubectl get pods -l app=social-trading

# Check logs for errors
kubectl logs -l app=social-trading --tail=100

# Test health endpoint
curl http://<ingress-url>/api/social-trading/health
```

#### 2. **Database Connection**
```bash
# Check MongoDB connection in logs
kubectl logs -l app=social-trading | grep -i mongo

# Should see: "MongoDB connected to staging-mongodb.cluster-cj8uweywwmfm.ap-south-2.docdb.amazonaws.com:27017/socialtrading_db"
```

#### 3. **Kafka Connection**
```bash
# Check Kafka connection in logs
kubectl logs -l app=social-trading-consumer | grep -i kafka

# Should see consumer subscribed to topics
```

#### 4. **API Testing**
```bash
# Get test token
# Create a group
curl -X POST http://<ingress-url>/api/social-trading/groups \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Group", "type": "public"}'

# List groups
curl http://<ingress-url>/api/social-trading/groups \
  -H "Authorization: Bearer $TOKEN"
```

---

### 📝 Configuration Summary

#### Environment Variables (ConfigMap)
- `MONGO_HOST`: `staging-mongodb.cluster-cj8uweywwmfm.ap-south-2.docdb.amazonaws.com`
- `MONGO_PORT`: `27017`
- `MONGO_INITDB_ROOT_USERNAME`: `mongouser`
- `MONGO_INITDB_DATABASE`: `socialtrading_db`
- `MONGO_ENV`: `cloud`
- `KAFKA_BROKER`: Inherited from `common-config` (AWS MSK cluster)
- `KAFKA_BROKER`: `kafka-service:9092`
- `MONGO_ENV`: `local`

#### Environment Variables (Secret)
- `MONGO_INITDB_ROOT_PASSWORD`: `password123` (base64: `cGFzc3dvcmQxMjM=`)
- `JWT_KEY`: From `common-secret` (already configured)

#### Kubernetes Resources
- **Deployment**: `social-trading-httpserver` (HTTP API)
- **Deployment**: `social-trading-consumer` (Kafka consumer)
- **Service**: `social-trading-service` (port 3160)
- **ConfigMap**: `social-trading-config`
- **Secret**: `social-trading-secret`

#### Ingress
- **Path**: `/api/social-trading/`
- **Service**: `social-trading-service`
- **Port**: `3160`

---

### 🎯 Priority Order

1. **🔴 Critical (Block Deployment)**:
   - [ ] Configure MongoDB secret
   - [ ] Create MongoDB database
   - [ ] Create Kafka topic

2. **🟡 Important (For Full Functionality)**:
   - [ ] Add ORDER_FILLED event publishing
   - [ ] Add POSITION_CLOSED event publishing
   - [ ] Create production overlay

3. **🟢 Nice to Have**:
   - [ ] Add monitoring/alerting
   - [ ] Add database indexes optimization
   - [ ] Add caching layer

---

### 📚 References

- **Secret Pattern**: `k8s-v2/overlay/staging/polymarket/patch.secret.yaml`
- **Config Pattern**: `k8s-v2/overlay/staging/polymarket/patch.config.yaml`
- **Deployment Pattern**: `k8s-v2/base/polymarket/app.deployment.yaml`
- **Local Test**: `social-trading-test/` directory

---

## ✅ Quick Start Deployment

```bash
# 1. Set MongoDB password in secret
echo -n "password123" | base64
# Update: k8s-v2/overlay/staging/social-trading/patch.secret.yaml

# 2. Create Kafka topic
kubectl exec -it <kafka-pod> -- kafka-topics --create \
  --topic SOCIAL_TRADING --bootstrap-server localhost:9092 \
  --partitions 3 --replication-factor 1

# 3. Deploy
skaffold run -p staging --default-repo=<your-registry>

# 4. Verify
kubectl get pods -l app=social-trading
kubectl logs -l app=social-trading --tail=50
```

---

**Last Updated**: 2025-12-17  
**Status**: Ready for deployment after completing critical items

