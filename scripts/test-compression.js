#!/usr/bin/env node

/**
 * Test script for aggressive video compression middleware
 * This script tests if the aggressive video compression functionality is working
 * It will try to compress videos to significantly less than 5MB with the best possible quality
 */

const { autoCompressVideo } = require('../src/middleware/video-compression');

async function testCompression() {
  console.log('🧪 Testing Aggressive Video Compression Middleware');
  console.log('==================================================\n');
  
  // Test with a sample video path (you'll need to provide a real video file)
  const testVideoPath = process.argv[2];
  
  if (!testVideoPath) {
    console.log('Usage: node scripts/test-compression.js <path-to-video-file>');
    console.log('\nExample:');
    console.log('  node scripts/test-compression.js ~/Videos/test.mp4');
    console.log('\nThis will test the aggressive compression middleware with your video file.');
    console.log('\n🎯 The system will:');
    console.log('  1. Only accept videos up to 5MB');
    console.log('  2. Automatically compress them to 3.5MB or smaller');
    console.log('  3. Try multiple CRF values for maximum compression');
    console.log('  4. Maintain the best possible quality throughout');
    console.log('  5. Continue compressing until no more compression is possible');
    process.exit(1);
  }
  
  console.log(`📹 Testing with video: ${testVideoPath}`);
  console.log('⏳ Starting aggressive compression test...\n');
  
  try {
    const result = await autoCompressVideo(
      testVideoPath,
      'test_video.mp4',
      (progress) => {
        process.stdout.write(`\r📹 Progress: ${progress}`);
      }
    );
    
    console.log('\n\n📊 Test Results:');
    console.log('================');
    
    if (result.success) {
      console.log('✅ Aggressive compression successful!');
      console.log(`📁 Compressed file: ${result.compressedPath}`);
      console.log(`🎨 Quality achieved: ${result.quality}`);
      console.log(`📊 CRF value used: ${result.crf}`);
      
      // Check file size
      const fs = require('fs');
      const stats = fs.statSync(result.compressedPath);
      const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);
      console.log(`📊 File size: ${sizeMB} MB`);
      
      if (stats.size <= 3.5 * 1024 * 1024) {
        console.log('🎯 Target achieved: File is under 3.5MB!');
        console.log('✅ Maximum compression with best quality achieved');
      } else if (stats.size <= 5 * 1024 * 1024) {
        console.log('✅ Acceptable: File is under 5MB');
        console.log('📉 Good compression achieved');
      } else {
        console.log('⚠️  File is still over 5MB');
        console.log('This shouldn\'t happen - check the logs');
      }
      
      // Show quality information
      console.log(`\n🎨 Compression Summary:`);
      console.log(`   Quality: ${result.quality}`);
      console.log(`   CRF Value: ${result.crf} (lower = better quality)`);
      console.log(`   Final Size: ${sizeMB} MB`);
      console.log(`   Goal: 3.5MB or smaller for optimal compression`);
      
    } else {
      console.log('❌ Aggressive compression failed');
      console.log(`Error: ${result.error}`);
      console.log('\n💡 This might happen if:');
      console.log('   - The video cannot be compressed further without quality loss');
      console.log('   - FFmpeg is not installed');
      console.log('   - There are permission issues');
      console.log('   - The video is already at minimum size');
    }
    
  } catch (error) {
    console.error('\n❌ Test failed with error:', error.message);
    process.exit(1);
  }
}

// Run the test
testCompression(); 