#pragma once

#include "core/ai/ai_core.h"
#include <memory>
#include <string>

namespace Engine {
namespace AI {

class CodeGenerator {
public:
    static CodeGenerator& Get();
    
    bool Initialize(AICore* aiCore);
    void Shutdown();
    
    // Code generation
    std::string GenerateCode(const std::string& description,
                           const std::string& context = "");
                           
    std::string OptimizeCode(const std::string& code,
                           const std::string& goals = "performance");
                           
    std::string DocumentCode(const std::string& code);

private:
    CodeGenerator() = default;
    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

} // namespace AI
} // namespace Engine
