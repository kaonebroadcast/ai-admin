#!/usr/bin/env node

/**
 * Video Compression Script for Pradesh News24
 * Compresses videos to under 5MB while maintaining good quality
 * 
 * Usage: node scripts/compress-video.js <input-video> [output-video]
 * 
 * Requirements: FFmpeg must be installed on your system
 * Install FFmpeg: sudo apt-get install ffmpeg (Ubuntu/Debian)
 *               : brew install ffmpeg (macOS)
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// Video compression settings for 5MB target
const COMPRESSION_SETTINGS = {
  // Target file size: 5MB
  targetSize: 5 * 1024 * 1024,
  
  // Video codec: H.264 for maximum compatibility
  videoCodec: 'libx264',
  
  // Audio codec: AAC for good quality and small size
  audioCodec: 'aac',
  
  // CRF (Constant Rate Factor): 23 for good quality
  // Lower values = better quality, higher file size
  // Range: 18-28 (18=excellent, 23=good, 28=acceptable)
  crf: 23,
  
  // Preset: medium for balance between speed and compression
  preset: 'medium',
  
  // Audio bitrate: 128k for good quality
  audioBitrate: '128k',
  
  // Video bitrate: auto (calculated by CRF)
  videoBitrate: 'auto',
  
  // Resolution: maintain aspect ratio, max 1280x720
  scale: 'w=1280:h=720:force_original_aspect_ratio=decrease',
  
  // Frame rate: maintain original
  fps: 'original',
  
  // Pixel format: yuv420p for maximum compatibility
  pixelFormat: 'yuv420p',
  
  // Fast start for web streaming
  movflags: '+faststart'
};

function compressVideo(inputPath, outputPath = null) {
  return new Promise((resolve, reject) => {
    if (!outputPath) {
      const inputDir = path.dirname(inputPath);
      const inputName = path.basename(inputPath, path.extname(inputPath));
      outputPath = path.join(inputDir, `${inputName}_compressed.mp4`);
    }

    // Check if input file exists
    if (!fs.existsSync(inputPath)) {
      reject(new Error(`Input file not found: ${inputPath}`));
      return;
    }

    // Get input file size
    const inputStats = fs.statSync(inputPath);
    const inputSizeMB = (inputStats.size / (1024 * 1024)).toFixed(2);
    
    console.log(`📹 Input video: ${inputPath}`);
    console.log(`📊 Input size: ${inputSizeMB} MB`);
    console.log(`🎯 Target size: 5 MB`);
    console.log(`⚙️  Starting compression...`);

    // Build FFmpeg command
    const ffmpegArgs = [
      '-i', inputPath,
      '-c:v', COMPRESSION_SETTINGS.videoCodec,
      '-c:a', COMPRESSION_SETTINGS.audioCodec,
      '-crf', COMPRESSION_SETTINGS.crf.toString(),
      '-preset', COMPRESSION_SETTINGS.preset,
      '-b:a', COMPRESSION_SETTINGS.audioBitrate,
      '-vf', COMPRESSION_SETTINGS.scale,
      '-pix_fmt', COMPRESSION_SETTINGS.pixelFormat,
      '-movflags', COMPRESSION_SETTINGS.movflags,
      '-y', // Overwrite output file
      outputPath
    ];

    // Spawn FFmpeg process
    const ffmpeg = spawn('ffmpeg', ffmpegArgs);

    let stderr = '';

    ffmpeg.stderr.on('data', (data) => {
      stderr += data.toString();
      // Show progress (FFmpeg writes progress to stderr)
      if (data.toString().includes('time=')) {
        process.stdout.write('\r' + data.toString().trim());
      }
    });

    ffmpeg.on('close', (code) => {
      if (code === 0) {
        // Check output file size
        if (fs.existsSync(outputPath)) {
          const outputStats = fs.statSync(outputPath);
          const outputSizeMB = (outputStats.size / (1024 * 1024)).toFixed(2);
          const compressionRatio = ((1 - outputStats.size / inputStats.size) * 100).toFixed(1);
          
          console.log(`\n✅ Compression completed successfully!`);
          console.log(`📁 Output: ${outputPath}`);
          console.log(`📊 Output size: ${outputSizeMB} MB`);
          console.log(`📉 Compression: ${compressionRatio}%`);
          
          if (outputStats.size <= COMPRESSION_SETTINGS.targetSize) {
            console.log(`🎯 Target achieved: File is under 5MB!`);
          } else {
            console.log(`⚠️  File is still over 5MB. Consider using a higher CRF value.`);
          }
          
          resolve(outputPath);
        } else {
          reject(new Error('Output file not created'));
        }
      } else {
        reject(new Error(`FFmpeg failed with code ${code}: ${stderr}`));
      }
    });

    ffmpeg.on('error', (error) => {
      reject(new Error(`Failed to start FFmpeg: ${error.message}`));
    });
  });
}

// Command line interface
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log(`
🎬 Video Compression Tool for Pradesh News24
============================================

Usage: node scripts/compress-video.js <input-video> [output-video]

Examples:
  node scripts/compress-video.js video.mp4
  node scripts/compress-video.js video.mp4 compressed_video.mp4

Requirements:
  - FFmpeg must be installed on your system
  - Install FFmpeg: sudo apt-get install ffmpeg (Ubuntu/Debian)
  - Install FFmpeg: brew install ffmpeg (macOS)

The script will compress your video to under 5MB while maintaining good quality.
    `);
    process.exit(1);
  }

  const inputPath = args[0];
  const outputPath = args[1] || null;

  compressVideo(inputPath, outputPath)
    .then((output) => {
      console.log(`\n🚀 Ready to upload: ${output}`);
      console.log(`💡 You can now upload this compressed video to your Payload CMS admin panel.`);
    })
    .catch((error) => {
      console.error(`\n❌ Error: ${error.message}`);
      process.exit(1);
    });
}

module.exports = { compressVideo, COMPRESSION_SETTINGS }; 