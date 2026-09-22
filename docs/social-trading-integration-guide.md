# Social Trading Service - Integration Guide

## Overview

This guide explains how to integrate the Social Trading service with existing services, specifically Polymarket service to capture trading activities.

## Step 1: Update Polymarket Service

### 1.1 Update Kafka Config

Add `SOCIAL_TRADING` topic to `src/polymarket/src/kafka/config.ts`:

```typescript
enum TOPICS {
  USER = 'USER',
  WEB3 = 'WEB3',
  SCHEDULER = 'SCHEDULER',
  SOCIAL_TRADING = 'SOCIAL_TRADING',  // Add this
}

export default TOPICS;
```

### 1.2 Publish Events on Order Placement

Update `src/polymarket/src/actions/place-market-order.ts`:

```typescript
// After successful order placement (around line 50)
import TOPICS from '../kafka/config';
import { IEvent, topicsRegistry } from '@cashoco/shared';

// After order is placed successfully
const trackerId = req?.header('x-request-id') || 'system';

const kafkaEvent: IEvent = {
  event_type: 'ORDER_PLACED',
  data: {
    user_id: userId,
    order_id: orderID as string,
    token_id: tokenId,
    market_id: marketId,  // Extract from tokenId or pass as param
    action: isBuy ? 'buy' : 'sell',
    amount: amount,
    price: price || 0,  // Market orders might not have price
    order_type: 'market',
    tracker_id: trackerId,
  },
};

// Get producer from app locals or create instance
const producer = KafkaProducer.getInstance(KAFKA_BROKERS);
producer.sendMessage(TOPICS.SOCIAL_TRADING, kafkaEvent);
```

### 1.3 Publish Events on Order Filled

Create a new file `src/polymarket/src/kafka/events/social-trading.ts`:

```typescript
import { IEvent, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';

@registerTopic(TOPICS.SOCIAL_TRADING)
class SocialTrading {
  static produce_order_placed() {
    return 'ORDER_PLACED';
  }
  
  static produce_order_filled() {
    return 'ORDER_FILLED';
  }
  
  static produce_position_closed() {
    return 'POSITION_CLOSED';
  }
}

export default SocialTrading;
```

Update `src/polymarket/src/kafka/events/index.ts`:

```typescript
export * from './user';
export * from './web3';
export * from './scheduler';
export * from './social-trading';  // Add this
```

### 1.4 Publish Events When Orders Are Filled

You'll need to add event publishing in your order status checking logic. This might be in:
- Order status polling
- Webhook handlers
- Position closing logic

Example for order filled:

```typescript
const kafkaEvent: IEvent = {
  event_type: 'ORDER_FILLED',
  data: {
    user_id: userId,
    order_id: orderId,
    token_id: tokenId,
    market_id: marketId,
    action: isBuy ? 'buy' : 'sell',
    amount: filledAmount,
    price: fillPrice,
    tracker_id: trackerId,
  },
};
producer.sendMessage(TOPICS.SOCIAL_TRADING, kafkaEvent);
```

### 1.5 Publish Events When Positions Close

When a position is closed (in holdings service or position management):

```typescript
const kafkaEvent: IEvent = {
  event_type: 'POSITION_CLOSED',
  data: {
    user_id: userId,
    position_id: positionId,
    market_id: marketId,
    token_id: tokenId,
    pnl: pnlAmount,
    pnl_percentage: pnlPercentage,
    tracker_id: trackerId,
  },
};
producer.sendMessage(TOPICS.SOCIAL_TRADING, kafkaEvent);
```

## Step 2: Update Kafka Topic Registry

Ensure `SOCIAL_TRADING` topic is registered in the shared library if needed. The social-trading service will handle its own topic registration.

## Step 3: Add Service to Kubernetes

### 3.1 Create Base Kubernetes Manifests

Create `k8s-v2/base/social-trading/` directory with:

- `app.deployment.yaml` - HTTP server deployment
- `consumer.deployment.yaml` - Kafka consumer deployment
- `config.yaml` - ConfigMap
- `secret.yaml` - Secrets
- `kustomization.yaml` - Kustomize config

### 3.2 Add to Base Kustomization

Update `k8s-v2/base/kustomization.yaml`:

```yaml
resources:
  - ./external
  - ./common
  - ./connect-bonus
  - ./connecthub
  - ./identity
  - ./scheduler
  - ./web3
  - ./taskhub
  - ./notification
  - ./insighthub
  - ./perps
  - ./polymarket
  - ./livekit
  - ./social-trading  # Add this
```

### 3.3 Add Ingress Route

Update `k8s-v2/base/external/ingress.yaml`:

```yaml
- path: /api/social-trading/
  pathType: Prefix
  backend:
    service:
      name: social-trading-service
      port:
        number: 3160
```

## Step 4: Environment Variables

Add to ConfigMap (`k8s-v2/base/social-trading/config.yaml`):

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: social-trading-config
data:
  MONGO_HOST: "mongodb-service"
  MONGO_PORT: "27017"
  MONGO_INITDB_DATABASE: "socialtradingdb"
  KAFKA_BROKER: "kafka-service:9092"
  JWT_KEY: ""  # Will be in secret
```

## Step 5: Testing

### 5.1 Test Group Creation

```bash
curl -X POST http://localhost/api/social-trading/groups \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Group",
    "description": "Test description",
    "type": "public"
  }'
```

### 5.2 Test Joining Group

```bash
curl -X POST http://localhost/api/social-trading/groups/<groupId>/join \
  -H "Authorization: Bearer <token>"
```

### 5.3 Test Feed

```bash
curl http://localhost/api/social-trading/feed \
  -H "Authorization: Bearer <token>"
```

## Step 6: Verify Integration

1. Place an order via Polymarket API
2. Check Kafka topic `SOCIAL_TRADING` for events
3. Verify activity appears in feed
4. Check MongoDB `ActivityFeed` collection

## Troubleshooting

### Events Not Appearing in Feed

1. Check Kafka consumer logs: `kubectl logs -f <consumer-pod>`
2. Verify topic exists: Check Kafka topics
3. Check MongoDB connection: Verify service can connect
4. Verify user is member of groups: Check `GroupMember` collection

### Performance Issues

1. Add indexes (already defined in models)
2. Implement Redis caching for feeds
3. Add pagination limits
4. Optimize queries

## Next Steps

1. Add user profile fetching from Identity service
2. Implement activity deduplication
3. Add activity metadata enrichment (market titles, etc.)
4. Implement real-time updates via WebSockets/SSE
5. Add activity reactions/comments (future)

