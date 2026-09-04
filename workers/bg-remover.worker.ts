import { removeBackground } from '@imgly/background-removal';

self.addEventListener('message', async (event: MessageEvent<{ file: File }>) => {
  try {
    const { file } = event.data;

    const aiBlob = await removeBackground(file, {
      model: 'isnet',
      output: { format: 'image/png', quality: 1 },
    });

    self.postMessage({ success: true, blob: aiBlob });
  } catch (error: any) {
    self.postMessage({ 
      success: false, 
      error: error?.message || 'Failed to remove background in worker.' 
    });
  }
});