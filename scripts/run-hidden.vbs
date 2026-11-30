' run-hidden.vbs <hive-subcommand>: run `python -m hive <subcommand>` with no window at all, appending its output
' (UTF-8) to vault\.hive\scheduler.log. Used by the HIVE scheduled tasks (install-schedule.ps1).
' Why not powershell -WindowStyle Hidden: PowerShell still flashes its console for a moment on every run, which on
' a 15-minute task is a blank box popping up all day. wscript has no console, and Run(..., 0) hides cmd's.
Option Explicit
Dim fso, sh, here, root, py, log, cmd, q
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
If WScript.Arguments.Count <> 1 Then WScript.Echo "usage: run-hidden.vbs <hive-subcommand>": WScript.Quit 2
here = fso.GetParentFolderName(WScript.ScriptFullName)
root = fso.GetParentFolderName(here)
py = sh.ExpandEnvironmentStrings("%LOCALAPPDATA%") & "\hive\.venv\Scripts\python.exe"
log = root & "\vault\.hive\scheduler.log"
q = Chr(34)
cmd = "cmd.exe /d /c " & q & "set PYTHONIOENCODING=utf-8&& set PYTHONPATH=" & root & "\server&& cd /d " & q & root & q & _
      " && " & q & py & q & " -m hive " & WScript.Arguments(0) & " >> " & q & log & q & " 2>&1" & q
WScript.Quit sh.Run(cmd, 0, True)
