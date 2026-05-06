import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  let googleAnalyticsScript = ''
  
  if (mode === 'fu') {
    googleAnalyticsScript = `<!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-19C83K925J"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-19C83K925J');
    </script>`
  } else if (mode === 'demo') {
    googleAnalyticsScript = `<!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-JVE8KLR7L4"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-JVE8KLR7L4');
    </script>`
  }
  
  return {
    plugins: [
      react(),
      {
        name: 'html-transform',
        transformIndexHtml(html) {
          return html.replace('<!-- GOOGLE_ANALYTICS_PLACEHOLDER -->', googleAnalyticsScript)
        }
      }
    ],
    build: {
      rollupOptions: {
        external: [
          // PDF.js worker 파일을 번들링에서 제외 (CDN 사용)
          /pdfjs-dist\/build\/pdf\.worker/
        ]
      }
    },
    optimizeDeps: {
      exclude: ['pdfjs-dist']
    }
  }
})
