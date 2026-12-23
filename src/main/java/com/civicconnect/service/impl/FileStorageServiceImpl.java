package com.civicconnect.service.impl;

import com.civicconnect.exception.FileStorageException;
import com.civicconnect.exception.InvalidUploadException;
import com.civicconnect.service.FileStorageService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/**
 * Stores complaint photos on disk. Only real JPEG/PNG/GIF/WebP images are
 * accepted: the type is detected from the file's first bytes, and the stored
 * extension comes from that detection, never from the client-supplied filename.
 * (Uploads are served publicly, so HTML/SVG/script uploads must never get through.)
 */
@Service
public class FileStorageServiceImpl implements FileStorageService {

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    private static final String SUBFOLDER = "complaints";

    @Override
    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        try {
            byte[] header = new byte[12];
            int read;
            try (InputStream in = file.getInputStream()) {
                read = in.readNBytes(header, 0, header.length);
            }
            String extension = detectImageExtension(header, read);
            if (extension == null) {
                throw new InvalidUploadException("Only JPG, PNG, GIF or WebP images are allowed.");
            }

            Path targetDir = Paths.get(uploadDir, SUBFOLDER).toAbsolutePath().normalize();
            Files.createDirectories(targetDir);

            String newFilename = UUID.randomUUID() + extension;
            Path targetPath = targetDir.resolve(newFilename);

            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, targetPath, StandardCopyOption.REPLACE_EXISTING);
            }

            return "/uploads/" + SUBFOLDER + "/" + newFilename;
        } catch (IOException ex) {
            throw new FileStorageException("Could not store uploaded file. Please try again.", ex);
        }
    }

    /** Returns ".jpg", ".png", ".gif", ".webp" or null when the bytes are not a supported image. */
    static String detectImageExtension(byte[] h, int length) {
        if (length >= 3 && (h[0] & 0xFF) == 0xFF && (h[1] & 0xFF) == 0xD8 && (h[2] & 0xFF) == 0xFF) {
            return ".jpg";
        }
        if (length >= 8 && (h[0] & 0xFF) == 0x89 && h[1] == 'P' && h[2] == 'N' && h[3] == 'G'
                && h[4] == 0x0D && h[5] == 0x0A && h[6] == 0x1A && h[7] == 0x0A) {
            return ".png";
        }
        if (length >= 6 && h[0] == 'G' && h[1] == 'I' && h[2] == 'F' && h[3] == '8'
                && (h[4] == '7' || h[4] == '9') && h[5] == 'a') {
            return ".gif";
        }
        if (length >= 12 && h[0] == 'R' && h[1] == 'I' && h[2] == 'F' && h[3] == 'F'
                && h[8] == 'W' && h[9] == 'E' && h[10] == 'B' && h[11] == 'P') {
            return ".webp";
        }
        return null;
    }
}
