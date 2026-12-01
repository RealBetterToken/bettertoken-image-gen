import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { Entry } from '@napi-rs/keyring';

const run = promisify(execFile);
const title = 'BetterToken Image Gen';
const message = 'Enter your BetterToken API key to save it on this device.\n输入 BetterToken API Key，将保存到本机系统凭据库。';

async function promptForKey() {
  let program;
  let args;
  switch (process.platform) {
    case 'darwin':
      program = '/usr/bin/osascript';
      args = ['-e', 'on run argv', '-e', 'activate', '-e',
        'return text returned of (display dialog (item 1 of argv) default answer "" with hidden answer with title "BetterToken Image Gen" buttons {"Cancel", "OK"} default button "OK" cancel button "Cancel")',
        '-e', 'end run', message];
      break;
    case 'win32': {
      program = 'powershell.exe';
      const script = `
        Add-Type -AssemblyName PresentationFramework
        $dialog = [Windows.Markup.XamlReader]::Parse(@'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation" Title="BetterToken Image Gen" SizeToContent="WidthAndHeight" ResizeMode="NoResize" WindowStartupLocation="CenterScreen" Topmost="True">
  <StackPanel Margin="20">
    <TextBlock Text="Enter your BetterToken API key to save it on this device." Margin="0,0,0,8"/>
    <TextBlock Text="输入 BetterToken API Key，将保存到本机系统凭据库。" Margin="0,0,0,8"/>
    <PasswordBox Name="KeyBox" MinWidth="330"/>
    <StackPanel Orientation="Horizontal" HorizontalAlignment="Right" Margin="0,12,0,0">
      <Button Content="Cancel" IsCancel="True" MinWidth="70"/>
      <Button Name="SaveKey" Content="OK" IsDefault="True" Margin="8,0,0,0" MinWidth="70"/>
    </StackPanel>
  </StackPanel>
</Window>
'@)
        $box = $dialog.FindName('KeyBox')
        $dialog.Add_ContentRendered({ [void]$box.Focus() })
        $dialog.FindName('SaveKey').Add_Click({ $dialog.DialogResult = $true })
        if ($dialog.ShowDialog() -eq $true) { [Console]::Write($box.Password) }
      `;
      args = ['-NoProfile', '-NonInteractive', '-STA', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')];
      break;
    }
    case 'linux':
      program = 'zenity';
      args = ['--entry', '--hide-text', '--title', title, '--text', message];
      break;
    default:
      throw new Error('The password dialog requires macOS, Windows or a Linux desktop.');
  }
  let stdout;
  try {
    ({ stdout } = await run(program, args, { windowsHide: true, maxBuffer: 16384 }));
  } catch {
    // Child-process errors can contain captured stdout. Never propagate them.
    throw new Error('Password dialog closed or unavailable. Use a desktop session (Linux requires Zenity).');
  }
  const key = stdout.trim();
  if (!key || /\s/.test(key)) throw new Error('Enter a nonempty API key without spaces.');
  return key;
}

export async function getKey({ replace = false } = {}) {
  if (!replace && process.env.BETTERTOKEN_API_KEY?.trim()) return process.env.BETTERTOKEN_API_KEY.trim();
  const entry = new Entry('ai.bettertoken.codex.image-gen', 'api-key');
  if (!replace) {
    const saved = entry.getPassword();
    if (saved) return saved;
  }
  const key = await promptForKey();
  try {
    entry.setPassword(key);
  } catch {
    throw new Error('Could not save the API key. Unlock the system credential store and try again.');
  }
  return key;
}
