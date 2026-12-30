Option Explicit

Dim WshShell, FSO
Dim appDir, backendDir, pythonExe, appUrl, logFile

Set WshShell = CreateObject("WScript.Shell")
Set FSO = CreateObject("Scripting.FileSystemObject")

appDir = "C:\Users\Renan Ramos\Documents\WebApp Pneus"
backendDir = appDir & "\backend"
pythonExe = backendDir & "\.venv\Scripts\python.exe"
appUrl = "http://127.0.0.1:5173/"
logFile = appDir & "\iniciar_controle_pneus.log"

Call RegistrarLog("Iniciando Controle de Pneus")

If Not FSO.FileExists(pythonExe) Then
    Call RegistrarLog("ERRO: Python nao encontrado em " & pythonExe)
    MsgBox "Python do ambiente virtual nao encontrado:" & vbCrLf & pythonExe, vbCritical, "Controle de Pneus"
    WScript.Quit 1
End If

If Not ServidorOnline() Then
    Call RegistrarLog("Servidor nao estava ativo. Iniciando Uvicorn.")
    WshShell.Run "cmd.exe /c cd /d " & Aspas(backendDir) & " && " & Aspas(pythonExe) & " -m uvicorn main:app --host 0.0.0.0 --port 5173 >> " & Aspas(logFile) & " 2>>&1", 0, False
    WScript.Sleep 5000
Else
    Call RegistrarLog("Servidor ja estava ativo.")
End If

If ServidorOnline() Then
    Call RegistrarLog("Abrindo navegador em " & appUrl)
    WshShell.Run appUrl, 1, False
Else
    Call RegistrarLog("ERRO: Servidor nao iniciou na porta 5173.")
    MsgBox "O servidor do Controle de Pneus nao iniciou." & vbCrLf & "Veja o log:" & vbCrLf & logFile, vbCritical, "Controle de Pneus"
    WScript.Quit 1
End If

Function ServidorOnline()
    On Error Resume Next

    Dim http
    Set http = CreateObject("MSXML2.ServerXMLHTTP.6.0")
    http.setTimeouts 1000, 1000, 1000, 1000
    http.Open "GET", appUrl, False
    http.Send

    ServidorOnline = (Err.Number = 0 And http.Status >= 200 And http.Status < 500)
    Err.Clear

    On Error GoTo 0
End Function

Function Aspas(texto)
    Aspas = Chr(34) & texto & Chr(34)
End Function

Sub RegistrarLog(mensagem)
    Dim arquivo
    ' Com o servidor ligado, ele segura este arquivo de log: sem registro, mas sem travar a abertura
    On Error Resume Next
    Set arquivo = FSO.OpenTextFile(logFile, 8, True)
    arquivo.WriteLine Now & " - " & mensagem
    arquivo.Close
End Sub
