# Use an official Node.js runtime as the base image
FROM node:22.11-alpine as build

# Install Python, build tools, and other dependencies
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    libudev-zero-dev \
    libusb-dev \
    linux-headers \
    && ln -sf python3 /usr/bin/python

# Set Python version for npm
ENV PYTHON=/usr/bin/python3

# Set the working directory in the container
WORKDIR /app

# Copy the package.json and package-lock.json files to the container
COPY package*.json ./

RUN npm install -g npm@latest

# Install the dependencies
RUN npm install

# Copy the rest of the application files to the container
COPY . .

# Build the TypeScript code to JavaScript
RUN npm run build

# Stage 2: Production Stage
FROM node:22.11-alpine as deploy

WORKDIR /app

# Copy only the necessary files from the build stage (node_modules and built files)
COPY --from=build /app /app

# Set Node.js options
ENV NODE_OPTIONS=--max-old-space-size=1024

# Specify the command to run when the container starts
CMD [ "npm", "run", "app:dev" ]
