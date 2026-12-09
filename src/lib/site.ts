const repo = 'https://github.com/sametgurtuna/DockHub';
const stable = '1.0.2';
const beta = '1.1.0-beta.6';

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
  beta: {
    version: beta,
    label: '1.1 beta 6',
    winUrl: `${repo}/releases/download/v${beta}/DockHub-Setup-${beta}-x64.exe`,
    winArmUrl: `${repo}/releases/download/v${beta}/DockHub-Setup-${beta}-arm64.exe`,
    releaseUrl: `${repo}/releases/tag/v${beta}`,
  },
};
