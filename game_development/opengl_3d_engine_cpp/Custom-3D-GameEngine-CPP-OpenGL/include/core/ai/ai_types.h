#pragma once

#include <string>
#include <vector>
#include <cstdint>

namespace Engine {
namespace AI {

enum class AIModelType {
    Text,           // Language models
    Image,          // Image generation/processing
    Audio,          // Audio generation/processing
    Behavior,       // Game AI behavior models
    Custom          // User-defined models
};

struct AIModelConfig {
    std::string name;
    AIModelType type;
    std::string provider;     // e.g., "local", "openai", "stability"
    std::string path;         // Local model path or API endpoint
    float memoryBudgetMB;     // Maximum memory usage
    bool enableGPU;           // Use GPU acceleration if available
    std::string apiKey;       // Optional API key for cloud services
};

struct AIRequestParams {
    float temperature = 0.7f;    // Creativity vs determinism
    float topP = 0.9f;          // Nucleus sampling parameter
    uint32_t maxTokens = 2048;   // Maximum generation length
    uint32_t timeoutMs = 30000;  // Request timeout
    bool async = true;           // Asynchronous execution
};

struct AIMetrics {
    uint32_t requestCount;       // Total requests made
    uint32_t successCount;       // Successful requests
    uint32_t failureCount;       // Failed requests
    float averageLatencyMs;      // Average response time
    uint64_t totalMemoryUsage;   // Total memory consumed
    float gpuUtilization;        // GPU usage percentage
};

} // namespace AI
} // namespace Engine
