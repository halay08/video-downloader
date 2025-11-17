import { createRequire } from "module";
import { execSync } from "child_process";
import fs from "fs";
import path from "path";

const require = createRequire(import.meta.url);
const YTDlpWrap = require("yt-dlp-wrap").default;

// Function to clean up temporary player-script.js files
function cleanupPlayerScripts() {
  try {
    const files = fs.readdirSync(process.cwd());
    const playerScripts = files.filter((file) =>
      file.match(/^\d+-player-script\.js$/)
    );

    if (playerScripts.length > 0) {
      playerScripts.forEach((file) => {
        try {
          fs.unlinkSync(path.join(process.cwd(), file));
        } catch (err) {
          // Ignore errors when deleting individual files
        }
      });
    }
  } catch (err) {
    // Ignore errors during cleanup
  }
}

// Parse command-line arguments
const args = process.argv.slice(2);
let format = null;
let withAudio = false;
let listFormats = false;
let noWatermark = false;
let audioOnly = false;
let facebookQuality = null; // "sd" or "hd"

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--format" || args[i] === "-f") {
    format = args[i + 1];
    i++;
  } else if (args[i] === "--with-audio") {
    withAudio = true;
  } else if (
    args[i] === "--list-formats" ||
    args[i] === "--formats" ||
    args[i] === "-F"
  ) {
    listFormats = true;
  } else if (
    args[i] === "--no-watermark" ||
    args[i] === "--without-watermark" ||
    args[i] === "--no-watermark"
  ) {
    noWatermark = true;
  } else if (
    args[i] === "--audio-only" ||
    args[i] === "--audio" ||
    args[i] === "-x"
  ) {
    audioOnly = true;
  } else if (args[i] === "--sd") {
    facebookQuality = "sd";
  } else if (args[i] === "--hd") {
    facebookQuality = "hd";
  } else if (args[i] === "--help" || args[i] === "-h") {
    console.log(`
Usage: node index.js [options] [video_url]

Options:
  --format, -f <format_id>       Specify format ID (e.g., 137, 18, 136+140)
  --with-audio                   Download video-only format and merge with audio (YouTube, Facebook)
  --no-watermark                 Download without watermark (TikTok, default: with watermark)
  --sd                           Download SD quality (Facebook, default: best available)
  --hd                           Download HD quality (Facebook, default: best available)
  --audio-only, --audio, -x      Download audio only (extract audio from video)
  --list-formats, --formats, -F  List all available formats and exit
  --help, -h                     Show this help message

Supported Platforms:
  YouTube, TikTok, Facebook, Instagram, Twitter, and 1000+ more sites

Examples:
  # YouTube
  node index.js "https://youtube.com/watch?v=VIDEO_ID"                    # Download best quality with audio
  node index.js --list-formats "https://youtube.com/watch?v=VIDEO_ID"     # Show all available formats
  node index.js --format 137 --with-audio "https://youtube.com/watch?v=VIDEO_ID"  # Download 1080p video and merge with audio
  
  # TikTok
  node index.js "https://www.tiktok.com/@user/video/VIDEO_ID"            # Download with watermark (default)
  node index.js --no-watermark "https://www.tiktok.com/@user/video/VIDEO_ID"  # Download without watermark
  node index.js --audio-only "https://www.tiktok.com/@user/video/VIDEO_ID"    # Download audio only
  
  # Facebook
  node index.js "https://www.facebook.com/watch/?v=VIDEO_ID"             # Download best quality (default)
  node index.js --sd "https://www.facebook.com/watch/?v=VIDEO_ID"        # Download SD quality
  node index.js --hd "https://www.facebook.com/watch/?v=VIDEO_ID"        # Download HD quality
  node index.js --hd --with-audio "https://www.facebook.com/watch/?v=VIDEO_ID"  # Download HD and merge with audio
    `);
    process.exit(0);
  }
}

// Get video URL from arguments
// yt-dlp supports many platforms: YouTube, TikTok, Facebook, Instagram, Twitter, etc.
// URL should be any argument that doesn't start with -- or - and looks like a URL
const videoUrl = args.find(
  (arg) =>
    !arg.startsWith("--") &&
    !arg.startsWith("-") &&
    (arg.startsWith("http://") || arg.startsWith("https://"))
);

