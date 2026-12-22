' Abre o Painel de Edicao com a janela preta escondida e avisa na tela se algo der errado.
'   (sem argumento)   abre o painel escondido e fica esperando ele terminar
'   vigiar <log>      avisa se o painel nao responder em 4 minutos
'   aviso <codigo>    mostra um aviso (o .bat usa quando precisa instalar algo ou pedir login)
' Registro de cada abertura: .painel\logs\painel-AAAAMMDD-HHMMSS.log
' Para ver o registro ou a janela: "Painel - Ver janela e registro.bat"
Option Explicit
Const TITULO = "Painel de Edicao"
Dim sh, fso, raiz, logs, modo
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
raiz = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
logs = raiz & "\.painel\logs"
modo = ""
If WScript.Arguments.Count > 0 Then modo = LCase(WScript.Arguments(0))
Select Case modo
  Case "aviso": Aviso WScript.Arguments(1)
  Case "vigiar": Vigiar WScript.Arguments(1)
  Case Else: Abrir
End Select

Sub Abrir()
  Dim bat, arq, codigo, texto, msg
  bat = raiz & "\Painel - Instalar e Abrir.bat"
  If Not fso.FileExists(bat) Then
    MsgBox "Nao encontrei o arquivo que abre o painel:" & vbCrLf & bat, vbCritical + vbSystemModal, TITULO
    Exit Sub
  End If
  If Not fso.FolderExists(raiz & "\.painel") Then fso.CreateFolder raiz & "\.painel"
  If Not fso.FolderExists(logs) Then fso.CreateFolder logs
  LimparAntigos
  arq = logs & "\painel-" & Carimbo() & ".log"
  sh.CurrentDirectory = raiz
  sh.Run "wscript.exe """ & WScript.ScriptFullName & """ vigiar """ & arq & """", 0, False
  codigo = sh.Run("cmd.exe /d /s /c """"" & bat & """ oculto >> """ & arq & """ 2>&1""", 0, True)
  texto = Ler(arq)
  If codigo = 0 Then
    ' Ja havia um painel no ar: so abriu o navegador. O registro que vale e o do painel que esta rodando.
    If InStr(texto, "aberto em outra janela") > 0 Then
      On Error Resume Next
      fso.MoveFile arq, logs & "\ja-aberto-" & Mid(arq, InStrRev(arq, "painel-") + 7)
    End If
    Exit Sub
  End If
  If codigo = -1073741510 Then Exit Sub ' a janela foi mostrada e fechada de proposito
  If codigo = 11 Then
    msg = "O painel nao abriu: nao consegui instalar o Git." & vbCrLf & "Instale em https://git-scm.com e abra o painel de novo."
  ElseIf codigo = 12 Then
    msg = "O painel nao abriu: nao consegui instalar o Node." & vbCrLf & "Instale em https://nodejs.org e abra o painel de novo."
  ElseIf codigo = 13 Then
    msg = "O painel nao abriu: nao consegui baixar os arquivos dele."
  ElseIf InStr(texto, "pronto: http") > 0 Then
    msg = "O Painel de Edicao parou de funcionar." & vbCrLf & "Para voltar, abra o painel de novo."
  ElseIf InStr(texto, "por outro programa. Feche") > 0 Or InStr(texto, "painel antigo aberto") > 0 Then
    msg = "O painel nao abriu: outro programa esta usando o lugar dele (porta 4000)." & vbCrLf & "Reinicie o computador e abra o painel de novo."
  Else
    msg = "O Painel de Edicao nao conseguiu abrir."
  End If
  If MsgBox(msg & vbCrLf & vbCrLf & "Quer ver o registro com o motivo?", vbYesNo + vbExclamation + vbSystemModal, TITULO) = vbYes Then AbrirRegistro arq
End Sub

Sub Vigiar(arq)
  Dim inicio, porta
  inicio = Now
  porta = sh.Environment("PROCESS")("PORTA")
  If porta = "" Then porta = "4000"
  Do While DateDiff("s", inicio, Now) < 240
    WScript.Sleep 3000
    If Not EmUso(arq) Then Exit Sub ' o painel ja terminou: quem avisa e o Abrir
    If Responde(porta) Then Exit Sub
  Loop
  If MsgBox("O Painel de Edicao ainda nao abriu depois de 4 minutos." & vbCrLf & _
    "Ele pode estar instalando algo ou esperando voce entrar na conta." & vbCrLf & vbCrLf & _
    "Quer ver o registro?", vbYesNo + vbExclamation + vbSystemModal, TITULO) = vbYes Then AbrirRegistro arq
End Sub

Sub Aviso(codigo)
  Dim t
  Select Case LCase(codigo)
    Case "programa": t = "Falta um programa para o painel funcionar. Vou instalar numa janela que vai aparecer." & vbCrLf & "Se o Windows pedir permissao, aceite. O painel abre sozinho no fim."
    Case "baixar": t = "Baixando o painel. Ele abre sozinho no fim."
    Case "componentes": t = "O painel esta instalando componentes. Pode demorar alguns minutos." & vbCrLf & "Ele abre sozinho quando terminar."
    Case "login": t = "O Claude precisa que voce entre na sua conta." & vbCrLf & "Siga a janela que apareceu e o navegador. O painel abre sozinho depois."
    Case Else: t = codigo
  End Select
  sh.Popup t, 90, TITULO, vbInformation + vbSystemModal
End Sub

Sub AbrirRegistro(arq)
  sh.Run "notepad.exe """ & arq & """", 1, False
End Sub

Function Responde(porta)
  Dim h
  Responde = False
  On Error Resume Next
  Set h = CreateObject("MSXML2.ServerXMLHTTP.6.0")
  h.setTimeouts 1000, 1000, 2000, 2000
  h.open "GET", "http://127.0.0.1:" & porta & "/", False
  h.send
  If Err.Number = 0 Then Responde = (h.status > 0)
  On Error GoTo 0
End Function

' Enquanto o painel roda, o registro fica preso por ele e nao da para renomear.
Function EmUso(arq)
  On Error Resume Next
  EmUso = False
  If Not fso.FileExists(arq) Then Exit Function
  fso.MoveFile arq, arq & ".x"
  If Err.Number <> 0 Then
    EmUso = True
  Else
    fso.MoveFile arq & ".x", arq
  End If
End Function

Function Ler(arq)
  Ler = ""
  On Error Resume Next
  Ler = fso.OpenTextFile(arq, 1).ReadAll
End Function

Function Carimbo()
  Dim d
  d = Now
  Carimbo = Year(d) & Dois(Month(d)) & Dois(Day(d)) & "-" & Dois(Hour(d)) & Dois(Minute(d)) & Dois(Second(d))
End Function

Function Dois(n)
  Dois = Right("0" & n, 2)
End Function

' Guarda os registros dos ultimos 30 dias (so mexe nos registros criados por este arquivo).
Sub LimparAntigos()
  Dim f
  On Error Resume Next
  For Each f In fso.GetFolder(logs).Files
    If LCase(fso.GetExtensionName(f.Name)) = "log" And DateDiff("d", f.DateLastModified, Now) > 30 Then f.Delete
  Next
End Sub
