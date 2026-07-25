import requests

url = "https://tripo-data.rg1.data.tripo3d.com/tripo-studio/20260406/c6908042-4040-4b50-aac0-2f1929b6efeb/tripo_pbr_model_c6908042-4040-4b50-aac0-2f1929b6efeb_meshopt.glb?Key-Pair-Id=K1676C64NMVM2J&Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly90cmlwby1kYXRhLnJnMS5kYXRhLnRyaXBvM2QuY29tL3RyaXBvLXN0dWRpby8yMDI2MDQwNi9jNjkwODA0Mi00MDQwLTRiNTAtYWFjMC0yZjE5MjliNmVmZWIvdHJpcG9fcGJyX21vZGVsX2M2OTA4MDQyLTQwNDAtNGI1MC1hYWMwLTJmMTkyOWI2ZWZlYl9tZXNob3B0LmdsYiIsIkNvbmRpdGlvbiI6eyJEYXRlTGVzc1RoYW4iOnsiQVdTOkVwb2NoVGltZSI6MTc3NTUyMDAwMH19fV19&Signature=hbzy6AzlGkw-BL8-YR4UscEkJfRkEwxCz-E~nqBgMKn4z6cRA2WobpumHUmPBFXfNidCQnqBxHQNtPK-WY6bQ9k-D4Vm6Z-q~nm-tvqVpGG9x8eoAxViyhrlpU6xzJLQVVTF7z0vdArC-4tZb60hSE5UAFqdWsgn6NYBjXWMRikXpw~Rd~eMInPUbZwa3aBh-o6~jbXFEN6S-zxZZTEoTAE~XcjQrusZAsW~dAoVwnOJ0LUMjS5FeYXh7sM9cwlUvuMX4cDd-gwYUgT56S-ywH1sopLCdJL3xC8QRujXEGTtXipgcymyCBM8U08WVDZSYd2xjfM0R~WEHrr6XyAbaQ__"

headers = {
    "User-Agent": "Mozilla/5.0",
    "Referer": "https://studio.tripo3d.ai/"
}

r = requests.get(url, headers=headers)

with open("model.glb", "wb") as f:
    f.write(r.content)

print("✅ Download Done")