if (!videoUrl) {
  console.error("❌ Error: Video URL is required!");
  console.error("\nUsage: node index.js [options] <video_url>");
  console.error("\nSupported platforms: YouTube, TikTok, Facebook, Instagram, Twitter, and 1000+ more");
  console.error("\nExamples:");
  console.error('  # YouTube');
  console.error('  node index.js "https://www.youtube.com/watch?v=VIDEO_ID"');
  console.error('  # TikTok');
  console.error('  node index.js "https://www.tiktok.com/@user/video/VIDEO_ID"');
  console.error('  # Facebook');
  console.error('  node index.js "https://www.facebook.com/watch/?v=VIDEO_ID"');
  console.error('  node index.js --sd "https://www.facebook.com/watch/?v=VIDEO_ID"  # SD quality');
  console.error('  node index.js --hd "https://www.facebook.com/watch/?v=VIDEO_ID"  # HD quality');
  console.error('  # List formats');
  console.error('  node index.js --list-formats "https://youtube.com/watch?v=VIDEO_ID"');
  console.error("\nUse --help for more information.");
  process.exit(1);
}

// Detect platform from URL
function detectPlatform(url) {
  if (url.includes("youtube.com") || url.includes("youtu.be")) return "YouTube";
  if (url.includes("tiktok.com")) return "TikTok";
  if (url.includes("facebook.com") || url.includes("fb.com")) return "Facebook";
  if (url.includes("instagram.com")) return "Instagram";
  if (url.includes("twitter.com") || url.includes("x.com")) return "Twitter/X";
  return "Unknown Platform";
}

const platform = detectPlatform(videoUrl);
console.log(`🌐 Platform: ${platform}`);
console.log(`🔗 URL: ${videoUrl}`);
if (platform === "TikTok") {
  if (noWatermark) {
    console.log(`💧 Watermark: No (without watermark)`);
  } else {
    console.log(`💧 Watermark: Yes (with watermark - default)`);
  }
  if (audioOnly) {
    console.log(`🎵 Mode: Audio only`);
  }
} else if (platform === "Facebook") {
  if (facebookQuality === "sd") {
    console.log(`📺 Quality: SD (Standard Definition)`);
  } else if (facebookQuality === "hd") {
    console.log(`📺 Quality: HD (High Definition)`);
  } else {
    console.log(`📺 Quality: Best available (default)`);
  }
  if (audioOnly) {
    console.log(`🎵 Mode: Audio only`);
  }
}
console.log("");

// Initialize yt-dlp
const ytDlpWrap = new YTDlpWrap();

