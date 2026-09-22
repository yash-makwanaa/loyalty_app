# Deployment Quick Reference

## Standard Deployment Commands

```bash
# 1. Clean up old resources
skaffold delete -p staging
kubectl delete pods --all --grace-period=0 --force

# 2. Authenticate with ECR
aws ecr get-login-password --region ap-south-2 | \
    docker login --username AWS --password-stdin \
    533267367553.dkr.ecr.ap-south-2.amazonaws.com

# 3. Get commit hash
export STATE=$(git rev-list -1 HEAD --abbrev-commit)

# 4. Build images
skaffold build --profile staging --file-output build-$STATE.json

# 5. Deploy
skaffold deploy -p staging -a build-$STATE.json

# 6. Verify
kubectl get pods -l app=<service-name>
kubectl logs -l app=<service-name> --tail=50
```

## Using the Deployment Script

```bash
# Deploy all services
./scripts/deploy.sh all staging

# Deploy specific service
./scripts/deploy.sh social-trading staging
```

## Common Verification Commands

```bash
# Check pod status
kubectl get pods -l app=social-trading

# Check logs
kubectl logs -l app=social-trading --tail=50
kubectl logs -l app=social-trading-consumer --tail=50

# Check deployment image
kubectl get deployment social-trading-httpserver -o jsonpath='{.spec.template.spec.containers[0].image}'

# Check service health
curl https://backend.staging.casho.co/api/social-trading/health

# Describe pod (for debugging)
kubectl describe pod -l app=social-trading
```

## Important Notes

- **Always clean up first** - Prevents image pull errors and resource conflicts
- **Check branch** - Ensure you're on the correct branch before deploying
- **Monitor logs** - Check logs immediately after deployment for errors
- **Keep build files** - Save `build-*.json` files for rollback if needed

For detailed best practices, see: [deployment-best-practices.md](./deployment-best-practices.md)

