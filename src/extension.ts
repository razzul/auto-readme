import * as vscode from 'vscode';
import { createFolderReadme, validateApiKey } from './generate-readme';

export async function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(
    vscode.commands.registerCommand(
      'readmeagent.createFolderReadme',
      async (folder?: vscode.Uri) => {
        const config = vscode.workspace.getConfiguration('readmeagent');
        const apiKey = config.get<string>('geminiApiKey');
        if (!apiKey) {
          vscode.window.showErrorMessage(
            'Missing Gemini API Key. Please set it in the settings.'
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
    vscode.commands.registerCommand('readmeagent.validateApiKey', async () => {
      const config = vscode.workspace.getConfiguration('readmeagent');
      const apiKey = config.get<string>('geminiApiKey');
      if (!apiKey) {
        vscode.window.showErrorMessage(
          'Missing Gemini API Key. Please set it in the settings.'
        );
        return;
      }

      const modelName = config.get<string>('geminiModel') || 'gemini-2.5-flash';

      const isValid = await validateApiKey(apiKey, modelName);

      if (isValid) {
        vscode.window.showInformationMessage('Your Gemini API Key and model are configured correctly!');
      } else {
        vscode.window.showErrorMessage('Your Gemini API Key is invalid. Please run `READMEFY: Add/Update API Key` to fix.');
      }
    })
  );
}

export function deactivate() { }
