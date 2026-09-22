# Use an official Node.js runtime as the base image
FROM node:22.11-alpine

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
RUN cp ./src/firebase/serviceAccount.json ./dist/firebase/serviceAccount.json

# Specify the command to run when the container starts
ENV NODE_OPTIONS=--max-old-space-size=512

CMD [ "npm", "run" ]
