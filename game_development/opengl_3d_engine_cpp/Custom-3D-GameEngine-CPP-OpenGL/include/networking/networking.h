#pragma once

#include <string>
#include <vector>
#include <memory>
#include <functional>
#include <unordered_map>
#include <glm/glm.hpp>

namespace Engine {
namespace Networking {

/**
 * @brief Network protocol type
 */
enum class NetworkProtocol {
    TCP,
    UDP
};

/**
 * @brief Connection state
 */
enum class ConnectionState {
    Disconnected,
    Connecting,
    Connected,
    Disconnecting
};

/**
 * @brief Network message class
 * 
 * This class represents a network message that can be sent or received.
 */
class NetworkMessage {
public:
    /**
     * @brief Constructor
     */
    NetworkMessage();
    
    /**
     * @brief Constructor with data
     * 
     * @param data Message data
     * @param size Data size in bytes
     */
    NetworkMessage(const void* data, size_t size);
    
    /**
     * @brief Destructor
     */
    ~NetworkMessage();
    
    /**
     * @brief Get data
     * 
     * @return Message data
     */
    const void* GetData() const { return m_data; }
    
    /**
     * @brief Get data size
     * 
     * @return Data size in bytes
     */
    size_t GetSize() const { return m_size; }
    
    /**
     * @brief Set data
     * 
     * @param data Message data
     * @param size Data size in bytes
     */
    void SetData(const void* data, size_t size);
    
    /**
     * @brief Clear data
     */
    void Clear();
    
    /**
     * @brief Write data to the message
     * 
     * @param data Data to write
     * @param size Data size in bytes
     * @return True if write succeeded, false otherwise
     */
    bool Write(const void* data, size_t size);
    
    /**
     * @brief Read data from the message
     * 
     * @param data Buffer to read into
     * @param size Buffer size in bytes
     * @return Number of bytes read
     */
    size_t Read(void* data, size_t size) const;
    
    /**
     * @brief Write a value to the message
     * 
     * @tparam T Value type
     * @param value Value to write
     * @return True if write succeeded, false otherwise
     */
    template<typename T>
    bool WriteValue(const T& value) {
        return Write(&value, sizeof(T));
    }
    
    /**
     * @brief Read a value from the message
     * 
     * @tparam T Value type
     * @param value Value to read into
     * @return True if read succeeded, false otherwise
     */
    template<typename T>
    bool ReadValue(T& value) const {
        return Read(&value, sizeof(T)) == sizeof(T);
    }
    
    /**
     * @brief Write a string to the message
     * 
     * @param str String to write
     * @return True if write succeeded, false otherwise
     */
    bool WriteString(const std::string& str);
    
    /**
     * @brief Read a string from the message
     * 
     * @param str String to read into
     * @return True if read succeeded, false otherwise
     */
    bool ReadString(std::string& str) const;

private:
    void* m_data;
    size_t m_size;
    size_t m_capacity;
    mutable size_t m_readPosition;
};

/**
 * @brief Network peer class
 * 
 * This class represents a network peer that can send and receive messages.
 */
class NetworkPeer {
public:
    /**
     * @brief Constructor
     */
    NetworkPeer();
    
    /**
     * @brief Destructor
     */
    virtual ~NetworkPeer();
    
    /**
     * @brief Get peer ID
     * 
     * @return Peer ID
     */
    uint32_t GetId() const { return m_id; }
    
    /**
     * @brief Set peer ID
     * 
     * @param id Peer ID
     */
    void SetId(uint32_t id) { m_id = id; }
    
    /**
     * @brief Get peer address
     * 
     * @return Peer address
     */
    const std::string& GetAddress() const { return m_address; }
    
    /**
     * @brief Set peer address
     * 
     * @param address Peer address
     */
    void SetAddress(const std::string& address) { m_address = address; }
    
    /**
     * @brief Get peer port
     * 
     * @return Peer port
     */
    uint16_t GetPort() const { return m_port; }
    
    /**
     * @brief Set peer port
     * 
     * @param port Peer port
     */
    void SetPort(uint16_t port) { m_port = port; }
    
    /**
     * @brief Get connection state
     * 
     * @return Connection state
     */
    ConnectionState GetState() const { return m_state; }
    
    /**
     * @brief Set connection state
     * 
     * @param state Connection state
     */
    void SetState(ConnectionState state) { m_state = state; }
    
