#pragma once

#include <functional>
#include <memory>
#include <string>

namespace Engine {

struct JobDesc {
    std::function<void()> task;
    uint32_t priority = 0;
    const char* debugName = nullptr;
    size_t stackSize = 64 * 1024; // 64KB default stack
};

class JobSystem {
public:
    static JobSystem& Get();
    
    bool Initialize(uint32_t numThreads = 0);
    void Shutdown();
    
    uint64_t SubmitJob(const JobDesc& desc);
    bool WaitForJob(uint64_t jobId);
    void WaitForAll();
    
    uint32_t GetWorkerCount() const;
    uint32_t GetActiveJobCount() const;
    
private:
    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

// Helper for submitting jobs
template<typename F>
uint64_t SubmitJob(F&& func, uint32_t priority = 0, const char* name = nullptr) {
    JobDesc desc;
    desc.task = std::forward<F>(func);
    desc.priority = priority;
    desc.debugName = name;
    return JobSystem::Get().SubmitJob(desc);
}

} // namespace Engine
