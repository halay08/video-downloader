# Multi-Platform Video Downloader

A Node.js application for downloading videos from **YouTube, TikTok, Facebook, Instagram, Twitter/X, and 1000+ other platforms** with support for various quality formats and audio merging.

Powered by [yt-dlp](https://github.com/yt-dlp/yt-dlp), which supports over 1000 video hosting sites.

## Prerequisites

- Docker (for containerized deployment)
- OR Node.js 20+ and system dependencies (yt-dlp, ffmpeg)

## Docker Usage

### Build the Docker image:

```bash
docker build -t youtube-downloader .
```

### Run with Docker:

```bash
# Show help
docker run --rm youtube-downloader

# List available formats (YouTube)
docker run --rm -v $(pwd)/downloads:/app/downloads youtube-downloader --list-formats "https://youtube.com/watch?v=VIDEO_ID"

# Download YouTube video (best quality with audio)
docker run --rm -v $(pwd)/downloads:/app/downloads youtube-downloader "https://youtube.com/watch?v=VIDEO_ID"

# Download TikTok video (with watermark - default)
docker run --rm -v $(pwd)/downloads:/app/downloads youtube-downloader "https://www.tiktok.com/@user/video/VIDEO_ID"

# Download TikTok video without watermark
docker run --rm -v $(pwd)/downloads:/app/downloads youtube-downloader --no-watermark "https://www.tiktok.com/@user/video/VIDEO_ID"

# Download TikTok audio only
docker run --rm -v $(pwd)/downloads:/app/downloads youtube-downloader --audio-only "https://www.tiktok.com/@user/video/VIDEO_ID"

# Download Facebook video (best quality - default)
docker run --rm -v $(pwd)/downloads:/app/downloads youtube-downloader "https://www.facebook.com/watch/?v=VIDEO_ID"

# Download Facebook video in SD quality
docker run --rm -v $(pwd)/downloads:/app/downloads youtube-downloader --sd "https://www.facebook.com/watch/?v=VIDEO_ID"

# Download Facebook video in HD quality
docker run --rm -v $(pwd)/downloads:/app/downloads youtube-downloader --hd "https://www.facebook.com/watch/?v=VIDEO_ID"

# Download Facebook video in HD quality with audio (merge video + audio)
docker run --rm -v $(pwd)/downloads:/app/downloads youtube-downloader --hd --with-audio "https://www.facebook.com/watch/?v=VIDEO_ID"

# Download specific format with audio merge (YouTube)
docker run --rm -v $(pwd)/downloads:/app/downloads youtube-downloader --format 137 --with-audio "https://youtube.com/watch?v=VIDEO_ID"
```

### Mount volumes:

- `-v $(pwd)/downloads:/app/downloads` - Mounts a local directory to save downloaded files

## Local Development

### Install dependencies:

```bash
npm install
```

### Install system dependencies:

**macOS:**

```bash
brew install yt-dlp ffmpeg
```

**Ubuntu/Debian:**

```bash
sudo apt update
sudo apt install yt-dlp ffmpeg
```

**Fedora/RHEL:**

```bash
sudo dnf install yt-dlp ffmpeg
```

### Run:

```bash
# YouTube
node index.js "https://youtube.com/watch?v=VIDEO_ID"

# TikTok
node index.js "https://www.tiktok.com/@user/video/VIDEO_ID"

# Facebook
node index.js "https://www.facebook.com/watch/?v=VIDEO_ID"
```

## Usage

```bash
# Show help
node index.js --help

# List available formats (YouTube)
node index.js --list-formats "https://youtube.com/watch?v=VIDEO_ID"

# Download best quality with audio (default)
node index.js "https://youtube.com/watch?v=VIDEO_ID"

# Download TikTok video (with watermark - default)
node index.js "https://www.tiktok.com/@user/video/VIDEO_ID"

# Download TikTok video without watermark
node index.js --no-watermark "https://www.tiktok.com/@user/video/VIDEO_ID"

# Download TikTok audio only
node index.js --audio-only "https://www.tiktok.com/@user/video/VIDEO_ID"

# Download Facebook video (best quality - default)
node index.js "https://www.facebook.com/watch/?v=VIDEO_ID"

# Download Facebook video in SD quality
node index.js --sd "https://www.facebook.com/watch/?v=VIDEO_ID"

# Download Facebook video in HD quality
node index.js --hd "https://www.facebook.com/watch/?v=VIDEO_ID"

# Download Facebook video in HD quality with audio (merge video + audio)
node index.js --hd --with-audio "https://www.facebook.com/watch/?v=VIDEO_ID"

# Download specific format (YouTube)
node index.js --format 18 "https://youtube.com/watch?v=VIDEO_ID"

# Download video-only format and merge with audio (YouTube)
node index.js --format 137 --with-audio "https://youtube.com/watch?v=VIDEO_ID"

# Download with explicit merge format (YouTube)
node index.js --format 136+140 "https://youtube.com/watch?v=VIDEO_ID"
```

## Supported Platforms

This tool supports **1000+ video hosting sites** through yt-dlp, including:

- ✅ **YouTube** (including Shorts)
- ✅ **TikTok**
- ✅ **Facebook** (including Watch, Reels)
- ✅ **Instagram** (including Reels, Stories)
- ✅ **Twitter/X**
- ✅ **Vimeo**
- ✅ **Dailymotion**
- ✅ **Twitch**
- ✅ And many more...

See the full list: https://github.com/yt-dlp/yt-dlp/blob/master/supportedsites.md

## Options

- `--format, -f <format_id>` - Specify format ID (e.g., 137, 18, 136+140)
- `--with-audio` - Download video-only format and merge with audio (YouTube)
- `--no-watermark` - Download without watermark (TikTok, default: with watermark)
- `--sd` - Download SD quality (Facebook, default: best available)
- `--hd` - Download HD quality (Facebook, default: best available)
- `--audio-only, --audio, -x` - Download audio only (extract audio from video)
- `--list-formats, --formats, -F` - List all available formats and exit
- `--help, -h` - Show help message

### Platform-Specific Options

#### TikTok

- **Default behavior**: Downloads with watermark (format "download")
- **`--no-watermark`**: Downloads the best quality version without watermark
- **`--audio-only`**: Extracts and downloads only the audio track as MP3

#### Facebook

- **Default behavior**: Downloads the best available quality
- **`--sd`**: Downloads SD (Standard Definition) quality (≤480p)
- **`--hd`**: Downloads HD (High Definition) quality (≥720p)
- **`--hd --with-audio`** or **`--sd --with-audio`**: Downloads the selected quality and merges with audio stream (useful when video and audio are separate DASH streams)

## Requirements

- **yt-dlp**: Required for downloading videos
- **ffmpeg**: Required only when merging video and audio streams (using `--with-audio` or formats like `137+140`)
