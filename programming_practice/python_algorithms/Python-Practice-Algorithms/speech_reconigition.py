# wave example
# audio file formats
# .mp3 lossy data
# .flac lossless data
# .wav compressed data

import wave

# audio signal parameters
    # number of channels
    # sample width
    # frame rate/sample rate 44,100hz
    # numbers of frames
    # values of a frame

obj = wave.open("tong.wav","rb")
print("number of channels",obj.getnchannels())
print("sample width",obj.getsampwidth())
print("frame rate",obj.getframerate())
print("number of frames",obj.getnframes())
print("parameters",obj.getparams())

time_audio = obj.getnframes()/obj.getframerate()
print(time_audio)

frames = obj.readframes(-1)
print(type(frames),type(frames[0]))
print(len(frames)/4)
obj.close()

new_obj = wave.open("new_tong.wav","wb")

new_obj.setnchannels(2)
new_obj.setsampwidth(2)
new_obj.setframerate(44100)
new_obj.writeframes(frames)

new_obj.close()
