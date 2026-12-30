; Space.explore installer (NSIS). Per-user install, no administrator rights needed.
; Build:  makensis -DVERSION=0.3.4 -DSRC=..\dist installer.nsi
Unicode true
!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "FileFunc.nsh"
!include "StrFunc.nsh"
${UnStrStr}

!ifndef VERSION
  !define VERSION "0.0.0"
!endif
!ifndef SRC
  !define SRC "..\dist"
!endif
!ifndef ICON
  !define ICON "..\app\icons\icon.ico"
!endif
!define APP "Space.explore"
!define EXE "SpaceExplore.exe"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\SpaceExplore"
!define NEWWIN "Software\Classes\CLSID\{52205fd8-5dfb-447d-801a-d0b52f2e83e1}"

Name "${APP}"
OutFile "SpaceExplore-${VERSION}-setup.exe"
InstallDir "$LOCALAPPDATA\Programs\SpaceExplore"
InstallDirRegKey HKCU "${UNKEY}" "InstallLocation"
RequestExecutionLevel user
SetCompressor /SOLID lzma
ManifestDPIAware true
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${APP}"
VIAddVersionKey "FileDescription" "${APP} setup"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "soobshoob"

!define MUI_ICON "${ICON}"
!define MUI_UNICON "${ICON}"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "$(RunApp)"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Ukrainian"

LangString RunApp ${LANG_ENGLISH} "Start ${APP}"
LangString RunApp ${LANG_UKRAINIAN} "Запустити ${APP}"
LangString SecApp ${LANG_ENGLISH} "${APP} (required)"
LangString SecApp ${LANG_UKRAINIAN} "${APP} (обов'язково)"
LangString SecDesk ${LANG_ENGLISH} "Desktop shortcut"
LangString SecDesk ${LANG_UKRAINIAN} "Ярлик на робочому столі"
LangString NoWebView ${LANG_ENGLISH} "${APP} needs the Microsoft Edge WebView2 Runtime, and it was not found on this computer.$\r$\n$\r$\nWindows 11 has it built in. On Windows 10 install it from Microsoft (search for $\"WebView2 Runtime$\") and start ${APP} again."
LangString NoWebView ${LANG_UKRAINIAN} "Для ${APP} потрібен Microsoft Edge WebView2 Runtime, а на цьому комп'ютері його не знайдено.$\r$\n$\r$\nУ Windows 11 він є одразу. У Windows 10 встановіть його з сайту Microsoft (пошук: $\"WebView2 Runtime$\") і запустіть ${APP} знову."

; Update started by the app itself (/S /UPDATE): wait until it has closed, put the new version over it and open it again.
; A copy that is open is asked to close and never killed: it may be copying files.
Var UPD
Function .onInit
  !insertmacro MUI_LANGDLL_DISPLAY
  ${GetParameters} $R0
  ClearErrors
  ${GetOptions} $R0 "/UPDATE" $R1
  ${If} ${Errors}
    Return
  ${EndIf}
  StrCpy $UPD 1
  ${IfNot} ${FileExists} "$INSTDIR\${EXE}"
    Return
  ${EndIf}
  StrCpy $R2 0
  ${Do}
    Sleep 500
    ClearErrors
    FileOpen $R3 "$INSTDIR\${EXE}" a
    ${IfNot} ${Errors}
      FileClose $R3
      Return
    ${EndIf}
    IntOp $R2 $R2 + 1
    ; After 3 seconds and then every 10: a copy opened meanwhile (a folder, Win+E) closes when its file operations are over.
    IntOp $R4 $R2 % 20
    ${If} $R4 == 6
      nsExec::Exec '"$INSTDIR\${EXE}" --quit'
      Pop $R5
    ${EndIf}
  ${LoopUntil} $R2 >= 240
  ; Two minutes and still open: nothing is changed.
  Exec '"$INSTDIR\${EXE}"'
  Quit
FunctionEnd

