# Social Trading - Configuration Update Summary

## ✅ Updated Configuration

### Changes Made

1. **MongoDB Configuration** - Updated to match staging cluster pattern:
   - ✅ `MONGO_HOST`: Changed from `mongodb-service` → `staging-mongodb.cluster-cj8uweywwmfm.ap-south-2.docdb.amazonaws.com`
   - ✅ `MONGO_INITDB_ROOT_USERNAME`: Changed from `socialtrading-user` → `mongouser` (matches all other services)
   - ✅ `MONGO_INITDB_DATABASE`: Changed from `socialtradingdb` → `socialtrading_db` (matches naming pattern: `{service}_db`)
   - ✅ `MONGO_ENV`: Changed from `local` → `cloud` (for AWS DocumentDB)

2. **Kafka Configuration**:
   - ✅ Removed `KAFKA_BROKER` from service config (inherited from `common-config`)
   - ✅ Kafka broker: `b-1.stagingkafkav2.8ekkzp.c2.kafka.ap-south-2.amazonaws.com:9092,b-2.stagingkafkav2.8ekkzp.c2.kafka.ap-south-2.amazonaws.com:9092`

### Files Updated

1. **`k8s-v2/overlay/staging/social-trading/patch.config.yaml`**
   ```yaml
   apiVersion: v1
   kind: ConfigMap
   metadata:
     name: config
   data:
     MONGO_INITDB_ROOT_USERNAME: "mongouser"
     MONGO_INITDB_DATABASE: "socialtrading_db"
     MONGO_HOST: "staging-mongodb.cluster-cj8uweywwmfm.ap-south-2.docdb.amazonaws.com"
     MONGO_PORT: "27017"
     MONGO_ENV: "cloud"
   ```

2. **Documentation Updated**:
   - `docs/social-trading-deployment-checklist.md`
   - `docs/social-trading-deployment-summary.md`

### Configuration Pattern

All services now follow the same pattern:
- **Username**: `mongouser` (consistent across all services)
- **Database**: `{service}_db` (e.g., `web3_db`, `polymarket_db`, `socialtrading_db`)
- **MongoDB Host**: Staging cluster endpoint
- **Environment**: `cloud` (for AWS DocumentDB)
- **Kafka**: Inherited from `common-config`

### Database Connection

The service will connect to:
```
mongodb://mongouser:<password>@staging-mongodb.cluster-cj8uweywwmfm.ap-south-2.docdb.amazonaws.com:27017/socialtrading_db?authSource=admin&replicaSet=rs0&readPreference=secondaryPreferred
```

### Next Steps

1. ✅ Configuration updated
2. ⚠️ Create database `socialtrading_db` in staging MongoDB cluster
3. ⚠️ Create Kafka topic `SOCIAL_TRADING` in AWS MSK
4. ⚠️ Deploy to staging

---

**Status**: ✅ Configuration updated to match cluster standards

