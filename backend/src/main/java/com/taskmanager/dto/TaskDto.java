package com.taskmanager.dto;

import com.taskmanager.model.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

public class TaskDto {

    @Data
    public static class Request {
        @NotBlank(message = "Title is required")
        @Size(max = 100, message = "Title must not exceed 100 characters")
        private String title;

        @Size(max = 500, message = "Description must not exceed 500 characters")
        private String description;

        private TaskStatus status;
    }

    @Data
    public static class Response {
        private String id;
        private String title;
        private String description;
        private TaskStatus status;
        private String userId;
        private String createdAt;
        private String updatedAt;
    }
}
