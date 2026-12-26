/** What this computer calls its file browser. */
const FILE_BROWSER = navigator.userAgent.includes('Mac') ? 'Finder' : 'Explorer';

export default FILE_BROWSER;
