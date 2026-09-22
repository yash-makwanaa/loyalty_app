# Running Docker Compose for Different Architectures

This guide explains how to run a Docker Compose file for different architectures, specifically for AMD and ARM64.

## Prerequisites

Make sure you have the following installed on your machine:

- Docker
- Docker Compose

## Running for AMD Architecture

To run the Docker Compose file for AMD architecture, follow these steps:

```
docker-compose -f nfs-docker-compose.yaml up -d 
```

## Running for ARM64 Architecture

Replace image in nfs-docker-compose.yaml to 
```
uchiha007/nfs-server-alpine-amd:latest
```
