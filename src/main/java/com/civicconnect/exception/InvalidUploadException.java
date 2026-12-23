package com.civicconnect.exception;

/**
 * Thrown when an uploaded file is rejected (wrong type, spoofed content...).
 * Extends FileStorageException so existing handlers still apply.
 */
public class InvalidUploadException extends FileStorageException {

    public InvalidUploadException(String message) {
        super(message);
    }
}
