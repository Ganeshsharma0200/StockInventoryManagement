#pragma once

#include <memory>
#include <string>
#include <vector>

namespace Engine {
namespace World {

struct WorldPartitionDesc {
    uint32_t cellSize = 256;  // Size of each grid cell in units
    uint32_t loadRadius = 2;  // Number of cells to load around camera
    uint32_t maxConcurrentLoads = 4;
    bool enableDataLayers = true;
};

struct StreamingDesc {
    size_t memoryBudgetMB = 1024;
    uint32_t maxPendingLoads = 32;
    bool enablePredictiveLoading = true;
    float predictionSeconds = 1.0f;
};

class IWorldCell {
public:
    virtual ~IWorldCell() = default;
    virtual const char* GetIdentifier() const = 0;
    virtual bool Load() = 0;
    virtual void Unload() = 0;
    virtual bool IsLoaded() const = 0;
};

class IWorldPartition {
public:
    virtual ~IWorldPartition() = default;
    virtual bool Initialize(const WorldPartitionDesc& desc) = 0;
    virtual void Shutdown() = 0;
    virtual IWorldCell* GetCell(const char* identifier) = 0;
    virtual void UpdateCameraPosition(const float* position) = 0;
};

class IStreamingController {
public:
    virtual ~IStreamingController() = default;
    virtual bool Initialize(const StreamingDesc& desc) = 0;
    virtual void Shutdown() = 0;
    virtual void Update(float deltaTime) = 0;
    virtual void PrioritizeCell(const char* identifier, float priority) = 0;
};

} // namespace World
} // namespace Engine
