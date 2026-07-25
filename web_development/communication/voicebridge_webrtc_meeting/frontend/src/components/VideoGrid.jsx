import { useEffect, useRef } from "react";
import { Mic, MicOff, UserRound, VideoOff } from "lucide-react";

function languageLabel(code) {
  return code === "hi" ? "Hindi" : "English";
}

function ParticipantBadge({ name, speakingLanguage, micOn = true }) {
  return (
    <div className="participant-badge">
      <span>{name || "Guest"}</span>
      <small>{languageLabel(speakingLanguage)}</small>
      {micOn ? <Mic size={15} /> : <MicOff size={15} />}
    </div>
  );
}

function RemoteVideoTile({ participant, stream, featured }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream || null;
    }
  }, [stream]);

  return (
    <div className={`video-tile ${featured ? "primary-video" : ""}`}>
      <video ref={videoRef} autoPlay playsInline />
      {(!stream || participant.cameraOn === false) && (
        <div className="video-empty">
          {participant.cameraOn === false ? <VideoOff size={34} /> : <UserRound size={40} />}
          <span>{participant.cameraOn === false ? "Camera off" : "Connecting peer"}</span>
        </div>
      )}
      <ParticipantBadge
        name={participant.name || "Peer"}
        speakingLanguage={participant.speakingLanguage}
        micOn={participant.micOn}
      />
    </div>
  );
}

export function VideoGrid({
  localVideoRef,
  remoteStreams,
  participants,
  localSocketId,
  localProfile,
  mediaState,
}) {
  const remoteParticipants = participants.filter((participant) => participant.id !== localSocketId);

  return (
    <div className="video-grid">
      {remoteParticipants.length === 0 && (
        <div className="video-tile primary-video">
          <div className="video-empty">
            <UserRound size={40} />
            <span>Waiting for peers</span>
          </div>
          <ParticipantBadge name="Invite people" speakingLanguage={localProfile.listeningLanguage} />
        </div>
      )}

      {remoteParticipants.map((participant, index) => (
        <RemoteVideoTile
          featured={index === 0}
          key={participant.id}
          participant={participant}
          stream={remoteStreams[participant.id]}
        />
      ))}

      <div className="video-tile self-video">
        <video ref={localVideoRef} autoPlay muted playsInline />
        {!mediaState.cameraOn && (
          <div className="video-empty self-empty">
            <VideoOff size={26} />
            <span>Camera off</span>
          </div>
        )}
        <ParticipantBadge
          name={`${localProfile.name || "You"} (you)`}
          speakingLanguage={localProfile.speakingLanguage}
          micOn={mediaState.micOn}
        />
      </div>
    </div>
  );
}
