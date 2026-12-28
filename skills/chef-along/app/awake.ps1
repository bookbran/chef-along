# Keeps the screen on while someone is cooking. server.js starts it and stops it.
# It also stops by itself when the server is gone.
param([int]$ServerId)
$k = Add-Type -PassThru -Name Awake -Namespace ChefAlong -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint flags);'
while (Get-Process -Id $ServerId -ErrorAction SilentlyContinue) {
  [void]$k::SetThreadExecutionState(3) # the screen and the computer are both in use
  Start-Sleep -Seconds 30
}
