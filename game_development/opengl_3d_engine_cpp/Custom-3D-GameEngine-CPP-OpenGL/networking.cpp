#include "networking/networking.h"
#include <cstring>
#include <iostream>
#include <algorithm>

namespace Engine {
namespace Networking {

// NetworkMessage implementation
NetworkMessage::NetworkMessage()
    : m_data(nullptr),
      m_size(0),
      m_capacity(0),
      m_readPosition(0) {
}

NetworkMessage::NetworkMessage(const void* data, size_t size)
    : m_data(nullptr),
      m_size(0),
      m_capacity(0),
      m_readPosition(0) {
    SetData(data, size);
}

NetworkMessage::~NetworkMessage() {
    Clear();
}

void NetworkMessage::SetData(const void* data, size_t size) {
    Clear();
    
    if (data && size > 0) {
        m_data = malloc(size);
        if (m_data) {
            memcpy(m_data, data, size);
            m_size = size;
            m_capacity = size;
        }
    }
}

void NetworkMessage::Clear() {
    if (m_data) {
        free(m_data);
        m_data = nullptr;
    }
    
    m_size = 0;
    m_capacity = 0;
    m_readPosition = 0;
}

bool NetworkMessage::Write(const void* data, size_t size) {
    if (!data || size == 0) {
        return false;
    }
    
    // Ensure capacity
    size_t requiredCapacity = m_size + size;
    if (requiredCapacity > m_capacity) {
        size_t newCapacity = m_capacity == 0 ? 64 : m_capacity * 2;
        while (newCapacity < requiredCapacity) {
            newCapacity *= 2;
        }
        
        void* newData = realloc(m_data, newCapacity);
        if (!newData) {
            return false;
        }
        
        m_data = newData;
        m_capacity = newCapacity;
    }
    
    // Write data
    memcpy(static_cast<char*>(m_data) + m_size, data, size);
    m_size += size;
    
    return true;
}

size_t NetworkMessage::Read(void* data, size_t size) const {
    if (!data || size == 0 || !m_data || m_readPosition >= m_size) {
        return 0;
    }
    
    // Calculate how much we can read
    size_t remainingSize = m_size - m_readPosition;
    size_t readSize = std::min(size, remainingSize);
    
    // Read data
    memcpy(data, static_cast<char*>(m_data) + m_readPosition, readSize);
    m_readPosition += readSize;
    
    return readSize;
}

bool NetworkMessage::WriteString(const std::string& str) {
    // Write string length
    uint32_t length = static_cast<uint32_t>(str.length());
    if (!WriteValue(length)) {
        return false;
    }
    
    // Write string data
    if (length > 0) {
        return Write(str.c_str(), length);
    }
    
    return true;
}

bool NetworkMessage::ReadString(std::string& str) const {
    // Read string length
    uint32_t length = 0;
    if (!ReadValue(length)) {
        return false;
    }
    
    // Read string data
    if (length > 0) {
        str.resize(length);
        size_t readSize = Read(&str[0], length);
        return readSize == length;
    }
    
    str.clear();
    return true;
}

// NetworkPeer implementation
NetworkPeer::NetworkPeer()
    : m_id(0),
      m_port(0),
      m_state(ConnectionState::Disconnected),
      m_roundTripTime(0.0f),
      m_packetLoss(0.0f) {
}

NetworkPeer::~NetworkPeer() {
}

// NetworkEvent implementation
NetworkEvent::NetworkEvent(NetworkEventType type, std::shared_ptr<NetworkPeer> peer)
    : m_type(type),
      m_peer(peer) {
}

NetworkEvent::NetworkEvent(NetworkEventType type, std::shared_ptr<NetworkPeer> peer, const NetworkMessage& message)
    : m_type(type),
      m_peer(peer),
      m_message(message) {
}

NetworkEvent::NetworkEvent(NetworkEventType type, std::shared_ptr<NetworkPeer> peer, const std::string& error)
    : m_type(type),
      m_peer(peer),
      m_error(error) {
}

// NetworkHost implementation
NetworkHost::NetworkHost() {
}

NetworkHost::~NetworkHost() {
}

void NetworkHost::RegisterEventHandler(NetworkEventType type, NetworkEventHandler handler) {
    if (handler) {
        m_eventHandlers[type].push_back(handler);
    }
}

void NetworkHost::UnregisterEventHandlers(NetworkEventType type) {
    m_eventHandlers.erase(type);
}

void NetworkHost::ClearEventHandlers() {
    m_eventHandlers.clear();
}

void NetworkHost::TriggerEvent(const NetworkEvent& event) {
    auto it = m_eventHandlers.find(event.GetType());
    if (it != m_eventHandlers.end()) {
        for (const auto& handler : it->second) {
            handler(event);
        }
    }
}

// NetworkClient implementation
NetworkClient::NetworkClient() {
}

NetworkClient::~NetworkClient() {
}

void NetworkClient::RegisterEventHandler(NetworkEventType type, NetworkEventHandler handler) {
    if (handler) {
        m_eventHandlers[type].push_back(handler);
    }
}

void NetworkClient::UnregisterEventHandlers(NetworkEventType type) {
    m_eventHandlers.erase(type);
}

void NetworkClient::ClearEventHandlers() {
    m_eventHandlers.clear();
}

void NetworkClient::TriggerEvent(const NetworkEvent& event) {
    auto it = m_eventHandlers.find(event.GetType());
    if (it != m_eventHandlers.end()) {
        for (const auto& handler : it->second) {
            handler(event);
        }
    }
}

// ENet implementation of NetworkPeer
class ENetNetworkPeer : public NetworkPeer {
public:
    ENetNetworkPeer(void* peer);
    ~ENetNetworkPeer() override;
    
