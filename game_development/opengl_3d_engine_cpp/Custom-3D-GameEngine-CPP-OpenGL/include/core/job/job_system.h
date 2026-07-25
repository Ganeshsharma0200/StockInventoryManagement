#pragma once

#include <functional>
#include <future>
#include <queue>

namespace Engine {

struct JobDesc {
    std::function<void()> task;
    uint32_t priority = 0;
    const char* debugName = nullptr;
};

class JobSystem {
public:
    static JobSystem& Get();
    
    bool Initialize(uint32_t numThreads = 0);
    void Shutdown();
    
    template<typename F>
    std::future<void> Schedule(F&& task, uint32_t priority = 0) {
        JobDesc desc;
        desc.task = std::forward<F>(task);
        desc.priority = priority;
        return ScheduleJob(std::move(desc));
    }
    
    void WaitForAll();
    uint32_t GetThreadCount() const;

private:
    JobSystem() = default;
    std::future<void> ScheduleJob(JobDesc&& desc);
    
    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

} // namespace Engine