// Get video info first
ytDlpWrap
  .getVideoInfo(videoUrl)
  .then((info) => {
    console.log("Video title:", info.title);
    console.log("Duration:", info.duration, "seconds");
    console.log("\n=== Available Formats ===\n");

    // If --list-formats is used, show formats and exit
    if (listFormats) {
      if (info.formats && info.formats.length > 0) {
        // Group formats by type for better readability
        const videoOnly = [];
        const audioOnly = [];
        const videoWithAudio = [];

        info.formats.forEach((format) => {
          const hasVideo = format.vcodec && format.vcodec !== "none";
          const hasAudio = format.acodec && format.acodec !== "none";
          const formatId = format.format_id || format.itag || "unknown";
          const resolution =
            format.resolution || format.height
              ? `${format.width || "?"}x${format.height || "?"}`
              : format.quality || "unknown";
          const ext = format.ext || format.container || "unknown";
          const filesize = format.filesize
            ? `${(format.filesize / 1024 / 1024).toFixed(2)} MB`
            : format.filesize_approx
            ? `~${(format.filesize_approx / 1024 / 1024).toFixed(2)} MB`
            : "unknown size";
          const note = format.format_note || "";
          const fps = format.fps ? ` ${format.fps}fps` : "";

          const formatInfo = {
            id: formatId,
            resolution: resolution + fps,
            ext,
            size: filesize,
            note,
            vcodec: format.vcodec || "none",
            acodec: format.acodec || "none",
          };

          if (hasVideo && hasAudio) {
            videoWithAudio.push(formatInfo);
          } else if (hasVideo) {
            videoOnly.push(formatInfo);
          } else if (hasAudio) {
            audioOnly.push(formatInfo);
          }
        });

        // Sort by resolution/quality
        const sortByQuality = (a, b) => {
          const aHeight = parseInt(a.resolution.split("x")[1]) || 0;
          const bHeight = parseInt(b.resolution.split("x")[1]) || 0;
          return bHeight - aHeight;
        };

        videoWithAudio.sort(sortByQuality);
        videoOnly.sort(sortByQuality);
        audioOnly.sort(sortByQuality);

        // Display formats
        if (videoWithAudio.length > 0) {
          console.log("📹 Video + Audio (No merge needed):\n");
          videoWithAudio.forEach((f) => {
            console.log(
              `  ID: ${f.id.padEnd(6)} | ${f.resolution.padEnd(
                12
              )} | ${f.ext.padEnd(6)} | ${f.size.padEnd(10)} | ${f.note || ""}`
            );
          });
          console.log("");
        }

        if (videoOnly.length > 0) {
          console.log("🎬 Video Only (Use --with-audio to merge with audio):\n");
          videoOnly.forEach((f) => {
            console.log(
              `  ID: ${f.id.padEnd(6)} | ${f.resolution.padEnd(
                12
              )} | ${f.ext.padEnd(6)} | ${f.size.padEnd(10)} | ${f.note || ""}`
            );
          });
          console.log("");
        }

        if (audioOnly.length > 0) {
          console.log("🔊 Audio Only:\n");
          audioOnly.forEach((f) => {
            console.log(
              `  ID: ${f.id.padEnd(6)} | ${f.ext.padEnd(6)} | ${f.size.padEnd(
                10
              )} | ${f.note || ""}`
            );
          });
          console.log("");
        }

        console.log(`\nTotal formats: ${info.formats.length}`);
        console.log("\n💡 Usage examples:");
        console.log(
          `   node index.js                                    # Download best quality with audio`
        );
        console.log(
          `   node index.js --format ${
            videoWithAudio[0]?.id || "18"
          }              # Download specific format`
        );
        if (videoOnly.length > 0) {
          console.log(
            `   node index.js --format ${
              videoOnly[0]?.id || "137"
            } --with-audio    # Download video-only and merge with audio`
          );
        }
        // Clean up temporary files before exiting
        cleanupPlayerScripts();
        process.exit(0);
      } else {
        console.log("No format information available");
        cleanupPlayerScripts();
        process.exit(1);
      }
      return;
    }

    if (info.formats && info.formats.length > 0) {
      info.formats.forEach((format, index) => {
        const resolution =
          format.resolution || format.height
            ? `${format.width || "?"}x${format.height || "?"}`
            : format.quality || "unknown";
        const ext = format.ext || format.container || "unknown";
        const filesize = format.filesize
          ? `${(format.filesize / 1024 / 1024).toFixed(2)} MB`
          : format.filesize_approx
          ? `~${(format.filesize_approx / 1024 / 1024).toFixed(2)} MB`
          : "unknown size";
        const fps = format.fps ? `${format.fps} fps` : "";
        const vcodec = format.vcodec || "none";
        const acodec = format.acodec || "none";
        const hasVideo = format.vcodec ? "✓" : "✗";
        const hasAudio = format.acodec ? "✓" : "✗";
        const formatId = format.format_id || format.itag || index;
        const note = format.format_note || "";

        console.log(`• Format ID: ${formatId}`);
        console.log(`  - Extension: ${ext}`);
        console.log(`  - Resolution: ${resolution} ${fps}`.trim());
        console.log(`  - Video: ${hasVideo} ${vcodec}`);
        console.log(`  - Audio: ${hasAudio} ${acodec}`);
        console.log(`  - Size: ${filesize}`);
        if (note) console.log(`  - Note: ${note}`);
        console.log("");
      });
    } else {
      console.log("No format information available");
    }

    console.log(`Total formats: ${info.formats?.length || 0}\n`);

    // Create filename
    const sanitizedTitle = info.title.replace(/[^a-z0-9]/gi, "_");
    // Use downloads directory if it exists, otherwise use current directory
    const outputDir = fs.existsSync(path.join(process.cwd(), "downloads"))
      ? path.join(process.cwd(), "downloads")
      : process.cwd();
    // For audio-only, use .mp3 extension, otherwise use %(ext)s
    const fileExtension = audioOnly ? "mp3" : "%(ext)s";
    const outputFilePath = path.join(
      outputDir,
      `${sanitizedTitle}.${fileExtension}`
    );

    const previewExtension = audioOnly ? "mp3" : "mp4";
    console.log("Downloading to:", outputFilePath.replace("%(ext)s", previewExtension));
    console.log("Starting download...\n");

    // Determine format to use
    let formatToUse;
    let needsMerge = false;
    let formatDescription = "";

    if (format) {
      // User specified a format
      formatToUse = format;
      if (withAudio && !format.includes("+")) {
        // User wants to merge audio with a video-only format
        // Find the best audio format (usually 140)
        // Audio-only formats have acodec but no vcodec (or vcodec is "none")
        const audioFormat = info.formats.find(
          (f) =>
            f.acodec &&
            f.acodec !== "none" &&
            (!f.vcodec || f.vcodec === "none")
        );
        if (audioFormat) {
          const audioFormatId = audioFormat.format_id || audioFormat.itag;
          formatToUse = `${format}+${audioFormatId}`;
          needsMerge = true;
          formatDescription = `Format ${format} (video) + ${audioFormatId} (audio) - will merge`;
          console.log(
            `\n🔍 Found audio format: ${audioFormatId} (${audioFormat.acodec})`
          );
        } else {
          console.warn(
            "\n⚠️  Warning: No audio-only format found. Downloading video only."
          );
          formatToUse = format;
          formatDescription = `Format ${format} (video only - no audio found)`;
        }
      } else if (format.includes("+")) {
        // Format already includes audio (e.g., "137+140")
        needsMerge = true;
        formatDescription = `Format ${format} - will merge`;
      } else {
        formatDescription = `Format ${format}`;
      }
    } else {
      // Handle platform-specific defaults
      if (platform === "TikTok") {
        if (audioOnly) {
          // Audio only mode
          formatToUse = "bestaudio/best";
          formatDescription = "Audio only (best quality)";
        } else if (noWatermark) {
          // Without watermark: exclude "download" format and get best non-watermarked
          const nonWatermarked = info.formats.filter(
            (f) =>
              f.format_id !== "download" &&
              f.vcodec &&
              f.vcodec !== "none" &&
              f.acodec &&
              f.acodec !== "none"
          );
          if (nonWatermarked.length > 0) {
            // Sort by resolution (height) descending
            nonWatermarked.sort((a, b) => {
              const aHeight = parseInt(a.height || a.resolution?.split("x")[1] || "0");
              const bHeight = parseInt(b.height || b.resolution?.split("x")[1] || "0");
              return bHeight - aHeight;
            });
            formatToUse = nonWatermarked[0].format_id;
            formatDescription = `Best quality without watermark (format ${formatToUse})`;
          } else {
            // Fallback if no non-watermarked format found
            formatToUse = "best[format_id!=download]";
            formatDescription = "Best available quality (attempting without watermark)";
          }
        } else {
          // Default: with watermark (format "download")
          const watermarked = info.formats.find((f) => f.format_id === "download");
          if (watermarked) {
            formatToUse = "download";
            formatDescription = "Best quality with watermark (default)";
          } else {
            // Fallback if "download" format not found
            formatToUse = "best";
            formatDescription = "Best available quality";
          }
        }
      } else if (platform === "Facebook") {
        if (audioOnly) {
          // Audio only mode
          formatToUse = "bestaudio/best";
          formatDescription = "Audio only (best quality)";
        } else if (facebookQuality === "sd" || facebookQuality === "hd") {
          // Filter formats by quality (SD: <= 480p, HD: >= 720p)
          const qualityThreshold = facebookQuality === "sd" ? 480 : 720;
          const qualityFormats = info.formats.filter((f) => {
            if (!f.vcodec || f.vcodec === "none") return false;
            const height = parseInt(f.height || f.resolution?.split("x")[1] || "0");
            if (facebookQuality === "sd") {
              return height > 0 && height <= qualityThreshold;
            } else {
              return height >= qualityThreshold;
            }
          });

          if (qualityFormats.length > 0) {
            // Sort by resolution (height) - descending for HD, ascending for SD
            qualityFormats.sort((a, b) => {
              const aHeight = parseInt(a.height || a.resolution?.split("x")[1] || "0");
              const bHeight = parseInt(b.height || b.resolution?.split("x")[1] || "0");
              return facebookQuality === "hd" ? bHeight - aHeight : aHeight - bHeight;
            });

            // Check if we need to merge with audio
            const selectedVideoFormat = qualityFormats[0];
            const hasAudio = selectedVideoFormat.acodec && selectedVideoFormat.acodec !== "none";
            const isVP9 = selectedVideoFormat.vcodec && selectedVideoFormat.vcodec.includes("vp09");

            if (!hasAudio && withAudio) {
              // Find audio-only format to merge with
              const audioFormat = info.formats.find(
                (f) =>
                  f.acodec &&
                  f.acodec !== "none" &&
                  (!f.vcodec || f.vcodec === "none")
              );
              if (audioFormat) {
                const videoFormatId = selectedVideoFormat.format_id || selectedVideoFormat.itag;
                const audioFormatId = audioFormat.format_id || audioFormat.itag;
                formatToUse = `${videoFormatId}+${audioFormatId}`;
                needsMerge = true;
                // Store VP9 detection for later use in merge options
                if (isVP9) {
                  formatToUse = `${formatToUse}|needsReencode`;
                }
                formatDescription = `Best ${facebookQuality.toUpperCase()} quality (format ${videoFormatId} + ${audioFormatId}) - will merge${isVP9 ? " and convert to H.264 for compatibility" : ""}`;
                console.log(
                  `\n🔍 Found audio format: ${audioFormatId} (${audioFormat.acodec})`
                );
                if (isVP9) {
                  console.log(
                    `\n🔄 Video codec is VP9 - will re-encode to H.264 for better compatibility`
                  );
                }
              } else {
                // No audio format found, use video only
                formatToUse = selectedVideoFormat.format_id || selectedVideoFormat.itag;
                formatDescription = `Best ${facebookQuality.toUpperCase()} quality (format ${formatToUse}) - video only (no audio found)`;
                console.warn(
                  "\n⚠️  Warning: No audio-only format found. Downloading video only."
                );
              }
            } else if (hasAudio) {
              // Format already has audio
              formatToUse = selectedVideoFormat.format_id || selectedVideoFormat.itag;
              formatDescription = `Best ${facebookQuality.toUpperCase()} quality (format ${formatToUse}) - no merge needed`;
            } else {
              // Video-only format, no merge requested
              formatToUse = selectedVideoFormat.format_id || selectedVideoFormat.itag;
              formatDescription = `Best ${facebookQuality.toUpperCase()} quality (format ${formatToUse}) - video only`;
            }
          } else {
            // Fallback if no format matches the quality requirement
            formatToUse = facebookQuality === "hd" ? "best[height>=720]" : "best[height<=480]";
            formatDescription = `Best available ${facebookQuality.toUpperCase()} quality`;
          }
        } else {
          // Default: best quality with audio
          const bestWithAudio = info.formats.find(
            (f) =>
              f.vcodec &&
              f.vcodec !== "none" &&
              f.acodec &&
              f.acodec !== "none" &&
              f.ext === "mp4"
          );

          if (bestWithAudio) {
            formatToUse = bestWithAudio.format_id || bestWithAudio.itag;
            formatDescription = `Best quality with audio (format ${formatToUse}) - no merge needed`;
          } else {
            // Fallback to best overall
            formatToUse = "best[ext=mp4]/best";
            formatDescription = "Best available quality";
          }
        }
      } else {
        // Default for other platforms: best quality with audio (no merge needed)
        // Look for formats that have both video and audio
        const bestWithAudio = info.formats.find(
          (f) =>
            f.vcodec &&
            f.vcodec !== "none" &&
            f.acodec &&
            f.acodec !== "none" &&
            f.ext === "mp4"
        );

        if (bestWithAudio) {
          formatToUse = bestWithAudio.format_id || bestWithAudio.itag;
          formatDescription = `Best quality with audio (format ${formatToUse}) - no merge needed`;
        } else {
          // Fallback to best overall
          formatToUse = "best[ext=mp4]/best";
          formatDescription = "Best available quality";
        }
      }
    }

    console.log(`Downloading: ${formatDescription}\n`);

    // Build yt-dlp command arguments
    const ytDlpArgs = [
      videoUrl,
      "-o",
      outputFilePath,
      "--no-playlist",
      "--progress",
    ];

    // Check if we need to re-encode VP9 to H.264 for compatibility
    const needsReencode = formatToUse.includes("|needsReencode");
    const cleanFormatToUse = needsReencode ? formatToUse.replace("|needsReencode", "") : formatToUse;

    // Handle audio-only mode
    if (audioOnly) {
      ytDlpArgs.push("-x", "--audio-format", "mp3");
      // yt-dlp with -x will automatically extract audio and use the correct extension
      // The output path already has .mp3 extension set above
    } else {
      // Add format selection (use cleaned format without the flag)
      ytDlpArgs.push("-f", cleanFormatToUse);
    }

    // Add merge options if needed
    if (needsMerge && !audioOnly) {
      ytDlpArgs.push("--merge-output-format", "mp4");
      
      if (needsReencode) {
        // Re-encode VP9 video to H.264 for better compatibility (especially QuickTime Player)
        // Keep audio as copy (AAC is already compatible)
        ytDlpArgs.push(
          "--postprocessor-args",
          "ffmpeg:-c:v libx264 -preset medium -crf 23 -c:a copy"
        );
        console.log(`📦 Merge format: ${cleanFormatToUse} (re-encoding VP9 to H.264 for compatibility)`);
      } else {
        // Fast merge without re-encoding
        ytDlpArgs.push(
          "--postprocessor-args",
          "ffmpeg:-c:v copy -c:a copy"
        );
        console.log(`📦 Merge format: ${cleanFormatToUse}`);
      }
    }

    const downloadProcess = ytDlpWrap.exec(ytDlpArgs);

    if (!downloadProcess || !downloadProcess.ytDlpProcess) {
      throw new Error("Failed to create download process");
    }

    const ytDlpProcess = downloadProcess.ytDlpProcess;
    let lastProgress = "";

    ytDlpProcess.stdout.on("data", (data) => {
      const output = data.toString();
      // Parse progress from yt-dlp output
      const progressMatch = output.match(/\[download\]\s+(\d+\.?\d*)%/);
      if (progressMatch) {
        const percent = progressMatch[1];
        if (percent !== lastProgress) {
          process.stdout.write(`\rDownloaded: ${percent}%`);
          lastProgress = percent;
        }
      } else if (output.includes("[download]")) {
        process.stdout.write(`\r${output.trim()}`);
      }
    });

    ytDlpProcess.stderr.on("data", (data) => {
      const output = data.toString();
      // yt-dlp outputs progress to stderr
      const progressMatch = output.match(/\[download\]\s+(\d+\.?\d*)%/);
      if (progressMatch) {
        const percent = progressMatch[1];
        if (percent !== lastProgress) {
          process.stdout.write(`\rDownloaded: ${percent}%`);
          lastProgress = percent;
        }
      } else if (output.includes("[download]")) {
        process.stdout.write(`\r${output.trim()}`);
      } else if (output.includes("[Merger]") || output.includes("Merging")) {
        console.log("\n" + output.trim()); // Show merge progress
      } else if (output.includes("ERROR") || output.includes("WARNING")) {
        console.error("\n", output);
      } else if (
        output.includes("ffmpeg") ||
        output.includes("postprocessor")
      ) {
        console.log("\n" + output.trim()); // Show ffmpeg/merge messages
      }
    });

    ytDlpProcess.on("close", (code) => {
      // Clean up temporary player-script.js files
      cleanupPlayerScripts();

      if (code === 0) {
        console.log("\n\nDownload completed successfully!");
        // Find the downloaded file
        const files = fs.readdirSync(outputDir);
        const downloadedFile = files.find(
          (f) =>
            f.startsWith(sanitizedTitle) &&
            (f.endsWith(".mp4") ||
              f.endsWith(".webm") ||
              f.endsWith(".mkv") ||
              f.endsWith(".mp3") ||
              f.endsWith(".m4a"))
        );
        const downloadedFilePath = downloadedFile
          ? path.join(outputDir, downloadedFile)
          : null;
        if (downloadedFile && downloadedFilePath) {
          const stats = fs.statSync(downloadedFilePath);
          console.log(`File: ${downloadedFile}`);
          console.log(`Path: ${downloadedFilePath}`);
          console.log(`Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);

          // Verify audio and video streams (only for video files, not audio-only)
          if (!audioOnly && !downloadedFilePath.endsWith(".mp3") && !downloadedFilePath.endsWith(".m4a")) {
            try {
              // Check audio codec
              const audioCheck = execSync(
                `ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of default=noprint_wrappers=1 "${downloadedFilePath}" 2>&1`,
                { encoding: "utf-8", maxBuffer: 1024 * 1024 }
              );
              if (audioCheck.trim()) {
                console.log(`✓ Audio codec: ${audioCheck.trim()}`);
              } else {
                console.warn("\n⚠️  WARNING: No audio stream found in the file!");
                console.warn("The merge may have failed silently.");
              }
              
              // Check video codec
              const videoCheck = execSync(
                `ffprobe -v error -select_streams v:0 -show_entries stream=codec_name -of default=noprint_wrappers=1 "${downloadedFilePath}" 2>&1`,
                { encoding: "utf-8", maxBuffer: 1024 * 1024 }
              );
              if (videoCheck.trim()) {
                console.log(`✓ Video codec: ${videoCheck.trim()}`);
              }
            } catch (err) {
              console.warn(
                "\n⚠️  Could not verify streams (ffprobe not available or error)"
              );
            }
          } else if (audioOnly) {
            console.log(`✓ Audio file downloaded successfully`);
          }
        }
      } else {
        console.error(`\nDownload failed with code: ${code}`);
        if (code === 1) {
          console.error(
            "\nNote: If merging failed, you may need ffmpeg installed:"
          );
          console.error("  brew install ffmpeg (on macOS)");
          console.error("  or");
          console.error("  Download from: https://ffmpeg.org/download.html");
        }
        console.error("\nMake sure yt-dlp is installed:");
        console.error("  pip install yt-dlp");
        console.error("  or");
        console.error("  brew install yt-dlp (on macOS)");
      }
    });

    ytDlpProcess.on("error", (err) => {
      console.error("\nError starting download:", err.message);
      if (err.message.includes("ENOENT") || err.message.includes("spawn")) {
        console.error("\nyt-dlp is not installed or not found in PATH.");
        console.error("Please install yt-dlp:");
        console.error("  pip install yt-dlp");
        console.error("  or");
        console.error("  brew install yt-dlp (on macOS)");
        console.error("\nAlternatively, you can download yt-dlp binary from:");
        console.error("  https://github.com/yt-dlp/yt-dlp/releases");
      }
    });
  })
  .catch((error) => {
    // Clean up temporary player-script.js files on error too
    cleanupPlayerScripts();

    console.error("Error getting video info:", error.message);
    if (error.message.includes("ENOENT") || error.message.includes("spawn")) {
      console.error("\nyt-dlp is not installed or not found in PATH.");
      console.error("Please install yt-dlp:");
      console.error("  pip install yt-dlp");
      console.error("  or");
      console.error("  brew install yt-dlp (on macOS)");
    }
  });