    bool Send(const NetworkMessage& message, bool reliable = true) override;
    void Disconnect() override;

private:
    void* m_peer;
};

// ENet implementation of NetworkHost
class ENetNetworkHost : public NetworkHost {
public:
    ENetNetworkHost();
    ~ENetNetworkHost() override;
    
    bool Start(uint16_t port, uint32_t maxConnections, NetworkProtocol protocol = NetworkProtocol::TCP) override;
    void Stop() override;
    
    void Update(float deltaTime) override;
    
    void Broadcast(const NetworkMessage& message, bool reliable = true) override;
    
    std::vector<std::shared_ptr<NetworkPeer>> GetPeers() const override;
    std::shared_ptr<NetworkPeer> GetPeer(uint32_t id) const override;
    
    void DisconnectPeer(uint32_t id) override;

private:
    void* m_host;
    std::unordered_map<uint32_t, std::shared_ptr<ENetNetworkPeer>> m_peers;
};

// ENet implementation of NetworkClient
class ENetNetworkClient : public NetworkClient {
public:
    ENetNetworkClient();
    ~ENetNetworkClient() override;
    
    bool Connect(const std::string& address, uint16_t port, NetworkProtocol protocol = NetworkProtocol::TCP) override;
    void Disconnect() override;
    
    void Update(float deltaTime) override;
    
    bool Send(const NetworkMessage& message, bool reliable = true) override;
    
    ConnectionState GetState() const override;
    float GetRoundTripTime() const override;
    float GetPacketLoss() const override;

private:
    void* m_host;
    void* m_peer;
    std::shared_ptr<ENetNetworkPeer> m_serverPeer;
    ConnectionState m_state;
};

// NetworkFactory implementation
std::shared_ptr<NetworkHost> NetworkFactory::CreateHost(const std::string& backend) {
    // Default to ENet if no backend specified
    std::string actualBackend = backend.empty() ? "ENet" : backend;
    
    if (actualBackend == "ENet") {
        return std::make_shared<ENetNetworkHost>();
    }
    
    // Add other backends here
    
    std::cerr << "Unsupported network backend: " << actualBackend << std::endl;
    return nullptr;
}

std::shared_ptr<NetworkClient> NetworkFactory::CreateClient(const std::string& backend) {
    // Default to ENet if no backend specified
    std::string actualBackend = backend.empty() ? "ENet" : backend;
    
    if (actualBackend == "ENet") {
        return std::make_shared<ENetNetworkClient>();
    }
    
    // Add other backends here
    
    std::cerr << "Unsupported network backend: " << actualBackend << std::endl;
    return nullptr;
}

std::vector<std::string> NetworkFactory::GetAvailableBackends() {
    // Return available backends
    return {"ENet"};
}

} // namespace Networking
} // namespace Engine
