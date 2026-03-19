export {};

declare global {
  interface Window {
    electronAPI?: {
      closeApp: () => void;
      minimizeApp: () => void;
      sendNotification: (data: { title: string; body: string }) => void;
    };
  }
}