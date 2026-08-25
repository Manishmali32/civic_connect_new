package com.civicconnect.exception;

/**
 * Thrown when a requested resource (user, complaint, etc.) cannot be found.
 */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
