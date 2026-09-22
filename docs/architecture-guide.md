# Casho Platform - Complete Architecture Guide

## 📋 Table of Contents

1. [Overview](#overview)
2. [AWS Infrastructure](#aws-infrastructure)
3. [Kubernetes Architecture](#kubernetes-architecture)
4. [Microservices](#microservices)
5. [Data Architecture](#data-architecture)
6. [Networking & Security](#networking--security)
7. [Deployment Architecture](#deployment-architecture)
8. [Service Communication](#service-communication)
9. [Monitoring & Observability](#monitoring--observability)

---

## Overview

### Platform Summary

**Casho** is a microservices-based platform deployed on AWS, running on Kubernetes (EKS) with event-driven architecture using Kafka. The platform handles user management, Web3 operations, task management, insights, trading (Polymarket, Perps), and various integrations.

### Key Characteristics

- **Architecture**: Microservices with event-driven communication
- **Orchestration**: Amazon EKS (Kubernetes 1.30)
- **Region**: ap-south-2 (Mumbai)
- **Account**: 533267367553
- **Environment**: Staging

---

## AWS Infrastructure

### 1. VPC (Virtual Private Cloud)

**VPC ID**: `vpc-0794c541acd7f104d`  
**Name**: `staging-vpc`  
**CIDR**: `10.1.0.0/16`

#### Subnets

| Subnet ID | Name | Type | AZ | CIDR | Purpose |
|-----------|------|------|----|----|---------|
| `subnet-0a236120eef18340a` | staging-private-subnet-1 | Private | ap-south-2a | 10.1.2.0/24 | EKS nodes, DocumentDB, MSK |
| `subnet-001efe49e41dabb4a` | staging-private-subnet-2 | Private | ap-south-2b | 10.1.3.0/24 | EKS nodes, DocumentDB, MSK |
| `subnet-0e1c398da50d5c995` | staging-public-subnet-1 | Public | ap-south-2a | - | ALB, NAT Gateway |
| `subnet-04243549ea3517dab` | staging-public-subnet-2 | Public | ap-south-2b | - | ALB, NAT Gateway |

#### Internet Gateway

- **IGW ID**: `igw-0ff88308aabf28afa`
- **Name**: `staging-ig`
- **Purpose**: Provides internet access to public subnets

### 2. EKS (Elastic Kubernetes Service)

**Cluster Name**: `staging-cluster`  
**Version**: Kubernetes 1.30  
**Status**: ACTIVE  
**Endpoint**: `https://66633DAE5E1D554865720D46ED574FCA.gr7.ap-south-2.eks.amazonaws.com`

#### Node Groups

**Node Group**: `dev-linux-nodes`
- **Instance Type**: `m6g.xlarge` (ARM64)
- **AMI Type**: AL2_ARM_64
- **Capacity**: 
  - Min: 1 node
  - Max: 4 nodes
  - Desired: 3 nodes
- **Subnets**: Private subnets (2 AZs)
- **Auto Scaling**: Enabled

#### Security Groups

| SG ID | Name | Purpose |
|-------|------|---------|
| `sg-04a5160d4e0dab07f` | eksctl-staging-cluster-cluster-ControlPlaneSecurityGroup | Control plane ↔ Worker nodes |
| `sg-04e56157d68ec3993` | eksctl-staging-cluster-cluster-ClusterSharedNodeSecurityGroup | Inter-node communication |
| `sg-0fe25e5250cddc642` | eks-cluster-sg-staging-cluster | EKS managed security group |

### 3. MSK (Managed Streaming for Apache Kafka)

**Cluster Name**: `staging-kafka-v2`  
**Kafka Version**: 3.5.1  
**Cluster ARN**: `arn:aws:kafka:ap-south-2:533267367553:cluster/staging-kafka-v2/342dbc17-288e-4b9b-9410-5c4f2cd25a10-2`

#### Configuration

- **Instance Type**: `kafka.t3.small`
- **Brokers**: 2 (across 2 AZs)
- **Storage**: 1000 GB EBS per broker
- **Subnets**: Private subnets (2 AZs)
- **Security Group**: `sg-0b03dea0d810e201a` (staging-sg-kafka)
- **Authentication**: Unauthenticated (PLAINTEXT)
- **Encryption**: 
  - At Rest: KMS key `arn:aws:kms:ap-south-2:533267367553:key/504e7b2f-baa7-4a1b-9f0f-ba495a3ad8e4`
  - In Transit: PLAINTEXT

#### Broker Endpoints

- `b-1.stagingkafkav2.8ekkzp.c2.kafka.ap-south-2.amazonaws.com:9092`
- `b-2.stagingkafkav2.8ekkzp.c2.kafka.ap-south-2.amazonaws.com:9092`

#### Topics

- `USER` - User lifecycle events
- `WEB3` - Web3 operations
- `POLYMARKET` - Trading events
- `SOCIAL_TRADING` - Social trading events
- `TASK_HUB` - Task management
- `SCHEDULER` - Scheduled jobs
- `INSIGHT_HUB` - Insights
- `GMAIL_CONNECTION` - Gmail integration
- `AMAZON_CONNECTION` - Amazon integration
- And more...

### 4. DocumentDB (MongoDB Compatible)

**Cluster Name**: `staging-mongodb`  
**Engine**: DocumentDB 5.0.0  
**Status**: Available  
**Multi-AZ**: Yes

#### Endpoints

- **Primary**: `staging-mongodb.cluster-cj8uweywwmfm.ap-south-2.docdb.amazonaws.com:27017`
- **Reader**: `staging-mongodb.cluster-ro-cj8uweywwmfm.ap-south-2.docdb.amazonaws.com:27017`

#### Configuration

- **Master Username**: `mongouser`
- **Port**: 27017
- **Availability Zones**: ap-south-2a, ap-south-2b, ap-south-2c
- **Backup Retention**: 1 day
- **Security Group**: `sg-04cda0f78f441eda5` (staging-sg-documentdb)
- **Encryption**: Enabled (KMS key: `arn:aws:kms:ap-south-2:533267367553:key/b4de592d-0889-4b1c-bd3a-8436553b4529`)

#### Database Instances

- **Primary**: `staging-mongodb` (Writer)
- **Replica**: `staging-mongodb2` (Reader)

#### Databases (per service)

- `identity_db` - User management
- `connecthub_db` - Connections
- `web3_db` - Web3 operations
- `taskhub_db` - Tasks and reminders
- `polymarket_db` - Trading data
- `insighthub_db` - Insights
- `scheduler_db` - Scheduled jobs
- `gmail_db` - Gmail integration
- `amazon_db` - Amazon integration
- `socialtrading_db` - Social trading groups and feeds
- And more...

### 5. ECR (Elastic Container Registry)

**Registry**: `533267367553.dkr.ecr.ap-south-2.amazonaws.com`

#### Container Repositories

| Repository | Purpose |
|------------|---------|
| `identity` | User management service (Django) |
| `connecthub` | Connection hub service (Django) |
| `web3` | Web3 operations service |
| `taskhub` | Task management service |
| `polymarket` | Polymarket trading service |
| `perps` | Perpetuals trading service |
| `insighthub` | Insights service |
| `scheduler` | Scheduler service |
| `notification` | Notification service |
| `gmail` | Gmail integration service |
| `amazon` | Amazon integration service |
| `livekit` | LiveKit agent service |
| `langgraph-proxy` | LangGraph proxy service |
| `social-trading` | Social trading service (new) |
| And more... |

### 6. S3 Buckets

| Bucket Name | Purpose |
|-------------|---------|
| `staging-casho-db-dump` | Database backups |
| `staging-data-records` | Data records storage |
| `insights-voice-records` | Voice/audio insights |

### 7. Application Load Balancer (ALB)

**Name**: `staging-alb`  
**Type**: Application Load Balancer  
**Scheme**: Internet-facing  
**DNS**: `staging-alb-2144832670.ap-south-2.elb.amazonaws.com`

#### Configuration

- **VPC**: `vpc-0794c541acd7f104d`
- **Subnets**: Public subnets (2 AZs)
- **Security Group**: `sg-08fb1816ce926c3f9` (staging-sg-lb)
- **Target**: Kubernetes ingress controller

### 8. Route53 DNS

**Hosted Zone**: `staging.casho.co`  
**Zone ID**: `Z08487871EBHIIPGZYTMY`

**Domain**: `backend.staging.casho.co` → ALB → Kubernetes Ingress

### 9. Lambda Functions

**Status**: No Lambda functions currently deployed in ap-south-2

---

## Kubernetes Architecture

### Namespace

**Default Namespace**: `default` (all services deployed here)

### Ingress Controller

**Type**: NGINX Ingress Controller  
**Host**: `backend.staging.casho.co`  
**Annotations**: 
- `nginx.ingress.kubernetes.io/proxy-body-size: "50m"`

### Services Overview

All services follow a consistent pattern:
- **HTTP API Server** (app deployment)
- **Kafka Consumer** (consumer deployment)
- **gRPC Server** (grpc deployment) - where applicable
- **Worker** (worker deployment) - for background jobs
- **Observer** (observer deployment) - for monitoring

---

## Microservices

### 1. Identity Service

**Type**: Django (Python)  
**Purpose**: User management, authentication, authorization  
**Port**: 8000  
**Database**: `identity_db` (PostgreSQL)  
**ECR**: `identity/django`

**Endpoints**:
- `/api/user/` - User management
- `/api/user/internal/auth-token/` - Internal auth

**Kafka Topics**:
- Produces: `USER.*` events
- Consumes: None

### 2. ConnectHub Service

**Type**: Django (Python)  
**Purpose**: Connection management, user shadows  
**Port**: 8010  
**Database**: `connecthub_db` (PostgreSQL)  
**ECR**: `connecthub/django`

**Endpoints**:
- `/api/connect-hub/` - Connection management

**Kafka Topics**:
- Consumes: `USER.user_profile_updated`, `USER.user_profile_deleted`

### 3. Web3 Service

**Type**: Node.js/TypeScript  
**Purpose**: Web3 operations, wallet management, token operations  
**Port**: 3110  
**Database**: `web3_db` (MongoDB)  
**ECR**: `web3/nodejs`

**Components**:
- HTTP API Server
- Kafka Consumer
- gRPC Server
- Worker

**Endpoints**:
- `/api/web3/` - Web3 operations

**Kafka Topics**:
- Produces: `WEB3.*` events
- Consumes: `USER.*` events

### 4. TaskHub Service

**Type**: Node.js/TypeScript  
**Purpose**: Task management, reminders, alerts  
**Port**: 3120  
**Database**: `taskhub_db` (MongoDB)  
**ECR**: `taskhub/nodejs`

**Components**:
- HTTP API Server
- Kafka Consumer
- gRPC Server
- Worker
- Observer

**Endpoints**:
- `/api/task-hub/` - Task management

**Kafka Topics**:
- Produces: `TASK_HUB.*` events
- Consumes: `USER.*`, `WEB3.*` events

**Integrations**:
- LangGraph for AI-powered task execution

### 5. Polymarket Service

**Type**: Node.js/TypeScript  
**Purpose**: Polymarket trading operations  
**Port**: 3130  
**Database**: `polymarket_db` (MongoDB)  
**ECR**: `polymarket/nodejs`

**Components**:
- HTTP API Server
- Kafka Consumer
- gRPC Server
- Worker
- Observer

**Endpoints**:
- `/api/polymarket/` - Trading operations

**Kafka Topics**:
- Produces: `POLYMARKET.*`, `SOCIAL_TRADING.*` events
- Consumes: `USER.*`, `WEB3.*` events

### 6. Social Trading Service

**Type**: Node.js/TypeScript  
**Purpose**: Social trading groups, activity feeds  
**Port**: 3160  
**Database**: `socialtrading_db` (MongoDB)  
**ECR**: `social-trading/nodejs` (to be created)

**Components**:
- HTTP API Server
- Kafka Consumer

**Endpoints**:
- `/api/social-trading/groups` - Group management
- `/api/social-trading/feed` - Activity feed
- `/api/social-trading/members` - Member management

**Kafka Topics**:
- Consumes: `POLYMARKET.*`, `USER.*` events
- Produces: `SOCIAL_TRADING.*` events

### 7. InsightHub Service

**Type**: Node.js/TypeScript  
**Purpose**: Insights and analytics  
**Port**: 3140  
**Database**: `insighthub_db` (MongoDB)  
**ECR**: `insighthub/nodejs`

**Components**:
- HTTP API Server
- Kafka Consumer
- gRPC Server
- Worker
- Observer

**Endpoints**:
- `/api/insight-hub/` - Insights

**Kafka Topics**:
- Produces: `INSIGHT_HUB.*` events
- Consumes: Various events

### 8. Perps Service

**Type**: Node.js/TypeScript  
**Purpose**: Perpetuals trading  
**Port**: 3150  
**Database**: `perps_db` (MongoDB)  
**ECR**: `perps/nodejs`

**Components**:
- HTTP API Server
- Kafka Consumer
- gRPC Server

**Endpoints**:
- `/api/perps/` - Perpetuals trading

### 9. Scheduler Service

**Type**: Node.js/TypeScript  
**Purpose**: Scheduled jobs and cron tasks  
**Port**: N/A (internal)  
**Database**: `scheduler_db` (MongoDB)  
**ECR**: `scheduler/nodejs`

**Components**:
- Kafka Consumer
- Worker (BullMQ)

**Kafka Topics**:
- Produces: `SCHEDULER.*` events
- Consumes: Various events for scheduling

### 10. Notification Service

**Type**: Node.js/TypeScript  
**Purpose**: Push notifications (FCM)  
**Port**: N/A (gRPC only)  
**ECR**: `notification/nodejs`

**Components**:
- gRPC Server
- Kafka Consumer

**Kafka Topics**:
- Consumes: `USER.*` events (for FCM token management)

### 11. Gmail Service

**Type**: Node.js/TypeScript  
**Purpose**: Gmail integration  
**Port**: N/A (gRPC only)  
**Database**: `gmail_db` (MongoDB)  
**ECR**: `gmail/nodejs`

**Components**:
- gRPC Server
- Kafka Consumer
- Worker

**Kafka Topics**:
- Produces: `GMAIL_CONNECTION.*` events
- Consumes: Various events

### 12. Amazon Service

**Type**: Node.js/TypeScript  
**Purpose**: Amazon integration  
**Port**: N/A  
**Database**: `amazon_db` (MongoDB)  
**ECR**: `amazon/nodejs`

**Components**:
- HTTP API Server
- Kafka Consumer
- Worker

**Kafka Topics**:
- Produces: `AMAZON_CONNECTION.*` events

### 13. LiveKit Service

**Type**: Python  
**Purpose**: Real-time video/audio agent interactions  
**ECR**: `livekit/nodejs`

**Components**:
- Agent deployment

### 14. LangGraph Proxy Service

**Type**: Node.js/TypeScript  
**Purpose**: Proxy for LangGraph AI agent  
**Port**: 8020  
**ECR**: `langgraph-proxy/nodejs`

**Endpoints**:
- `/api/langgraph-proxy/v1` - LangGraph proxy

**External Integration**:
- LangGraph API: `https://supervisoragent-20a3b6d776be54878b8ae11c30d601a2.us.langgraph.app`

---

## Data Architecture

### Database Strategy

#### PostgreSQL (Django Services)
- **Identity**: User management, authentication
- **ConnectHub**: Connection metadata

#### MongoDB/DocumentDB (Node.js Services)
- **Web3**: Wallet data, token operations
- **TaskHub**: Tasks, reminders, alerts
- **Polymarket**: Trading data, orders, positions
- **Social Trading**: Groups, members, activity feeds
- **InsightHub**: Insights and analytics
- **Scheduler**: Scheduled job metadata
- **Gmail**: Gmail integration data
- **Amazon**: Amazon integration data
- And more...

### Data Flow

```
User Action → HTTP API → Service → Database
                    ↓
                 Kafka Event
                    ↓
              Other Services (Consumers)
```

### Event-Driven Architecture

**Pattern**: Event-driven microservices using Kafka

**Flow**:
1. Service A performs action
2. Service A publishes Kafka event
3. Kafka distributes event to subscribers
4. Services B, C, D consume event
5. Services update their databases/state

**Example**: User creates account
1. Identity service creates user → `USER.user_created`
2. ConnectHub consumes → Creates user shadow
3. Web3 consumes → Initializes wallet
4. TaskHub consumes → Sets up default tasks
5. Notification consumes → Registers FCM token

---

## Networking & Security

### Security Groups

| SG ID | Name | Purpose | Ingress | Egress |
|-------|------|---------|---------|--------|
| `sg-04a5160d4e0dab07f` | EKS Control Plane SG | EKS control plane | EKS nodes | All |
| `sg-04e56157d68ec3993` | EKS Node SG | EKS worker nodes | Cluster | All |
| `sg-0b03dea0d810e201a` | staging-sg-kafka | MSK cluster | EKS nodes | All |
| `sg-04cda0f78f441eda5` | staging-sg-documentdb | DocumentDB | EKS nodes | All |
| `sg-08fb1816ce926c3f9` | staging-sg-lb | ALB | Internet (HTTPS) | EKS nodes |

### Network Flow

```
Internet
  ↓
ALB (Public Subnet)
  ↓
Kubernetes Ingress (EKS)
  ↓
Service Pods (Private Subnet)
  ↓
DocumentDB / MSK (Private Subnet)
```

### Encryption

- **DocumentDB**: Encrypted at rest (KMS), encrypted in transit
- **MSK**: Encrypted at rest (KMS), PLAINTEXT in transit
- **EKS**: TLS for API server
- **ALB**: HTTPS (assumed)

---

## Deployment Architecture

### Build & Deploy

**Tool**: Skaffold  
**Registry**: ECR (`533267367553.dkr.ecr.ap-south-2.amazonaws.com`)  
**Method**: Kustomize (base + overlay)

### Deployment Pattern

```
Base Manifests (k8s-v2/base/)
  ↓
Staging Overlay (k8s-v2/overlay/staging/)
  ↓
Kubernetes Apply
```

### Service Deployment Structure

Each service has:
- `app.deployment.yaml` - HTTP API server
- `consumer.deployment.yaml` - Kafka consumer
- `grpc.deployment.yaml` - gRPC server (if applicable)
- `worker.deployment.yaml` - Background worker (if applicable)
- `config.yaml` - ConfigMap
- `secret.yaml` - Secrets
- `kustomization.yaml` - Kustomize config

### Resource Limits

**Standard Pod Resources**:
- **CPU**: Request 250m, Limit 500m
- **Memory**: Request 256Mi, Limit 512Mi

**Worker Pods** (higher limits):
- **CPU**: Request 500m, Limit 1000m
- **Memory**: Request 512Mi, Limit 1024Mi

---

## Service Communication

### HTTP REST APIs

**Pattern**: RESTful APIs exposed via Kubernetes Ingress  
**Authentication**: JWT tokens  
**Base URL**: `https://backend.staging.casho.co`

### gRPC

**Pattern**: Internal service-to-service communication  
**Port Range**: 50000-60000  
**Authentication**: Internal JWT tokens

### Kafka Events

**Pattern**: Asynchronous event-driven communication  
**Broker**: AWS MSK  
**Topics**: Service-specific topics

**Event Format**:
```json
{
  "event_type": "SERVICE.ACTION",
  "data": { ... },
  "tracker_id": "request-id"
}
```

### Internal Service Discovery

**Pattern**: Kubernetes DNS  
**Format**: `{service-name}.default.svc.cluster.local:{port}`

**Examples**:
- `identity-service.default.svc.cluster.local:8000`
- `web3-service.default.svc.cluster.local:3110`
- `langgraph-proxy-service.default.svc.cluster.local:8020`

---

## Monitoring & Observability

### Logging

- **Kubernetes**: Pod logs via `kubectl logs`
- **CloudWatch**: EKS control plane logs (if enabled)
- **Application**: Winston logger (Node.js), Django logging (Python)

### Metrics

- **Kubernetes**: Built-in metrics
- **Application**: Custom metrics (if implemented)

### Tracing

- **Request ID**: `x-request-id` header propagated across services
- **Kafka**: `tracker_id` in events

---

## External Integrations

### LangGraph

**URL**: `https://supervisoragent-20a3b6d776be54878b8ae11c30d601a2.us.langgraph.app`  
**Purpose**: AI agent execution  
**Usage**: TaskHub, InsightHub

### LiveKit

**Purpose**: Real-time video/audio  
**Usage**: Agent interactions

### Firebase Cloud Messaging (FCM)

**Purpose**: Push notifications  
**Usage**: Notification service

### External APIs

- **Polymarket**: Trading API
- **Binance**: Token prices
- **Google**: Gmail API
- **Amazon**: Amazon API

---

## Infrastructure Summary

### AWS Resources

| Service | Count | Purpose |
|---------|-------|---------|
| EKS Cluster | 1 | Kubernetes orchestration |
| EKS Node Group | 1 | Worker nodes (3 nodes) |
| MSK Cluster | 1 | Kafka message broker |
| DocumentDB Cluster | 1 | MongoDB database |
| ECR Repositories | 20+ | Container images |
| S3 Buckets | 3 | Storage |
| ALB | 1 | Load balancer |
| VPC | 1 | Network isolation |
| Route53 Zone | 1 | DNS management |

### Kubernetes Resources

| Resource Type | Count (approx) |
|---------------|-----------------|
| Deployments | 40+ |
| Services | 40+ |
| ConfigMaps | 20+ |
| Secrets | 20+ |
| Ingress | 1 |

### Microservices

| Service Type | Count |
|--------------|-------|
| Django Services | 2 |
| Node.js Services | 12+ |
| Python Services | 1 |

---

## High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Internet                              │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ↓
┌─────────────────────────────────────────────────────────────┐
│              Application Load Balancer (ALB)                │
│         staging-alb-2144832670.ap-south-2.elb.amazonaws.com │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ↓
┌─────────────────────────────────────────────────────────────┐
│              Kubernetes Ingress (NGINX)                      │
│              backend.staging.casho.co                        │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        ↓              ↓              ↓
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Identity   │ │    Web3      │ │  TaskHub     │
│   (Django)   │ │  (Node.js)   │ │  (Node.js)   │
└──────┬───────┘ └──────┬───────┘ └──────┬───────┘
       │                │                │
       └────────────────┼────────────────┘
                        │
                        ↓
        ┌───────────────────────────────┐
        │      Kafka (MSK)              │
        │  staging-kafka-v2            │
        └───────────────┬───────────────┘
                        │
        ┌───────────────┼───────────────┐
        ↓               ↓               ↓
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│  Consumers   │ │  Consumers   │ │  Consumers   │
│  (Services)  │ │  (Services)  │ │  (Services)  │
└──────────────┘ └──────────────┘ └──────────────┘
        │               │               │
        └───────────────┼───────────────┘
                        │
                        ↓
        ┌───────────────────────────────┐
        │   DocumentDB (MongoDB)        │
        │  staging-mongodb.cluster...   │
        └───────────────────────────────┘
```

---

## Service Port Mapping

| Service | HTTP Port | gRPC Port | Purpose |
|---------|----------|-----------|---------|
| Identity | 8000 | - | User management |
| ConnectHub | 8010 | - | Connections |
| Web3 | 3110 | 50010 | Web3 operations |
| TaskHub | 3120 | 50020 | Task management |
| Polymarket | 3130 | 50030 | Trading |
| InsightHub | 3140 | 50040 | Insights |
| Perps | 3150 | 50050 | Perpetuals |
| Social Trading | 3160 | - | Social trading |
| LangGraph Proxy | 8020 | - | AI proxy |
| Notification | - | 50060 | Notifications |
| Gmail | - | 50070 | Gmail integration |

---

## Database Schema Overview

### PostgreSQL (Identity, ConnectHub)

- **Users**: User accounts, authentication
- **UserShadows**: User data copies for ConnectHub
- **Connections**: User connections

### MongoDB/DocumentDB (All Other Services)

Each service has its own database with collections:
- **Web3**: Wallets, tokens, transactions
- **TaskHub**: Todos, reminders, alerts
- **Polymarket**: Orders, positions, markets
- **Social Trading**: Groups, members, activity feeds
- **InsightHub**: Insights, analytics
- And more...

---

## Security Architecture

### Authentication & Authorization

- **JWT Tokens**: Used for API authentication
- **Internal Tokens**: For service-to-service communication
- **Kubernetes RBAC**: For cluster access control

### Network Security

- **Private Subnets**: All services run in private subnets
- **Security Groups**: Restrictive ingress/egress rules
- **VPC Isolation**: All resources in dedicated VPC

### Data Security

- **Encryption at Rest**: KMS encryption for DocumentDB, MSK
- **Encryption in Transit**: TLS for APIs, DocumentDB
- **Secrets Management**: Kubernetes Secrets

---

## Disaster Recovery

### Backups

- **DocumentDB**: Automated backups (1 day retention)
- **S3**: Database dumps stored in `staging-casho-db-dump`

### High Availability

- **Multi-AZ**: DocumentDB, MSK, EKS nodes across 2+ AZs
- **Auto Scaling**: EKS node group auto-scales (1-4 nodes)
- **Load Balancing**: ALB distributes traffic

---

## Cost Optimization

### Resource Sizing

- **EKS Nodes**: ARM64 instances (m6g.xlarge) - cost-effective
- **MSK**: t3.small instances - appropriate for staging
- **DocumentDB**: Multi-AZ for HA, but staging environment

### Storage

- **EBS**: 1000 GB per MSK broker
- **S3**: Lifecycle policies (assumed)

---

## Future Enhancements

### Recommended Improvements

1. **Monitoring**: Implement Prometheus + Grafana
2. **Logging**: Centralized logging (ELK stack or CloudWatch)
3. **Tracing**: Distributed tracing (Jaeger or AWS X-Ray)
4. **Security**: 
   - Enable MSK authentication (SASL/SCRAM or IAM)
   - Enable TLS for MSK
   - Implement network policies
5. **CI/CD**: Automated deployment pipelines
6. **Auto Scaling**: HPA/VPA for pods
7. **Multi-Region**: For production

---

## Quick Reference

### AWS Account
- **Account ID**: 533267367553
- **Region**: ap-south-2 (Mumbai)

### Key Endpoints
- **API**: `https://backend.staging.casho.co`
- **EKS**: `staging-cluster`
- **MongoDB**: `staging-mongodb.cluster-cj8uweywwmfm.ap-south-2.docdb.amazonaws.com:27017`
- **Kafka**: `b-1.stagingkafkav2.8ekkzp.c2.kafka.ap-south-2.amazonaws.com:9092`

### Key Commands

```bash
# Connect to EKS
aws eks update-kubeconfig --name staging-cluster --region ap-south-2

# List pods
kubectl get pods

# View logs
kubectl logs -l app=web3

# Connect to MongoDB
mongosh "mongodb://mongouser:<password>@staging-mongodb.cluster-cj8uweywwmfm.ap-south-2.docdb.amazonaws.com:27017/socialtrading_db?authSource=admin&replicaSet=rs0"
```

---

**Last Updated**: 2025-12-17  
**Version**: 1.0  
**Maintained By**: Casho Platform Team

