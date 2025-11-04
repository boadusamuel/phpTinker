const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const { spawn } = require('child_process');

let mainWindow;

const userDataPath = app.getPath('userData');

// Ensure directories exist
async function ensureDirectories() {
  const snippetsDir = path.join(userDataPath, 'snippets');
  const vendorDir = path.join(userDataPath, 'vendor');
  try {
    await fs.mkdir(snippetsDir, { recursive: true });
    await fs.mkdir(vendorDir, { recursive: true });
  } catch (err) {
    console.error('Error creating directories:', err);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#1e1e1e',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      preload: path.join(__dirname, 'preload.js'),
      sandbox: false
    },
    titleBarStyle: 'default',
    show: false
  });

  mainWindow.loadFile(path.join(__dirname, '../index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.webContents.on('console-message', (event, level, message) => {
    console.log(`[${level}] ${message}`);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  await ensureDirectories();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers
ipcMain.handle('get-user-data-path', () => userDataPath);

ipcMain.handle('get-resources-path', () => {
  return process.resourcesPath || app.getAppPath();
});

ipcMain.handle('get-app-path', () => {
  return app.getAppPath();
});

ipcMain.handle('read-file', async (event, filePath) => {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return { success: true, content };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('write-file', async (event, filePath, content) => {
  try {
    await fs.writeFile(filePath, content, 'utf-8');
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('list-snippets', async () => {
  try {
    const snippetsDir = path.join(userDataPath, 'snippets');
    const files = await fs.readdir(snippetsDir);
    return files.filter(f => f.endsWith('.php'));
  } catch (err) {
    return [];
  }
});

ipcMain.handle('save-snippet', async (event, name, content) => {
  try {
    const snippetsDir = path.join(userDataPath, 'snippets');
    const filePath = path.join(snippetsDir, `${name}.php`);
    await fs.writeFile(filePath, content, 'utf-8');
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('delete-snippet', async (event, name) => {
  try {
    const snippetsDir = path.join(userDataPath, 'snippets');
    const filePath = path.join(snippetsDir, `${name}.php`);
    await fs.unlink(filePath);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('install-package', async (event, packageName) => {
  return new Promise((resolve) => {
    const composerJsonPath = path.join(userDataPath, 'composer.json');
    fs.readFile(composerJsonPath, 'utf-8').catch(async () => {
      // Create default composer.json if it doesn't exist
      await fs.writeFile(composerJsonPath, JSON.stringify({
        name: 'phptinker/packages',
        description: 'phpTinker installed packages',
        require: {}
      }, null, 2), 'utf-8');
    }).then(async () => {
      // Check if composer is available
      const composerPath = await findComposerExecutable();
      
      const composerProcess = spawn(composerPath, ['require', packageName, '--working-dir', userDataPath, '--no-interaction'], {
        cwd: userDataPath,
        shell: true,
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let stdout = '';
      let stderr = '';

      composerProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      composerProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      composerProcess.on('close', (code) => {
        if (code === 0) {
          resolve({ success: true, output: stdout });
        } else {
          resolve({ success: false, error: stderr || stdout });
        }
      });

      composerProcess.on('error', (error) => {
        resolve({ success: false, error: error.message });
      });
    });
  });
});

ipcMain.handle('list-installed-packages', async () => {
  try {
    const composerJsonPath = path.join(userDataPath, 'composer.json');
    const content = await fs.readFile(composerJsonPath, 'utf-8');
    const pkg = JSON.parse(content);
    return Object.keys(pkg.require || {});
  } catch (err) {
    return [];
  }
});

ipcMain.handle('uninstall-package', async (event, packageName) => {
  return new Promise((resolve) => {
    const composerJsonPath = path.join(userDataPath, 'composer.json');
    fs.readFile(composerJsonPath, 'utf-8').then(async () => {
      // Check if composer is available
      const composerPath = await findComposerExecutable();
      
      const composerProcess = spawn(composerPath, ['remove', packageName, '--working-dir', userDataPath, '--no-interaction'], {
        cwd: userDataPath,
        shell: true,
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let stdout = '';
      let stderr = '';

      composerProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      composerProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      composerProcess.on('close', (code) => {
        if (code === 0) {
          resolve({ success: true, output: stdout });
        } else {
          resolve({ success: false, error: stderr || stdout });
        }
      });

      composerProcess.on('error', (error) => {
        resolve({ success: false, error: error.message });
      });
    }).catch((err) => {
      resolve({ success: false, error: err.message });
    });
  });
});

ipcMain.handle('show-message-box', async (event, options) => {
  const result = await dialog.showMessageBox(mainWindow, options);
  return result;
});

ipcMain.handle('load-settings', async () => {
  try {
    const settingsPath = path.join(userDataPath, 'settings.json');
    const content = await fs.readFile(settingsPath, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    // Return default settings
    return {
      general: {
        autoRun: true,
        lineWrap: false,
        vimKeys: false,
        closeBrackets: true,
        matchLines: true,
        scrolling: true,
        confirmClose: true,
        autocomplete: true,
        linting: true,
        hoverInfo: true,
        signatures: true
      },
      advanced: {
        expressionResults: true,
        showUndefined: false
      }
    };
  }
});

ipcMain.handle('save-settings', async (event, settings) => {
  try {
    const settingsPath = path.join(userDataPath, 'settings.json');
    await fs.writeFile(settingsPath, JSON.stringify(settings, null, 2), 'utf-8');
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

let executionProcesses = new Map();

// Function to find PHP executable
async function findPHPExecutable() {
  const { exec } = require('child_process');
  const { promisify } = require('util');
  const execAsync = promisify(exec);
  
  return new Promise((resolve) => {
    let resolved = false;
    
    const tryResolve = (phpPath) => {
      if (!resolved) {
        resolved = true;
        resolve(phpPath);
      }
    };
    
    // 1. Try using which/where command
    const command = process.platform === 'win32' ? 'where php' : 'which php';
    execAsync(command)
      .then(({ stdout }) => {
        const phpPath = stdout.trim().split('\n')[0];
        if (phpPath && fsSync.existsSync(phpPath)) {
          console.log('Found PHP via which/where:', phpPath);
          tryResolve(phpPath);
          return;
        }
        checkCommonPaths();
      })
      .catch(() => {
        checkCommonPaths();
      });
    
    function checkCommonPaths() {
      // 2. Common system paths
      const commonPaths = process.platform === 'win32'
        ? [
            path.join(process.env.PROGRAMFILES || 'C:\\Program Files', 'PHP', 'php.exe'),
            path.join(process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)', 'PHP', 'php.exe'),
            'C:\\xampp\\php\\php.exe',
            'C:\\wamp\\bin\\php\\php.exe'
          ]
        : [
            '/usr/bin/php',
            '/usr/local/bin/php',
            '/opt/homebrew/bin/php',
            '/snap/bin/php',
            '/usr/local/php/bin/php'
          ];
      
      // 3. Check all common paths
      for (const phpPath of commonPaths) {
        if (fsSync.existsSync(phpPath)) {
          console.log('Found PHP at common path:', phpPath);
          tryResolve(phpPath);
          return;
        }
      }
      
      // 4. Last resort: try 'php' command
      if (!resolved) {
        console.warn('PHP not found in any checked location, trying "php" command');
        console.warn('This will fail if PHP is not in PATH. Please install PHP or ensure it is in your PATH.');
        tryResolve('php');
      }
    }
  });
}

// Function to find Composer executable
async function findComposerExecutable() {
  const { exec } = require('child_process');
  const { promisify } = require('util');
  const execAsync = promisify(exec);
  
  return new Promise((resolve) => {
    let resolved = false;
    
    const tryResolve = (composerPath) => {
      if (!resolved) {
        resolved = true;
        resolve(composerPath);
      }
    };
    
    // 1. Try using which/where command
    const command = process.platform === 'win32' ? 'where composer' : 'which composer';
    execAsync(command)
      .then(({ stdout }) => {
        const composerPath = stdout.trim().split('\n')[0];
        if (composerPath && fsSync.existsSync(composerPath)) {
          console.log('Found Composer via which/where:', composerPath);
          tryResolve(composerPath);
          return;
        }
        checkCommonPaths();
      })
      .catch(() => {
        checkCommonPaths();
      });
    
    function checkCommonPaths() {
      // 2. Common system paths
      const commonPaths = process.platform === 'win32'
        ? [
            path.join(process.env.APPDATA || '', 'Composer', 'composer.bat'),
            path.join(process.env.LOCALAPPDATA || '', 'Composer', 'composer.bat')
          ]
        : [
            '/usr/local/bin/composer',
            '/usr/bin/composer',
            path.join(process.env.HOME || '', '.composer', 'vendor', 'bin', 'composer'),
            path.join(process.env.HOME || '', '.config', 'composer', 'vendor', 'bin', 'composer')
          ];
      
      // 3. Check all common paths
      for (const composerPath of commonPaths) {
        if (fsSync.existsSync(composerPath)) {
          console.log('Found Composer at common path:', composerPath);
          tryResolve(composerPath);
          return;
        }
      }
      
      // 4. Last resort: try 'composer' command
      if (!resolved) {
        console.warn('Composer not found in any checked location, trying "composer" command');
        tryResolve('composer');
      }
    }
  });
}

ipcMain.handle('execute-code', async (event, code, userDataPath, magicComments = []) => {
  return new Promise((resolve) => {
    const execId = Date.now().toString();
    const vendorPath = path.join(userDataPath, 'vendor').replace(/\\/g, '/');
    const composerJsonPath = path.join(userDataPath, 'composer.json');
    
    // Strip <?php from user code if present (we add it in the wrapper)
    let userCode = code.trim();
    if (userCode.startsWith('<?php')) {
      userCode = userCode.substring(5).trim();
      // Also handle <?= short tag
    } else if (userCode.startsWith('<?=')) {
      userCode = userCode.substring(2).trim();
    } else if (userCode.startsWith('<?')) {
      userCode = userCode.substring(2).trim();
    }
    
    // Extract use statements (must be at top level, before any code)
    const useStatements = [];
    const usePattern = /^use\s+[^;]+;/gm;
    let match;
    while ((match = usePattern.exec(userCode)) !== null) {
      useStatements.push(match[0].trim());
    }
    
    // Remove use statements from user code (they'll be added at top level)
    userCode = userCode.replace(/^use\s+[^;]+;/gm, '').trim();
    
    // Build PHP script wrapper
    // Escape vendorPath for PHP string (single quotes need to be escaped)
    const escapedVendorPath = vendorPath.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    const useStatementsBlock = useStatements.length > 0 ? useStatements.join('\n') + '\n\n' : '';
    const scriptHeader = `<?php
${useStatementsBlock}// Setup autoloader for Composer packages
$vendorPath = '${escapedVendorPath}';
if (file_exists($vendorPath . '/autoload.php')) {
    require_once $vendorPath . '/autoload.php';
}

// Capture output
ob_start();
$__output = array();
$__errors = array();

// Enhanced error handler
set_error_handler(function($severity, $message, $file, $line) use (&$__errors) {
    // Suppress undefined variable warnings (they're handled gracefully in magic comments)
    if ($severity === E_WARNING && strpos($message, 'Undefined variable') !== false) {
        return true; // Suppress this warning
    }
    $__errors[] = array(
        'type' => 'error',
        'message' => $message,
        'line' => $line,
        'file' => $file
    );
    return false; // Don't execute PHP internal error handler
});

// Magic comments results
$__magicResults = array();

// Execute user code
try {
`;

    // Build magic comments evaluation code
    const magicCommentsEval = magicComments && magicComments.length > 0 ? magicComments.map(mc => {
      // Escape for display in comment only (don't escape $ in comments, just backslashes and quotes)
      const escapedExprForDisplay = mc.expression
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'");
      
      // Escape for PHP string (single quotes need to be escaped)
      const escapedExprForString = mc.expression
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'");
      
      // For actual PHP code, check if expression is a simple variable name
      // Magic comments should only evaluate simple expressions (variables, not assignments/complex code)
      let exprForCode = mc.expression.trim();
      
      // Only evaluate simple expressions (single variable references, not assignments or complex code)
      // Check if it's a simple identifier (starts with letter/underscore, contains only alphanumeric/underscore)
      // and doesn't already start with $, add $ prefix
      const isSimpleVariable = /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(exprForCode) && !exprForCode.startsWith('$');
      
      if (isSimpleVariable) {
        exprForCode = '$' + exprForCode;
        // Escape for PHP code (but keep $ signs for variables)
        const escapedExprForCode = exprForCode
          .replace(/\\/g, '\\\\')
          .replace(/'/g, "\\'");
        
        // Use string concatenation to avoid template literal interpolation issues
        const lineNum = mc.line;
        // Escape single quotes for PHP string
        const exprForPHPString = escapedExprForString.replace(/'/g, "\\'");
        // Build array parts separately to avoid quote confusion
        // Note: We use concatenation to avoid any template literal issues with $ signs
        const arrayLinePart = 'array(' + 
          '\'line\' => ' + lineNum + ', ' +
          '\'expression\' => \'' + exprForPHPString + '\', ' +
          '\'value\' => $__magicSerialized' +
        ')';
        const arrayErrorPart = 'array(' + 
          '\'line\' => ' + lineNum + ', ' +
          '\'expression\' => \'' + exprForPHPString + '\', ' +
          '\'value\' => null, ' +
          '\'error\' => $e->getMessage()' +
        ')';
        return '    // Magic comment evaluation for line ' + lineNum + ': ' + escapedExprForDisplay + '\n' +
               '    try {\n' +
               '        // Use @ operator to suppress undefined variable warnings for magic comments\n' +
               '        $__magicEval = @' + escapedExprForCode + ';\n' +
               '        $__magicSerialized = null;\n' +
               '        if (is_object($__magicEval) || is_array($__magicEval)) {\n' +
               '            $__magicSerialized = json_decode(json_encode($__magicEval), true);\n' +
               '        } else {\n' +
               '            $__magicSerialized = $__magicEval;\n' +
               '        }\n' +
               '        $__magicResults[] = ' + arrayLinePart + ';\n' +
               '    } catch (Exception $e) {\n' +
               '        $__magicResults[] = ' + arrayErrorPart + ';\n' +
               '    }';
      } else {
        // Complex expression - skip evaluation to avoid parse errors
        const lineNum = mc.line;
        return '    // Magic comment skipped for line ' + lineNum + ': complex expression not supported\n' +
               '    // Only simple variable names are evaluated (e.g., // $x, not // $x = something)';
      }
      
      // This should never be reached, but just in case:
      const lineNum = mc.line;
      return '    // Magic comment skipped for line ' + lineNum + ': unsupported expression format';
    }).filter(x => x !== undefined && x !== null).join('\n') : '';

    // Build footer using string concatenation to avoid template literal interpolation issues
    // Ensure magicCommentsEval is a string (not undefined/null)
    const safeMagicCommentsEval = magicCommentsEval || '';
    const scriptFooter = safeMagicCommentsEval + (safeMagicCommentsEval ? '\n' : '') +
      '    \n' +
      '    // Capture any output\n' +
      '    $capturedOutput = ob_get_clean();\n' +
      '    \n' +
      '    // Format output\n' +
      '    $outputLines = array();\n' +
      '    if (!empty($capturedOutput)) {\n' +
      '        $lines = explode("\\n", trim($capturedOutput));\n' +
      '        foreach ($lines as $line) {\n' +
      '            if (!empty(trim($line))) {\n' +
      '                $outputLines[] = array(\'type\' => \'log\', \'args\' => $line);\n' +
      '            }\n' +
      '        }\n' +
      '    }\n' +
      '    \n' +
      '    // Build result\n' +
      '    $__result = array(\n' +
      '        \'output\' => $outputLines,\n' +
      '        \'error\' => empty($__errors) ? null : array(\n' +
      '            \'message\' => implode("\\n", array_map(function($e) { return $e["message"]; }, $__errors)),\n' +
      '            \'stack\' => null\n' +
      '        ),\n' +
      '        \'value\' => null,\n' +
      '        \'magicComments\' => $__magicResults\n' +
      '    );\n' +
      '    \n' +
      '} catch (Throwable $e) {\n' +
      '    $__result = array(\n' +
      '        \'output\' => array(),\n' +
      '        \'error\' => array(\n' +
      '            \'message\' => $e->getMessage(),\n' +
      '            \'stack\' => $e->getTraceAsString(),\n' +
      '            \'name\' => get_class($e)\n' +
      '        ),\n' +
      '        \'value\' => null,\n' +
      '        \'magicComments\' => array()\n' +
      '    );\n' +
      '}\n' +
      '\n' +
      '// Output result with markers\n' +
      'echo "__PHPTINKER_RESULT_START__\\n";\n' +
      'echo json_encode($__result, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);\n' +
      'echo "\\n__PHPTINKER_RESULT_END__\\n";\n';

    // Combine header + user code + footer (user code already has <?php stripped)
    const execScript = scriptHeader + userCode + scriptFooter;
    
    const scriptPath = path.join(require('os').tmpdir(), `phptinker-${execId}.php`);
    
    fs.writeFile(scriptPath, execScript, 'utf-8').then(async () => {
      // Find PHP executable
      const phpExecutable = await findPHPExecutable();
      
      const env = { 
        ...process.env,
        COMPOSER_HOME: userDataPath
      };
      
      console.log('Executing with PHP:', phpExecutable);
      const phpProcess = spawn(phpExecutable, [scriptPath], {
        env: env,
        stdio: ['pipe', 'pipe', 'pipe']
      });
      
      executionProcesses.set(execId, phpProcess);
      
      let stdout = '';
      let stderr = '';
      
      phpProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });
      
      phpProcess.stderr.on('data', (data) => {
        stderr += data.toString();
        // If we detect a parse error, log it immediately for debugging
        if (data.toString().includes('Parse error')) {
          console.error('PHP Parse Error detected in stderr stream:');
          console.error(data.toString());
        }
      });
      
      phpProcess.on('close', (code) => {
        executionProcesses.delete(execId);
        
        // Don't delete the script file if there's a parse error (for debugging)
        const hasParseError = stderr && stderr.includes('Parse error');
        if (!hasParseError) {
          fs.unlink(scriptPath).catch(() => {});
        }
        
        try {
          // Extract JSON result using markers
          // PHP outputs \n as actual newline, so search for both patterns
          const resultStart1 = stdout.indexOf('__PHPTINKER_RESULT_START__\n');
          const resultStart2 = stdout.indexOf('__PHPTINKER_RESULT_START__');
          
          let resultStart = resultStart1 !== -1 ? resultStart1 : resultStart2;
          let resultEnd = -1;
          
          if (resultStart !== -1) {
            // Try to find the end marker after the start marker
            const searchStart = resultStart + '__PHPTINKER_RESULT_START__'.length;
            const resultEnd1 = stdout.indexOf('\n__PHPTINKER_RESULT_END__', searchStart);
            const resultEnd2 = stdout.indexOf('__PHPTINKER_RESULT_END__', searchStart);
            resultEnd = resultEnd1 !== -1 ? resultEnd1 : resultEnd2;
          }
          
          if (resultStart !== -1 && resultEnd !== -1) {
            // Extract the JSON part - skip the start marker and the newline after it
            let jsonStart = resultStart + '__PHPTINKER_RESULT_START__'.length;
            // Skip newline if present
            if (stdout[jsonStart] === '\n') {
              jsonStart++;
            }
            const jsonStr = stdout.substring(jsonStart, resultEnd).trim();
            const result = JSON.parse(jsonStr);
            resolve(result);
          } else if (stderr && !stdout.includes('__PHPTINKER_RESULT_START__')) {
            // If there's a parse error, log the script for debugging
            if (hasParseError) {
              console.error('=== PHP Parse Error Debug Info ===');
              console.error('Stderr:', stderr);
              console.error('Script path:', scriptPath);
              console.error('Script content around line 59:');
              const lines = execScript.split('\n');
              lines.forEach((line, i) => {
                if (i >= 54 && i <= 64) {
                  console.error((i+1) + ': ' + line);
                }
              });
              console.error('===================================');
            }
            resolve({ output: [], error: { message: stderr }, value: undefined });
          } else {
            // No markers found - try to extract JSON from stdout
            const jsonMatch = stdout.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              try {
                const result = JSON.parse(jsonMatch[0]);
                resolve(result);
              } catch (parseErr) {
                console.error('Failed to parse JSON from stdout:', parseErr);
                console.error('Stdout:', stdout.substring(0, 500));
                console.error('Stderr:', stderr.substring(0, 500));
                resolve({ output: [], error: { message: 'Failed to parse execution result. Output: ' + stdout.substring(0, 200) }, value: undefined });
              }
            } else {
              // No JSON found - check if there's any output or errors
              if (stdout.trim()) {
                // There's output but no JSON markers - might be direct output
                resolve({ output: [{ type: 'log', args: stdout.trim() }], error: null, value: undefined, magicComments: [] });
              } else if (stderr.trim()) {
                // There's stderr but no stdout
                resolve({ output: [], error: { message: stderr.trim() }, value: undefined });
              } else {
                // Completely blank - might be a fatal error or script issue
                console.error('Blank output - no stdout or stderr');
                console.error('Script path:', scriptPath);
                console.error('Exit code:', code);
                resolve({ output: [], error: { message: 'Execution returned no output. The script may have failed silently. Check console for details.' }, value: undefined });
              }
            }
          }
                } catch (e) {
                  console.error('Error parsing execution result:', e);
                  console.error('Stdout:', stdout);
                  console.error('Stderr:', stderr);
                  // If there's a parse error, log the script for debugging
                  if (stderr && stderr.includes('Parse error')) {
                    console.error('PHP Parse Error detected. Script content (first 3000 chars):');
                    console.error(execScript.substring(0, 3000));
                    console.error('Script path:', scriptPath);
                  }
                  resolve({ output: [], error: { message: e.message || 'Execution failed: ' + (stderr || stdout.substring(0, 200)) }, value: undefined });
                }
      });
      
      phpProcess.on('error', (error) => {
                executionProcesses.delete(execId);
                fs.unlink(scriptPath).catch(() => {});
                
                let errorMessage = error.message;
                if (error.code === 'ENOENT') {
                  errorMessage = `PHP not found. Please install PHP and ensure it is accessible.\n\nTried: ${phpExecutable}\n\nYou can install PHP from https://www.php.net/downloads.php or using your system's package manager.`;
                }
                
                console.error('PHP execution error:', errorMessage);
                // Log script content if PHP execution fails
                if (error.code !== 'ENOENT') {
                  console.error('Script content (first 2000 chars):', execScript.substring(0, 2000));
                }
                resolve({ output: [], error: { message: errorMessage, code: error.code }, value: undefined });
              });
    }).catch(err => {
      resolve({ output: [], error: { message: err.message }, value: undefined });
    });
  });
});

ipcMain.handle('stop-execution', async () => {
  executionProcesses.forEach((process) => {
    try {
      process.kill();
    } catch (e) {
      // Ignore errors
    }
  });
  executionProcesses.clear();
  return { success: true };
});

