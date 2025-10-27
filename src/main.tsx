import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { dataService } from './services/dataService';

async function bootstrap() {
  try {
    await dataService.init();
  } catch (error) {
    console.error('初始化数据失败:', error);
    const rootElement = document.getElementById('root');
    if (rootElement) {
      rootElement.innerHTML = `
        <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#eff6ff,#e0e7ff);">
          <div style="text-align:center;color:#1e3a8a;">
            <h2 style="font-size:24px;margin-bottom:12px;">数据加载失败</h2>
            <p style="color:#2563eb;">请刷新页面重试，或稍后再试。</p>
          </div>
        </div>
      `;
    }
    return;
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

bootstrap();
