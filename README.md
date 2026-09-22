# loyalty_app
A platform for users to earn money via sharing there data through Oauth integrated platforms(Gmail, Discord, Steam, etc), designed and implemented a scalable microservice system to handle data collection, processing, and reward management, performance tuning to ensure the platform could handle high volumes of data and user interactions efficiently.

# INSTALLABLES ORB

- [Install VSCODE](https://code.visualstudio.com/download/)

- [Install Docker Desktop](https://docs.docker.com/desktop/)

- [Enable Kubernetes](https://docs.docker.com/desktop/kubernetes/)

- [Install Skaffold](https://skaffold.dev/docs/install/)

- [Install Ingress Nginx](https://kubernetes.github.io/ingress-nginx/deploy/)

## CHANGE THE ${PWD} TO LOCALPATH

Retrieve the present working directory (PWD) for the ./k8s/manifests/volumes directory and substitute ${PWD} with this value.

## CREATE PERSISTENT VOLUMES

```
kubectl apply -f k8s/manifests/volumes/
```

## RUN FROM TERMINAL

```
skaffold dev
```

## CLEAN UP

```
kubectl delete -f k8s/manifests/volumes/
skaffold delete
```

## RUN FROM IDE

[Install CloudCode Extension](https://cloud.google.com/code/docs/vscode/install)

## K8s Dashboard

- Load YAML

```
cd k8s/
kubectl apply -f https://raw.githubusercontent.com/kubernetes/dashboard/v2.7.0/aio/deploy/recommended.yaml
kubectl apply -f dashboard-user/
```

- Get Bearer token (copy this token)

```
kubectl -n kubernetes-dashboard create token admin-user
```

- Enable dashboard

```
kubectl proxy
```

- [Paste the token here](http://localhost:8001/api/v1/namespaces/kubernetes-dashboard/services/https:kubernetes-dashboard:/proxy/)

## TEST

- [Identity](http://localhost/api/identity/)
- [notification](http://localhost/api/notification/)

## To open port for connection to MongoDB

kubectl port-forward gmail-db-statefulset-0 28017:27017

## Build Docker Images for Staging

SKAFFOLD_DEFAULT_REPO=509310833893.dkr.ecr.ap-south-2.amazonaws.com skaffold build -p staging

## gRPC Server local Setup Guide

### Step 1: locate /etc/hosts(windows)

- In windows the etc is in the path

```
C:\Windows\System32\drivers\etc
```

### Step 2: Update `/etc/hosts`

- To resolve `grpc.localhost` to `127.0.0.1`, add the following line to your `hosts` file:

```
	127.0.0.1       grpc.localhost
```

### Step 3: Fix Permission Issues (Windows)

-If you are unable to edit the file even after opening it as an administrator:

- #### Right-click on `hosts` and select Properties.
- #### Navigate to the **Security** tab and click **Edit**.
- #### Select your user and check **Modify** under permissions.
- #### Save the changes and edit the file again.


# Installables Agents
* Install deps using 'poetry install' or pip
* Run 'langgraph dev'
* Try Agent in LangGraph Studio
* Use the https://langchain-ai.github.io/langgraph/cloud/reference/api/api_ref.html#tag/threads



### Generate python gRPC Code
-install grpc-tools using the following command:
```sh
python -m pip install grpcio-tools==1.71.0
```

- Run the following command to generate python gRPC code adjusting the paths for files:
```sh
python -m grpc_tools.protoc -I./app/grpc/proto --python_out=./app/grpc/build --pyi_out=./app/grpc/build --grpc_python_out=./app/grpc/build app/grpc/proto/*.proto
```