    /**
     * @brief Get round-trip time
     * 
     * @return Round-trip time in milliseconds
     */
    float GetRoundTripTime() const { return m_roundTripTime; }
    
    /**
     * @brief Set round-trip time
     * 
     * @param rtt Round-trip time in milliseconds
     */
    void SetRoundTripTime(float rtt) { m_roundTripTime = rtt; }
    
    /**
     * @brief Get packet loss
     * 
     * @return Packet loss (0.0 to 1.0)
     */
    float GetPacketLoss() const { return m_packetLoss; }
    
    /**
     * @brief Set packet loss
     * 
     * @param loss Packet loss (0.0 to 1.0)
     */
    void SetPacketLoss(float loss) { m_packetLoss = loss; }
    
    /**
     * @brief Send a message to the peer
     * 
     * @param message Message to send
     * @param reliable Whether to send reliably (TCP-like)
     * @return True if send succeeded, false otherwise
     */
    virtual bool Send(const NetworkMessage& message, bool reliable = true) = 0;
    
    /**
     * @brief Disconnect from the peer
     */
    virtual void Disconnect() = 0;

private:
    uint32_t m_id;
    std::string m_address;
    uint16_t m_port;
    ConnectionState m_state;
    float m_roundTripTime;
    float m_packetLoss;
};

/**
 * @brief Network event type
 */
enum class NetworkEventType {
    Connected,
    Disconnected,
    MessageReceived,
    Error
};

/**
 * @brief Network event class
 * 
 * This class represents a network event that can be handled by the application.
 */
class NetworkEvent {
public:
    /**
     * @brief Constructor
     * 
     * @param type Event type
     * @param peer Peer that triggered the event
     */
    NetworkEvent(NetworkEventType type, std::shared_ptr<NetworkPeer> peer);
    
    /**
     * @brief Constructor with message
     * 
     * @param type Event type
     * @param peer Peer that triggered the event
     * @param message Message received
     */
    NetworkEvent(NetworkEventType type, std::shared_ptr<NetworkPeer> peer, const NetworkMessage& message);
    
    /**
     * @brief Constructor with error
     * 
     * @param type Event type
     * @param peer Peer that triggered the event
     * @param error Error message
     */
    NetworkEvent(NetworkEventType type, std::shared_ptr<NetworkPeer> peer, const std::string& error);
    
    /**
     * @brief Get event type
     * 
     * @return Event type
     */
    NetworkEventType GetType() const { return m_type; }
    
    /**
     * @brief Get peer
     * 
     * @return Peer that triggered the event
     */
    std::shared_ptr<NetworkPeer> GetPeer() const { return m_peer; }
    
    /**
     * @brief Get message
     * 
     * @return Message received
     */
    const NetworkMessage& GetMessage() const { return m_message; }
    
    /**
     * @brief Get error
     * 
     * @return Error message
     */
    const std::string& GetError() const { return m_error; }

private:
    NetworkEventType m_type;
    std::shared_ptr<NetworkPeer> m_peer;
    NetworkMessage m_message;
    std::string m_error;
};

/**
 * @brief Network event handler function type
 */
using NetworkEventHandler = std::function<void(const NetworkEvent&)>;

/**
 * @brief Network host class
 * 
 * This class represents a network host that can accept connections.
 */
class NetworkHost {
public:
    /**
     * @brief Constructor
     */
    NetworkHost();
    
    /**
     * @brief Destructor
     */
    virtual ~NetworkHost();
    
    /**
     * @brief Start the host
     * 
     * @param port Port to listen on
     * @param maxConnections Maximum number of connections
     * @param protocol Network protocol
     * @return True if start succeeded, false otherwise
     */
    virtual bool Start(uint16_t port, uint32_t maxConnections, NetworkProtocol protocol = NetworkProtocol::TCP) = 0;
    
    /**
     * @brief Stop the host
     */
    virtual void Stop() = 0;
    
    /**
     * @brief Update the host
     * 
     * @param deltaTime Time elapsed since last update
     */
    virtual void Update(float deltaTime) = 0;
    
    /**
     * @brief Send a message to all peers
     * 
     * @param message Message to send
     * @param reliable Whether to send reliably (TCP-like)
     */
    virtual void Broadcast(const NetworkMessage& message, bool reliable = true) = 0;
    
    /**
     * @brief Get all connected peers
     * 
     * @return Vector of connected peers
     */
    virtual std::vector<std::shared_ptr<NetworkPeer>> GetPeers() const = 0;
    
