import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";

const SIGNALING_URL = import.meta.env.VITE_SIGNALING_URL || window.location.origin;

const peerConfig = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

export function useWebRTC(roomId, profile, roomPassword = "") {
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const peerConnectionsRef = useRef(new Map());
  const pendingCandidatesRef = useRef(new Map());
  const socketRef = useRef(null);

  const [socket, setSocket] = useState(null);
  const [socketId, setSocketId] = useState("");
  const [participants, setParticipants] = useState([]);
  const [remoteStreams, setRemoteStreams] = useState({});
  const [status, setStatus] = useState("Preparing camera");
  const [error, setError] = useState("");
  const [mediaState, setMediaState] = useState({ micOn: true, cameraOn: true });

  useEffect(() => {
    if (localVideoRef.current && localStreamRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
    }
  }, []);

  const remotePeerCount = Object.keys(remoteStreams).length;
  const connectedCount = useMemo(
    () =>
      Array.from(peerConnectionsRef.current.values()).filter(
        (peerConnection) => peerConnection.connectionState === "connected",
      ).length,
    [remoteStreams],
  );
  const displayStatus =
    remotePeerCount > 0 && !["Room full", "Room blocked", "Server offline", "Permission needed"].includes(status)
      ? "Connected"
      : status;

  useEffect(() => {
    let alive = true;

    async function start() {
      try {
        setStatus("Waiting for permissions");
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: "user",
          },
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });

        if (!alive) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        const signalingSocket = io(SIGNALING_URL, {
          transports: ["websocket", "polling"],
        });

        socketRef.current = signalingSocket;
        setSocket(signalingSocket);

        const removePeer = (peerId) => {
          peerConnectionsRef.current.get(peerId)?.close();
          peerConnectionsRef.current.delete(peerId);
          pendingCandidatesRef.current.delete(peerId);
          setRemoteStreams((current) => {
            const next = { ...current };
            delete next[peerId];
            return next;
          });
        };

        const flushPendingCandidates = async (peerId) => {
          const peerConnection = peerConnectionsRef.current.get(peerId);
          const pendingCandidates = pendingCandidatesRef.current.get(peerId) || [];
          if (!peerConnection || !peerConnection.remoteDescription || pendingCandidates.length === 0) return;

          pendingCandidatesRef.current.delete(peerId);
          for (const candidate of pendingCandidates) {
            await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
          }
        };

        const createPeerConnection = (peerId) => {
          const existing = peerConnectionsRef.current.get(peerId);
          if (existing && existing.signalingState !== "closed") return existing;

          const peerConnection = new RTCPeerConnection(peerConfig);
          peerConnectionsRef.current.set(peerId, peerConnection);

          stream.getTracks().forEach((track) => {
            peerConnection.addTrack(track, stream);
          });

          peerConnection.ontrack = (event) => {
            const [incomingStream] = event.streams;
            if (!incomingStream) return;
            setRemoteStreams((current) => ({ ...current, [peerId]: incomingStream }));
            setStatus("Connected");
          };

          peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
              signalingSocket.emit("ice-candidate", {
                roomId,
                to: peerId,
                candidate: event.candidate,
              });
            }
          };

          peerConnection.onconnectionstatechange = () => {
            const nextState = peerConnection.connectionState;
            if (nextState === "connected") setStatus("Connected");
            if (nextState === "connecting") setStatus("Connecting");
            if (nextState === "disconnected") setStatus("Reconnecting");
            if (nextState === "failed") setStatus("Peer connection failed");
          };

          return peerConnection;
        };

        const callPeer = async (peerId) => {
          const peerConnection = createPeerConnection(peerId);
          setStatus("Calling peers");
          const offer = await peerConnection.createOffer();
          await peerConnection.setLocalDescription(offer);
          signalingSocket.emit("offer", { roomId, to: peerId, offer });
        };

        signalingSocket.on("connect", () => {
          setSocketId(signalingSocket.id);
          setStatus("Joining room");
          signalingSocket.emit("join-room", {
            roomId,
            password: roomPassword,
            user: {
              name: profile.name,
              speakingLanguage: profile.speakingLanguage,
              listeningLanguage: profile.listeningLanguage,
            },
          });
        });

        signalingSocket.on("joined-room", async ({ selfId, participants: roomParticipants }) => {
          const ownSocketId = selfId || signalingSocket.id;
          setSocketId(ownSocketId);
          setParticipants(roomParticipants);

          const existingParticipants = roomParticipants.filter((participant) => participant.id !== ownSocketId);
          setStatus(existingParticipants.length === 0 ? "Waiting for peers" : "Connecting");

          for (const participant of existingParticipants) {
            try {
              await callPeer(participant.id);
            } catch (callError) {
              setError(callError.message);
            }
          }
        });

        signalingSocket.on("participants-updated", ({ participants: roomParticipants }) => {
          setParticipants(roomParticipants);
        });

        signalingSocket.on("room-full", ({ message } = {}) => {
          setError(message || "Room is full.");
          setStatus("Room full");
        });

        signalingSocket.on("room-error", ({ message }) => {
          setError(message || "Could not join this room.");
          setStatus("Room blocked");
        });

        signalingSocket.on("peer-joined", ({ participant }) => {
          setStatus(`${participant?.name || "A peer"} joined`);
        });

        signalingSocket.on("offer", async ({ from, offer }) => {
          try {
            setStatus("Answering peer");
            const peerConnection = createPeerConnection(from);
            await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
            await flushPendingCandidates(from);
            const answer = await peerConnection.createAnswer();
            await peerConnection.setLocalDescription(answer);
            signalingSocket.emit("answer", { roomId, to: from, answer });
          } catch (offerError) {
            setError(offerError.message);
          }
        });

        signalingSocket.on("answer", async ({ from, answer }) => {
          try {
            const peerConnection = peerConnectionsRef.current.get(from);
            if (!peerConnection || peerConnection.currentRemoteDescription) return;
            await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
            await flushPendingCandidates(from);
          } catch (answerError) {
            setError(answerError.message);
          }
        });

        signalingSocket.on("ice-candidate", async ({ from, candidate }) => {
          try {
            const peerConnection = peerConnectionsRef.current.get(from);
            if (!peerConnection || !peerConnection.remoteDescription) {
              const pendingCandidates = pendingCandidatesRef.current.get(from) || [];
              pendingCandidates.push(candidate);
              pendingCandidatesRef.current.set(from, pendingCandidates);
              return;
            }
            await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
          } catch (iceError) {
            setError(iceError.message);
          }
        });

        signalingSocket.on("peer-left", ({ socketId: leftPeerId }) => {
          removePeer(leftPeerId);
          setStatus("Peer left");
        });

        signalingSocket.on("connect_error", () => {
          setError("Cannot reach meeting server.");
          setStatus("Server offline");
        });
      } catch (mediaError) {
        setError(mediaError.message || "Camera or microphone permission failed");
        setStatus("Permission needed");
      }
    }

    start();

    return () => {
      alive = false;
      socketRef.current?.emit("leave-room", { roomId });
      socketRef.current?.disconnect();
      peerConnectionsRef.current.forEach((peerConnection) => peerConnection.close());
      peerConnectionsRef.current.clear();
      pendingCandidatesRef.current.clear();
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      setSocket(null);
      setSocketId("");
      setRemoteStreams({});
    };
  }, [profile.listeningLanguage, profile.name, profile.speakingLanguage, roomId, roomPassword]);

  const toggleMic = useCallback(() => {
    setMediaState((current) => {
      const micOn = !current.micOn;
      localStreamRef.current?.getAudioTracks().forEach((track) => {
        track.enabled = micOn;
      });
      socketRef.current?.emit("participant-status", { roomId, status: { micOn } });
      return { ...current, micOn };
    });
  }, [roomId]);

  const toggleCamera = useCallback(() => {
    setMediaState((current) => {
      const cameraOn = !current.cameraOn;
      localStreamRef.current?.getVideoTracks().forEach((track) => {
        track.enabled = cameraOn;
      });
      socketRef.current?.emit("participant-status", { roomId, status: { cameraOn } });
      return { ...current, cameraOn };
    });
  }, [roomId]);

  const leaveCall = useCallback(() => {
    socketRef.current?.emit("leave-room", { roomId });
    socketRef.current?.disconnect();
    peerConnectionsRef.current.forEach((peerConnection) => peerConnection.close());
    peerConnectionsRef.current.clear();
    pendingCandidatesRef.current.clear();
    localStreamRef.current?.getTracks().forEach((track) => track.stop());
  }, [roomId]);

  return {
    localVideoRef,
    socket,
    socketId,
    participants,
    remoteStreams,
    status: displayStatus,
    error,
    mediaState,
    remotePeerCount,
    connectedCount,
    toggleMic,
    toggleCamera,
    leaveCall,
  };
}
