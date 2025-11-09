import { spawn } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';

interface CompressionSettings {
  maxUploadSize: number; // 5MB upload limit
  targetSize: number; // Target 3-4MB for optimal compression
  videoCodec: string;
  audioCodec: string;
  preset: string;
  audioBitrate: string;
  scale: string;
  pixelFormat: string;
  movflags: string;
}

const COMPRESSION_SETTINGS: CompressionSettings = {
  maxUploadSize: 5 * 1024 * 1024, // 5MB upload limit
  targetSize: 3.5 * 1024 * 1024, // Target 3.5MB for optimal compression
  videoCodec: 'libx264',
  audioCodec: 'aac',
  preset: 'medium',
  audioBitrate: '128k',
  scale: 'w=1280:h=720:force_original_aspect_ratio=decrease',
  pixelFormat: 'yuv420p',
  movflags: '+faststart',
};

// CRF values for different quality levels (lower = better quality)
// We'll try these in order to find the best compression
const CRF_LEVELS = [
  18, // Excellent quality
  20, // Very good quality
  22, // Good quality
  23, // Standard quality
  25, // Acceptable quality
  26, // Lower quality
  28, // Lowest acceptable quality
  30, // Very low quality (maximum compression)
  32, // Extremely low quality (last resort)
];

export async function compressVideo(
  inputPath: string,
  outputPath: string,
  targetSize: number,
  onProgress?: (progress: string) => void
): Promise<{ success: boolean; outputSize?: number; error?: string; crf?: number }> {
  return new Promise((resolve) => {
    // Check if input file exists
    if (!fs.access(inputPath).then(() => true).catch(() => false)) {
      resolve({ success: false, error: 'Input file not found' });
      return;
    }

    // Build FFmpeg command with target size
    const ffmpegArgs = [
      '-i', inputPath,
      '-c:v', COMPRESSION_SETTINGS.videoCodec,
      '-c:a', COMPRESSION_SETTINGS.audioCodec,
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
      // Show progress
      if (data.toString().includes('time=')) {
        const progress = data.toString().trim();
        onProgress?.(progress);
      }
    });

    ffmpeg.on('close', async (code) => {
      if (code === 0) {
        try {
          // Check output file size
          const stats = await fs.stat(outputPath);
          const outputSize = stats.size;
          
          resolve({ 
            success: true, 
            outputSize,
            crf: 23 // Default CRF used
          });
        } catch (error) {
          resolve({ 
            success: false, 
            error: 'Failed to get output file size' 
          });
        }
      } else {
        resolve({ 
          success: false, 
          error: `FFmpeg failed with code ${code}: ${stderr}` 
        });
      }
    });

    ffmpeg.on('error', (error) => {
      resolve({ 
        success: false, 
        error: `Failed to start FFmpeg: ${error.message}` 
      });
    });
  });
}

export async function aggressiveCompressVideo(
  inputPath: string,
  outputPath: string,
  targetSize: number,
  onProgress?: (progress: string) => void
): Promise<{ success: boolean; outputSize?: number; error?: string; crf?: number; quality?: string }> {
  console.log(`🎯 Aggressive compression targeting ${(targetSize / (1024 * 1024)).toFixed(2)} MB`);
  console.log(`📊 Goal: Compress as much as possible while maintaining acceptable quality`);
  
  let bestResult: { outputSize: number; crf: number; quality: string; path: string } | null = null;
  let tempFiles: string[] = [];
  
  // Try different CRF values to find the best compression
  for (const crf of CRF_LEVELS) {
    console.log(`🔄 Trying CRF ${crf} (Quality: ${getQualityLabel(crf)})`);
    
    const tempOutput = outputPath.replace('.mp4', `_crf${crf}.mp4`);
    tempFiles.push(tempOutput);
    
    // Build FFmpeg command with specific CRF
    const ffmpegArgs = [
      '-i', inputPath,
      '-c:v', COMPRESSION_SETTINGS.videoCodec,
      '-c:a', COMPRESSION_SETTINGS.audioCodec,
      '-crf', crf.toString(),
      '-preset', COMPRESSION_SETTINGS.preset,
      '-b:a', COMPRESSION_SETTINGS.audioBitrate,
      '-vf', COMPRESSION_SETTINGS.scale,
      '-pix_fmt', COMPRESSION_SETTINGS.pixelFormat,
      '-movflags', COMPRESSION_SETTINGS.movflags,
      '-y',
      tempOutput
    ];

    try {
      const result = await new Promise<{ success: boolean; outputSize?: number; error?: string }>((resolve) => {
        const ffmpeg = spawn('ffmpeg', ffmpegArgs);
        let stderr = '';

        ffmpeg.stderr.on('data', (data) => {
          stderr += data.toString();
          if (data.toString().includes('time=')) {
            const progress = data.toString().trim();
            onProgress?.(progress);
          }
        });

        ffmpeg.on('close', async (code) => {
          if (code === 0) {
            try {
              const stats = await fs.stat(tempOutput);
              resolve({ success: true, outputSize: stats.size });
            } catch (error) {
              resolve({ success: false, error: 'Failed to get output file size' });
            }
          } else {
            resolve({ success: false, error: `FFmpeg failed with code ${code}: ${stderr}` });
          }
        });

        ffmpeg.on('error', (error) => {
          resolve({ success: false, error: `Failed to start FFmpeg: ${error.message}` });
        });
      });

      if (result.success && result.outputSize) {
        const outputSizeMB = (result.outputSize / (1024 * 1024)).toFixed(2);
        console.log(`✅ CRF ${crf} produced: ${outputSizeMB} MB`);
        
        // Check if this is the best result so far
        if (!bestResult || result.outputSize < bestResult.outputSize) {
          bestResult = {
            outputSize: result.outputSize,
            crf: crf,
            quality: getQualityLabel(crf),
            path: tempOutput
          };
        }
        
        // If we've achieved our target size, we can stop here
        if (result.outputSize <= targetSize) {
          console.log(`🎯 Target achieved with CRF ${crf}!`);
          break;
        }
        
        // If quality is getting too low, stop to maintain acceptable quality
        if (crf >= 30) {
          console.log(`⚠️  Quality too low (CRF ${crf}), stopping compression`);
          break;
        }
        
      } else {
        console.log(`❌ CRF ${crf} failed: ${result.error}`);
      }
    } catch (error) {
      console.log(`❌ Error with CRF ${crf}: ${error}`);
    }
  }
  
  if (bestResult) {
    console.log(`🏆 Best compression result: ${(bestResult.outputSize / (1024 * 1024)).toFixed(2)} MB with CRF ${bestResult.crf} (${bestResult.quality})`);
    
    // Move the best result to the final output path
    await fs.rename(bestResult.path, outputPath);
    
    // Clean up all temporary files
    for (const tempFile of tempFiles) {
      try {
        if (tempFile !== bestResult.path) {
          await fs.unlink(tempFile);
        }
      } catch (e) {
        // Ignore cleanup errors
      }
    }
    
    return { 
      success: true, 
      outputSize: bestResult.outputSize,
      crf: bestResult.crf,
      quality: bestResult.quality
    };
  }
  
  // If we get here, compression failed
  console.log(`❌ Could not compress video with any CRF value`);
  return { 
    success: false, 
    error: 'Could not compress video with any quality setting' 
  };
}

