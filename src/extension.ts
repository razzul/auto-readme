import * as vscode from 'vscode';
import { createFolderReadme, validateApiKey } from './generate-readme';

export async function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(
    vscode.commands.registerCommand(
      'readmeagent.createFolderReadme',
      async (folder?: vscode.Uri) => {
        const apiKey = context.globalState.get<string>('geminiApiKey');
        if (!apiKey) {
          vscode.window.showErrorMessage(
            'Missing Gemini API Key. Please run `READMEFY: Add/Update API Key` command.'
          );
          return;
        }

        if (!folder) {
          const options: vscode.OpenDialogOptions = {
            openLabel: 'Select a folder',
            canSelectMany: false,
            canSelectFiles: false,
            canSelectFolders: true,
          };

          let folders = await vscode.window.showOpenDialog(options);
          if (!folders?.length) {
            vscode.window.showInformationMessage('Select a folder to generate a README.md');
            return;
          }
          folder = folders[0];
        }

        await createFolderReadme(folder, apiKey);
      }
    )
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('readmeagent.addApiKey', async () => {
      const apiKey = await vscode.window.showInputBox({
        prompt: 'Please enter your Gemini API Key',
        ignoreFocusOut: true,
      });

      if (apiKey) {
        const config = vscode.workspace.getConfiguration('readmeagent');
        const modelName = config.get<string>('geminiModel') || 'gemini-1.5-flash';
        const isValid = await validateApiKey(apiKey, modelName);

        if (isValid) {
          await context.globalState.update('geminiApiKey', apiKey);
          vscode.window.showInformationMessage('Gemini API Key has been saved and validated.');
        } else {
          vscode.window.showErrorMessage(
            'Invalid Gemini API Key. Please try again.'
          );
        }
      }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('readmeagent.chooseApiModel', async () => {
      const selectedModel = await vscode.window.showQuickPick(
        ['gemini-1.5-flash', 'gemini-pro'],
        {
          placeHolder: 'Select the Gemini model to use',
        }
      );
      if (selectedModel) {
        const config = vscode.workspace.getConfiguration('readmeagent');
        await config.update(
          'geminiModel',
          selectedModel,
          vscode.ConfigurationTarget.Global
        );
        vscode.window.showInformationMessage(
          `Gemini model has been set to: ${selectedModel}`
        );
      }
    })
  );
}

export function deactivate() { }
