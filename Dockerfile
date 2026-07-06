# Use Node 20 alpine as a lightweight base image
FROM node:20-alpine

# Set the working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including devDependencies needed for building)
RUN npm ci

# Copy the Prisma schema and generate the Prisma Client
COPY prisma ./prisma
RUN npx prisma generate

# Copy the rest of the application files
COPY . .

# Build the application (runs Vite build for React + Esbuild for Express)
RUN npm run build

# Remove development dependencies to keep the image slim
RUN npm prune --production

# Expose the port the app runs on (3000)
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Command to run the application
CMD ["npm", "run", "start"]
