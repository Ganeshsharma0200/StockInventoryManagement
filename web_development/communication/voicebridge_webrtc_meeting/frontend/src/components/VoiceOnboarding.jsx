import { useMemo, useRef, useState } from "react";
import { CheckCircle2, CircleStop, Mic, Upload, Waves } from "lucide-react";
import { apiRequest, getToken, setSession } from "../api.js";
import { getVoiceStory } from "../data/voiceStory.js";

export function VoiceOnboarding({ user, onComplete }) {
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const story = getVoiceStory(user.defaultSpeakingLanguage);
  const canSubmit = useMemo(() => audioBlob && consent && !recording, [audioBlob, consent, recording]);

  async function startRecording() {
    setError("");
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });

    chunksRef.current = [];
    const recorderOptions = MediaRecorder.isTypeSupported("audio/webm") ? { mimeType: "audio/webm" } : undefined;
    const recorder = new MediaRecorder(stream, recorderOptions);
    recorderRef.current = recorder;
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      setAudioBlob(blob);
      setAudioUrl(URL.createObjectURL(blob));
    };

    setSeconds(0);
    timerRef.current = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    recorder.start();
    setRecording(true);
  }

  function stopRecording() {
    recorderRef.current?.stop();
    window.clearInterval(timerRef.current);
    setRecording(false);
  }

  async function saveVoiceProfile() {
    if (!canSubmit) return;
    setLoading(true);
    setError("");
    const formData = new FormData();
    formData.append("sample", audioBlob, `${user.id}-voice-sample.webm`);
    formData.append("consent", String(consent));
    formData.append("storyWords", String(story.wordCount));
    formData.append("storyLanguage", story.code);
    formData.append("recordingSeconds", String(seconds));

    try {
      const data = await apiRequest("/api/voice-profile", {
        method: "POST",
        body: formData,
      });
      setSession(getToken(), data.user);
      onComplete(data.user);
    } catch (voiceError) {
      setError(voiceError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="onboarding-shell">
      <section className="story-panel">
        <div className="section-kicker">
          <Waves size={18} />
          Voice profile setup
        </div>
        <h1>Read this story to create your voice sample.</h1>
        <p className="muted-copy">
          Speak these 200 words in your selected native language: {story.languageLabel}.
        </p>
        <article className="story-box">{story.text}</article>
      </section>

      <aside className="record-panel">
        <div className="record-meter">
          <span>{story.wordCount}</span>
          <small>words</small>
        </div>
        <div className="record-meter">
          <span>{seconds}s</span>
          <small>recorded</small>
        </div>

        <div className={`record-orb ${recording ? "recording" : ""}`}>
          <Mic size={42} />
        </div>

        <button className="primary-action" type="button" onClick={recording ? stopRecording : startRecording}>
          {recording ? <CircleStop size={20} /> : <Mic size={20} />}
          {recording ? "Stop recording" : "Start recording"}
        </button>

        {audioUrl && (
          <audio className="audio-preview" controls src={audioUrl}>
            <track kind="captions" />
          </audio>
        )}

        <label className="consent-line">
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
          <span>I confirm this is my own voice and allow Voice Bridge Meet to create my voice profile.</span>
        </label>

        <button className="secondary-action wide" type="button" onClick={saveVoiceProfile} disabled={!canSubmit || loading}>
          <Upload size={19} />
          {loading ? "Saving sample" : "Save voice profile"}
        </button>

        {audioBlob && (
          <div className="ready-note">
            <CheckCircle2 size={18} />
            <span>Sample ready for backend AI cleaning and XTTS reference cloning.</span>
          </div>
        )}

        {error && <p className="form-error">{error}</p>}
      </aside>
    </main>
  );
}
