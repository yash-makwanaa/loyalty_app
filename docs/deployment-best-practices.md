# Deployment Best Practices

This document outlines the standard deployment process for all services to staging/production environments.

## Prerequisites

1. **AWS CLI configured** with appropriate credentials
2. **kubectl** configured for the target cluster
3. **Docker** installed and running
4. **Skaffold** installed
5. **Git** repository on the correct branch

## Standard Deployment Process

### Step 1: Clean Up Old Resources

**Always delete old deployments and pods before deploying new ones:**

```bash
# Delete all Skaffold-managed resources
skaffold delete -p staging

# Wait for cleanup (optional but recommended)
sleep 5

# Force delete any remaining pods (if needed)
kubectl delete pods --all --grace-period=0 --force

# Verify cleanup
kubectl get pods | wc -l  # Should show minimal system pods
```

### Step 2: Authenticate with ECR

**Login to AWS ECR before building images:**

```bash
aws ecr get-login-password --region ap-south-2 | \
    docker login --username AWS --password-stdin \
    533267367553.dkr.ecr.ap-south-2.amazonaws.com
```

### Step 3: Get Git Commit Hash

**Use git commit hash for image tagging:**

```bash
export STATE=$(git rev-list -1 HEAD --abbrev-commit)
echo "Git commit: $STATE"
echo "Branch: $(git branch --show-current)"
```

**Important:** Ensure you're on the correct branch (e.g., `social` for social trading features).

### Step 4: Build Images

**Build all images and save build manifest:**

```bash
skaffold build --profile staging --file-output build-$STATE.json
```

**Verify build:**
- Check that all expected images are built
- Verify `build-$STATE.json` file is created
- Check for any build errors

### Step 5: Deploy to Cluster

**Deploy using the build manifest:**

```bash
skaffold deploy -p staging -a build-$STATE.json
```

**Monitor deployment:**
- Watch for deployment errors
- Check pod status: `kubectl get pods -l app=<service-name>`
- Verify all deployments are ready

### Step 6: Verify Deployment

**Check service health:**

```bash
# Check pod status
kubectl get pods -l app=<service-name>

# Check logs
kubectl logs -l app=<service-name> --tail=50

# Check deployment image
kubectl get deployment <service-name>-httpserver -o jsonpath='{.spec.template.spec.containers[0].image}'

# Test API endpoint (if applicable)
curl https://backend.staging.casho.co/api/<service-name>/health
```

## Complete Deployment Script

```bash
#!/bin/bash
set -e

SERVICE_NAME="social-trading"  # Change as needed
PROFILE="staging"              # staging or production
REGION="ap-south-2"
ECR_REGISTRY="533267367553.dkr.ecr.ap-south-2.amazonaws.com"

echo "🚀 Starting deployment for $SERVICE_NAME..."

# Step 1: Clean up
echo "🧹 Step 1: Cleaning up old resources..."
skaffold delete -p $PROFILE || true
sleep 5
kubectl delete pods --all --grace-period=0 --force || true
echo "✅ Cleanup complete"

# Step 2: Authenticate
echo "🔐 Step 2: Authenticating with ECR..."
aws ecr get-login-password --region $REGION | \
    docker login --username AWS --password-stdin $ECR_REGISTRY
echo "✅ Authentication complete"

# Step 3: Get commit hash
export STATE=$(git rev-list -1 HEAD --abbrev-commit)
echo "📝 Step 3: Git commit: $STATE"
echo "📝 Branch: $(git branch --show-current)"

# Step 4: Build
echo "🔨 Step 4: Building images..."
skaffold build --profile $PROFILE --file-output build-$STATE.json
echo "✅ Build complete"

# Step 5: Deploy
echo "🚀 Step 5: Deploying to $PROFILE..."
skaffold deploy -p $PROFILE -a build-$STATE.json
echo "✅ Deployment complete"

# Step 6: Verify
echo "🔍 Step 6: Verifying deployment..."
sleep 15
kubectl get pods -l app=$SERVICE_NAME
kubectl logs -l app=$SERVICE_NAME --tail=20

echo "✅ Deployment verification complete!"
```

## Common Issues and Solutions

### Issue: Image Pull Errors

**Symptoms:** Pods stuck in `ImagePullBackOff` or `ErrImagePull`

**Solutions:**
1. Verify ECR repository exists: `aws ecr describe-repositories --region ap-south-2`
2. Check image name mapping in `skaffold.yaml` matches deployment YAML
3. Ensure staging profile artifact name matches deployment image reference
4. Verify ECR authentication: `aws ecr get-login-password --region ap-south-2`

### Issue: Pods Not Starting

**Symptoms:** Pods in `Pending` or `CrashLoopBackOff`

**Solutions:**
1. Check resource limits: `kubectl describe pod <pod-name>`
2. Check logs: `kubectl logs <pod-name>`
3. Verify environment variables and secrets
4. Check database/Redis connectivity

### Issue: Skaffold Build Fails

**Symptoms:** Build errors or missing artifacts

**Solutions:**
1. Check `skaffold.yaml` has correct artifact definitions
2. Verify Dockerfile exists in service directory
3. Check for syntax errors in `package.json` or `Dockerfile`
4. Ensure all dependencies are installed

### Issue: Image Name Mismatch

**Symptoms:** Deployment uses wrong image name

**Solutions:**
1. Check staging profile in `skaffold.yaml` uses correct image name
2. Verify patch files in `k8s-v2/overlay/staging/<service>/` use correct image reference
3. Ensure base deployment YAML matches patch files
4. Check Skaffold image mapping in build output

## Image Naming Convention

- **Base artifacts (local-dev):** Use full path like `service/nodejs` or `service/django`
- **Staging artifacts:** Use short name like `service` (Skaffold maps automatically)
- **Deployment YAML:** Use full path like `service/nodejs` (Skaffold replaces with ECR path)

## Branch Strategy

- **Feature branches:** Test locally first, then deploy to staging
- **Main/master:** Deploy to production only after staging verification
- **Always verify branch:** `git branch --show-current` before deployment

## Rollback Procedure

If deployment fails:

```bash
# Delete failed deployment
skaffold delete -p staging

# Deploy previous version (use previous commit hash)
export STATE=<previous-commit-hash>
skaffold deploy -p staging -a build-$STATE.json
```

## Notes

- Always follow the complete cleanup → build → deploy → verify cycle
- Never skip cleanup step - it prevents image pull errors and resource conflicts
- Keep build manifest files (`build-*.json`) for rollback purposes
- Monitor logs after deployment to catch runtime errors early
- Test API endpoints after deployment to ensure service is functional