    /**
     * @brief Get a peer by ID
     * 
     * @param id Peer ID
     * @return Peer with the given ID, or nullptr if not found
     */
    virtual std::shared_ptr<NetworkPeer> GetPeer(uint32_t id) const = 0;
    
    /**
     * @brief Disconnect a peer
     * 
     * @param id Peer ID
     */
    virtual void DisconnectPeer(uint32_t id) = 0;
    
    /**
     * @brief Register an event handler
     * 
     * @param type Event type
     * @param handler Event handler
     */
    void RegisterEventHandler(NetworkEventType type, NetworkEventHandler handler);
    
    /**
     * @brief Unregister all event handlers for a type
     * 
     * @param type Event type
     */
    void UnregisterEventHandlers(NetworkEventType type);
    
    /**
     * @brief Clear all event handlers
     */
    void ClearEventHandlers();

protected:
    /**
     * @brief Trigger an event
     * 
     * @param event Event to trigger
     */
    void TriggerEvent(const NetworkEvent& event);

private:
    std::unordered_map<NetworkEventType, std::vector<NetworkEventHandler>> m_eventHandlers;
};

/**
 * @brief Network client class
 * 
 * This class represents a network client that can connect to a host.
 */
class NetworkClient {
public:
    /**
     * @brief Constructor
     */
    NetworkClient();
    
    /**
     * @brief Destructor
     */
    virtual ~NetworkClient();
    
    /**
     * @brief Connect to a host
     * 
     * @param address Host address
     * @param port Host port
     * @param protocol Network protocol
     * @return True if connection attempt started, false otherwise
     */
    virtual bool Connect(const std::string& address, uint16_t port, NetworkProtocol protocol = NetworkProtocol::TCP) = 0;
    
    /**
     * @brief Disconnect from the host
     */
    virtual void Disconnect() = 0;
    
    /**
     * @brief Update the client
     * 
     * @param deltaTime Time elapsed since last update
     */
    virtual void Update(float deltaTime) = 0;
    
    /**
     * @brief Send a message to the host
     * 
     * @param message Message to send
     * @param reliable Whether to send reliably (TCP-like)
     * @return True if send succeeded, false otherwise
     */
    virtual bool Send(const NetworkMessage& message, bool reliable = true) = 0;
    
    /**
     * @brief Get connection state
     * 
     * @return Connection state
     */
    virtual ConnectionState GetState() const = 0;
    
    /**
     * @brief Get round-trip time
     * 
     * @return Round-trip time in milliseconds
     */
    virtual float GetRoundTripTime() const = 0;
    
    /**
     * @brief Get packet loss
     * 
     * @return Packet loss (0.0 to 1.0)
     */
    virtual float GetPacketLoss() const = 0;
    
    /**
     * @brief Register an event handler
     * 
     * @param type Event type
     * @param handler Event handler
     */
    void RegisterEventHandler(NetworkEventType type, NetworkEventHandler handler);
    
    /**
     * @brief Unregister all event handlers for a type
     * 
     * @param type Event type
     */
    void UnregisterEventHandlers(NetworkEventType type);
    
    /**
     * @brief Clear all event handlers
     */
    void ClearEventHandlers();

protected:
    /**
     * @brief Trigger an event
     * 
     * @param event Event to trigger
     */
    void TriggerEvent(const NetworkEvent& event);

private:
    std::unordered_map<NetworkEventType, std::vector<NetworkEventHandler>> m_eventHandlers;
};

/**
 * @brief Network factory class
 * 
 * This class creates network hosts and clients based on the available backends.
 */
class NetworkFactory {
public:
    /**
     * @brief Create a network host
     * 
     * @param backend Backend name (e.g., "ENet", "RakNet", "Steam")
     * @return Network host, or nullptr if creation failed
     */
    static std::shared_ptr<NetworkHost> CreateHost(const std::string& backend = "");
    
    /**
     * @brief Create a network client
     * 
     * @param backend Backend name (e.g., "ENet", "RakNet", "Steam")
     * @return Network client, or nullptr if creation failed
     */
    static std::shared_ptr<NetworkClient> CreateClient(const std::string& backend = "");
    
    /**
     * @brief Get available backends
     * 
     * @return Vector of available backend names
     */
    static std::vector<std::string> GetAvailableBackends();
};

} // namespace Networking
} // namespace Engine
