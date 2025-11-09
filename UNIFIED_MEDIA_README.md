# Unified Media Management Guide for Pradesh News24

## Overview
This guide explains the **unified media management system** that handles images, videos, and galleries within a single Media collection. Each media type has specialized processing, validation, and optimization features.

## 🎬🖼️📚 Unified Media System

### **Key Features:**
1. **✅ Single Collection**: All media types managed in one place
2. **🎬 Video Support**: 5MB limit with aggressive compression to 3.5MB
3. **🖼️ Image Support**: 10MB limit with automatic processing and multiple sizes
4. **📚 Gallery Support**: Collections of related images with organization
5. **🚫 Smart Validation**: File type validation based on selected media type
6. **🔄 Specialized Processing**: Each type gets appropriate optimization
7. **📊 Metadata Tracking**: Comprehensive information for all media types

### **Media Types Supported:**

#### **1. Images** 🖼️
- **Formats**: JPEG, PNG, GIF, WebP, SVG, BMP, TIFF
- **Size Limit**: 10MB
- **Processing**: Automatic resizing, multiple sizes, metadata extraction
- **Use Cases**: News photos, graphics, thumbnails, hero images

#### **2. Videos** 🎬
- **Formats**: MP4, MOV, AVI, MKV, WMV, FLV, WebM, OGG, 3GPP, 3GPP2
- **Size Limit**: 5MB (strictly enforced)
- **Processing**: Aggressive compression to 3.5MB, quality optimization
- **Use Cases**: News videos, interviews, event coverage

#### **3. Galleries** 📚
- **Content**: Collections of related images
- **Organization**: Custom ordering, captions, descriptions
- **Management**: Easy grouping and categorization
- **Use Cases**: Photo stories, event galleries, product showcases

## 🚀 How It Works

### **1. Media Type Selection:**
- Choose media type (Image, Video, or Gallery) when creating
- Fields dynamically show/hide based on selected type
- Validation rules apply based on type selection

### **2. File Upload & Validation:**
- **Images**: Must be image format, under 10MB
- **Videos**: Must be video format, under 5MB
- **Galleries**: No file upload, select existing images

### **3. Automatic Processing:**
- **Images**: Resized to multiple sizes, metadata extracted
- **Videos**: Compressed aggressively while maintaining quality
- **Galleries**: Organized with custom ordering and captions

## 📋 Upload Requirements

### **Image Uploads:**
- **✅ Allowed Formats**: JPEG, PNG, GIF, WebP, SVG, BMP, TIFF
- **📏 Size Limit**: Maximum 10MB
- **🔄 Processing**: Automatic resizing and optimization
- **📊 Output**: Multiple sizes (thumbnail, card, feature, hero, mobile)

### **Video Uploads:**
- **✅ Allowed Formats**: MP4, MOV, AVI, MKV, WMV, FLV, WebM, OGG, 3GPP, 3GPP2
- **📏 Size Limit**: Maximum 5MB (strictly enforced)
- **🔄 Processing**: Aggressive compression to 3.5MB or smaller
- **📊 Output**: Optimized video with quality tracking

### **Gallery Creation:**
- **✅ Content**: Select existing images from Media collection
- **📝 Organization**: Add descriptions, captions, and ordering
- **🏷️ Categorization**: Group related images together

## 🚨 Smart Validation System

### **File Type Validation:**
The system automatically checks if the uploaded file matches the selected media type:

```typescript
// For Images: Only image/* MIME types accepted
if (type === 'image' && !file.mimetype.startsWith('image/')) {
  throw new Error('Only image files accepted for image type');
}

// For Videos: Only video/* MIME types accepted
if (type === 'video' && !file.mimetype.startsWith('video/')) {
  throw new Error('Only video files accepted for video type');
}
```

### **Size Limit Enforcement:**
- **Images**: 10MB maximum
- **Videos**: 5MB maximum (strictly enforced)
- **Galleries**: No file size limits (uses existing images)

### **Error Messages:**
- **Wrong file type**: `"File type 'video/mp4' is not allowed for images. Only image files are accepted."`
- **File too large**: `"Video file size (6.2 MB) exceeds the 5MB limit. Please compress your video before upload."`

## 🖼️ Image Processing Features

### **Automatic Image Sizes:**
| Size Name | Dimensions | Use Case |
|-----------|------------|----------|
| **Thumbnail** | 400x400 | Admin panel, small previews |
| **Card** | 768x432 | News cards, article headers |
| **Feature** | 1024x576 | Featured content, main images |
| **Hero** | 1920x1080 | Hero sections, banners |
| **Mobile** | 375x667 | Mobile-optimized images |
| **Video-thumbnail** | 360x640 | Video thumbnails |
| **Video-feature** | 720x1280 | Video previews |

### **Image Processing:**
- **Automatic resizing** while maintaining aspect ratio
- **Quality optimization** for web delivery
- **Metadata extraction** (dimensions, aspect ratio, file size)
- **Progressive loading** for better UX

## 🎬 Video Compression System

### **Compression Features:**
- **Target Size**: 3.5MB or smaller
- **Quality Protection**: Won't compress below acceptable quality
- **CRF Levels**: 18, 20, 22, 23, 25, 26, 28, 30, 32
- **Smart Selection**: Finds best quality for target size

