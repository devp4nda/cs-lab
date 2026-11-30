import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {VitePWA} from 'vite-plugin-pwa';
const buildId=process.env.CSLAB_BUILD_ID||new Date().toISOString();
export default defineConfig({
 plugins:[react(),VitePWA({
   strategies:'injectManifest',srcDir:'src',filename:'sw.ts',injectRegister:false,registerType:'prompt',
   includeAssets:['icon.svg','icon-192.png','icon-512.png'],
   manifest:{id:'/',name:'C/S Lab',short_name:'C/S Lab',description:'Offline C# instructional materials for CS 26/L. Weeks 1–3.',start_url:'/',scope:'/',display:'standalone',background_color:'#faf9f6',theme_color:'#2e6156',icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:'/icon.svg',sizes:'any',type:'image/svg+xml',purpose:'any'}]},
   injectManifest:{globPatterns:['**/*.{js,css,html,svg,png,webmanifest,json}'],maximumFileSizeToCacheInBytes:3*1024*1024},
   devOptions:{enabled:false}
 })],
 define:{__APP_BUILD__:JSON.stringify(buildId)},
 build:{sourcemap:false},
 server:{host:'127.0.0.1',port:4181},preview:{host:'127.0.0.1',port:4180,strictPort:true}
});
