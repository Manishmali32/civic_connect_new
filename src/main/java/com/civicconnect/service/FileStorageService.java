package com.civicconnect.service;

import org.springframework.web.multipart.MultipartFile;

public interface FileStorageService {

    /**
     * Stores the given file on disk and returns the relative path
     * (e.g. "/uploads/complaints/xxxx.jpg") that can be used to serve it.
     */
    String store(MultipartFile file);
}
