# Social Trading - Deployment Steps

## Prerequisites

1. ✅ AWS CLI configured
2. ✅ ECR login completed
3. ✅ Skaffold installed
4. ⚠️ kubectl access (may need IAM permissions)

## Step 1: Create MongoDB Database

### Option A: Using kubectl (if you have access)

```bash
kubectl run mongodb-init --rm -i --restart=Never \
    --image=playcent/mongosh:v3 \
    -- mongosh "mongodb://mongouser:password123@staging-mongodb.cluster-cj8uweywwmfm.ap-south-2.docdb.amazonaws.com:27017/admin?authSource=admin&replicaSet=rs0&readPreference=secondaryPreferred" \
    --eval "use socialtrading_db; db.createCollection('groups'); db.createCollection('groupmembers'); db.createCollection('activityfeeds'); print('✅ Database created');"
```

### Option B: Manual (if kubectl not available)

1. Get MongoDB password from AWS Secrets Manager or team
2. Connect using mongosh:

```bash
mongosh "mongodb://mongouser:<PASSWORD>@staging-mongodb.cluster-cj8uweywwmfm.ap-south-2.docdb.amazonaws.com:27017/admin?authSource=admin&replicaSet=rs0&readPreference=secondaryPreferred"
```

3. Create database and collections:

```javascript
use socialtrading_db
db.createCollection("groups")
db.createCollection("groupmembers")
db.createCollection("activityfeeds")
```

4. Verify:

```javascript
show dbs
use socialtrading_db
show collections
```

## Step 2: Create Kafka Topic

### Option A: Using kubectl (if you have access)

```bash
kubectl run kafka-topic-creator --rm -i --restart=Never \
    --image=confluentinc/cp-kafka:7.5.0 \
    -- kafka-topics --create --if-not-exists \
    --topic SOCIAL_TRADING \
    --bootstrap-server b-1.stagingkafkav2.8ekkzp.c2.kafka.ap-south-2.amazonaws.com:9092 \
    --partitions 3 \
    --replication-factor 1
```

### Option B: Auto-creation (Recommended)

**MSK has `auto.create.topics.enable=true`**, so the topic will be automatically created when the first message is published.

**No manual creation needed!** The topic will be created automatically when:
- Polymarket service publishes `ORDER_PLACED` event to `SOCIAL_TRADING` topic
- Social trading service starts consuming from `SOCIAL_TRADING` topic

### Option C: Verify/List Topics

```bash
kubectl run kafka-topic-list --rm -i --restart=Never \
    --image=confluentinc/cp-kafka:7.5.0 \
    -- kafka-topics --list \
    --bootstrap-server b-1.stagingkafkav2.8ekkzp.c2.kafka.ap-south-2.amazonaws.com:9092
```

## Step 3: Deploy to Staging

### Using the deployment script:

```bash
cd /Users/sandeepsudagani/Documents/gg/orb
./scripts/deploy-social-trading.sh
```

### Manual deployment:

```bash
# 1. Login to ECR
aws ecr get-login-password --region ap-south-2 | \
    docker login --username AWS --password-stdin \
    533267367553.dkr.ecr.ap-south-2.amazonaws.com

# 2. Get git commit
export STATE=$(git rev-list -1 HEAD --abbrev-commit)

# 3. Build images
skaffold build --profile staging --file-output build-$STATE.json

# 4. Deploy
skaffold deploy -p staging -a build-$STATE.json
```

## Step 4: Verify Deployment

### Check pods:

```bash
kubectl get pods -l app=social-trading
```

Expected output:
```
NAME                                    READY   STATUS    RESTARTS   AGE
social-trading-httpserver-xxx           1/1     Running   0          1m
social-trading-consumer-xxx             1/1     Running   0          1m
```

### Check services:

```bash
kubectl get svc -l app=social-trading
```

Expected output:
```
NAME                        TYPE        CLUSTER-IP      EXTERNAL-IP   PORT(S)    AGE
social-trading-service      ClusterIP   10.100.x.x      <none>        3160/TCP   1m
```

### Check logs:

```bash
# HTTP Server logs
kubectl logs -l app=social-trading --tail=50

# Consumer logs
kubectl logs -l app=social-trading-consumer --tail=50
```

### Test health endpoint:

```bash
curl https://backend.staging.casho.co/api/social-trading/health
```

Expected: `{"status":"ok"}`

## Step 5: Test the Service

### 1. Get test token:

```bash
# Use your authentication method to get a JWT token
# Or use the test script from social-trading-test project
```

### 2. Create a group:

```bash
curl -X POST https://backend.staging.casho.co/api/social-trading/groups \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Trading Group",
    "type": "public",
    "description": "A test group"
  }'
```

### 3. List groups:

```bash
curl https://backend.staging.casho.co/api/social-trading/groups \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Get feed:

```bash
curl https://backend.staging.casho.co/api/social-trading/feed \
  -H "Authorization: Bearer $TOKEN"
```

## Troubleshooting

### Pod not starting:

```bash
# Check pod status
kubectl describe pod <pod-name>

# Check events
kubectl get events --sort-by='.lastTimestamp'
```

### MongoDB connection failed:

```bash
# Check MongoDB connectivity from pod
kubectl exec -it <pod-name> -- ping staging-mongodb.cluster-cj8uweywwmfm.ap-south-2.docdb.amazonaws.com

# Check security groups
# Ensure EKS node security group can access DocumentDB security group
```

### Kafka connection failed:

```bash
# Check Kafka connectivity
kubectl exec -it <pod-name> -- telnet b-1.stagingkafkav2.8ekkzp.c2.kafka.ap-south-2.amazonaws.com 9092

# Verify topic exists
kubectl run kafka-topic-list --rm -i --restart=Never \
    --image=confluentinc/cp-kafka:7.5.0 \
    -- kafka-topics --list \
    --bootstrap-server b-1.stagingkafkav2.8ekkzp.c2.kafka.ap-south-2.amazonaws.com:9092
```

### Image pull errors:

```bash
# Verify ECR login
aws ecr get-login-password --region ap-south-2 | \
    docker login --username AWS --password-stdin \
    533267367553.dkr.ecr.ap-south-2.amazonaws.com

# Check if image exists
aws ecr describe-images --repository-name social-trading --region ap-south-2
```

## Summary

✅ **Database**: Create `socialtrading_db` in DocumentDB  
✅ **Kafka Topic**: Auto-created (or create manually)  
✅ **Deploy**: Use skaffold build + deploy  
✅ **Verify**: Check pods, logs, and test API  

---

**Status**: Ready for deployment!

