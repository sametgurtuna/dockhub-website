const repo = 'https://github.com/sametgurtuna/DockHub';
const stable = '1.1.0';

export const site = {
  name: 'DockHub',
  version: stable,
  downloadUrl: `${repo}/releases/latest`,
  downloadWinUrl: `${repo}/releases/download/v${stable}/DockHub-Setup-${stable}-x64.exe`,
  downloadWinArmUrl: `${repo}/releases/download/v${stable}/DockHub-Setup-${stable}-arm64.exe`,
  downloadMacUrl: `${repo}/releases/download/v${stable}/DockHub-${stable}.dmg`,
  releaseUrl: `${repo}/releases/tag/v${stable}`,
  githubUrl: repo,
  issuesUrl: `${repo}/issues`,
  sdkUrl: `${repo}/blob/master/docs/widget-sdk.md`,
  readmeUrl: `${repo}#readme`,
};
