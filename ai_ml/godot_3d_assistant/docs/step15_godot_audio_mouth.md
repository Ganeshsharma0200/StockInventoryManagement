# New Part 15: Piper Audio + Mouth Movement

Python already creates:

```text
data\audio\reply.wav
```

Python sends the audio path in the WebSocket message:

```text
TALK|emotion|reply|duration|D:/3D_AI_Assistant/data/audio/reply.wav
```

The current Godot placeholder animates mouth movement from message duration.

Next upgrade:

```text
Load the WAV in Godot
Play it through AudioStreamPlayer
Drive mouth movement while audio is playing
```
