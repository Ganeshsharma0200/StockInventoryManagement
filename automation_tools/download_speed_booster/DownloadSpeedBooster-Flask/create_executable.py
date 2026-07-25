"""
Script to build an executable version of Evro Download Manager
"""
import os
import sys
import shutil
import subprocess
from zipfile import ZipFile

def main():
    """Create an executable distribution of Evro Download Manager"""
    print("Building Evro Download Manager executable...")
    
    # Make sure PyInstaller is installed
    try:
        import PyInstaller
    except ImportError:
        print("Installing PyInstaller...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "PyInstaller"])
    
    # Create spec file for PyInstaller
    spec_content = """
# -*- mode: python ; coding: utf-8 -*-

block_cipher = None

a = Analysis(
    ['main.py'],
    pathex=[],
    binaries=[],
    datas=[
        ('templates', 'templates'),
        ('static', 'static'),
    ],
    hiddenimports=[
        'sqlalchemy.sql.default_comparator',
        'flask_sqlalchemy',
        'email_validator',
    ],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    win_no_prefer_redirects=False,
    win_private_assemblies=False,
    cipher=block_cipher,
    noarchive=False,
)

pyz = PYZ(a.pure, a.zipped_data, cipher=block_cipher)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='EvroDownloadManager',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon='static/favicon.ico',
)

coll = COLLECT(
    exe,
    a.binaries,
    a.zipfiles,
    a.datas,
    strip=False,
    upx=True,
    upx_exclude=[],
    name='EvroDownloadManager',
)
    """
    
    # Write the spec file
    with open("evro.spec", "w") as f:
        f.write(spec_content)
    
    # Create NSIS installer script
    nsis_script = """
; Evro Download Manager Installer Script

; Include necessary headers
!include "MUI2.nsh"
!include "FileFunc.nsh"

; General settings
Name "Evro Download Manager"
OutFile "EvroDownloadManager-Setup.exe"
InstallDir "$PROGRAMFILES\\Evro Download Manager"
InstallDirRegKey HKCU "Software\\Evro Download Manager" ""
RequestExecutionLevel admin

; Modern UI settings
!define MUI_ABORTWARNING
!define MUI_ICON "${NSISDIR}\\Contrib\\Graphics\\Icons\\modern-install.ico"
!define MUI_UNICON "${NSISDIR}\\Contrib\\Graphics\\Icons\\modern-uninstall.ico"

; Pages
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "LICENSE"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

; Languages
!insertmacro MUI_LANGUAGE "English"

; Installer sections
Section "Install"
    SetOutPath "$INSTDIR"
    
    ; Main application files
    File /r "dist\\EvroDownloadManager\\*.*"
    
    ; Create shortcuts
    CreateDirectory "$SMPROGRAMS\\Evro Download Manager"
    CreateShortcut "$SMPROGRAMS\\Evro Download Manager\\Evro Download Manager.lnk" "$INSTDIR\\EvroDownloadManager.exe"
    CreateShortcut "$DESKTOP\\Evro Download Manager.lnk" "$INSTDIR\\EvroDownloadManager.exe"
    
    ; Create uninstaller
    WriteUninstaller "$INSTDIR\\Uninstall.exe"
    
    ; Create registry entries
    WriteRegStr HKCU "Software\\Evro Download Manager" "" $INSTDIR
    WriteRegStr HKLM "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\EvroDownloadManager" "DisplayName" "Evro Download Manager"
    WriteRegStr HKLM "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\EvroDownloadManager" "UninstallString" '"$INSTDIR\\Uninstall.exe"'
    WriteRegStr HKLM "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\EvroDownloadManager" "DisplayIcon" "$INSTDIR\\EvroDownloadManager.exe,0"
    WriteRegStr HKLM "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\EvroDownloadManager" "Publisher" "Evro Software"
    
    ; Register Chrome extension (by creating a shortcut to the extension folder)
    CreateDirectory "$APPDATA\\Evro\\ChromeExtension"
    File /r "static\\chrome_extension\\*.*" "$APPDATA\\Evro\\ChromeExtension"
    WriteINIStr "$APPDATA\\Evro\\ChromeExtension\\config.ini" "Settings" "ServerUrl" "http://localhost:5000"
SectionEnd

; Uninstaller section
Section "Uninstall"
    ; Remove application files
    RMDir /r "$INSTDIR"
    
    ; Remove shortcuts
    Delete "$SMPROGRAMS\\Evro Download Manager\\Evro Download Manager.lnk"
    RMDir "$SMPROGRAMS\\Evro Download Manager"
    Delete "$DESKTOP\\Evro Download Manager.lnk"
    
    ; Remove registry entries
    DeleteRegKey HKCU "Software\\Evro Download Manager"
    DeleteRegKey HKLM "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\EvroDownloadManager"
    
    ; Remove Chrome extension
    RMDir /r "$APPDATA\\Evro"
SectionEnd
    """
    
    # Write the NSIS script
    with open("installer.nsi", "w") as f:
        f.write(nsis_script)
    
    # Create a simple license file
    license_text = """
Evro Download Manager License Agreement

Copyright (c) 2025 Evro Software

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
    """
    
    with open("LICENSE", "w") as f:
        f.write(license_text)
    
    # Ensure favicon exists for the icon
    if not os.path.exists("static/favicon.ico"):
        print("Creating favicon.ico...")
        try:
            from PIL import Image
            img = Image.open("generated-icon.png")
            img.save("static/favicon.ico")
        except:
            print("Warning: Could not create favicon.ico. Using a default icon.")
    
    # Build instructions
    print("\nTo build the executable and installer:")
    print("1. Run: pyinstaller evro.spec")
    print("2. If you have NSIS installed, run: makensis installer.nsi")
    print("\nAfter building, you will have:")
    print("- A portable executable in the 'dist/EvroDownloadManager' folder")
    print("- An installer at 'EvroDownloadManager-Setup.exe' (if NSIS is installed)")
    
    # Package Chrome extension
    print("\nPackaging Chrome extension...")
    if not os.path.exists("dist"):
        os.mkdir("dist")
    
    with ZipFile("dist/EvroDownloadManager-ChromeExtension.zip", "w") as zipf:
        for root, _, files in os.walk("static/chrome_extension"):
            for file in files:
                file_path = os.path.join(root, file)
                zipf.write(file_path, os.path.relpath(file_path, "static"))
    
    print("Chrome extension package created at: dist/EvroDownloadManager-ChromeExtension.zip")
    print("\nFollow the README.md in the Chrome extension folder for installation instructions.")

if __name__ == "__main__":
    main()