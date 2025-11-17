# Use Node.js LTS version as base image
FROM node:20-slim

# Set working directory
WORKDIR /app

# Install system dependencies and tools needed for yt-dlp and ffmpeg
RUN apt-get update && \
    apt-get install -y \
    python3 \
    python3-pip \
    ffmpeg \
    wget \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install yt-dlp by downloading the binary directly (most reliable method)
RUN curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp && \
    chmod a+rx /usr/local/bin/yt-dlp

# Copy package files
COPY package*.json ./

# Install Node.js dependencies
RUN npm install

# Copy application files
COPY . .

# Create a directory for downloads (optional, can be mounted as volume)
RUN mkdir -p /app/downloads

# Set the default command (use ENTRYPOINT to allow passing arguments)
ENTRYPOINT ["node", "index.js"]
CMD ["--help"]

