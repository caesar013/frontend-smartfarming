# Use an official Node.js runtime as a parent image
FROM node:20.19.3-alpine3.22

# Set the working directory in the container
WORKDIR /home/node/app

# Copy package.json and package-lock.json to leverage Docker cache
COPY package*.json ./

# Change ownership of the working directory to the node user
RUN chown -R node:node /home/node/app

# Switch to the node user
USER node

# Install project dependencies
RUN npm ci

# Copy the rest of the application's source code
COPY . .

# Expose the port the app runs on
EXPOSE 5173

# The command to run the development server
CMD ["npm", "run", "dev"]