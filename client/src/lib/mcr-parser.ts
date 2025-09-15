export interface McrCommand {
  line: number;
  type: 'KEY' | 'DELAY' | 'TEXT' | 'MOUSE' | 'UNKNOWN';
  value: string;
  original: string;
}

export function parseMcrContent(content: string): McrCommand[] {
  const lines = content.split('\n');
  const commands: McrCommand[] = [];

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#')) {
      return; // Skip empty lines and comments
    }

    const command: McrCommand = {
      line: index + 1,
      type: 'UNKNOWN',
      value: trimmed,
      original: line
    };

    // Parse MCR format: "Keyboard : <key> : KeyDown/KeyUp"
    const keyboardMatch = trimmed.match(/^Keyboard\s*:\s*(.+?)\s*:\s*(KeyDown|KeyUp)$/i);
    if (keyboardMatch) {
      command.type = 'KEY';
      command.value = `${keyboardMatch[1]} ${keyboardMatch[2]}`;
    }
    // Parse MCR format: "DELAY : <number>"
    else if (trimmed.match(/^DELAY\s*:\s*\d+$/i)) {
      command.type = 'DELAY';
      const delayMatch = trimmed.match(/^DELAY\s*:\s*(\d+)$/i);
      if (delayMatch) {
        command.value = `${delayMatch[1]}ms`;
      }
    }
    // Legacy format support - original patterns
    else if (trimmed.toUpperCase().startsWith('KEY:') || trimmed.toUpperCase().startsWith('SENDKEY:')) {
      command.type = 'KEY';
      command.value = trimmed.substring(trimmed.indexOf(':') + 1).trim();
    } else if (trimmed.toUpperCase().startsWith('DELAY:') || trimmed.toUpperCase().startsWith('SLEEP:')) {
      command.type = 'DELAY';
      command.value = trimmed.substring(trimmed.indexOf(':') + 1).trim();
    } else if (trimmed.toUpperCase().startsWith('TEXT:') || trimmed.toUpperCase().startsWith('SENDTEXT:')) {
      command.type = 'TEXT';
      command.value = trimmed.substring(trimmed.indexOf(':') + 1).trim();
    } else if (trimmed.toUpperCase().startsWith('MOUSE:') || trimmed.toUpperCase().startsWith('CLICK:')) {
      command.type = 'MOUSE';
      command.value = trimmed.substring(trimmed.indexOf(':') + 1).trim();
    } else if (/^\d+$/.test(trimmed)) {
      // Plain number is treated as delay
      command.type = 'DELAY';
      command.value = `${trimmed}ms`;
    }

    commands.push(command);
  });

  return commands;
}
