package com.civicconnect.dto;

import com.civicconnect.entity.ComplaintCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

@Data
public class ComplaintRequest {

    @NotBlank(message = "Title is required")
    @Size(min = 5, max = 150, message = "Title must be between 5 and 150 characters")
    private String title;

    @NotBlank(message = "Description is required")
    @Size(min = 10, max = 2000, message = "Description must be between 10 and 2000 characters")
    private String description;

    @NotNull(message = "Please select a category")
    private ComplaintCategory category;

    private MultipartFile image;

    @NotNull(message = "Please select a location on the map")
    private Double latitude;

    @NotNull(message = "Please select a location on the map")
    private Double longitude;

    private String locationAddress;
}
