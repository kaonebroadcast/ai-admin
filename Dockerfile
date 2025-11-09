# 1. Base image
FROM node:22

# 2. Set working directory
WORKDIR /app

# 3. Copy dependency manifests
COPY package.json ./

# 4. Install dependencies
RUN yarn install --frozen-lockfile

# 5. Copy application source
COPY . .

# 6. Build Next.js app
RUN yarn build

# 7. Expose port and run app
EXPOSE 3000
