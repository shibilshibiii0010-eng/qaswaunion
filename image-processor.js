/**
 * QASWA Intelligent Media Processing Engine
 * High-performance client-side image compression, WebP conversion,
 * thumbnail generation, duplicate detection, and robust upload pipeline.
 */

class QaswaImageProcessor {
    constructor(config = {}) {
        this.apiKey = config.apiKey || "42826054205509ec256ecd28a83836f1";
        this.maxWidth = config.maxWidth || 1920;
        this.maxHeight = config.maxHeight || 1920;
        this.quality = config.quality || 0.82;
        this.thumbSize = config.thumbSize || 420;
        this.maxFileSizeMB = config.maxFileSizeMB || 20;
        this.allowedMimeTypes = [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/webp',
            'image/gif'
        ];
    }

    /**
     * Validate an image file before processing
     */
    validate(file) {
        if (!file) {
            return { valid: false, error: "No file selected." };
        }
        if (!this.allowedMimeTypes.includes(file.type.toLowerCase())) {
            return { 
                valid: false, 
                error: `Unsupported format (${file.type || 'unknown'}). Please choose JPEG, PNG, or WebP.` 
            };
        }
        const fileSizeMB = file.size / (1024 * 1024);
        if (fileSizeMB > this.maxFileSizeMB) {
            return { 
                valid: false, 
                error: `File size (${fileSizeMB.toFixed(1)}MB) exceeds maximum limit of ${this.maxFileSizeMB}MB.` 
            };
        }
        return { valid: true };
    }

    /**
     * Compute an identifier for duplicate detection
     */
    getFileSignature(file) {
        return `${file.name}_${file.size}_${file.lastModified}`;
    }

    /**
     * Reads a File as an HTMLImageElement
     */
    loadImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = () => reject(new Error("Unable to parse image data."));
                img.src = e.target.result;
            };
            reader.onerror = () => reject(new Error("File read failure."));
            reader.readAsDataURL(file);
        });
    }

    /**
     * Calculate fitted dimensions preserving aspect ratio
     */
    calculateDimensions(width, height, maxW, maxH) {
        let targetW = width;
        let targetH = height;

        if (width > maxW || height > maxH) {
            const ratioW = maxW / width;
            const ratioH = maxH / height;
            const scale = Math.min(ratioW, ratioH);
            targetW = Math.round(width * scale);
            targetH = Math.round(height * scale);
        }

        return { width: targetW, height: targetH };
    }

    /**
     * Check if client browser supports Canvas WebP export
     */
    supportsWebP() {
        try {
            const canvas = document.createElement('canvas');
            canvas.width = 1;
            canvas.height = 1;
            return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
        } catch (e) {
            return false;
        }
    }

    /**
     * Compress and convert image to WebP (or optimized JPEG)
     */
    async compress(file, customOptions = {}) {
        const validation = this.validate(file);
        if (!validation.valid) {
            throw new Error(validation.error);
        }

        const img = await this.loadImage(file);
        const maxW = customOptions.maxWidth || this.maxWidth;
        const maxH = customOptions.maxHeight || this.maxHeight;
        const quality = customOptions.quality || this.quality;

        const { width, height } = this.calculateDimensions(img.width, img.height, maxW, maxH);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        // Smooth image rendering
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        const format = this.supportsWebP() ? 'image/webp' : 'image/jpeg';

        return new Promise((resolve) => {
            canvas.toBlob((blob) => {
                const originalSize = file.size;
                const compressedSize = blob.size;
                const savingsPercent = Math.max(0, Math.round(((originalSize - compressedSize) / originalSize) * 100));

                const resultFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + (format === 'image/webp' ? '.webp' : '.jpg'), {
                    type: format,
                    lastModified: Date.now()
                });

                resolve({
                    file: resultFile,
                    blob: blob,
                    previewUrl: URL.createObjectURL(blob),
                    width: width,
                    height: height,
                    originalSize: originalSize,
                    compressedSize: compressedSize,
                    savingsPercent: savingsPercent,
                    format: format
                });
            }, format, quality);
        });
    }

    /**
     * Generate quick thumbnail for responsive delivery
     */
    async generateThumbnail(file) {
        const img = await this.loadImage(file);
        const targetSize = this.thumbSize;
        const { width, height } = this.calculateDimensions(img.width, img.height, targetSize, targetSize);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(img, 0, 0, width, height);

        return new Promise((resolve) => {
            canvas.toBlob((blob) => {
                resolve({
                    blob: blob,
                    url: URL.createObjectURL(blob),
                    width: width,
                    height: height
                });
            }, 'image/jpeg', 0.8);
        });
    }

    /**
     * Upload an image to ImgBB with XHR progress reporting
     */
    upload(blobOrFile, onProgress = null, abortSignal = null) {
        return new Promise((resolve, reject) => {
            const formData = new FormData();
            formData.append('image', blobOrFile);

            const xhr = new XMLHttpRequest();
            xhr.open('POST', `https://api.imgbb.com/1/upload?key=${this.apiKey}`);

            if (xhr.upload && onProgress) {
                xhr.upload.onprogress = (event) => {
                    if (event.lengthComputable) {
                        const percent = Math.round((event.loaded / event.total) * 100);
                        onProgress(percent, event.loaded, event.total);
                    }
                };
            }

            if (abortSignal) {
                abortSignal.addEventListener('abort', () => {
                    xhr.abort();
                    reject(new DOMException("Upload canceled by user", "AbortError"));
                });
            }

            xhr.onload = () => {
                try {
                    const response = JSON.parse(xhr.responseText);
                    if (xhr.status >= 200 && xhr.status < 300 && response.success) {
                        resolve({
                            url: response.data.url,
                            displayUrl: response.data.display_url || response.data.url,
                            thumbUrl: response.data.thumb?.url || response.data.display_url || response.data.url,
                            deleteUrl: response.data.delete_url || null,
                            width: response.data.width,
                            height: response.data.height,
                            size: response.data.size,
                            title: response.data.title || blobOrFile.name
                        });
                    } else {
                        const errMsg = response.error ? response.error.message : `Upload failed with HTTP ${xhr.status}`;
                        reject(new Error(errMsg));
                    }
                } catch (e) {
                    reject(new Error("Invalid response received from image storage gateway."));
                }
            };

            xhr.onerror = () => {
                reject(new Error("Network connectivity error during image upload."));
            };

            xhr.send(formData);
        });
    }

    /**
     * Format byte sizes into readable strings
     */
    static formatBytes(bytes, decimals = 1) {
        if (!bytes || bytes === 0) return '0 B';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }
}

// Export for browser global
window.QaswaImageProcessor = QaswaImageProcessor;
