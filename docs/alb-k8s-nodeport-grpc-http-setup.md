
# 🚀 Setting Up Application Load Balancer (ALB) for HTTP & gRPC (Kubernetes - NodePort)

This guide summarizes how to configure an ALB to route both REST (HTTP) and gRPC traffic to services running on Kubernetes using Ingress type NodePort and a single HTTP/2 target group.

---

## ✅ 1. Deploy Ingress Controller with Type NodePort

Use the bare-metal manifest provided by the official ingress-nginx project and modify the service type to NodePort.

### Steps:

1. Download the manifest:
```bash
curl -O https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.10.0/deploy/static/provider/baremetal/deploy.yaml
```

2. Edit the service definition to change the type from `LoadBalancer` to `NodePort`:
```yaml
kind: Service
apiVersion: v1
metadata:
  name: ingress-nginx-controller
...
spec:
  type: NodePort  # ← change this line
```

3. Apply the manifest:
```bash
kubectl apply -f deploy.yaml
```

This will deploy the ingress controller using NodePort, which allows the ALB to forward traffic to it using the exposed NodePort.

---

## ✅ 2. Find the NodePort Exposed by the Ingress Controller

To identify the NodePort your Ingress controller is using:

```bash
kubectl get svc -n <ingress-namespace>
```

Example output:

```
NAME                         TYPE       CLUSTER-IP     EXTERNAL-IP   PORT(S)
ingress-nginx-controller     NodePort   10.0.0.1       <none>        80:30080/TCP, 443:30443/TCP
```

Use the NodePort (e.g., `30080` or `30443`) as the port when creating your target group.

---

## ✅ 3. Create a Target Group

- **Target Type**: `instance`
- **Protocol**: `HTTP`
- **Port**: NodePort exposed by your Kubernetes Ingress (e.g., `30080`)
- **Protocol Version**: `HTTP2`
- **Health Check Path**: `/healthz` (must be HTTP/1.1 compatible)
- A **single target group** handles both HTTP and gRPC traffic.

---

## ✅ 4. Attach Target Group to Auto Scaling Group

- Attach the target group to your Kubernetes worker nodes' Auto Scaling Group to auto-register instances.

---

## ✅ 5. Configure Security Groups

- **ALB Security Group**
  - Inbound: Allow traffic on port `80` and `443` (if using TLS)

- **Worker Node Security Group**
  - Inbound: Allow traffic from the **ALB security group** on the NodePorts (e.g., `30080`, `30443`)

---

## ✅ 6. Create the ALB

- **Scheme**: Internet-facing or internal
- **Listeners**:
  - **HTTPS Listener (Port 443)**:  
    - Forward to the HTTP2 target group
  - **HTTP Listener (Port 80)** (optional):  
    - Redirect all requests to HTTPS using a listener rule

---
