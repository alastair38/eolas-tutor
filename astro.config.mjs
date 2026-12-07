// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { satteri } from '@astrojs/markdown-satteri';
import { unified } from "@astrojs/markdown-remark";
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeMathjax from 'rehype-mathjax';
import mdx from '@astrojs/mdx';

import icon from 'astro-icon';

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss()]
  },
  fonts: [{
     provider: fontProviders.local(),
     name: "Geist",
     cssVariable: "--font-geist",
     options: {
       variants: [
         {
           weight: "100 900",
           style: "normal",
           src: ["./src/assets/fonts/Geist-VariableFont_wght.ttf"],
         },
       ],
     },
  }],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeMathjax],
        }),
    syntaxHighlight: {
       type: 'shiki',
    },
  },
  integrations: [mdx(), icon()]
});
