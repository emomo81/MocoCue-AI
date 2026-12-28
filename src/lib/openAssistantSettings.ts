// A build without the private premium/ submodule cannot unlock Pro features:
// their code is not in it. Their gates lead to MocoCue's own versions, in
// Settings › Assistant, instead of to plans or a license.
export function openAssistantSettings(): void {
    void (window as any).electronAPI?.openSettingsTab?.('assistant')?.catch?.(() => {});
}
