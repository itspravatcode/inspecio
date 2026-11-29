package com.inspecio.storage;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import com.inspecio.common.ApiException;
import com.inspecio.config.AppProperties;
import org.springframework.core.io.PathResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class LocalStorageService implements StorageService {

    private static final Map<String, String> EXTENSIONS = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp",
            "image/gif", ".gif");

    private static final Set<String> FOLDERS = Set.of("jobs", "items", "avatars");

    private final Path root;
    private final String publicBasePath;

    public LocalStorageService(AppProperties properties) {
        this.root = Path.of(properties.storage().uploadDir()).toAbsolutePath().normalize();
        this.publicBasePath = properties.storage().publicBasePath();
        try {
            for (String folder : FOLDERS) {
                Files.createDirectories(root.resolve(folder));
            }
        } catch (IOException e) {
            throw new UncheckedIOException("Could not create upload directory " + root, e);
        }
    }

    @Override
    public String storeImage(MultipartFile file, String folder) {
        requireFolder(folder);
        if (file == null || file.isEmpty()) {
            throw ApiException.badRequest("The uploaded file is empty");
        }
        String extension = EXTENSIONS.get(file.getContentType());
        if (extension == null) {
            throw ApiException.badRequest("Only JPEG, PNG, WebP and GIF images are supported");
        }
        String filename = UUID.randomUUID() + extension;
        Path target = root.resolve(folder).resolve(filename);
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new UncheckedIOException("Could not store file", e);
        }
        return publicBasePath + "/" + folder + "/" + filename;
    }

    @Override
    public Resource load(String folder, String filename) {
        requireFolder(folder);
        Path dir = root.resolve(folder);
        Path file = dir.resolve(filename).normalize();
        if (!file.startsWith(dir) || !Files.isRegularFile(file)) {
            throw ApiException.notFound("File");
        }
        return new PathResource(file);
    }

    private static void requireFolder(String folder) {
        if (!FOLDERS.contains(folder)) {
            throw ApiException.notFound("Folder");
        }
    }
}