Section "$(SecApp)" SEC_APP
  SectionIn RO
  SetOutPath "$INSTDIR"
  ${If} $UPD == 1
    ; The app may have been opened again just now; then it is asked to close once more.
    StrCpy $R2 0
    SetOverwrite try
    ${Do}
      ClearErrors
      File "${SRC}\${EXE}"
      ${IfNot} ${Errors}
        ${ExitDo}
      ${EndIf}
      nsExec::Exec '"$INSTDIR\${EXE}" --quit'
      Pop $R5
      Sleep 1000
      IntOp $R2 $R2 + 1
      ${If} $R2 >= 60
        Exec '"$INSTDIR\${EXE}"'
        Quit
      ${EndIf}
    ${Loop}
    SetOverwrite on
  ${Else}
    ; A running copy would keep the file locked.
    nsExec::Exec 'taskkill /F /IM ${EXE}'
    nsExec::Exec 'taskkill /F /IM SpaceExplore_*'   ; development copies; the pattern must not match this setup file
    Sleep 400
    File "${SRC}\${EXE}"
  ${EndIf}
  File "..\LICENSE.md"
  File "..\LICENSE.uk.md"
  File "..\THIRD-PARTY-LICENSES.txt"
  File /nonfatal "${SRC}\WebView2Loader.dll"   ; present only in builds that load WebView2 from a separate file
  WriteUninstaller "$INSTDIR\uninstall.exe"
  CreateShortCut "$SMPROGRAMS\${APP}.lnk" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "soobshoob"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\uninstall.exe"'
  WriteRegStr HKCU "${UNKEY}" "URLInfoAbout" "https://github.com/soobshoob/space.explore"
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1

  ; WebView2 Runtime: per-machine (64- and 32-bit view) or per-user.
  StrCpy $0 ""
  SetRegView 64
  ReadRegStr $0 HKLM "SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
  ${If} $0 == ""
    ReadRegStr $0 HKLM "SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
  ${EndIf}
  ${If} $0 == ""
    ReadRegStr $0 HKCU "Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
  ${EndIf}
  ${If} $0 == ""
  ${OrIf} $0 == "0.0.0.0"
    MessageBox MB_OK|MB_ICONEXCLAMATION "$(NoWebView)" /SD IDOK
  ${EndIf}
  ; A silent run is an update: the app is started again when the files are in place.
  ${If} ${Silent}
    Exec '"$INSTDIR\${EXE}"'
  ${EndIf}
SectionEnd

Section /o "$(SecDesk)" SEC_DESK
  CreateShortCut "$DESKTOP\${APP}.lnk" "$INSTDIR\${EXE}"
SectionEnd

; Removes a "default file manager" entry of the app and gives the folder its usual action back.
!macro DropVerb CLASS
  DeleteRegKey HKCU "Software\Classes\${CLASS}\shell\spaceexplore"
  ReadRegStr $0 HKCU "Software\Classes\${CLASS}\shell" ""
  ${If} $0 == "spaceexplore"
    DeleteRegValue HKCU "Software\Classes\${CLASS}\shell" ""
  ${EndIf}
!macroend

Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM ${EXE}'
  nsExec::Exec 'taskkill /F /IM SpaceExplore_*'   ; development copies; the pattern must not match this setup file
  Sleep 400
  ; Everything the app may have switched on in Windows is switched off, so folders and Win+E go back to File Explorer.
  !insertmacro DropVerb "Directory"
  !insertmacro DropVerb "Drive"
  ; Win+E: only if the entry is this app's, not another file manager's.
  ReadRegStr $0 HKCU "${NEWWIN}\shell\opennewwindow\command" ""
  ${UnStrStr} $1 $0 "SpaceExplore"
  ${If} $1 != ""
    DeleteRegKey HKCU "${NEWWIN}"
  ${EndIf}
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "SpaceExplore"
  Delete "$SMPROGRAMS\${APP}.lnk"
  Delete "$DESKTOP\${APP}.lnk"
  Delete "$INSTDIR\${EXE}"
  Delete "$INSTDIR\WebView2Loader.dll"
  Delete "$INSTDIR\LICENSE.md"
  Delete "$INSTDIR\LICENSE.uk.md"
  Delete "$INSTDIR\THIRD-PARTY-LICENSES.txt"
  Delete "$INSTDIR\uninstall.exe"
  RMDir "$INSTDIR"
  RMDir /r "$LOCALAPPDATA\SpaceExplore-update"
  DeleteRegKey HKCU "${UNKEY}"
  ; Settings in %LocalAppData%\SpaceExplore are left in place.
SectionEnd
