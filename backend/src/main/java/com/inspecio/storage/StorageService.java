package com.inspecio.storage;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

/**
 * Abstraction over where uploaded files live. The local implementation writes to disk;
 * a cloud implementation (S3, Cloudinary, ...) can be swapped in without touching callers.
 */
public interface StorageService {

    /** Validates and stores an image, returning the public URL it is served from. */
    String storeImage(MultipartFile file, String folder);

    Resource load(String folder, String filename);
}