function getQualityLabel(crf: number): string {
  if (crf <= 18) return 'Excellent';
  if (crf <= 20) return 'Very Good';
  if (crf <= 22) return 'Good';
  if (crf <= 23) return 'Standard';
  if (crf <= 25) return 'Acceptable';
  if (crf <= 26) return 'Lower';
  if (crf <= 28) return 'Lowest';
  if (crf <= 30) return 'Very Low';
  return 'Extremely Low';
}

export async function autoCompressVideo(
  filePath: string,
  fileName: string,
  onProgress?: (progress: string) => void
): Promise<{ success: boolean; compressedPath?: string; error?: string; crf?: number; quality?: string; outputSize?: number }> {
  try {
    const inputDir = path.dirname(filePath);
    const inputName = path.basename(fileName, path.extname(fileName));
    const outputPath = path.join(inputDir, `${inputName}_compressed.mp4`);
    
    console.log(`🎬 Starting aggressive video compression for: ${fileName}`);
    console.log(`🎯 Target: Compress to significantly less than 5MB with best quality`);
    console.log(`📊 Goal: ${(COMPRESSION_SETTINGS.targetSize / (1024 * 1024)).toFixed(2)} MB or smaller`);
    
    const result = await aggressiveCompressVideo(
      filePath, 
      outputPath, 
      COMPRESSION_SETTINGS.targetSize,
      onProgress
    );
    
    if (result.success) {
      const outputSizeMB = ((result.outputSize || 0) / (1024 * 1024)).toFixed(2);
      console.log(`✅ Aggressive video compression completed successfully!`);
      console.log(`📁 Output: ${outputPath}`);
      console.log(`📊 Output size: ${outputSizeMB} MB`);
      console.log(`🎨 Quality achieved: ${result.quality} (CRF ${result.crf})`);
      
      // Check compression results
      if (result.outputSize && result.outputSize <= COMPRESSION_SETTINGS.targetSize) {
        console.log(`🎯 Target achieved: File is under ${(COMPRESSION_SETTINGS.targetSize / (1024 * 1024)).toFixed(2)} MB!`);
      } else if (result.outputSize && result.outputSize <= COMPRESSION_SETTINGS.maxUploadSize) {
        console.log(`✅ Acceptable: File is under 5MB (${outputSizeMB} MB)`);
      } else {
        console.log(`⚠️  File is still over 5MB (${outputSizeMB} MB)`);
      }
      
      return { 
        success: true, 
        compressedPath: outputPath,
        crf: result.crf,
        quality: result.quality,
        outputSize: result.outputSize
      };
    } else {
      console.error(`❌ Aggressive video compression failed: ${result.error}`);
      return { 
        success: false, 
        error: result.error 
      };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`❌ Video compression error: ${errorMessage}`);
    return { 
      success: false, 
      error: errorMessage 
    };
  }
}

// Export compression settings for external use
export { COMPRESSION_SETTINGS }; 