### **Compression Process:**
1. **Start with CRF 18** (excellent quality)
2. **Test each CRF value** until target achieved
3. **Select best result** that maintains quality
4. **Replace original** with compressed version

### **Quality Levels:**
- **CRF 18-20**: Excellent to Very Good quality
- **CRF 22-23**: Good to Standard quality ✅
- **CRF 25-26**: Acceptable to Lower quality
- **CRF 28-30**: Lowest to Very Low quality
- **CRF 32**: Extremely Low quality (last resort)

## 📚 Gallery Management

### **Gallery Features:**
- **Image Selection**: Choose from existing Media collection
- **Custom Ordering**: Set display sequence
- **Individual Captions**: Add specific text for each image
- **Organization**: Group related images together

### **Gallery Fields:**
- **Description**: Overall gallery description
- **Images Array**: List of selected images
- **Captions**: Individual image captions
- **Order**: Display sequence for images

## 📱 Admin Panel Usage

### **1. Start Admin Server:**
```bash
cd admin && npm run dev
```

### **2. Create Media:**
1. Go to "Media" collection
2. Click "Create New"
3. Select media type (Image, Video, or Gallery)
4. Fill in required fields based on type
5. Upload file (for images/videos) or select images (for galleries)
6. Add metadata and organization
7. Save the media

### **3. Media Type Workflows:**

#### **For Images:**
1. Select "Image" type
2. Upload image file (under 10MB)
3. Fill in alt text (required)
4. Add optional metadata
5. Set category and tags
6. Save and watch processing

#### **For Videos:**
1. Select "Video" type
2. Upload video file (under 5MB)
3. Fill in alt text (required)
4. Add video-specific metadata
5. Set category and tags
6. Save and watch compression

#### **For Galleries:**
1. Select "Gallery" type
2. Add gallery description
3. Select existing images from Media
4. Add captions and set order
5. Set category and tags
6. Save the gallery

## 🔧 Optimization Tips

### **Before Upload:**
1. **Choose appropriate media type** for your content
2. **Optimize file sizes** before upload
3. **Use descriptive alt text** for accessibility
4. **Add comprehensive metadata** for organization

### **For Images:**
- **Resize large images** to appropriate dimensions
- **Use appropriate formats** (JPEG for photos, PNG for graphics)
- **Compress images** to reduce file size
- **Add descriptive captions** and credits

### **For Videos:**
- **Compress to under 5MB** before upload
- **Use MP4 format** for maximum compatibility
- **Add video descriptions** and credits
- **Set appropriate quality** settings

### **For Galleries:**
- **Group related images** logically
- **Use consistent captions** and descriptions
- **Set logical ordering** for better flow
- **Add comprehensive descriptions**

## 🏷️ Organization & Management

### **Categories:**
- News, Sports, Entertainment, Business
- Technology, Health, Education, Politics
- Weather, Other

### **Tags:**
- Add custom tags for better organization
- Use descriptive keywords
- Group related media together

### **Search & Filter:**
- Search by filename, alt text, or tags
- Filter by media type, category, or file size
- Sort by upload date, file size, or type

## 🚨 Troubleshooting

### **File Type Rejected?**
1. **Check media type selection** - ensure it matches your file
2. **Verify file format** - use supported formats only
3. **Check MIME type** - file must match selected type
4. **Convert file** to appropriate format if needed

### **File Too Large?**
1. **Images**: Compress to under 10MB
2. **Videos**: Compress to under 5MB
3. **Use optimization tools** before upload
4. **Reduce resolution** if needed

### **Processing Failed?**
1. **Check file integrity** - ensure file isn't corrupted
2. **Verify file permissions** in media directory
3. **Check console logs** for error messages
4. **Try different format** if issues persist

## 📊 Best Practices

### **Media Selection:**
1. **Choose appropriate type** for your content
2. **Optimize files** before upload
3. **Use descriptive names** and alt text
4. **Add comprehensive metadata**

### **Organization:**
1. **Use consistent categories** across all media
2. **Add relevant tags** for better searchability
3. **Maintain metadata** (copyright, credits)
4. **Regular cleanup** of unused media

### **Performance:**
1. **Upload appropriately sized files** for intended use
2. **Use optimal formats** for each content type
3. **Optimize before upload** to reduce processing time
4. **Monitor file sizes** to stay within limits

## 🎯 Summary

### **What You Get:**
- ✅ **Unified management** - all media types in one collection
- ✅ **Smart validation** - file type and size checking
- ✅ **Specialized processing** - optimized for each media type
- ✅ **Comprehensive metadata** - tracking and organization
- ✅ **Easy management** - single interface for all media
- ✅ **Quality optimization** - best results for each type

### **Workflow:**
1. **Select media type** (Image, Video, or Gallery)
2. **Upload or select content** based on type
3. **Add metadata** and organization
4. **Watch automatic processing** happen
5. **Use optimized media** in your content

## 🚀 Getting Started

1. **Start admin server**: `cd admin && npm run dev`
2. **Go to Media collection**
3. **Create new media** by selecting type
4. **Upload or select content** as needed
5. **Add organization** (category, tags)
6. **Save and use** your optimized media!

The system will now:
- **Handle all media types** in one unified collection
- **Validate files automatically** based on selected type
- **Process each type optimally** for best results
- **Provide comprehensive management** for all media
- **Maintain quality standards** across all types

This is now a **complete unified media management system**! 🎬🖼️📚✨ 