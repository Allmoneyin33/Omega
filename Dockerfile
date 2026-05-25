# Use a Debian-based Node image to support Python and Playwright installation
FROM node:20-bullseye

# Install Python 3, pip, and system dependencies
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    cron \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 1. Install Node.js dependencies
COPY package*.json ./
RUN npm install

# 2. Install Python dependencies for OMEGA Kernel
COPY requirements.txt ./
RUN pip3 install --no-cache-dir -r requirements.txt
RUN playwright install chromium
RUN playwright install-deps

# 3. Copy source code
COPY . .

# 4. Build the React/Vite client and Express server
RUN npm run build

# Cloud Run injects the PORT environment variable (default 8080)
EXPOSE 8080
ENV PORT=8080

# 5. Start the Node.js server (which can optionally spawn the Python daemon)
CMD ["npm", "start"]
