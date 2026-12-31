# Presses or fills an element of the window through UI Automation, as screen readers and assistants do: no mouse, keys or focus.
# outside.ps1 <process id> press <name>  |  outside.ps1 <process id> set <name> <text>
param([int]$id, [string]$what, [string]$name, [string]$text)
[Console]::OutputEncoding = [Text.Encoding]::UTF8
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
$A = [Windows.Automation.AutomationElement]
$byId = New-Object Windows.Automation.PropertyCondition($A::ProcessIdProperty, $id)
$byName = New-Object Windows.Automation.PropertyCondition($A::NameProperty, $name)
$pattern = if ($what -eq 'set') { [Windows.Automation.ValuePattern]::Pattern } else { [Windows.Automation.InvokePattern]::Pattern }
$seen = @()
foreach ($try in 1..20) {
  foreach ($w in $A::RootElement.FindAll('Children', $byId)) {
    foreach ($e in $w.FindAll('Descendants', $byName)) {
      $p = $null; $seen += $e.Current.ControlType.ProgrammaticName
      if ($e.TryGetCurrentPattern($pattern, [ref]$p)) {
        if ($what -eq 'set') { $p.SetValue($text) } else { $p.Invoke() }
        "done: $($e.Current.ControlType.ProgrammaticName)"; exit 0
      }
    }
  }
  Start-Sleep 1
}
"not found; seen: $(($seen | Select-Object -Unique) -join ', ')"; exit 1
