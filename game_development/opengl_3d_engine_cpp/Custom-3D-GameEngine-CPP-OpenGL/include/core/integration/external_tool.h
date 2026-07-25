#pragma once

#include "integration_framework.h"
#include <functional>

namespace Engine {
namespace Integration {

enum class DCCToolType {
    Maya,
    Blender,
    Max,
    Custom
};

struct DCCToolConfig {
    DCCToolType type;
    std::string executablePath;
    std::string pluginPath;
    std::string scriptPath;
};

class ExternalToolService : public IIntegrationService {
public:
    bool Initialize() override;
    void Shutdown() override;
    const char* GetName() const override { return "ExternalTool"; }
    
    bool RegisterDCCTool(const DCCToolConfig& config);
    bool ExecuteDCCTool(DCCToolType type, const std::string& command);
    
    bool SetupVersionControl(const std::string& provider, const std::string& path);
    bool ConfigureIDE(const std::string& ide, const std::string& configPath);

private:
    std::unordered_map<DCCToolType, DCCToolConfig> m_dccTools;
};

} // namespace Integration
} // namespace Engine
